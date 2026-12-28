import { useState } from "react";
import { toast } from "sonner";
import { EXPORT_COPY, EXPORT_PASSWORD_MIN } from "@/constants/export.constants";
import { useBack } from "@/hooks/use-back";
import { useVault } from "@/hooks/use-vault";
import type { FieldMatch } from "@/interfaces/password.interface";
import { ROUTES } from "@/routes/route-paths";
import { downloadText } from "@/utils/download.utils";
import { createExportFile, exportFileName } from "@/utils/export-file.utils";

/** Export: a password typed twice, then every entry encrypted with it and saved as a file. */
export function useExport() {
  const back = useBack();
  const { status, entries } = useVault();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const same = confirm === password;
  const match: FieldMatch =
    confirm === "" ? "idle" : same ? "match" : password.startsWith(confirm) ? "idle" : "mismatch";
  const valid =
    status === "ready" && entries.length > 0 && password.length >= EXPORT_PASSWORD_MIN && same;

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      downloadText(exportFileName(new Date()), await createExportFile(entries, password));
      toast.success(EXPORT_COPY.done);
      back(ROUTES.settings);
    } catch {
      setError(EXPORT_COPY.failed);
      setBusy(false);
    }
  };

  return { password, setPassword, confirm, setConfirm, match, valid, busy, error, submit };
}
