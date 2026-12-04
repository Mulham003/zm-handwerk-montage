import { createContext, useContext, useState, useEffect } from "react";
import { siteContentStore } from "@/lib/store";
import { SITE_DEFAULTS } from "@/lib/siteDefaults";

const SiteContentContext = createContext();

// Alte Standardnummer (vor 12/2026) → wird in bestehenden Browsern einmalig ersetzt.
const LEGACY_PHONE = "0176 49662096";
const PHONE_MIGRATION_KEY = "zmhw_phone_migrated_v1";

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState(SITE_DEFAULTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    try {
      const list = siteContentStore.all();
      if (active && list.length > 0) {
        let item = list[0];
        // Einmalige Migration: alte Standardnummer automatisch ersetzen.
        try {
          if (!localStorage.getItem(PHONE_MIGRATION_KEY)) {
            if (String(item.phone || "").trim() === LEGACY_PHONE) {
              item = siteContentStore.update(item.id, { ...item, phone: SITE_DEFAULTS.phone });
            }
            localStorage.setItem(PHONE_MIGRATION_KEY, "1");
          }
        } catch {
          // Migration ist optional – bei Fehlern normale Daten verwenden.
        }
        setContent({ ...SITE_DEFAULTS, ...item });
      }
    } catch {
      // keep defaults on error
    } finally {
      if (active) setLoading(false);
    }
    return () => {
      active = false;
    };
  }, []);

  async function save(updates) {
    const merged = { ...content, ...updates };
    const list = siteContentStore.all();
    let saved;
    if (list.length > 0) {
      saved = siteContentStore.update(list[0].id, merged);
    } else {
      saved = siteContentStore.create(merged);
    }
    setContent({ ...SITE_DEFAULTS, ...saved });
    return saved;
  }

  return (
    <SiteContentContext.Provider value={{ content, loading, save }}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error("useSiteContent must be used within SiteContentProvider");
  }
  return ctx;
}
