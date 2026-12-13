import type { Picture } from "@/app/content";

export const smallest = (picture: Picture) => picture.srcSet.split(" ")[0];

export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isCompact = () => window.matchMedia("(max-width: 759px)").matches;

export const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

export function drawDithered(canvas: HTMLCanvasElement, image: HTMLImageElement, width: number, height: number) {
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawnWidth = image.naturalWidth * scale;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, (width - drawnWidth) / 2, 0, drawnWidth, image.naturalHeight * scale);
  const frame = context.getImageData(0, 0, width, height);
  const light = new Float32Array(width * height);
  for (let i = 0; i < light.length; i++) {
    const luminance = (frame.data[i * 4] * 0.299 + frame.data[i * 4 + 1] * 0.587 + frame.data[i * 4 + 2] * 0.114) / 255;
    light[i] = Math.pow(luminance, 0.8);
  }
  const spread = (x: number, y: number, amount: number) => {
    if (x >= 0 && x < width && y < height) light[y * width + x] += amount;
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      const value = light[index] > 0.5 ? 1 : 0;
      const error = (light[index] - value) / 8;
      spread(x + 1, y, error);
      spread(x + 2, y, error);
      spread(x - 1, y + 1, error);
      spread(x, y + 1, error);
      spread(x + 1, y + 1, error);
      spread(x, y + 2, error);
      frame.data.set([value * 255, value * 255, value * 255, 255], index * 4);
    }
  }
  context.putImageData(frame, 0, 0);
}
