import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";

export async function loadDetectionModel() {
  const model = await cocoSsd.load();

  return model;
}