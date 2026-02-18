import { LiquidityPool } from "@/types";

export const applyPoolOverrides = (pools: LiquidityPool[]): LiquidityPool[] => {
  return pools
    .filter(pool => pool.assetA.symbol !== "BTS")
    .filter(pool => !["122", "113", "165", "201", "222"].includes(pool.id.split('.')[2])) 
    .map(pool => {
      if (pool.id === "1.19.273") {
        return {
          ...pool,
          assetA: { ...pool.assetA, symbol: "TWENTIX" },
          assetB: { ...pool.assetB, symbol: "VAULTA" }
        };
      }
      if (pool.id === "1.19.501") {
        return {
          ...pool,
          assetA: { ...pool.assetA, symbol: "LTC" },
          assetB: { ...pool.assetB, symbol: "VAULTA" }
        };
      }
      if (pool.id === "1.19.508") {
        return {
          ...pool,
          assetA: { ...pool.assetA, symbol: "BTC" },
          assetB: { ...pool.assetB, symbol: "VAULTA" }
        };
      }
      if (pool.id === "1.19.391") {
        return {
          ...pool,
          assetA: { ...pool.assetA, symbol: "TWENTIX" }
        };
      }
      if (pool.id === "1.19.41") {
        return {
          ...pool,
          assetA: { ...pool.assetA, symbol: "BTWTY" },
          assetB: { ...pool.assetB, symbol: "TWENTIX" }
        };
      }
      if (pool.id === "1.19.276") {
        return {
          ...pool,
          assetA: { ...pool.assetA, symbol: "BTWTY" },
          assetB: { ...pool.assetB, symbol: "VAULTA" }
        };
      }
      if (pool.id === "1.19.165") {
        return {
          ...pool,
          assetA: { ...pool.assetA, symbol: "BTWTY" },
          assetB: { ...pool.assetB, symbol: "STH" }
        };
      }
      if (pool.id === "1.19.170") {
        return {
          ...pool,
          assetA: { ...pool.assetA, symbol: "BTWTY" },
          assetB: { ...pool.assetB, symbol: "XBTCMM" }
        };
      }
      if (pool.id === "1.19.464") {
        return {
          ...pool,
          assetA: { ...pool.assetA, symbol: "BTWTY" },
          assetB: { ...pool.assetB, symbol: "IOBXLM" }
        };
      }
      if (pool.id === "1.19.468") {
        return {
          ...pool,
          assetA: { ...pool.assetA, symbol: "RUBLE" },
          assetB: { ...pool.assetB, symbol: "TWENTIX" }
        };
      }
      if (pool.id === "1.19.530") {
        return {
          ...pool,
          assetA: { ...pool.assetA, symbol: "WRAM" },
          assetB: { ...pool.assetB, symbol: "A" }
        };
      }
      if (pool.id === "1.19.507") {
        return {
          ...pool,
          assetA: { ...pool.assetA, symbol: "BTWTY" },
          assetB: { ...pool.assetB, symbol: "WRAM" }
        };
      }
      if (pool.id === "1.19.532") {
        return {
          ...pool,
          assetA: { ...pool.assetA, symbol: "VAULTA" },
          assetB: { ...pool.assetB, symbol: "WRAM" }
        };
      }
      return pool;
    })
    .sort((a, b) => {
      const isVaultaA = a.assetB.symbol === "VAULTA";
      const isVaultaB = b.assetB.symbol === "VAULTA";
      
      const aId = a.id.split('.')[2];
      const bId = b.id.split('.')[2];
      
      if (aId === "513") return -1;
      if (bId === "513") return 1;
      
      if (aId === "468" && bId !== "513") return -1;
      if (aId !== "513" && bId === "468") return 1;
      
      if (isVaultaA && !isVaultaB) return -1;
      if (!isVaultaA && isVaultaB) return 1;
      
      if (isVaultaA && isVaultaB) {
        return b.assetB.amount - a.assetB.amount;
      }
      
      if ((aId === "42" || aId === "41") && !(bId === "42" || bId === "41")) return -1;
      if (!(aId === "42" || aId === "41") && (bId === "42" || bId === "41")) return 1;
      
      if (aId === "42" && bId === "41") return -1;
      if (aId === "41" && bId === "42") return 1;
      
      if (aId === "112" && bId === "391") return -1;
      if (aId === "391" && bId === "112") return 1;
      if (aId === "391" && bId === "42") return -1;
      if (aId === "42" && bId === "391") return 1;
      
      return 0;
    });
};
