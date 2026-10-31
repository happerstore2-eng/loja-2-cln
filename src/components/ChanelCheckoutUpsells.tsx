import { Check, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CHANEL_CHECKOUT_UPSELLS } from '@/lib/chanelCheckoutUpsells';
import { formatPrice } from '@/lib/currency';
import { useLocaleStore } from '@/stores/localeStore';
import { cn } from '@/lib/utils';

export function ChanelCheckoutUpsells({ selected, onToggle }: { selected: string[]; onToggle: (key: string) => void }) {
  const currency = useLocaleStore((s) => s.currency);
  return (
    <div className="mt-2 grid grid-cols-2 gap-2" data-no-translate>
      {CHANEL_CHECKOUT_UPSELLS.map((offer) => {
        const added = selected.includes(offer.key);
        return (
          <Button key={offer.key} variant="outline" aria-pressed={added} onClick={() => onToggle(offer.key)}
            className={cn('relative h-auto min-w-0 w-full flex-col items-stretch justify-start gap-0 overflow-hidden rounded-lg border-border bg-card p-0 text-left whitespace-normal hover:bg-secondary', added && 'border-checkout-soft ring-1 ring-checkout-soft')}>
            <span className="block h-20 w-full overflow-hidden bg-card sm:h-24">
              <img src={offer.image} alt={offer.title} className="h-full w-full object-contain" />
            </span>
            <span className="block min-w-0 border-t border-border px-2.5 py-2">
              <span className="block min-h-8 text-[11px] font-semibold leading-4 sm:text-xs">{offer.title}</span>
              <span className="mt-0.5 flex min-h-5 flex-wrap items-baseline gap-1.5 text-[11px]">
                {offer.compareAt && <del className="text-muted-foreground">{formatPrice(offer.compareAt, currency)}</del>}
                <strong className="text-xs text-foreground">{formatPrice(offer.price, currency)}</strong>
              </span>
              {offer.description && <span className="mt-1 block text-[10px] font-normal leading-3.5 text-muted-foreground">{offer.description}</span>}
            </span>
            <span className={cn('absolute right-1.5 top-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground', added && 'bg-checkout-soft text-primary-foreground border-checkout-soft')}>
              {added ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
            </span>
          </Button>
        );
      })}
    </div>
  );
}