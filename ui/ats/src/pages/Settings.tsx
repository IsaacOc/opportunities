import { useState } from "react";
import { BRAND } from "@design/brand";
import { api } from "../api";
import { logout } from "../auth";
import { errorText } from "../format";
import { PageHeader, useToast } from "../components/ui";

const ZONES = ["Africa/Nairobi", "Africa/Kampala", "Africa/Dar_es_Salaam", "Africa/Kigali", "Africa/Lagos", "Africa/Accra", "Africa/Johannesburg", "Africa/Cairo", "UTC"];

export function Settings({ onSignedOut }: { onSignedOut: () => void }) {
  const [tz, setTz] = useState(() => {
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return ZONES.includes(local) ? local : "Africa/Nairobi";
  });
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const saveHours = async () => {
    setBusy(true);
    try {
      const rules = [1, 2, 3, 4, 5].flatMap((weekday) => [
        { weekday, start: "09:00", end: "12:00" },
        { weekday, start: "14:00", end: "17:00" },
      ]);
      await api.setAvailability({ timezone: tz, rules });
      toast("Interview hours saved: weekdays 9 to 12 and 2 to 5.");
    } catch (e) {
      toast(errorText(e), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Settings" />
      <section className="panel" aria-labelledby="hours-h">
        <h2 id="hours-h" className="text-xl">
          Interview hours
        </h2>
        <p className="mt-1 text-secondary">Candidates can only book inside these hours.</p>
        <div className="mt-4 max-w-sm">
          <label htmlFor="tz" className="field-label">
            Your time zone
          </label>
          <select id="tz" className="input-field" value={tz} onChange={(e) => setTz(e.target.value)}>
            {ZONES.map((z) => (
              <option key={z} value={z}>
                {z.replace("Africa/", "").replace("_", " ")}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn-primary mt-5" onClick={() => void saveHours()} disabled={busy} aria-busy={busy || undefined}>
          {busy ? "Saving…" : "Use weekdays, 9 to 12 and 2 to 5"}
        </button>
      </section>

      <section className="panel mt-6" aria-labelledby="acct-h">
        <h2 id="acct-h" className="text-xl">
          Account
        </h2>
        <p className="mt-1 text-secondary">You use the same account on {BRAND.name} and {BRAND.hireName}.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            className="btn-secondary"
            onClick={() =>
              void logout()
                .catch(() => undefined)
                .finally(onSignedOut)
            }
          >
            Sign out
          </button>
          <a href="/" className="btn-ghost">
            Back to {BRAND.name}
          </a>
        </div>
      </section>
    </>
  );
}
