import { useMemo, useEffect } from "react";
import { LiquidityPool } from "@/types";
import bitsharesApi from "@/lib/bitsharesApi";
import { getPoolApyData } from "@/lib/apyCalculator";
import { getPoolLogo, simplifySymbol } from "@/lib/poolLogos";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";

interface PoolRowProps {
  pool: LiquidityPool;
  referencePool: LiquidityPool | undefined;
  showUsdValue?: boolean;
  isBit20Pool?: boolean;
  showApy?: boolean;
}

export default function PoolRow({ 
  pool, 
  referencePool, 
  showUsdValue = true, 
  isBit20Pool = false,
  showApy = false
}: PoolRowProps) {
  const poolId = pool.id.split('.')[2];
  
  const assetAFormatted = bitsharesApi.formatAssetAmount(
    pool.assetA.amount,
    pool.assetA.precision,
    pool.assetA.symbol
  );

  const assetBFormatted = bitsharesApi.formatAssetAmount(
    pool.assetB.amount,
    pool.assetB.precision,
    pool.assetB.symbol
  );

  const assetASimplified = simplifySymbol(pool.assetA.symbol);
  const assetBSimplified = simplifySymbol(pool.assetB.symbol);

  // Get logo config from centralized configuration
  const logoConfig = getPoolLogo(poolId);

  const priceRatio = useMemo(() => {
    const divisor = pool.assetB.amount / Math.pow(10, pool.assetB.precision);
    return divisor !== 0
      ? (pool.assetA.amount / Math.pow(10, pool.assetA.precision)) / divisor
      : 0;
  }, [pool.assetA.amount, pool.assetA.precision, pool.assetB.amount, pool.assetB.precision]);

  // Calculate APY data only when needed, memoized
  const apyData = useMemo(() => {
    return showApy ? getPoolApyData(pool) : null;
  }, [showApy, pool]);

  const displayApy = apyData ? (apyData.growthApy ?? apyData.estimatedApy) : null;

  // Render logo component
  const renderLogo = () => {
    if (logoConfig) {
      return (
        <img 
          src={logoConfig.src} 
          alt={logoConfig.alt} 
          className={`h-8 w-8 ${logoConfig.rounded === 'sm' ? 'rounded-sm' : 'rounded-full'}`} 
        />
      );
    }
    
    // Fallback: show initials
    return (
      <>
        <div className="h-8 w-8 rounded-full bg-bitshares-soft flex items-center justify-center text-sm font-medium">
          {assetASimplified.substring(0, 1)}{assetBSimplified.substring(0, 1)}
        </div>
        <div className="-ml-2 h-8 w-8 rounded-full bg-bitshares-light flex items-center justify-center text-sm font-medium">
          {assetBSimplified.substring(0, 1)}
        </div>
      </>
    );
  };

  return (
    <div className={`grid px-4 py-3 border-b last:border-b-0 hover:bg-accent/30 transition-colors ${showApy ? 'grid-cols-12' : 'grid-cols-10'}`}>
      <div className={`${showApy ? 'col-span-3' : 'col-span-4'} flex items-center gap-2`}>
        <div className="flex items-center">
          {renderLogo()}
        </div>
        <div className="ml-2">
          <div className="font-medium dark:text-white">{assetASimplified}/{assetBSimplified}</div>
          <div className="text-xs text-muted-foreground dark:text-gray-300">{poolId}</div>
        </div>
      </div>
      
      <div className="col-span-2 flex flex-col justify-center">
        <div className="text-base font-medium dark:text-white">
          {priceRatio.toFixed(6)}
        </div>
      </div>
      
      {showApy && (
        <div className="col-span-2 flex items-center gap-1">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1 cursor-help">
                  {displayApy !== null ? (
                    <span className={`text-base font-medium ${displayApy > 10 ? 'text-green-500' : displayApy > 5 ? 'text-yellow-500' : 'dark:text-white'}`}>
                      {displayApy.toFixed(2)}%
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      {apyData && apyData.feePercent > 0 ? `${apyData.feePercent.toFixed(2)}% fee` : '--'}
                    </span>
                  )}
                  <Info className="h-3 w-3 text-muted-foreground" />
                </div>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="text-xs">
                  {apyData?.hasHistoricalData 
                    ? "APY based on pool growth over time" 
                    : `Estimated APY based on ${apyData?.feePercent.toFixed(2) || '0'}% taker fee and typical trading volume`}
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}
      
      <div className="col-span-2 flex flex-col justify-center">
        <div className="text-base font-medium dark:text-white">{assetAFormatted.split(' ')[0]}</div>
        <div className="text-sm text-muted-foreground">{assetASimplified}</div>
      </div>
      
      <div className={`${showApy ? 'col-span-3' : 'col-span-2'} flex flex-col justify-center`}>
        <div className="text-base font-medium dark:text-white">{assetBFormatted.split(' ')[0]}</div>
        <div className="text-sm text-muted-foreground">{assetBSimplified}</div>
      </div>
    </div>
  );
}
