/** The file PiDrive imports. PiDrive's `PIVAULT_EXPORT` must match, so a change needs a new version. */
export const EXPORT_FILE = {
  format: "pivault-export",
  version: 1,
  iterations: 600_000,
  saltBytes: 16,
  ivBytes: 12,
} as const;

/** Longer than the account password: whoever has the file can keep guessing without a limit. */
export const EXPORT_PASSWORD_MIN = 12;

export const EXPORT_COPY = {
  title: "Export",
  rowMeta: "An encrypted file for PiDrive",
  intro:
    "Saves every password and note on this phone in one encrypted file. Only the password you choose here opens it.",
  whatGoes: "WHAT GOES IN",
  password: "FILE PASSWORD",
  passwordPlaceholder: `At least ${String(EXPORT_PASSWORD_MIN)} characters`,
  confirm: "CONFIRM FILE PASSWORD",
  confirmPlaceholder: "Type it again",
  hint: "In PiDrive, open Secrets, then Import from PiVault, and pick this file. Delete the file afterwards.",
  unreadable: (count: number) =>
    `${count === 1 ? "1 item" : `${String(count)} items`} on this phone can't be opened and won't be in the file.`,
  cta: "Export",
  busy: "Encrypting",
  done: "Export file saved.",
  failed: "Couldn't make the export file. Try again.",
} as const;
