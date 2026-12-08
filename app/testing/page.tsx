
"use client";

import { useState } from "react";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";

const CONTAINER_SIZE = 500;

export default function ObjectDetection() {
  const [image, setImage] = useState<string | null>(null);

  const [predictions, setPredictions] = useState<
    cocoSsd.DetectedObject[]
  >([]);

  const [imageSize, setImageSize] = useState({
    width: 0,
    height: 0,
  });

  const [crop, setCrop] = useState({
    scale: 1,
    x: 0,
    y: 0,
  });

  const detectObjects = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const imageUrl = URL.createObjectURL(file);

    setImage(imageUrl);
    setPredictions([]);

    const img = new Image();
    img.src = imageUrl;

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () =>
        reject(new Error("Image failed to load"));
    });

    const originalWidth = img.naturalWidth;
    const originalHeight = img.naturalHeight;

    setImageSize({
      width: originalWidth,
      height: originalHeight,
    });

    const model = await cocoSsd.load();
    const results = await model.detect(img);

    setPredictions(results);

    if (results.length === 0) return;

    // Get the first detected object's bounding box
    const [x, y, width, height] = results[0].bbox;

    // Calculate object center
    const centerX = x + width / 2;
    const centerY = y + height / 2;

    // Calculate scale needed to cover the container
    const scale = Math.max(
      CONTAINER_SIZE / originalWidth,
      CONTAINER_SIZE / originalHeight
    );

    // Calculate displayed image dimensions
    const displayedWidth = originalWidth * scale;
    const displayedHeight = originalHeight * scale;

    // Calculate object center after scaling
    const objectCenterX = centerX * scale;
    const objectCenterY = centerY * scale;

    // Calculate required movement
    const translateX =
      CONTAINER_SIZE / 2 - objectCenterX;

    const translateY =
      CONTAINER_SIZE / 2 - objectCenterY;

    // Prevent empty spaces around the image
    const minX = CONTAINER_SIZE - displayedWidth;
    const minY = CONTAINER_SIZE - displayedHeight;

    const finalX = Math.min(
      0,
      Math.max(minX, translateX)
    );

    const finalY = Math.min(
      0,
      Math.max(minY, translateY)
    );

    setCrop({
      scale,
      x: finalX,
      y: finalY,
    });
  };

  return (
    <div className="space-y-6">

      {/* Upload */}
      <input
        type="file"
        accept="image/*"
        onChange={detectObjects}
      />

      {image && (
        <div className="space-y-6">

          {/* Original Image */}
          <section>
            <h3 className="font-semibold mb-2">
              Original Image
            </h3>

            <div className="relative w-fit max-w-full">
              <img
                src={image}
                alt="Original product"
                className="block max-w-full h-auto"
              />

              {predictions.map((prediction, index) => {
                const [x, y, width, height] =
                  prediction.bbox;

                return (
                  <div
                    key={index}
                    className="absolute border-2 border-green-500"
                    style={{
                      left: `${(x / imageSize.width) * 100}%`,
                      top: `${(y / imageSize.height) * 100}%`,
                      width: `${(width / imageSize.width) * 100}%`,
                      height: `${(height / imageSize.height) * 100}%`,
                    }}
                  />
                );
              })}
            </div>
          </section>

          {/* Centered Crop */}
          <section>
            <h3 className="font-semibold mb-2">
              Intelligently Centered Product
            </h3>

            <div
              className="relative overflow-hidden border rounded-lg bg-gray-100"
              style={{
                width: CONTAINER_SIZE,
                height: CONTAINER_SIZE,
                maxWidth: "100%",
              }}
            >
              <img
                src={image}
                alt="Centered product"
                className="absolute max-w-none"
                style={{
                  width: imageSize.width * crop.scale,
                  height: imageSize.height * crop.scale,
                  left: 0,
                  top: 0,
                  transform: `translate(${crop.x}px, ${crop.y}px)`,
                }}
              />
            </div>
          </section>

          {/* Information */}
          <section className="border rounded-lg p-4 space-y-2 text-sm">
            <h3 className="font-semibold text-base">
              Image Dimensions
            </h3>

            <p>Width: {imageSize.width}px</p>
            <p>Height: {imageSize.height}px</p>

            {predictions.map((prediction, index) => {
              const [x, y, width, height] =
                prediction.bbox;

              const centerX = x + width / 2;
              const centerY = y + height / 2;

              return (
                <div key={index} className="space-y-1">
                  <hr className="my-2" />

                  <h4 className="font-semibold">
                    {prediction.class}
                  </h4>

                  <p>
                    Confidence: {(prediction.score * 100).toFixed(2)}%
                  </p>

                  <p>Object X: {x.toFixed(2)}px</p>
                  <p>Object Y: {y.toFixed(2)}px</p>
                  <p>Object Width: {width.toFixed(2)}px</p>
                  <p>Object Height: {height.toFixed(2)}px</p>

                  <p>Center X: {centerX.toFixed(2)}px</p>
                  <p>Center Y: {centerY.toFixed(2)}px</p>
                </div>
              );
            })}

            <hr className="my-2" />

            <h4 className="font-semibold">
              Crop Calculations
            </h4>

            <p>Scale: {crop.scale.toFixed(3)}</p>
            <p>Horizontal movement: {crop.x.toFixed(2)}px</p>
            <p>Vertical movement: {crop.y.toFixed(2)}px</p>
          </section>

        </div>
      )}

      {image && predictions.length === 0 && (
        <p className="text-sm text-gray-500">
          No objects detected.
        </p>
      )}
    </div>
  );
}
