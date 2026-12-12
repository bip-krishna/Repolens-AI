export const reelFrameWidth = 800;
export const reelFrameHeight = 450;

const frameCount = 240;
const columns = 4;
const framesPerSheet = 8;
const sheetCount = Math.ceil(frameCount / framesPerSheet);

export function createReelFrames(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const decoded = new Map<number, ImageBitmap>();
  const loading = new Map<number, AbortController>();
  let target = 0;
  let painted = -1;

  const paint = () => {
    const sheet = decoded.get(Math.floor(target / framesPerSheet));
    if (!sheet || painted === target) return;

    const tile = target % framesPerSheet;
    context.drawImage(
      sheet,
      (tile % columns) * reelFrameWidth,
      Math.floor(tile / columns) * reelFrameHeight,
      reelFrameWidth,
      reelFrameHeight,
      0,
      0,
      reelFrameWidth,
      reelFrameHeight,
    );
    painted = target;
    canvas.dataset.frame = String(painted);
  };

  async function loadSheet(index: number) {
    if (decoded.has(index) || loading.has(index)) return;
    const request = new AbortController();
    loading.set(index, request);

    try {
      const filename = String(index + 1).padStart(2, "0");
      const response = await fetch(`/repolens/reel-frames/${filename}.webp`, { signal: request.signal });
      if (!response.ok) return;

      const sheet = await createImageBitmap(await response.blob());
      if (request.signal.aborted) {
        sheet.close();
        return;
      }

      decoded.set(index, sheet);
      paint();
    } catch {
      // Keep the poster or last painted frame during a failed or cancelled load.
    } finally {
      if (loading.get(index) === request) loading.delete(index);
    }
  }

  return {
    show(progress: number) {
      const next = Math.round(Math.max(0, Math.min(1, progress)) * (frameCount - 1));
      if (next === target && (painted === target || loading.has(Math.floor(target / framesPerSheet)))) return;

      const direction = next >= target ? 1 : -1;
      target = next;
      const current = Math.floor(target / framesPerSheet);
      const nearby = [current, current + direction, current - direction].filter(index => index >= 0 && index < sheetCount);

      // Keep neighboring sheets ready for either scroll direction without decoding the entire reel.
      for (const [index, sheet] of decoded) {
        if (nearby.includes(index)) continue;
        sheet.close();
        decoded.delete(index);
      }
      for (const [index, request] of loading) {
        if (nearby.includes(index)) continue;
        request.abort();
        loading.delete(index);
      }

      paint();
      for (const index of nearby) void loadSheet(index);
    },
    dispose() {
      for (const request of loading.values()) request.abort();
      for (const sheet of decoded.values()) sheet.close();
      loading.clear();
      decoded.clear();
      context.clearRect(0, 0, reelFrameWidth, reelFrameHeight);
      delete canvas.dataset.frame;
    },
  };
}
