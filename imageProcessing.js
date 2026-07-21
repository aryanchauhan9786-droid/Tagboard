import { removeBackground } from "@imgly/background-removal";
import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Composites a transparent-background image onto a plain white canvas,
 * mimicking a studio product shot. Runs entirely in the browser — no
 * server, no API key, no cost.
 */
async function compositeOnWhite(blob, maxDim = 1000) {
  const bitmap = await createImageBitmap(blob);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
}

/** Free path: runs a small on-device segmentation model. No API key needed. */
async function removeBackgroundFree(file) {
  const cutout = await removeBackground(file); // returns a transparent PNG Blob
  return compositeOnWhite(cutout);
}

/**
 * Fallback path: sends the image to Gemini and asks it to describe how to
 * re-shoot it as a clean product photo, or (on models that support image
 * output) return a generated image directly.
 *
 * Requires VITE_GEMINI_API_KEY (free tier from https://aistudio.google.com/apikey).
 * NOTE: check Google AI Studio for the current model name that supports image
 * output — this changes over time, so verify before shipping to production.
 */
async function removeBackgroundGemini(file) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error("No Gemini API key configured (VITE_GEMINI_API_KEY).");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" }); // verify current image-capable model name

  const base64 = await fileToBase64(file);
  const result = await model.generateContent([
    {
      inlineData: { data: base64, mimeType: file.type },
    },
    {
      text:
        "Generate this clothing item as a clean e-commerce product photo: isolated, centered, lying flat, on a pure white background, studio lighting, no shadows on the fabric.",
    },
  ]);

  const parts = result.response.candidates?.[0]?.content?.parts || [];
  const imagePart = parts.find((p) => p.inlineData);
  if (!imagePart) throw new Error("Gemini did not return an image for this request.");

  const bytes = atob(imagePart.inlineData.data);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
  return new Blob([arr], { type: imagePart.inlineData.mimeType || "image/png" });
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Public entry point. Tries the free, keyless method first (fast, private,
 * $0). Falls back to Gemini only if the free method throws — e.g. on a
 * device that can't run the on-device model.
 */
export async function toProductShot(file) {
  try {
    const blob = await removeBackgroundFree(file);
    return { blob, source: "free" };
  } catch (freeError) {
    try {
      const blob = await removeBackgroundGemini(file);
      return { blob, source: "gemini" };
    } catch (geminiError) {
      throw new Error(
        `Both processing paths failed. Free: ${freeError.message}. Gemini: ${geminiError.message}`
      );
    }
  }
}
