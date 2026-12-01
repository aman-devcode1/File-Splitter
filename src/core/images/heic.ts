/**
 * HEIC / HEIF photos cannot be drawn on a canvas in most browsers, so the image cuts
 * cannot read them directly. This turns a HEIC file into a PNG File first.
 * After that, the same image cuts (diagonal, horizontal, vertical) run on the PNG.
 * The decoder is loaded only when a HEIC file is actually used.
 */

const HEIC_NAME = /\.(heic|heif)$/i;

export function isHeic(file: File): boolean {
  return HEIC_NAME.test(file.name) || file.type === 'image/heic' || file.type === 'image/heif';
}

/** Returns the file unchanged for normal images. Returns a PNG File for HEIC/HEIF. */
export async function prepareImage(file: File): Promise<File> {
  if (!isHeic(file)) return file;

  const { default: libheif } = await import('libheif-js/wasm-bundle');
  const decoder = new libheif.HeifDecoder();
  const images = decoder.decode(new Uint8Array(await file.arrayBuffer()));
  if (!images || images.length === 0) {
    throw new Error('This HEIC file could not be read.');
  }

  const image = images[0];
  const width: number = image.get_width();
  const height: number = image.get_height();
  if (!width || !height) {
    throw new Error('This HEIC file has no picture data.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available in this browser.');

  const pixels = ctx.createImageData(width, height);
  await new Promise<void>((resolve, reject) => {
    image.display(pixels, (out: unknown) => {
      if (out) resolve();
      else reject(new Error('This HEIC file could not be decoded.'));
    });
  });
  ctx.putImageData(pixels, 0, 0);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('PNG conversion failed.'))),
      'image/png',
    );
  });

  // Parts will be named .png, because the cut pictures are PNG files now.
  return new File([blob], file.name.replace(HEIC_NAME, '.png'), { type: 'image/png' });
}