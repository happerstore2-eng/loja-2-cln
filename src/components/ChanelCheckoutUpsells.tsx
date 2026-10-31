import { Check, Gift, Plus, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CHANEL_CHECKOUT_UPSELLS } from '@/lib/chanelCheckoutUpsells';
import { formatPrice } from '@/lib/currency';
import { useLocaleStore } from '@/stores/localeStore';
import { cn } from '@/lib/utils';

export function ChanelCheckoutUpsells({ selected, onToggle }: { selected: string[]; onToggle: (key: string) => void }) {
  const currency = useLocaleStore((s) => s.currency);
  return (
    <div className="mt-3 space-y-2" data-no-translate>
      {CHANEL_CHECKOUT_UPSELLS.map((offer) => {
        const added = selected.includes(offer.key);
        const Icon = offer.icon === 'gift' ? Gift : ShieldCheck;
        return (
          <Button key={offer.key} variant="outline" aria-pressed={added} onClick={() => onToggle(offer.key)}
            className={cn('h-auto w-full justify-start gap-3 rounded-lg px-3 py-3 text-left whitespace-normal', added && 'border-checkout-soft bg-secondary')}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-checkout-soft"><Icon className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{offer.title}</span>
              <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
                {offer.compareAt && <del className="text-muted-foreground">{formatPrice(offer.compareAt, currency)}</del>}
                <strong className="text-foreground">{formatPrice(offer.price, currency)}</strong>
              </span>
            </span>
            <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border', added && 'bg-checkout-soft text-primary-foreground border-checkout-soft')}>
              {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            </span>
          </Button>
        );
      })}
    </div>
  );
}