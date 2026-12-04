import { createContext, useContext, useState, useEffect } from "react";
import { servicesStore } from "@/lib/store";
import { SERVICES } from "@/lib/services";

const ServicesContext = createContext();

function sortServices(list) {
  return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function ServicesProvider({ children }) {
  const [services, setServices] = useState(() => sortServices(servicesStore.all().length ? servicesStore.all() : SERVICES));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    try {
      const list = servicesStore.all();
      if (active && list.length) setServices(sortServices(list));
    } catch {
      // keep defaults on error
    } finally {
      if (active) setLoading(false);
    }
    return () => {
      active = false;
    };
  }, []);

  function updateService(id, data) {
    const saved = servicesStore.update(id, data);
    setServices((prev) => sortServices(prev.map((s) => (s.id === id ? { ...s, ...saved } : s))));
    return saved;
  }

  function addService(data) {
    const maxOrder = Math.max(0, ...servicesStore.all().map((s) => s.order ?? 0));
    const created = servicesStore.create({ icon: "wrench", desc: "", price_from: "", price_note: "", hourly: 0, order: maxOrder + 1, ...data });
    setServices((prev) => sortServices([...prev, created]));
    return created;
  }

  function removeService(id) {
    servicesStore.remove(id);
    setServices((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <ServicesContext.Provider value={{ services, loading, updateService, addService, removeService }}>
      {children}
    </ServicesContext.Provider>
  );
}

export function useServices() {
  const ctx = useContext(ServicesContext);
  if (!ctx) {
    throw new Error("useServices must be used within ServicesProvider");
  }
  return ctx;
}
