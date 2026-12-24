/** Reads the text off pictures, on this machine: nothing is sent anywhere. */
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { createWorker } from "tesseract.js";

const langPath = join(
  dirname(createRequire(import.meta.url).resolve("@tesseract.js-data/eng/package.json")),
  "4.0.0_best_int",
);

/**
 * Each image is { data, width, height }. Gives back { text, aside } for each,
 * where aside is the picture without its left edge. A picture that can't be
 * opened comes back empty.
 *
 * tilt turns the pictures about half a degree first. Every letter then lands on
 * different pixels, so a chance misreading rarely comes out the same twice.
 */
export const readImages = async (images, { tilt = false, workers = 3 } = {}) => {
  const out = images.map(() => ({ text: "", aside: "" }));
  let next = 0;

  const work = async () => {
    // Without an errorHandler, one bad picture would end the whole run
    const options = { langPath, gzip: true, cacheMethod: "none", errorHandler: () => {} };
    const worker = await createWorker("eng", 1, options);
    const turn = tilt ? { rotateRadians: 0.01 } : {};
    const read = async (data, area) => (await worker.recognize(data, { ...turn, ...area })).data.text;
    try {
      while (next < images.length) {
        const i = next++;
        const { data, width, height } = images[i];
        try {
          out[i].text = await read(data);
          // Only DraftKings puts a face beside each leg, which gets in the way
          if (/pick parlay/i.test(out[i].text)) {
            const rectangle = { left: Math.round(width * 0.225), top: 0, width: Math.round(width * 0.5), height };
            out[i].aside = await read(data, { rectangle });
          }
        } catch {
          // Stays empty
        }
      }
    } finally {
      await worker.terminate();
    }
  };

  await Promise.all(Array.from({ length: Math.min(workers, images.length) }, work));
  return out;
};
