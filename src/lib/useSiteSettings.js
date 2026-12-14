import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { defaultSettings } from "@/lib/content";

// Company information shown across the public site. It is edited from the
// operations dashboard (Settings) and falls back to the defaults in content.js.
export function useSiteSettings() {
  const [settings, setSettings] = useState(defaultSettings);

  useEffect(() => {
    let active = true;
    base44.entities.AppSettings.list("-created_date", 1)
      .then((records) => {
        const record = Array.isArray(records) ? records[0] : records?.items?.[0];
        if (active && record) {
          setSettings({
            ...defaultSettings,
            ...Object.fromEntries(Object.entries(record).filter(([, value]) => value !== null && value !== undefined)),
            address: record.address ?? defaultSettings.address,
            hours: record.hours ?? defaultSettings.hours,
            social: { ...defaultSettings.social, ...(record.social ?? {}) },
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return settings;
}