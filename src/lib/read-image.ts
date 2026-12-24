import type { ImageAttachment } from "@/lib/types";

/** Checks a picked file is an image under 5 MB and reads it for the demo. Rejects with a message to show. */
export function readImageFile(file: File): Promise<ImageAttachment> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Choose an image file."));
    if (file.size > 5 * 1024 * 1024) return reject(new Error("Choose an image smaller than 5 MB."));
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return reject(new Error("The image could not be read."));
      resolve({
        id: globalThis.crypto?.randomUUID?.() ?? `image-${Date.now()}`,
        name: file.name,
        mimeType: file.type,
        dataUrl: reader.result,
      });
    };
    reader.onerror = () => reject(new Error("The image could not be read."));
    reader.readAsDataURL(file);
  });
}
