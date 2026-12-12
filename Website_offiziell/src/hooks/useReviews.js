import { useEffect, useState } from "react";
import { reviewsStore } from "@/lib/store";

export function useReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    try {
      const list = reviewsStore.all();
      if (active) setReviews([...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
    } catch {
      // keep empty on error
    } finally {
      if (active) setLoading(false);
    }
    return () => {
      active = false;
    };
  }, []);

  return { reviews, loading };
}
