// Typings for the libheif-js package (it ships without .d.ts files).
// Place this file in src/types/ so that TypeScript picks it up.
declare module 'libheif-js/wasm-bundle' {
  interface HeifImage {
    get_width(): number;
    get_height(): number;
    display(
      imageData: ImageData,
      callback: (data: ImageData | null) => void,
    ): void;
  }
  export class HeifDecoder {
    decode(data: Uint8Array | ArrayBuffer): HeifImage[];
  }
  const libheif: { HeifDecoder: typeof HeifDecoder };
  export default libheif;
}