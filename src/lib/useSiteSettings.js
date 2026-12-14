import { useEffect, useState } from "react";
import { useMatch } from "@tanstack/react-router";
import { getSiteSettings } from "@/lib/portal-fns";
import { defaultSettings } from "@/lib/content";

function merge(record) {
  if (!record) return defaultSettings;
  return {
    ...defaultSettings,
    ...Object.fromEntries(Object.entries(record).filter(([, value]) => value !== null && value !== undefined)),
    address: record.address ?? defaultSettings.address,
    hours: record.hours ?? defaultSettings.hours,
    social: { ...defaultSettings.social, ...(record.social ?? {}) },
  };
}

// Company information shown across the public site. It is edited from the
// operations dashboard (Settings) and falls back to the defaults in content.js.
// On public pages the /_site route loads it on the server, so the first paint
// already shows the saved details. Elsewhere it is fetched after mount.
export function useSiteSettings() {
  const siteMatch = useMatch({ from: "/_site", shouldThrow: false });
  const loaded = siteMatch?.loaderData;
  const [fetched, setFetched] = useState(null);

  useEffect(() => {
    if (loaded !== undefined) return undefined;
    let active = true;
    getSiteSettings()
      .then((record) => {
        if (active && record) setFetched(record);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [loaded]);

  return merge(loaded !== undefined ? loaded : fetched);
}
