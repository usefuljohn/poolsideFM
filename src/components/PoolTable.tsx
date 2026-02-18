import { useState, useMemo } from "react";
import { LiquidityPool } from "@/types";
import PoolRow from "./PoolRow";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface PoolTableProps {
  pools: LiquidityPool[] | null;
  loading: boolean;
  showUsdValue?: boolean;
  referencePricePool?: LiquidityPool;
  bit20Pools?: string[];
}

export default function PoolTable({ 
  pools, 
  loading, 
  showUsdValue = true, 
  referencePricePool,
  bit20Pools = []
}: PoolTableProps) {
  const [showApy, setShowApy] = useState(false);

  // Memoize reference pool lookup - computed once instead of per row
  const referencePool = useMemo(() => {
    return pools?.find(p => p.id === "1.19.48");
  }, [pools]);

  // Memoize bit20 pool set for O(1) lookups
  const bit20PoolSet = useMemo(() => new Set(bit20Pools), [bit20Pools]);

  return (
    <div className="rounded-lg beetify-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Switch
            id="apy-toggle"
            checked={showApy}
            onCheckedChange={setShowApy}
            className="data-[state=checked]:bg-primary"
          />
          <Label htmlFor="apy-toggle" className="text-sm text-muted-foreground cursor-pointer">
            Show Est. APY
          </Label>
        </div>
      </div>
      <div className={`grid px-4 py-3 bg-accent/50 font-medium text-sm text-muted-foreground dark:text-gray-200 ${showApy ? 'grid-cols-12' : 'grid-cols-10'}`}>
        <div className={showApy ? "col-span-3" : "col-span-4"}>Pool</div>
        {showUsdValue && <div className="col-span-2">Price</div>}
        {showApy && <div className="col-span-2">Est. APY</div>}
        <div className={showApy ? "col-span-2" : "col-span-2"}>Asset A</div>
        <div className={showApy ? "col-span-3" : "col-span-2"}>Asset B</div>
      </div>
      
      {loading && (
        <>
          {Array(5).fill(0).map((_, index) => (
            <div key={index} className={`grid px-4 py-4 border-b gap-4 ${showApy ? 'grid-cols-12' : 'grid-cols-10'}`}>
              <div className={`${showApy ? 'col-span-3' : 'col-span-4'} flex items-center gap-2`}>
                <Skeleton className="h-8 w-16 rounded-full" />
                <Skeleton className="h-5 w-20" />
              </div>
              {showUsdValue && (
                <div className="col-span-2">
                  <Skeleton className="h-5 w-20" />
                </div>
              )}
              {showApy && (
                <div className="col-span-2">
                  <Skeleton className="h-5 w-16" />
                </div>
              )}
              <div className="col-span-2">
                <Skeleton className="h-5 w-20" />
              </div>
              <div className={showApy ? "col-span-3" : "col-span-2"}>
                <Skeleton className="h-5 w-24" />
              </div>
            </div>
          ))}
        </>
      )}
      
      {!loading && pools && pools.length > 0 ? (
        pools.map((pool) => (
          <PoolRow 
            key={pool.id}
            pool={pool}
            referencePool={referencePool}
            showUsdValue={showUsdValue}
            isBit20Pool={bit20PoolSet.has(pool.id.split('.')[2])}
            showApy={showApy}
          />
        ))
      ) : !loading && (
        <div className="px-4 py-8 text-center text-muted-foreground dark:text-gray-400">
          No pools found
        </div>
      )}
    </div>
  );
}
