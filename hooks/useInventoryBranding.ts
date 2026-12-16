'use client';

import { useCallback, useEffect, useState } from 'react';
import { APP_NAME, LOCAL_LOGO } from '@/lib/branding';
import type { StockCardBrand } from '@/lib/stock-card-branding';

const FALLBACK: StockCardBrand = {
  name: APP_NAME,
  logoUrl: LOCAL_LOGO.light,
  source: 'system',
  departmentLabel: 'Logistics Department',
};

/** Loads system (CEO / Super Admin) or business logo + name for inventory print UI. */
export function useInventoryBranding() {
  const [brand, setBrand] = useState<StockCardBrand>(FALLBACK);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/inventory/branding');
      const data = await res.json().catch(() => null);
      if (res.ok && data?.name) {
        setBrand({
          name: String(data.name),
          logoUrl: String(data.logoUrl || LOCAL_LOGO.light),
          source: data.source === 'business' ? 'business' : 'system',
          departmentLabel: String(data.departmentLabel || 'Logistics Department'),
        });
      } else {
        setBrand(FALLBACK);
      }
    } catch {
      setBrand(FALLBACK);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { brand, loading, refresh };
}
