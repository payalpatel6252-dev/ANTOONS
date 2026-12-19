'use client';

import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export function PopupAdScript() {
  useEffect(() => {
    async function loadGlobalAds() {
      const { data } = await supabase
        .from('ads')
        .select('*')
        .eq('is_active', true);

      if (!data) return;

      data.forEach((ad) => {
        if (!ad.ad_code || !ad.ad_code.includes('<script')) return;
        const temp = document.createElement('div');
        temp.innerHTML = ad.ad_code;
        const scripts = temp.querySelectorAll('script');
        scripts.forEach((oldScript) => {
          const s = document.createElement('script');
          Array.from(oldScript.attributes).forEach((attr) =>
            s.setAttribute(attr.name, attr.value)
          );
          if (oldScript.textContent) {
            s.textContent = oldScript.textContent;
          }
          document.body.appendChild(s);
        });
      });
    }
    loadGlobalAds();
  }, []);

  return null;
}
