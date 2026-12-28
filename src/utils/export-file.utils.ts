import { EXPORT_FILE } from "@/constants/export.constants";
import type { VaultEntry } from "@/types/vault.types";
import { bytesToBase64 } from "@/utils/bytes.utils";

const encode = (text: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text);

/** Every entry as one JSON text, encrypted with AES-GCM under a key made from `password`. */
export async function createExportFile(entries: VaultEntry[], password: string): Promise<string> {
  const { format, version, iterations } = EXPORT_FILE;
  const salt = crypto.getRandomValues(new Uint8Array(EXPORT_FILE.saltBytes));
  const iv = crypto.getRandomValues(new Uint8Array(EXPORT_FILE.ivBytes));
  // The same letters can be typed as different bytes on another phone; NFC makes them equal.
  const secret = encode(password.normalize("NFC"));
  const material = await crypto.subtle.importKey("raw", secret, "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"],
  );
  const plain = encode(JSON.stringify({ entries }));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain);
  return JSON.stringify({
    format,
    version,
    iterations,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    data: bytesToBase64(new Uint8Array(data)),
  });
}

/** "pivault-export-2026-12-28.pvx", by the phone's own date. */
export function exportFileName(now: Date): string {
  const part = (value: number): string => String(value).padStart(2, "0");
  return `pivault-export-${String(now.getFullYear())}-${part(now.getMonth() + 1)}-${part(now.getDate())}.pvx`;
}
