import { LiquidityPool } from "@/types";

const SNAPSHOT_KEY = "pool_snapshots";
const SNAPSHOT_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface PoolSnapshot {
  timestamp: number;
  virtualValue: string;
}

interface SnapshotStore {
  [poolId: string]: PoolSnapshot[];
}

// Get stored snapshots from localStorage
export const getSnapshots = (): SnapshotStore => {
  try {
    const stored = localStorage.getItem(SNAPSHOT_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

// Save snapshot for a pool
export const saveSnapshot = (poolId: string, virtualValue: string): void => {
  try {
    const snapshots = getSnapshots();
    const poolSnapshots = snapshots[poolId] || [];
    const now = Date.now();
    
    // Only add snapshot if enough time has passed since last one
    const lastSnapshot = poolSnapshots[poolSnapshots.length - 1];
    if (!lastSnapshot || now - lastSnapshot.timestamp >= SNAPSHOT_INTERVAL_MS) {
      poolSnapshots.push({ timestamp: now, virtualValue });
      
      // Keep only last 30 days of snapshots
      const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
      snapshots[poolId] = poolSnapshots.filter(s => s.timestamp >= thirtyDaysAgo);
      
      localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshots));
    }
  } catch (err) {
    console.error("Error saving snapshot:", err);
  }
};

// Calculate estimated APY based on fee rate
// Assumes a typical DEX volume turnover rate
export const estimateApyFromFee = (takerFeePercent: number): number => {
  // Fee is in basis points (1/10000)
  // Assuming pool turns over ~2x daily on average for active pools
  const feeDecimal = takerFeePercent / 10000;
  const dailyTurnover = 2; // Conservative estimate
  const dailyReturn = feeDecimal * dailyTurnover * 0.5; // LP gets ~50% of fees
  const annualizedReturn = dailyReturn * 365;
  return annualizedReturn * 100; // Return as percentage
};

// Calculate growth-based APY from snapshots
export const calculateGrowthApy = (poolId: string, currentVirtualValue: string): number | null => {
  const snapshots = getSnapshots();
  const poolSnapshots = snapshots[poolId];
  
  if (!poolSnapshots || poolSnapshots.length < 2) {
    return null;
  }
  
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  
  // Find oldest snapshot within 7-30 days
  const oldSnapshot = poolSnapshots.find(s => s.timestamp >= sevenDaysAgo) || poolSnapshots[0];
  
  if (!oldSnapshot) return null;
  
  const oldValue = parseFloat(oldSnapshot.virtualValue);
  const currentValue = parseFloat(currentVirtualValue);
  
  if (oldValue <= 0 || currentValue <= 0) return null;
  
  const daysDiff = (now - oldSnapshot.timestamp) / (24 * 60 * 60 * 1000);
  if (daysDiff < 1) return null;
  
  const growthRate = (currentValue - oldValue) / oldValue;
  const annualizedGrowth = (growthRate / daysDiff) * 365 * 100;
  
  return Math.max(0, annualizedGrowth); // Don't show negative APY
};

// Get APY display data for a pool
export const getPoolApyData = (pool: LiquidityPool): {
  estimatedApy: number | null;
  growthApy: number | null;
  feePercent: number;
  hasHistoricalData: boolean;
} => {
  const feePercent = pool.takerFeePercent ? pool.takerFeePercent / 100 : 0;
  
  // Save current snapshot
  if (pool.virtualValue) {
    saveSnapshot(pool.id, pool.virtualValue);
  }
  
  const estimatedApy = pool.takerFeePercent ? estimateApyFromFee(pool.takerFeePercent) : null;
  const growthApy = pool.virtualValue ? calculateGrowthApy(pool.id, pool.virtualValue) : null;
  
  return {
    estimatedApy,
    growthApy,
    feePercent,
    hasHistoricalData: growthApy !== null
  };
};
