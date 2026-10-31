import { Check, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CHANEL_CHECKOUT_UPSELLS } from '@/lib/chanelCheckoutUpsells';
import { formatPrice } from '@/lib/currency';
import { useLocaleStore } from '@/stores/localeStore';
import { cn } from '@/lib/utils';

export function ChanelCheckoutUpsells({ selected, onToggle }: { selected: string[]; onToggle: (key: string) => void }) {
  const currency = useLocaleStore((s) => s.currency);
  return (
    <div className="mt-3 grid grid-cols-2 gap-2.5" data-no-translate>
      {CHANEL_CHECKOUT_UPSELLS.map((offer) => {
        const added = selected.includes(offer.key);
        return (
          <Button key={offer.key} variant="outline" aria-pressed={added} onClick={() => onToggle(offer.key)}
            className={cn('relative h-auto min-w-0 w-full flex-col items-stretch justify-start gap-0 overflow-hidden rounded-lg border-border bg-card p-0 text-left whitespace-normal hover:bg-secondary', added && 'border-checkout-soft ring-1 ring-checkout-soft')}>
            <span className="block aspect-[4/3] w-full overflow-hidden bg-card">
              <img src={offer.image} alt={offer.title} className="h-full w-full object-contain" />
            </span>
            <span className="block min-w-0 border-t border-border px-3 py-3">
              <span className="block min-h-9 text-xs font-semibold leading-[18px] sm:text-sm">{offer.title}</span>
              <span className="mt-1 flex min-h-6 flex-wrap items-baseline gap-2 text-xs">
                {offer.compareAt && <del className="text-muted-foreground">{formatPrice(offer.compareAt, currency)}</del>}
                <strong className="text-sm text-foreground">{formatPrice(offer.price, currency)}</strong>
              </span>
            </span>
            <span className={cn('absolute right-2 top-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground', added && 'bg-checkout-soft text-primary-foreground border-checkout-soft')}>
              {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            </span>
          </Button>
        );
      })}
    </div>
  );
}