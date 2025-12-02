import { useInsertionEffect } from "react";

const STYLE_BLOCKS = [
  `div.anville-image-cropper {
    position: relative;
    display: table;
    border: solid 1px #540;
    background-color: #fea;
    padding: 0.2rem 0.4rem;
    border-radius: 0.4rem;
  }`,
  `div.anville-image-cropper canvas {
    display: table;
    background-color: #eda;
    border-radius: 0.3rem;
    margin-bottom: 0.2rem;
  }`,
  `div.anville-image-cropper div {
    display: table;
    margin: 0 auto;
  }`,
  `div.anville-image-cropper input[type='file'] {
    display: none;
  }`,
  `div.anville-image-cropper input[type='button'] {
    display: inline-table;
    font-size: 0.8rem;
    color: #540;
    background-color: #eda;
    border-radius: 0.3rem;
    padding: 0.2rem 0.4rem;
    border: solid 1px #540;
    margin: 0 1rem;
  }`,
  `div.anville-image-cropper input[type='button']:active {
    background-color: #ba9;
  }`,
  `div.anville-image-cropper input[type='button']:hover {
    background-color: #dba;
  }`,
  `div.anville-image-cropper input[type='button']:focus {
    outline: none;
  }`,
  `div.anville-cropping-rect {
    display: table;
    position: absolute;
    border: solid 1px #540;
    z-index: 12;
  }`,
  `div.anville-cropping-rect-child {
    position: relative;
    display: table;
    width: 100%;
    height: 100%;
  }`,
  `div.anville-cropping-rect-child div {
    position: absolute;
    display: table;
    user-select: none;
    padding: 0.2rem;
  }`,
  `div.anville-cropping-rect-rsz-left,
   div.anville-cropping-rect-rsz-right {
    height: 60%;
    width: 3px;
    top: 20%;
  }`,
  `div.anville-cropping-rect-rsz-left {
    left: 0;
    cursor: w-resize;
    border-left:  solid 3px #540;
  }`,
  `div.anville-cropping-rect-rsz-right {
    right: 0;
    cursor: e-resize;
    border-right:  solid 3px #540;
  }`,
  `div.anville-cropping-rect-rsz-top,
   div.anville-cropping-rect-rsz-bottom {
    height: 3px;
    width: 60%;
    left: 20%;
  }`,
  `div.anville-cropping-rect-rsz-top {
    top: 0;
    cursor: n-resize;
    border-top:  solid 3px #540;
  }`,
  `div.anville-cropping-rect-rsz-bottom {
    bottom: 0;
    cursor: s-resize;
    border-bottom:  solid 3px #540;
  }`
];

/**
 * A function for injecting the style rules for the package.
*/
export default function useImageCropStyle() {
  useInsertionEffect(() => {
    let styleElement = document.getElementById("anville-draggable-style-element") as HTMLStyleElement;
    if (!styleElement) {
      styleElement = document.createElement("style");
      styleElement.setAttribute("id", "anville-draggable-style-element");
      document.head.appendChild(styleElement)
    }
    STYLE_BLOCKS.map(styleBlock => styleElement.sheet?.insertRule(styleBlock));
    return () => { document.head.removeChild(styleElement) };
  }, [])
}