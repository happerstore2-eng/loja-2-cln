import { useEffect, useState } from 'react';
import { Clock, Pause } from 'lucide-react';
import { useCheckoutRotation } from '@/stores/checkoutRotationStore';
import { supabase } from '@/integrations/supabase/client';
import { invalidateLuxuryCheckoutCache } from '@/lib/luxuryCheckout';
import { toast } from 'sonner';

const PWD_KEY = 'checkout-admin-pwd';

/**
 * Small header ticker that shows the current rotation state and, when in auto
 * mode, triggers the next checkout activation once the interval elapses.
 * Runs everywhere the admin layout is mounted so rotation happens even if the
 * user is on a different admin tab.
 */
export function CheckoutRotationTicker() {
  const { mode, intervalMinutes, order, lastSwitchAt, markSwitched } = useCheckoutRotation();
  const [now, setNow] = useState(() => Date.now());
  const [rotating, setRotating] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (mode !== 'auto' || order.length < 2 || rotating) return;
    const last = lastSwitchAt ?? now;
    const dueAt = last + intervalMinutes * 60 * 1000;
    if (now < dueAt) return;

    const pwd = sessionStorage.getItem(PWD_KEY);
    if (!pwd) return; // no admin session available in this tab

    const currentIdx = order.findIndex((id) => id === (window as any).__panthariActiveCheckoutId);
    const nextId = order[(currentIdx + 1) % order.length];

    setRotating(true);
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke('checkout-admin', {
          body: { action: 'activate', id: nextId },
          headers: { 'x-admin-password': pwd },
        });
        if (error || (data as any)?.error) throw new Error((data as any)?.error || 'switch failed');
        invalidateLuxuryCheckoutCache();
        markSwitched();
        toast.success('Checkout rotacionado');
      } catch (e) {
        toast.error('Falha ao rotacionar checkout');
      } finally {
        setRotating(false);
      }
    })();
  }, [now, mode, intervalMinutes, order, lastSwitchAt, rotating, markSwitched]);

  if (mode === 'manual') {
    return (
      <div className="hidden md:flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <Pause className="w-3 h-3" />
        <span>Rotação manual</span>
      </div>
    );
  }

  const last = lastSwitchAt ?? now;
  const remainingMs = Math.max(0, last + intervalMinutes * 60 * 1000 - now);
  const mm = Math.floor(remainingMs / 60000);
  const ss = Math.floor((remainingMs % 60000) / 1000);

  return (
    <div className="hidden md:flex items-center gap-1.5 text-[11px] text-emerald-600 font-mono">
      <Clock className="w-3 h-3" />
      <span>
        Auto · próximo em {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
      </span>
    </div>
  );
}
