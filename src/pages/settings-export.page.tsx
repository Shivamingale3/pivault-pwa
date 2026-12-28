import type { SubmitEvent } from "react";
import { FormErrorBanner } from "@/components/modules/auth/form-error-banner";
import { PrimaryCta } from "@/components/modules/auth/primary-cta";
import { InfoNote, WarningBlock } from "@/components/modules/kit/info-note";
import { PasswordField } from "@/components/modules/password-link/password-field";
import { KeyValueCard } from "@/components/modules/settings/key-value-card";
import { SettingsHeader } from "@/components/modules/settings/settings-header";
import { SettingsLayout } from "@/components/modules/settings/settings-layout";
import { EXPORT_COPY } from "@/constants/export.constants";
import { SETTINGS_COPY, SYNC_COPY, countLabel } from "@/constants/settings.constants";
import { EntryKind } from "@/enums/vault.enum";
import { useExport } from "@/hooks/use-export";
import { useVault } from "@/hooks/use-vault";
import { ROUTES } from "@/routes/route-paths";

/** Settings › Export: every password and note in one encrypted file, for PiDrive to import. */
export function SettingsExportPage() {
  const { entries, unreadable } = useVault();
  const form = useExport();
  const passwords = entries.filter((entry) => entry.kind === EntryKind.Password).length;
  const onSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    void form.submit();
  };

  return (
    <SettingsLayout>
      <SettingsHeader
        title={EXPORT_COPY.title}
        backTo={ROUTES.settings}
        parent={SETTINGS_COPY.title}
      />
      <p className="text-[0.84375rem] leading-relaxed font-medium text-pretty text-muted-foreground">
        {EXPORT_COPY.intro}
      </p>
      <KeyValueCard
        label={EXPORT_COPY.whatGoes}
        rows={[
          { name: SYNC_COPY.passwords, value: countLabel(passwords, "item", "items") },
          { name: SYNC_COPY.notes, value: countLabel(entries.length - passwords, "note", "notes") },
        ]}
      />
      {unreadable > 0 && <WarningBlock>{EXPORT_COPY.unreadable(unreadable)}</WarningBlock>}
      <form onSubmit={onSubmit} noValidate className="flex flex-1 flex-col gap-4">
        <PasswordField
          id="export-password"
          label={EXPORT_COPY.password}
          placeholder={EXPORT_COPY.passwordPlaceholder}
          value={form.password}
          onChange={form.setPassword}
          disabled={form.busy}
        />
        <PasswordField
          id="export-confirm"
          label={EXPORT_COPY.confirm}
          placeholder={EXPORT_COPY.confirmPlaceholder}
          value={form.confirm}
          onChange={form.setConfirm}
          disabled={form.busy}
          match={form.match}
        />
        <InfoNote>{EXPORT_COPY.hint}</InfoNote>
        <FormErrorBanner message={form.error} />
        <div className="mt-auto flex flex-col gap-3">
          <PrimaryCta
            type="submit"
            disabled={!form.valid}
            busy={form.busy}
            busyLabel={EXPORT_COPY.busy}
          >
            {EXPORT_COPY.cta}
          </PrimaryCta>
        </div>
      </form>
    </SettingsLayout>
  );
}
