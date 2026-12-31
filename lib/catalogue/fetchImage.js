// Server only. Downloads an image from a source that permits reuse, without letting the address reach private networks.
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export function isPrivateAddress(ip) {
  if (ip.includes(":")) {
    const v = ip.toLowerCase();
    return !/^[23]/.test(v); // only global unicast
  }
  const [a, b] = ip.split(".").map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254)
    || (a === 172 && b >= 16 && b <= 31) || (a === 192 && (b === 168 || b === 0)) || (a === 198 && (b === 18 || b === 19));
}

export function sniffImage(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return { type: "image/jpeg", ext: "jpg" };
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return { type: "image/png", ext: "png" };
  const text = (from, to) => String.fromCharCode(...bytes.subarray(from, to));
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return { type: "image/webp", ext: "webp" };
  if (text(4, 12) === "ftypavif") return { type: "image/avif", ext: "avif" };
  return null;
}

export async function fetchImage(address, max = 8 * 1024 * 1024) {
  const url = new URL(address);
  if (url.protocol !== "https:" || url.port || url.username) throw new Error("Image address must be a plain https:// link");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (addresses.some((a) => isPrivateAddress(a.address))) throw new Error("Image address is not public");
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Image download failed (${response.status})`);
  if (Number(response.headers.get("content-length")) > max) throw new Error("Image is larger than 8 MB");
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > max) throw new Error("Image is larger than 8 MB");
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  const kind = sniffImage(bytes);
  if (!kind) throw new Error("The address did not return a JPG, PNG, WebP or AVIF image");
  return { bytes, ...kind };
}

// resize and convert to WebP when sharp (installed with Next.js) is available, otherwise keep the original
export async function optimise(image) {
  try {
    const { default: sharp } = await import("sharp");
    const out = await sharp(image.bytes).rotate().resize(2000, 2000, { fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    return { bytes: out.data, type: "image/webp", ext: "webp", width: out.info.width, height: out.info.height };
  } catch {
    return { ...image, width: null, height: null };
  }
}
