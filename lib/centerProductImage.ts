import "@tensorflow/tfjs";
import * as cocoSsd from "@tensorflow-models/coco-ssd";

let modelPromise: Promise<cocoSsd.ObjectDetection> | null = null;

const OUTPUT_SIZE = 1200;
const DETECTION_THRESHOLD = 0.35;
const CROP_PADDING = 1.6;
const IMAGE_QUALITY = 0.92;

function getModel(): Promise<cocoSsd.ObjectDetection> {
  if (!modelPromise) {
    const loadingPromise = cocoSsd
      .load({
        base: "lite_mobilenet_v2",
      })
      .catch((error) => {
        // Allow future attempts if model loading fails.
        modelPromise = null;

        throw new Error(
          `Unable to load the image detection model: ${
            error instanceof Error ? error.message : "Unknown error"
          }`,
        );
      });

    modelPromise = loadingPromise;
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

function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Unable to process image."));
        }
      },
      type,
      IMAGE_QUALITY,
    );
  });
}

export async function centerProductImage(file: File): Promise<{
  file: File;
  detected: boolean;
}> {
  const image = await imageFromFile(file);

  if (!image.naturalWidth || !image.naturalHeight) {
    return { file, detected: false };
  }

  const model = await getModel();

  const predictions = await model.detect(image);

  // Ignore detections with low confidence.
  const detectedObjects = predictions.filter(
    (prediction) => prediction.score >= DETECTION_THRESHOLD,
  );

  if (!detectedObjects.length) {
    return { file, detected: false };
  }

  // Select the largest detected object as the main product.
  const mainObject = detectedObjects.reduce((largest, current) => {
    const largestArea = largest.bbox[2] * largest.bbox[3];
    const currentArea = current.bbox[2] * current.bbox[3];

    return currentArea > largestArea ? current : largest;
  });

  const [rawX, rawY, rawWidth, rawHeight] = mainObject.bbox;

  // Keep detection coordinates within image boundaries.
  const x = Math.max(0, Math.min(rawX, image.naturalWidth));
  const y = Math.max(0, Math.min(rawY, image.naturalHeight));

  const width = Math.min(rawWidth, image.naturalWidth - x);

  const height = Math.min(rawHeight, image.naturalHeight - y);

  if (width <= 0 || height <= 0) {
    return { file, detected: false };
  }

  // Calculate the center of the detected product.
  const centerX = x + width / 2;
  const centerY = y + height / 2;

  // Create a square crop with additional breathing room.
  const cropSize = Math.max(width, height) * CROP_PADDING;

  const cropLeft = centerX - cropSize / 2;
  const cropTop = centerY - cropSize / 2;

  const scale = OUTPUT_SIZE / cropSize;

  const canvas = document.createElement("canvas");

  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;

  const context = canvas.getContext("2d");

  if (!context) {
    return { file, detected: false };
  }

  // White background for areas outside the original image.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";

  // Keep the source crop within the original image.
  const sourceLeft = Math.max(0, cropLeft);
  const sourceTop = Math.max(0, cropTop);

  const sourceRight = Math.min(image.naturalWidth, cropLeft + cropSize);

  const sourceBottom = Math.min(image.naturalHeight, cropTop + cropSize);

  const sourceWidth = sourceRight - sourceLeft;
  const sourceHeight = sourceBottom - sourceTop;

  if (sourceWidth <= 0 || sourceHeight <= 0) {
    return { file, detected: false };
  }

  // Preserve the correct position inside the square canvas.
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

  // Preserve supported image formats.
  const outputType = ["image/jpeg", "image/png", "image/webp"].includes(
    file.type,
  )
    ? file.type
    : "image/jpeg";

  const blob = await canvasToBlob(canvas, outputType);

  const processedFile = new File([blob], file.name, {
    type: blob.type,
    lastModified: Date.now(),
  });

  return {
    file: processedFile,
    detected: true,
  };
}
