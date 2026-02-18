import { useMemo } from "react";
import { LiquidityPool } from "@/types";
import bitsharesApi from "@/lib/bitsharesApi";
import { useIsMobile } from "@/hooks/use-mobile";

interface StakedBtsCounterProps {
  pools: LiquidityPool[] | null;
}

export default function StakedBtsCounter({ pools }: StakedBtsCounterProps) {
  const isMobile = useIsMobile();

  // Memoize the total staked calculation
  const totalStaked = useMemo(() => {
    if (!pools) return 0;
    const stakedBts = pools.reduce((total, pool) => {
      const actualAmount = pool.assetA.amount / Math.pow(10, pool.assetA.precision);
      return total + actualAmount;
    }, 0);
    return stakedBts / 1_000_000;
  }, [pools]);

  // Memoize the TVL calculation
  const totalValueLocked = useMemo(() => {
    if (!pools) return 0;
    
    const referencePool = pools.find(p => p.id === "1.19.48");
    if (!referencePool) return 0;
    
    const referencePrice = (referencePool.assetA.amount / Math.pow(10, referencePool.assetA.precision)) / 
                          (referencePool.assetB.amount / Math.pow(10, referencePool.assetB.precision));
    
    if (!referencePrice) return 0;
    
    return pools.reduce((total, pool) => {
      const assetAAmount = pool.assetA.amount / Math.pow(10, pool.assetA.precision);
      const usdValue = (assetAAmount * 2) / referencePrice;
      return total + usdValue;
    }, 0);
  }, [pools]);

  const formattedTotal = bitsharesApi.formatAssetAmount(
    totalStaked * Math.pow(10, 5),
    5, 
    "Million BTS"
  );

  const formattedTVL = totalValueLocked.toLocaleString(undefined, {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  return (
    <div className="bg-card/80 shadow-sm border border-border/50 rounded-lg p-4">
      <div className={`flex ${isMobile ? 'flex-col space-y-4' : 'justify-between items-center'}`}>
        <div className={`flex items-center gap-2 ${isMobile ? 'w-full' : ''}`}>
          <div className="rounded-full bg-accent/30 p-2 flex-shrink-0">
            <img 
              src="/lovable-uploads/84a411b6-ec06-4413-a907-5e9e973e35df.png" 
              alt="BitShares Logo" 
              className="h-4 w-4"
            />
          </div>
          <div className={`${isMobile ? 'flex-grow' : ''}`}>
            <h3 className="text-sm font-medium text-muted-foreground">Total Value Locked</h3>
            <p className="text-lg font-semibold text-foreground/80">
              {formattedTVL}
            </p>
          </div>
        </div>
        
        <div className={`flex items-center gap-2 ${isMobile ? 'w-full' : ''}`}>
          <div className="rounded-full bg-accent/30 p-2 flex-shrink-0">
            <img 
              src="/lovable-uploads/24a9aca5-f7fb-4c27-9399-4e3dc1c92495.png" 
              alt="BitShares Logo" 
              className="h-4 w-4"
            />
          </div>
          <div className={`${isMobile ? 'flex-grow' : ''}`}>
            <h3 className="text-sm font-medium text-muted-foreground">BTS staked in featured LPs</h3>
            <p className="text-lg font-semibold text-foreground/80">
              {formattedTotal}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
