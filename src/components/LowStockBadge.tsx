/**
 * Pulsing green dot + "Low stock" indicator.
 * Uses a deterministic hash so each variant gets a stable number (1-9).
 */

function getStockLeft(seed1: number, seed2: number): number {
  const hash = ((seed1 * 7919) ^ (seed2 * 104729)) >>> 0;
  return (hash % 9) + 1;
}

export const LowStockBadge = ({ seed1, seed2 }: { seed1: number; seed2: number }) => {
  const stock = getStockLeft(seed1, seed2);
  return (
    <div className="flex items-center gap-1.5 mt-2">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
      </span>
      <span className="text-[11px] font-semibold text-muted-foreground">
        Low stock — only {stock} left
      </span>
    </div>
  );
};
