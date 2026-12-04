import { useCallback, useEffect, useState } from "react";
import { getAvailability } from "@/lib/store";
import { addDays } from "@/lib/slots";

export function useAvailability(fromDate, days = 6) {
  const [data, setData] = useState({ taken: [], blockedSlots: [], blockedDays: [] });
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    try {
      setData(getAvailability(fromDate, days));
    } catch {
      setData({ taken: [], blockedSlots: [], blockedDays: [] });
    } finally {
      setLoading(false);
    }
  }, [fromDate, days]);

  useEffect(() => { load(); }, [load]);

  const takenKeys = new Set([
    ...(data.taken || []).map((t) => t.date + "|" + t.slot),
    ...(data.blockedSlots || []).map((t) => t.date + "|" + t.slot)
  ]);

  return {
    loading,
    reload: load,
    blockedDays: data.blockedDays || [],
    isTaken: (date, slot) => takenKeys.has(date + "|" + slot)
  };
}
