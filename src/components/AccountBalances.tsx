import { useEffect, useState } from "react";
import { AccountInfo } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import bitsharesApi from "@/lib/bitsharesApi";

interface AccountBalancesProps {
  account: string | null;
}

// Assets to hide from display
const HIDDEN_ASSETS = ["JPY", "EOS"];

// Assets to show at the bottom
const BOTTOM_ASSETS = ["QUINT", "GOLDBACK"];

// USD-based stablecoins to aggregate
const USD_STABLECOINS = ["HONEST.USD", "XBTSX.USDT", "XBTSX.USDC"];

// Whitelist of assets we want to display
const ASSET_WHITELIST = [
  "BTS", "CNY", "EUR", "VAULTA", "TWENTIX", 
  "XBTSX.BTC", "XBTSX.LTC", "HONEST.USD", "XBTSX.USDT", 
  "XBTSX.USDC", "BTWTY.BTSLP", "BTWTY.BTSEOSLP", "XBTSX.WRAM", 
  "IOB.XRP", "IOB.XLM", "QUINT", "GOLDBACK", "TWENTIX.EOSLP", "BTWTY.EOSXUSDC",
  "BTWTY.EOS" // Added BTWTY.EOS to whitelist
].filter(asset => !HIDDEN_ASSETS.includes(asset));

// Helper function to simplify asset symbols for display
const simplifySymbol = (symbol: string): string => {
  if (symbol === "BTWTY.EOS") return "VAULTA";
  if (symbol === "BTWTY.BTSEOSLP") return "JR Shares A";
  if (symbol === "BTWTY.BTSLP") return "JR Shares B";
  if (symbol === "TWENTIX.BTSPOOL") return "JR Shares C";
  if (symbol === "TWENTIX.EOSLP") return "JR Shares D";
  if (symbol === "BTWTY.EOSXUSDC") return "JR Shares E";
  if (symbol.includes(".")) return symbol.split(".").pop()!;
  return symbol;
};

// TWENTIX asset details
const TWENTIX_ASSET = {
  id: "1.3.3291",
  symbol: "TWENTIX",
  precision: 5,
};

// BTWTY.EOS asset details
const BTWTY_EOS_ASSET = {
  id: "1.3.6268",
  symbol: "BTWTY.EOS",
  precision: 4,
};

export default function AccountBalances({ account }: AccountBalancesProps) {
  const [loading, setLoading] = useState(false);
  const [balances, setBalances] = useState<Record<string, any>>({});
  const [stablecoinBalances, setStablecoinBalances] = useState<Record<string, any>>({});
  const [error, setError] = useState<string | null>(null);
  const [assetSymbolMap, setAssetSymbolMap] = useState<Record<string, string>>({});
  const [twentixBalance, setTwentixBalance] = useState<any>(null);

  useEffect(() => {
    async function fetchAssetSymbolMap() {
      try {
        // Ensure connection is established first
        const connected = await bitsharesApi.connect();
        if (!connected) {
          throw new Error("Failed to connect to BitShares network");
        }
        
        // Create a mapping of asset symbols to their IDs for the whitelist
        const symbolMap: Record<string, string> = {};
        
        // Add the TWENTIX asset ID explicitly
        symbolMap["TWENTIX"] = TWENTIX_ASSET.id;
        
        // Add the BTWTY.EOS asset ID explicitly
        symbolMap["BTWTY.EOS"] = BTWTY_EOS_ASSET.id;
        
        for (const symbol of ASSET_WHITELIST) {
          try {
            // Skip assets we've already added explicitly
            if (symbol === "TWENTIX" || symbol === "BTWTY.EOS") continue;
            
            const asset = await bitsharesApi.getAssetBySymbol(symbol);
            if (asset) {
              symbolMap[symbol] = asset.id;
            }
          } catch (err) {
            console.warn(`Could not find asset ${symbol}`);
          }
        }
        
        setAssetSymbolMap(symbolMap);
      } catch (err: any) {
        console.error("Error creating asset map:", err);
        setError(err.message || "Failed to fetch asset information");
      }
    }
    
    fetchAssetSymbolMap();
  }, []);

  useEffect(() => {
    async function fetchBalances() {
      if (!account || Object.keys(assetSymbolMap).length === 0) return;
      
      setLoading(true);
      setError(null);
      
      try {
        // Ensure connection is established first
        const connected = await bitsharesApi.connect();
        if (!connected) {
          throw new Error("Failed to connect to BitShares network");
        }
        
        const accountInfo = await bitsharesApi.getAccountByName(account);
        if (!accountInfo) {
          throw new Error("Account not found");
        }
        
        // Convert the symbol map values to an array of asset IDs to query
        const assetIdsToQuery = Object.values(assetSymbolMap);
        
        // Get balances only for whitelisted assets
        const accountBalances = await bitsharesApi.getAccountBalances(accountInfo.id, assetIdsToQuery);
        
        const balanceData: Record<string, any> = {};
        const stablecoinData: Record<string, any> = {};
        let twentixData = null;
        
        // Process balances and collect USD stablecoins separately
        for (const balance of accountBalances) {
          if (balance.amount > 0) {
            const assetDetails = await bitsharesApi.getAsset(balance.asset_id);
            if (assetDetails) {
              const assetAmount = balance.amount / Math.pow(10, assetDetails.precision);
              
              // Check if this is TWENTIX
              if (assetDetails.id === TWENTIX_ASSET.id) {
                twentixData = {
                  amount: assetAmount,
                  symbol: assetDetails.symbol,
                  precision: assetDetails.precision
                };
              }
              // Check if this is a USD stablecoin
              else if (USD_STABLECOINS.includes(assetDetails.symbol)) {
                stablecoinData[assetDetails.symbol] = {
                  amount: assetAmount,
                  symbol: assetDetails.symbol,
                  precision: assetDetails.precision
                };
              } else {
                balanceData[balance.asset_id] = {
                  amount: assetAmount,
                  symbol: assetDetails.symbol,
                  precision: assetDetails.precision
                };
              }
            }
          }
        }
        
        // If no TWENTIX balance was found but we have the asset in our whitelist,
        // add it with zero balance for display purposes
        if (!twentixData && assetSymbolMap["TWENTIX"]) {
          twentixData = {
            amount: 0,
            symbol: "TWENTIX",
            precision: TWENTIX_ASSET.precision
          };
        }
        
        setTwentixBalance(twentixData);
        setStablecoinBalances(stablecoinData);
        setBalances(balanceData);
      } catch (err: any) {
        console.error("Error fetching balances:", err);
        setError(err.message || "Failed to fetch account balances");
      } finally {
        setLoading(false);
      }
    }
    
    fetchBalances();
  }, [account, assetSymbolMap]);

  // Calculate aggregated USD balance
  const getAggregatedUsdBalance = () => {
    let totalUsd = 0;
    let highestPrecision = 2; // Default precision
    
    Object.values(stablecoinBalances).forEach((asset: any) => {
      totalUsd += asset.amount;
      highestPrecision = Math.max(highestPrecision, asset.precision);
    });
    
    return {
      amount: totalUsd,
      precision: highestPrecision,
      symbol: "USD"  // Display as USD
    };
  };

  if (!account) {
    return null;
  }

  const sortBalances = (balances: Record<string, any>) => {
    return Object.entries(balances).sort((a, b) => {
      const symbolA = a[1].symbol;
      const symbolB = b[1].symbol;
      
      // Move QUINT and GOLDBACK to the bottom
      if (BOTTOM_ASSETS.includes(symbolA) && !BOTTOM_ASSETS.includes(symbolB)) return 1;
      if (!BOTTOM_ASSETS.includes(symbolA) && BOTTOM_ASSETS.includes(symbolB)) return -1;
      
      // Regular alphabetical sorting for other assets
      return symbolA.localeCompare(symbolB);
    });
  };

  // Get aggregated USD balance if any stablecoin balances exist
  const hasStablecoins = Object.keys(stablecoinBalances).length > 0;
  const aggregatedUsd = hasStablecoins ? getAggregatedUsdBalance() : null;

  return (
    <Card className="beetify-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium text-bitshares-primary">Your Balances</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-3/4" />
          </div>
        ) : error ? (
          <div className="text-destructive py-2">
            <p>Error: {error}</p>
            <button 
              onClick={() => bitsharesApi.connect().then(() => setError(null))}
              className="text-sm mt-2 text-bitshares-primary hover:underline"
            >
              Retry connection
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Show aggregated USD balance if it exists */}
            {aggregatedUsd && (
              <div className="flex justify-between items-center font-medium">
                <div>USD</div>
                <div className="text-bitshares-primary">
                  {aggregatedUsd.amount.toFixed(aggregatedUsd.precision)}
                </div>
              </div>
            )}
            
            {/* Show TWENTIX balance right after USD */}
            {twentixBalance && (
              <div className="flex justify-between items-center font-medium">
                <div>TWENTIX</div>
                <div className="text-bitshares-primary">
                  {twentixBalance.amount.toFixed(twentixBalance.precision)}
                </div>
              </div>
            )}
            
            {/* Show all other balances */}
            {sortBalances(balances)
              .filter(([_, details]: [string, any]) => !HIDDEN_ASSETS.includes(details.symbol) && details.symbol !== "TWENTIX")
              .map(([assetId, details]: [string, any]) => {
                const displaySymbol = simplifySymbol(details.symbol);
                
                return (
                  <div key={assetId} className="flex justify-between items-center">
                    <div className="font-medium">{displaySymbol}</div>
                    <div>{details.amount.toFixed(details.precision)}</div>
                  </div>
                );
              })}
            
            {/* Show message if no balances found */}
            {Object.keys(balances).length === 0 && !aggregatedUsd && !twentixBalance && (
              <div className="text-muted-foreground py-2">No whitelisted balances found</div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
