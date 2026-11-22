export function optimizeCloudinaryImage(imageUrl: string, width?: number) {
  if (!imageUrl || !imageUrl.includes("/upload/")) {
    return imageUrl;
  }

  const transformations = [
    "f_auto",
    "q_auto",
    "c_limit",
    ...(width ? [`w_${width}`] : []),
  ].join(",");

  return imageUrl.replace("/upload/", `/upload/${transformations}/`);
}
