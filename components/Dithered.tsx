"use client";

import { useCallback } from "react";
import { drawDithered, loadImage, smallest } from "@/lib/media";
import type { Picture } from "@/app/content";

type Props = { picture: Picture; width: number; height: number; sizes: string; children?: React.ReactNode };

export function Dithered({ picture, width, height, sizes, children }: Props) {
  const src = smallest(picture);
  const draw = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      if (canvas) loadImage(src).then((image) => drawDithered(canvas, image, width, height), () => {});
    },
    [src, width, height],
  );
  return (
    <span className="dithered" style={{ aspectRatio: `${width} / ${height}` }}>
      <canvas ref={draw} aria-hidden="true" />
      <img src={src} srcSet={picture.srcSet} sizes={sizes} alt="" />
      {children}
    </span>
  );
}
