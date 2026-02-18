
import { LiquidityPool } from "@/types";
import PoolRow from "./PoolRow";

interface PoolSectionProps {
  title?: string;
  pools: LiquidityPool[];
  referencePricePool?: LiquidityPool;
  bit20Pools: string[];
}

export default function PoolSection({ 
  title,
  pools,
  referencePricePool,
  bit20Pools
}: PoolSectionProps) {
  if (pools.length === 0) return null;

  return (
    <div className="pool-card card-glow overflow-hidden mb-6 last:mb-0 dark:bg-card/80">
      {title && (
        <div className="pool-card-header">
          <h3 className="text-lg font-semibold p-4 dark:text-white flex items-center">
            <span className="inline-block w-2 h-2 rounded-full bg-bitshares-primary mr-2"></span>
            {title}
          </h3>
        </div>
      )}
      
      <div className="grid grid-cols-12 px-4 py-3 bg-accent/50 dark:bg-accent/10 font-medium text-sm text-muted-foreground dark:text-gray-200 border-b border-border">
        <div className="col-span-4">Pool</div>
        <div className="col-span-2">Price</div>
        <div className="col-span-3">Asset A</div>
        <div className="col-span-3">Asset B</div>
      </div>
      
      <div className="divide-y divide-border/50 dark:divide-border/30">
        {pools.map((pool) => (
          <PoolRow 
            key={pool.id}
            pool={pool}
            referencePool={referencePricePool}
            isBit20Pool={bit20Pools.includes(pool.id.split('.')[2])}
          />
        ))}
      </div>
    </div>
  );
}
