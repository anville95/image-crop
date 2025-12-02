import { useEffect, useRef, useState, type MouseEvent, type MouseEventHandler, type PropsWithoutRef, type ReactNode, type RefObject } from "react";
import useFrameRateExecuter from "../hooks/useFrameRateExecuter";
import type { Dimensions, MousePosition, Position, PositionAndDimensions, ResizeDirection } from "../types";
import useImageCropStyle from "../hooks/useImageCropStyle";

/**
 * A component selecting the cropping area.
 * @param bounds - An object of type {width: number, height: number} for defining the bounds of the ImageCropper
 * @param imageCropperPosition - An object of type Position for specifying the position of the ImageCropper.
 * @param setMetrics - A function that accepts the position and dimensions of the croppingRect.
 * @param reevaluateMetricsRef? - A ref object for passing the function for reevaluation of the metrics.
 * @param borderColor? - A string value for the borderColor of the cropping rect.
*/
export default function CroppingRect({ bounds, imageCropperPosition, setMetrics, reevaluateMetricsRef, borderColor }: PropsWithoutRef<{ setMetrics: ((metrics: { position: Position, dimensions: Dimensions }) => void) | null, imageCropperPosition: { top: number, left: number }, bounds: { width: number, height: number } | null, reevaluateMetricsRef?: RefObject<(() => PositionAndDimensions) | null>, borderColor?: string }>): Promise<ReactNode> | ReactNode {
  const [position, setPosition] = useState<Position>({
    top: "30%",
    left: "30%"
  }),
    [isResizing, setResizing] = useState(false),
    [{ width, height }, setDimensions] = useState<Dimensions>({
      width: "30%",
      height: "30%"
    }),
    [isDragging, setDragging] = useState(false),
    positionRef = useRef(position),
    apparentPositionRef = useRef(position),
    isDraggingRef = useRef(isDragging),
    resizeLeftRef = useRef<HTMLDivElement>(null),
    resizeRightRef = useRef<HTMLDivElement>(null),
    resizeBottomRef = useRef<HTMLDivElement>(null),
    resizeTopRef = useRef<HTMLDivElement>(null),
    resizeDirectionRef = useRef<ResizeDirection>("left-to-right"),
    initialMousePositionRef = useRef<MousePosition>({ clientX: -1, clientY: -1 }),
    initialCroppingRectPositionRef = useRef(position),
    initialDimensionsRef = useRef<{ width: number, height: number }>(null),
    currentMousePositionRef = useRef(initialMousePositionRef.current),
    isResizingRef = useRef(isResizing),
    croppingRectRef = useRef<HTMLDivElement>(null),
    offsetRef = useRef<{ top: number, left: number }>({ top: 0, left: 0 });
  positionRef.current = position;
  isDraggingRef.current = isDragging;
  isResizingRef.current = isResizing;

  useEffect(() => {
    function getAbsoluteMousePosition(event: MouseEvent): MousePosition {
      return {
        clientX: event.clientX - imageCropperPosition.left,
        clientY: event.clientY - imageCropperPosition.top
      }
    }

    const onMouseDown: MouseEventHandler = event => {
      const mousePosition = getAbsoluteMousePosition(event),
        { top, left } = position;
      offsetRef.current = {
        top: (typeof top === "string" ? (croppingRectRef.current as HTMLDivElement).getBoundingClientRect().top : top) - mousePosition.clientY,
        left: (typeof left === "string" ? (croppingRectRef.current as HTMLDivElement).getBoundingClientRect().left : left) - mousePosition.clientX
      }
      setDragging(true);
    },
      onMouseMove: MouseEventHandler = event => {
        if (isDraggingRef.current) {
          const mousePosition = getAbsoluteMousePosition(event);
          apparentPositionRef.current = {
            top: mousePosition.clientY + offsetRef.current.top,
            left: mousePosition.clientX + offsetRef.current.left
          };
        } else if (isResizingRef.current) {
          const mousePosition = getAbsoluteMousePosition(event);
          currentMousePositionRef.current = (resizeDirectionRef.current === "left-to-right" || resizeDirectionRef.current === "right-to-left") ?
            { ...initialMousePositionRef.current, clientX: mousePosition.clientX } :
            { ...initialMousePositionRef.current, clientY: mousePosition.clientY };
        }
      },
      onMouseUpOrLeave = () => {
        if (isDraggingRef.current) {
          setDragging(false)
        } else if (isResizingRef.current) {
          setResizing(false);
        }
      };
    (croppingRectRef.current as HTMLDivElement).addEventListener("mousedown", onMouseDown as unknown as EventListener);
    (croppingRectRef.current as HTMLDivElement).addEventListener("mousemove", onMouseMove as unknown as EventListener);
    (croppingRectRef.current as HTMLDivElement).addEventListener("mouseup", onMouseUpOrLeave as unknown as EventListener);
    (croppingRectRef.current as HTMLDivElement).addEventListener("mouseleave", onMouseUpOrLeave as unknown as EventListener);

    const initiateResize = (direction: ResizeDirection, event: MouseEvent) => {
      event.stopPropagation();
      resizeDirectionRef.current = direction;
      initialMousePositionRef.current = getAbsoluteMousePosition(event);
      currentMousePositionRef.current = initialMousePositionRef.current;
      initialDimensionsRef.current = {
        width: (croppingRectRef.current as HTMLDivElement).offsetWidth,
        height: (croppingRectRef.current as HTMLDivElement).offsetHeight
      }
      initialCroppingRectPositionRef.current = (typeof positionRef.current.left === "number" && typeof positionRef.current.top === "number") ? positionRef.current : {
        top: (croppingRectRef.current as HTMLDivElement).getBoundingClientRect().top,
        left: (croppingRectRef.current as HTMLDivElement).getBoundingClientRect().left
      }
      setResizing(true);
    }
    (resizeLeftRef.current as HTMLDivElement).addEventListener("mousedown", event => initiateResize("right-to-left", event as any as MouseEvent));
    (resizeRightRef.current as HTMLDivElement).addEventListener("mousedown", event => initiateResize("left-to-right", event as any as MouseEvent));
    (resizeBottomRef.current as HTMLDivElement).addEventListener("mousedown", event => initiateResize("top-to-bottom", event as any as MouseEvent));
    (resizeTopRef.current as HTMLDivElement).addEventListener("mousedown", event => initiateResize("bottom-to-top", event as any as MouseEvent));
    /*return () => {
      (croppingRectRef.current as HTMLDivElement).removeEventListener("mousedown", onMouseDown as unknown as EventListener);
      (croppingRectRef.current as HTMLDivElement).removeEventListener("mousemove", onMouseMove as unknown as EventListener);
      (croppingRectRef.current as HTMLDivElement).removeEventListener("mouseup", onMouseUpOrLeave as unknown as EventListener);
      (croppingRectRef.current as HTMLDivElement).removeEventListener("mouseleave", onMouseUpOrLeave as unknown as EventListener);

      (resizeLeftRef.current as HTMLDivElement).removeEventListener("mousedown", event => initiateResize("right-to-left", event as any as MouseEvent));
      (resizeRightRef.current as HTMLDivElement).removeEventListener("mousedown", event => initiateResize("left-to-right", event as any as MouseEvent));
      (resizeBottomRef.current as HTMLDivElement).removeEventListener("mousedown", event => initiateResize("top-to-bottom", event as any as MouseEvent));
      (resizeTopRef.current as HTMLDivElement).removeEventListener("mousedown", event => initiateResize("bottom-to-top", event as any as MouseEvent));
    }*/
  }, []);

  useEffect(() => {
    if (setMetrics) {
      setMetrics({
        position,
        dimensions:
        {
          width,
          height
        }
      })
    }
  }, [position, width, height])

  useEffect(() => {
    if (reevaluateMetricsRef) {
      reevaluateMetricsRef.current = () => {
        const boundingClientRect = (croppingRectRef.current as HTMLDivElement).getBoundingClientRect();
        setPosition({ top: boundingClientRect.top, left: boundingClientRect.left });
        setDimensions({ width: boundingClientRect.width, height: boundingClientRect.height });
        return {
          position: {
            top: boundingClientRect.top,
            left: boundingClientRect.left
          },
          dimensions: {
            width: boundingClientRect.width,
            height: boundingClientRect.height
          }
        }
      }
    }
  }, [reevaluateMetricsRef]);

  useImageCropStyle();

  useFrameRateExecuter("anville-cropping-rect-position-update", () => {
    if (typeof apparentPositionRef.current.left === "number") {
      if (
        ((apparentPositionRef.current.top as number) + (croppingRectRef.current as HTMLDivElement).offsetHeight) < (bounds as { height: number }).height
        && ((apparentPositionRef.current.left as number) + (croppingRectRef.current as HTMLDivElement).offsetWidth) < (bounds as { width: number }).width
        && (apparentPositionRef.current.top as number) > 0
        && (apparentPositionRef.current.left as number) > 0
      ) {
        setPosition({ ...apparentPositionRef.current });
      } else {
        apparentPositionRef.current = {
          top: (apparentPositionRef.current.top as number) <= 0 ? 10 : 0.5 * (apparentPositionRef.current.top as number),
          left: (apparentPositionRef.current.left as number) <= 0 ? 10 : 0.5 * (apparentPositionRef.current.left as number)
        }
        setPosition({ ...apparentPositionRef.current });
        setDragging(false);
      }
    }
  }, !isDragging, false);
  useFrameRateExecuter("anville-cropping-rect-dimensions-update", () => {
    if (initialDimensionsRef.current) {
      setDimensions({
        ...initialDimensionsRef.current,
        ...(
          resizeDirectionRef.current === "left-to-right" ?
            { width: initialDimensionsRef.current.width + (currentMousePositionRef.current.clientX - initialMousePositionRef.current.clientX) } :
            resizeDirectionRef.current === "right-to-left" ?
              { width: initialDimensionsRef.current.width + (initialMousePositionRef.current.clientX - currentMousePositionRef.current.clientX) } :
              resizeDirectionRef.current === "top-to-bottom" ?
                { height: initialDimensionsRef.current.height + (currentMousePositionRef.current.clientY - initialMousePositionRef.current.clientY) } :
                { height: initialDimensionsRef.current.height + (initialMousePositionRef.current.clientY - currentMousePositionRef.current.clientY) }
        )
      });
      if (resizeDirectionRef.current === "right-to-left" || resizeDirectionRef.current === "bottom-to-top") {
        setPosition(p => ({
          ...p,
          ...(
            resizeDirectionRef.current === "right-to-left" ?
              { left: (initialCroppingRectPositionRef.current.left as number) - (initialMousePositionRef.current.clientX - currentMousePositionRef.current.clientX) } :
              { top: (initialCroppingRectPositionRef.current.top as number) - (initialMousePositionRef.current.clientY - currentMousePositionRef.current.clientY) }
          )
        }));
      }
    }
  }, !isResizing, false);
  return (
    <div
      ref={croppingRectRef}
      style={{
        ...position,
        width,
        height,
        cursor: isDragging ? "grabbing" : isResizing ? ((resizeDirectionRef.current === "left-to-right" || resizeDirectionRef.current === "right-to-left") ? "e-resize" : "n-resize") : "grab",
        borderColor
      }} className="anville-cropping-rect">
      <div className="anville-cropping-rect-child">
        <div ref={resizeLeftRef} className="anville-cropping-rect-rsz-left" style={{ borderColor }} />
        <div ref={resizeRightRef} className="anville-cropping-rect-rsz-right" style={{ borderColor }} />
        <div ref={resizeTopRef} className="anville-cropping-rect-rsz-top" style={{ borderColor }} />
        <div ref={resizeBottomRef} className="anville-cropping-rect-rsz-bottom" style={{ borderColor }} />
      </div>
    </div>
  )
}
