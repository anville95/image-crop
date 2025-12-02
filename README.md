## image-crop
A package defining utilities for cropping images.  
***To test, run `npm run dev`***  
The Component is named ImageCropper, all of its props are optional hence at its simplest it can be invoked with **no props**. It is as follows.
```jsx
</ImageCropper recalculateImageCropperPositionRef?: RefObject<(() => void) | null>, 
containerStyle?: Style,
canvasStyle?: Style, croppingRectBorderColor?: string,
buttonsStyle?: ButtonStyle />
```
The recalculateImageCropperPositionRef is very important for the consumer of this component. The current property may be called when layour shifts to recalculate positions and ensure maintainance of accuracy.