
import "@tensorflow/tfjs";
import * as cocoSsd from "@tensorflow-models/coco-ssd";

let modelPromise: Promise<cocoSsd.ObjectDetection> | null = null;

function getModel() {
  if (!modelPromise) {
    modelPromise = cocoSsd.load();
  }

  return modelPromise;
}

function imageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Unable to load image."));
    };

    image.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Unable to process image."));
      },
      type,
      0.92,
    );
  });
}

export async function centerProductImage(file: File): Promise<{
  file: File;
  detected: boolean;
}> {
  const model = await getModel();
  const image = await imageFromFile(file);

  const predictions = await model.detect(image);

  // Ignore weak detections.
  const detectedObjects = predictions.filter(
    (prediction) => prediction.score >= 0.35,
  );

  if (!detectedObjects.length) {
    return { file, detected: false };
  }

  // Use the largest detected object as the main product.
  const mainObject = detectedObjects.reduce((largest, current) => {
    const largestArea = largest.bbox[2] * largest.bbox[3];
    const currentArea = current.bbox[2] * current.bbox[3];

    return currentArea > largestArea ? current : largest;
  });

  const [x, y, width, height] = mainObject.bbox;

  const centerX = x + width / 2;
  const centerY = y + height / 2;

  // Give the detected object some breathing room.
  const cropSize = Math.max(width, height) * 1.5;

  const cropLeft = centerX - cropSize / 2;
  const cropTop = centerY - cropSize / 2;

  const outputSize = 1200;
  const scale = outputSize / cropSize;

  const canvas = document.createElement("canvas");
  canvas.width = outputSize;
  canvas.height = outputSize;

  const context = canvas.getContext("2d");

  if (!context) {
    return { file, detected: false };
  }

  // White background for areas outside the original image.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, outputSize, outputSize);

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";

  // Clip the source area to the actual image boundaries.
  const sourceLeft = Math.max(0, cropLeft);
  const sourceTop = Math.max(0, cropTop);

  const sourceRight = Math.min(
    image.naturalWidth,
    cropLeft + cropSize,
  );

  const sourceBottom = Math.min(
    image.naturalHeight,
    cropTop + cropSize,
  );

  const sourceWidth = sourceRight - sourceLeft;
  const sourceHeight = sourceBottom - sourceTop;

  if (sourceWidth <= 0 || sourceHeight <= 0) {
    return { file, detected: false };
  }

  // Position the detected object at the center of the output.
  const destinationLeft = (sourceLeft - cropLeft) * scale;
  const destinationTop = (sourceTop - cropTop) * scale;

  context.drawImage(
    image,
    sourceLeft,
    sourceTop,
    sourceWidth,
    sourceHeight,
    destinationLeft,
    destinationTop,
    sourceWidth * scale,
    sourceHeight * scale,
  );

  const blob = await canvasToBlob(canvas, file.type);

  const processedFile = new File([blob], file.name, {
    type: blob.type,
    lastModified: Date.now(),
  });

  return {
    file: processedFile,
    detected: true,
  };
}
