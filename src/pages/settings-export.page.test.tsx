import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EXPORT_FILE } from "@/constants/export.constants";
import { EntryKind } from "@/enums/vault.enum";
import { ROUTES } from "@/routes/route-paths";
import { clearUnlockedKey } from "@/services/secure-memory.service";
import { addEntry } from "@/services/vault.service";
import { fakeSecret } from "@/test/fake-secret";
import { freshIndexedDbPerTest } from "@/test/indexed-db";
import { renderUnlocked, unlockVaultForTest } from "@/test/vault-screens";
import { base64ToBytes } from "@/utils/bytes.utils";
import * as download from "@/utils/download.utils";
import { exportFileName } from "@/utils/export-file.utils";

freshIndexedDbPerTest();
beforeEach(unlockVaultForTest);
afterEach(() => {
  clearUnlockedKey();
  vi.restoreAllMocks();
});

/** Opens the file from its format alone, as another app would. */
async function openFile(text: string, password: string): Promise<unknown> {
  const file = JSON.parse(text) as Record<"salt" | "iv" | "data", string>;
  const secret = new TextEncoder().encode(password);
  const material = await crypto.subtle.importKey("raw", secret, "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: base64ToBytes(file.salt),
      iterations: EXPORT_FILE.iterations,
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );
  const iv = base64ToBytes(file.iv);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, base64ToBytes(file.data));
  return JSON.parse(new TextDecoder().decode(plain));
}

describe("Settings › Export", () => {
  it("saves every entry, readable only with the file's password", async () => {
    const secret = fakeSecret();
    const mail = await addEntry({
      kind: EntryKind.Password,
      title: "Mail",
      username: "",
      password: secret,
      url: "",
      notes: "",
    });
    const wifi = await addEntry({ kind: EntryKind.Note, title: "Wifi", body: "behind the router" });
    const save = vi.spyOn(download, "downloadText").mockImplementation(() => undefined);
    renderUnlocked(ROUTES.settingsExport);
    const user = userEvent.setup();
    expect(await screen.findByText("1 item")).toBeInTheDocument();
    expect(screen.getByText("1 note")).toBeInTheDocument();

    const button = screen.getByRole("button", { name: "Export" });
    const password = fakeSecret();
    await user.type(screen.getByLabelText("FILE PASSWORD"), password);
    expect(button).toBeDisabled();
    await user.type(screen.getByLabelText("CONFIRM FILE PASSWORD"), password);
    await user.click(button);
    await waitFor(() => {
      expect(save).toHaveBeenCalledOnce();
    });

    const [name, text] = save.mock.calls[0] ?? ["", ""];
    expect(name).toMatch(/^pivault-export-\d{4}-\d{2}-\d{2}\.pvx$/);
    expect(text).not.toContain("Mail");
    expect(await openFile(text, password)).toEqual({
      entries: expect.arrayContaining([mail, wifi]) as unknown,
    });
    await expect(openFile(text, fakeSecret())).rejects.toThrow();
    expect(await screen.findByRole("heading", { name: "Settings" })).toBeInTheDocument();
  });

  it("doesn't take a short password or two different ones", async () => {
    await addEntry({ kind: EntryKind.Note, title: "Wifi", body: "" });
    renderUnlocked(ROUTES.settingsExport);
    const user = userEvent.setup();
    await screen.findByText("1 note");
    const [first, second] = [
      screen.getByLabelText("FILE PASSWORD"),
      screen.getByLabelText("CONFIRM FILE PASSWORD"),
    ];
    const short = fakeSecret().slice(0, 8);
    await user.type(first, short);
    await user.type(second, short);
    expect(screen.getByRole("button", { name: "Export" })).toBeDisabled();
    await user.clear(second);
    await user.type(first, fakeSecret());
    await user.type(second, fakeSecret());
    expect(screen.getByRole("button", { name: "Export" })).toBeDisabled();
  });

  it("names the file by the phone's date", () => {
    expect(exportFileName(new Date(2026, 0, 5))).toBe("pivault-export-2026-01-05.pvx");
  });
});
