import { toPng } from "html-to-image";
import {
  A4_ARTBOARD_HEIGHT,
  A4_ARTBOARD_WIDTH,
  A4_EXPORT_PIXEL_RATIO,
} from "./a4";

export async function exportFlyerArtboardToPng(node: HTMLElement): Promise<Blob> {
  const dataUrl = await toPng(node, {
    width: A4_ARTBOARD_WIDTH,
    height: A4_ARTBOARD_HEIGHT,
    pixelRatio: A4_EXPORT_PIXEL_RATIO,
    backgroundColor: "#ffffff",
    cacheBust: true,
    skipFonts: false,
  });
  const res = await fetch(dataUrl);
  return res.blob();
}
