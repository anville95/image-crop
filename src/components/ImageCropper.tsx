import { useEffect, useLayoutEffect, useRef, useState, type ChangeEventHandler, type PropsWithoutRef, type ReactNode, type RefObject } from "react";
import CroppingRect from "./CroppingRect";
import type { ButtonStyle, Dimensions, Position, PositionAndDimensions, Style } from "../types";

/**
 * A component for cropping images
 * @param recalculateImageCropperPositionRef? - A ref object for passing the function for recalculating the cropper position.
 * @param containerStyle? - A style object for styling the ImageCropper
 * @param canvasStyle? - A style object for styling the canvas.
 * @param croppingRectBorderColor? - A string for spicifying the cropping rect's border color.
 * @param buttonStyle? - An object for styling the buttons
*/
export default function ImageCropper({ recalculateImageCropperPositionRef, containerStyle, canvasStyle, croppingRectBorderColor, buttonsStyle }: PropsWithoutRef<{ recalculateImageCropperPositionRef?: RefObject<(() => void) | null>, containerStyle?: Style, canvasStyle?: Style, croppingRectBorderColor?: string, buttonsStyle?: ButtonStyle }>): Promise<ReactNode> | ReactNode {
  const [bounds, setBounds] = useState<{ width: number, height: number } | null>(null),
    [imageCropperPosition, setImageCropperPosition] = useState({ top: 0, left: 0 }),
    [croppingRectMetrics, setCroppingRectMetrics] = useState<{ position: Position, dimensions: Dimensions } | null>(null),
    [imageSrc, setImageSrc] = useState("anville-nothing"),
    imageCropperRef = useRef<HTMLDivElement | null>(null),
    canvasRef = useRef<HTMLCanvasElement>(null),
    fileInputRef = useRef<HTMLInputElement | null>(null),
    fileDownloadRef = useRef<HTMLInputElement | null>(null),
    imageRef = useRef(new Image()),
    croppingRectMetricsRef = useRef(croppingRectMetrics),
    reevaluateMetricsRef = useRef<(() => PositionAndDimensions) | null>(null),
    boundsRef = useRef(bounds),
    initialCanvasPositionDimensions = useRef<PositionAndDimensions>(null);
  imageRef.current.src = imageSrc;
  croppingRectMetricsRef.current = croppingRectMetrics;
  boundsRef.current = bounds;
  useLayoutEffect(() => {
    const boundingClientRect = (imageCropperRef.current as HTMLDivElement).getBoundingClientRect();
    setImageCropperPosition({ top: boundingClientRect.top, left: boundingClientRect.left });
    const canvasBoundingClientRect = (canvasRef.current as HTMLCanvasElement).getBoundingClientRect();
    initialCanvasPositionDimensions.current = {
      position: {
        top: canvasBoundingClientRect.top,
        left: canvasBoundingClientRect.left
      },
      dimensions: {
        width: canvasBoundingClientRect.width,
        height: canvasBoundingClientRect.height
      }
    }
  }, [])
  useEffect(() => {
    const windowResizeListener = () => {
      const { width, height } = (imageCropperRef.current as HTMLDivElement).getBoundingClientRect();
      setBounds({ width, height });
    };
    window.addEventListener("resize", windowResizeListener);
    const { width, height } = (imageCropperRef.current as HTMLDivElement).getBoundingClientRect();
    setBounds({ width, height });

    const onChange: ChangeEventHandler<HTMLInputElement> = (event) => {
      if (event.target && event.target.files && event.target.files[0]) {
        const reader = new FileReader();
        reader.onload = readerEvent => {
          imageRef.current.onload = () => {
            (canvasRef.current as HTMLCanvasElement).width = (initialCanvasPositionDimensions.current as PositionAndDimensions).dimensions.width as number;
            (canvasRef.current as HTMLCanvasElement).height = ((initialCanvasPositionDimensions.current as PositionAndDimensions).dimensions.width as number) * (imageRef.current.height / imageRef.current.width);
            (canvasRef.current as HTMLCanvasElement).getContext("2d")?.drawImage(imageRef.current, 0, 0, (canvasRef.current as { width: number }).width, (canvasRef.current as { height: number }).height);
          }
          setImageSrc(readerEvent.target ? readerEvent.target.result as string : "")
        }
        reader.readAsDataURL(event.target.files[0]);
      }
    }

    const cropAndDownload = () => {
      if (imageRef.current.src.endsWith("anville-nothing")) { return; }
      if (croppingRectMetricsRef.current) {
        const croppingRectMetrics = (
          typeof croppingRectMetricsRef.current.position.top === "number"
          && typeof croppingRectMetricsRef.current.position.left === "number"
          && typeof croppingRectMetricsRef.current.dimensions.width === "number"
          && typeof croppingRectMetricsRef.current.dimensions.height === "number") ?
          croppingRectMetricsRef.current :
          (reevaluateMetricsRef.current as () => PositionAndDimensions)();
        const croppingCanvas = document.createElement("canvas");
        croppingCanvas.width = (croppingRectMetrics.dimensions.width as number) * imageRef.current.width / ((initialCanvasPositionDimensions.current as PositionAndDimensions).dimensions.width as number);
        croppingCanvas.height = (croppingRectMetrics.dimensions.height as number) * imageRef.current.height / ((initialCanvasPositionDimensions.current as PositionAndDimensions).dimensions.height as number);
        croppingCanvas.getContext("2d")?.drawImage(
          imageRef.current,
          ((croppingRectMetricsRef.current.position.left as number) - ((initialCanvasPositionDimensions.current as PositionAndDimensions).position.left as number)) * imageRef.current.width / (canvasRef.current as { width: number }).width,
          ((croppingRectMetricsRef.current.position.top as number) - ((initialCanvasPositionDimensions.current as PositionAndDimensions).position.top as number)) * imageRef.current.height / (canvasRef.current as { height: number }).height,
          croppingCanvas.width,
          croppingCanvas.height,
          0,
          0,
          croppingCanvas.width,
          croppingCanvas.height
        );
        const dataUrl = croppingCanvas.toDataURL("image/png");
        const downloadAnchor = document.createElement("a");
        downloadAnchor.href = dataUrl;
        downloadAnchor.download = "cropped_image.png";
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        document.body.removeChild(downloadAnchor);
      }
    }
    (fileInputRef.current as HTMLInputElement).addEventListener("change", onChange as unknown as EventListener);
    (fileDownloadRef.current as HTMLInputElement).addEventListener("click", cropAndDownload);
    return () => {
      window.removeEventListener("resize", windowResizeListener);
    };
  }, [])
  useEffect(() => {
    if (recalculateImageCropperPositionRef) {
      recalculateImageCropperPositionRef.current = () => {
        const boundingClientRect = (imageCropperRef.current as HTMLDivElement).getBoundingClientRect();
        setImageCropperPosition({ top: boundingClientRect.top, left: boundingClientRect.left });
      }
    }
  }, [recalculateImageCropperPositionRef]);
  return (
    <div
      ref={imageCropperRef}
      className="anville-image-cropper"
      style={containerStyle}>
      <canvas ref={canvasRef} style={canvasStyle} />
      <div>
        <input ref={fileInputRef} type="file" />
        <input style={buttonsStyle} onClick={() => fileInputRef.current?.click()} value="select file" type="button" />
        <input style={buttonsStyle} ref={fileDownloadRef} value="crop and download" type="button" />
      </div>

      <CroppingRect imageCropperPosition={imageCropperPosition} bounds={bounds} setMetrics={newMetrics => setCroppingRectMetrics(newMetrics)} reevaluateMetricsRef={reevaluateMetricsRef} borderColor={croppingRectBorderColor} />
    </div>
  )
}