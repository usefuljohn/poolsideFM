
export interface LiquidityPool {
  id: string;
  name: string;
  assetA: {
    id: string;
    symbol: string;
    amount: number;
    precision: number;
  };
  assetB: {
    id: string;
    symbol: string;
    amount: number;
    precision: number;
  };
  takerFeePercent?: number;
  virtualValue?: string;
  shareAssetId?: string;
}

export interface AccountInfo {
  username: string;
  balances: {
    [assetId: string]: {
      amount: number;
      symbol: string;
      precision: number;
    }
  }
}

export interface CreditOffer {
  id: string;
  total: number;
  available: number;
  period?: number;
  repay_period?: number;
  interest_rate?: number;
  rate?: number;
  collateral: string;
  asset_type: string;
  assetSymbol?: string;
  assetPrecision?: number;
  collateralSymbol?: string;
  // Additional fields from the static data
  minimum?: number;
  expiration?: string;
  account?: string;
}
