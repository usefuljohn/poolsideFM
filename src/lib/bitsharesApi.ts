import { Apis } from "bitsharesjs-ws";
import { CreditOffer } from "@/types";

// Helper function to simplify asset symbols for display
const simplifySymbol = (symbol: string): string => {
  if (symbol === "BTWTY.EOS") return "VAULTA";
  if (symbol === "bitCNY") return "CNY";
  if (symbol === "XBTSX.STH") return "STH";
  if (symbol.includes(".")) return symbol.split(".").pop()!;
  return symbol;
};

// Static fallback data based on the provided image
const staticCreditOffers: CreditOffer[] = [
  {
    id: "1.21.533",
    total: 33922180209,
    available: 0,
    period: 90,
    interest_rate: 100, // 1% (stored as basis points)
    collateral: "BTS BTWTY.BTSLP",
    asset_type: "xbtsx.USDC",
    assetSymbol: "xbtsx.USDC",
    assetPrecision: 6,
    collateralSymbol: "BTS BTWTY.BTSLP",
    minimum: 25,
    expiration: "2025-05-01 15:04:00",
    account: "bit20-operations-agent-01"
  },
  {
    id: "1.21.542",
    total: 2507369003,
    available: 5434658,
    period: 30,
    interest_rate: 100, // 1% (stored as basis points)
    collateral: "BTS BTWTY.EOS BTWTY.BTSEOSIB",
    asset_type: "xbtsx.USDT",
    assetSymbol: "xbtsx.USDT",
    assetPrecision: 6,
    collateralSymbol: "BTS BTWTY.EOS BTWTY.BTSEOSIB",
    minimum: 10,
    expiration: "2025-05-01 20:30:00",
    account: "bit20-operations-agent-01"
  }
];

const poolIds = [
  "1.19.273",
  "1.19.501",
  "1.19.508",
  "1.19.133",
  "1.19.58",
  "1.19.59",
  "1.19.527",
  "1.19.48",
  "1.19.277",
  "1.19.0",
  "1.19.465",
  "1.19.495",
  "1.19.513",
  "1.19.248",
  "1.19.112",
  "1.19.391",
  "1.19.42",
  "1.19.165",
  "1.19.115",
  "1.19.173",
  "1.19.116",
  "1.19.201",
  "1.19.121",
  "1.19.57",
  "1.19.60",
  "1.19.2",
  "1.19.181",
  "1.19.28",
  "1.19.176",
  "1.19.399",
  "1.19.140",
  "1.19.61",
  "1.19.397",
  "1.19.43",
  "1.19.305",
  "1.19.129",
  "1.19.186",
  "1.19.184",
  "1.19.66",
  "1.19.41",
  "1.19.276",
  "1.19.222",
  "1.19.468",
  "1.19.170",
  "1.19.464",
  "1.19.165",
  "1.19.530",
  "1.19.507",
  "1.19.532",
  "1.19.523",
  "1.19.462"
];

class BitSharesAPI {
  private static instance: BitSharesAPI;
  private isConnected = false;
  private nodeUrl = "wss://api.bts.mobi/ws";
  private connectionPromise: Promise<boolean> | null = null;

  private constructor() {}

  public static getInstance(): BitSharesAPI {
    if (!BitSharesAPI.instance) {
      BitSharesAPI.instance = new BitSharesAPI();
    }
    return BitSharesAPI.instance;
  }

  public async connect(): Promise<boolean> {
    if (this.isConnected) {
      return true;
    }

    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionPromise = new Promise<boolean>(async (resolve) => {
      try {
        try {
          await Apis.close();
        } catch (e) {
          // Ignore errors when closing
        }

        const res = await Apis.instance(this.nodeUrl, true).init_promise;
        console.log("Connected to:", res[0].network);
        this.isConnected = true;
        resolve(true);
      } catch (err) {
        console.error("Connection error:", err);
        this.isConnected = false;
        resolve(false);
      } finally {
        this.connectionPromise = null;
      }
    });

    return this.connectionPromise;
  }

  public async getAsset(assetId: string): Promise<any> {
    await this.ensureConnection();
    try {
      const assets = await Apis.instance().db_api().exec("get_objects", [[assetId]]);
      return assets[0];
    } catch (err) {
      console.error(`Error fetching asset ${assetId}:`, err);
      throw err;
    }
  }

  public async getAssetBySymbol(symbol: string): Promise<any> {
    await this.ensureConnection();
    try {
      const assets = await Apis.instance().db_api().exec("lookup_asset_symbols", [[symbol]]);
      return assets[0];
    } catch (err) {
      console.error(`Error fetching asset symbol ${symbol}:`, err);
      throw err;
    }
  }

  public async getAccountByName(accountName: string): Promise<any> {
    await this.ensureConnection();
    try {
      const account = await Apis.instance().db_api().exec("get_account_by_name", [accountName]);
      if (!account) {
        throw new Error(`Account ${accountName} not found`);
      }
      return account;
    } catch (err) {
      console.error(`Error fetching account ${accountName}:`, err);
      throw err;
    }
  }

  public async getAccountBalances(accountId: string, assetIds: string[] = []): Promise<any[]> {
    await this.ensureConnection();
    try {
      return await Apis.instance().db_api().exec("get_account_balances", [accountId, assetIds]);
    } catch (err) {
      console.error(`Error fetching balances for ${accountId}:`, err);
      throw err;
    }
  }

  public async getLiquidityPools(): Promise<LiquidityPool[]> {
    await this.ensureConnection();
    
    try {
      const pools = await Apis.instance().db_api().exec("get_objects", [poolIds]);
      let validPools = pools.filter((pool: any) => pool !== null);
      
      // Ensure pool 1.19.28 is included
      const pool28Id = "1.19.28";
      const hasPool28 = validPools.some((p: any) => p.id === pool28Id);
      
      if (!hasPool28) {
        try {
          const pool28 = await this.getLiquidityPoolById(pool28Id);
          if (pool28) {
             validPools.push(pool28);
          }
        } catch (e) {
          console.warn(`Could not fetch extra pool ${pool28Id}`, e);
        }
      }

      const enhancedPools = await Promise.all(validPools.map(async (pool: any) => {
        try {
          const [assetA, assetB] = await Promise.all([
            this.getAsset(pool.asset_a),
            this.getAsset(pool.asset_b)
          ]);
          
          const assetASymbol = assetA?.symbol === "BTWTY.EOS" ? "VAULTA"
            : assetA?.symbol === "bitCNY" ? "CNY"
            : assetA?.symbol === "XBTSX.STH" ? "STH"
            : assetA?.symbol === "GOLDBACK" ? "GOLD"
            : assetA?.symbol || 'Unknown';
          const assetBSymbol = assetB?.symbol === "BTWTY.EOS" ? "VAULTA"
            : assetB?.symbol === "bitCNY" ? "CNY"
            : assetB?.symbol === "XBTSX.STH" ? "STH"
            : assetB?.symbol === "GOLDBACK" ? "GOLD"
            : assetB?.symbol || 'Unknown';
          
          return {
            id: pool.id,
            name: `${assetASymbol}/${assetBSymbol}`,
            assetA: {
              id: pool.asset_a,
              symbol: assetASymbol,
              amount: pool.balance_a,
              precision: assetA?.precision || 0
            },
            assetB: {
              id: pool.asset_b,
              symbol: assetBSymbol,
              amount: pool.balance_b,
              precision: assetB?.precision || 0
            },
            takerFeePercent: pool.taker_fee_percent || 0,
            virtualValue: pool.virtual_value || "0",
            shareAssetId: pool.share_asset || ""
          };
        } catch (err) {
          console.error(`Error enhancing pool data for ${pool.id}:`, err);
          return {
            id: pool.id,
            name: `Pool ${pool.id}`,
            assetA: {
              id: pool.asset_a,
              symbol: 'Unknown',
              amount: pool.balance_a,
              precision: 0
            },
            assetB: {
              id: pool.asset_b,
              symbol: 'Unknown',
              amount: pool.balance_b,
              precision: 0
            },
            takerFeePercent: pool.taker_fee_percent || 0,
            virtualValue: pool.virtual_value || "0",
            shareAssetId: pool.share_asset || ""
          };
        }
      }));
      
      const filteredEnhancedPools = enhancedPools.filter(p => p.id !== "1.19.17");
      return filteredEnhancedPools.sort((a, b) => {
        // Sort by ID order in poolIds array, falling back to ID string comparison
        const indexA = poolIds.indexOf(a.id);
        const indexB = poolIds.indexOf(b.id);
        
        if (indexA !== -1 && indexB !== -1) return indexA - indexB;
        if (indexA !== -1) return -1;
        if (indexB !== -1) return 1;
        
        return a.id.localeCompare(b.id);
      });
    } catch (err) {
      console.error("Error fetching liquidity pools:", err);
      throw err;
    }
  }

  public async getLiquidityPoolById(poolId: string): Promise<any> {
    await this.ensureConnection();
    try {
      const pool = await Apis.instance().db_api().exec("get_objects", [[poolId]]);
      if (!pool || !pool[0]) {
        throw new Error(`Pool ${poolId} not found`);
      }
      return pool[0];
    } catch (err) {
      console.error(`Error fetching pool ${poolId}:`, err);
      throw err;
    }
  }

  public async getCreditOffers(): Promise<CreditOffer[]> {
    await this.ensureConnection();
    
    try {
      console.log("Attempting to fetch credit offers from network...");
      const offerIds = ["1.21.533", "1.21.542"];
      
      const offers = await Apis.instance().db_api().exec("get_objects", [offerIds]);
      
      if (!offers || offers.length === 0 || offers.some(offer => !offer)) {
        console.log("Fetching from network failed or returned incomplete data, using static data");
        return [...staticCreditOffers];
      }
      
      const validOffers = offers.filter((offer: any) => offer !== null);
      
      const enhancedOffers = await Promise.all(validOffers.map(async (offer: any) => {
        try {
          const asset = await this.getAsset(offer.asset_type);
          let collateralAsset = null;
          
          if (offer.collateral) {
            collateralAsset = await this.getAsset(offer.collateral);
          }
          
          return {
            id: offer.id,
            total: offer.total,
            available: offer.available,
            period: offer.period,
            interest_rate: offer.interest_rate,
            collateral: offer.collateral,
            asset_type: offer.asset_type,
            assetSymbol: asset?.symbol || 'Unknown',
            assetPrecision: asset?.precision || 0,
            collateralSymbol: collateralAsset?.symbol || 'None',
            minimum: 0,
            expiration: "",
            account: "bit20-operations-agent-01"
          };
        } catch (err) {
          console.error(`Error enhancing credit offer data for ${offer.id}:`, err);
          const staticOffer = staticCreditOffers.find(staticOffer => staticOffer.id === offer.id);
          if (staticOffer) return staticOffer;
          
          return {
            id: offer.id,
            total: offer.total,
            available: offer.available,
            period: offer.period,
            interest_rate: offer.interest_rate,
            collateral: offer.collateral,
            asset_type: offer.asset_type,
            assetSymbol: 'Unknown',
            assetPrecision: 0,
            collateralSymbol: 'Unknown',
            minimum: 0,
            expiration: "",
            account: "bit20-operations-agent-01"
          };
        }
      }));
      
      if (enhancedOffers.length === 0) {
        console.log("No enhanced offers returned, using static data");
        return [...staticCreditOffers];
      }
      
      return enhancedOffers.sort((a, b) => {
        const indexA = offerIds.indexOf(a.id);
        const indexB = offerIds.indexOf(b.id);
        return indexA - indexB;
      });
    } catch (err) {
      console.error("Error fetching credit offers:", err);
      console.log("Using static credit offer data as fallback");
      return [...staticCreditOffers];
    }
  }

  private async ensureConnection(): Promise<void> {
    if (!this.isConnected) {
      const connected = await this.connect();
      if (!connected) {
        throw new Error("Failed to connect to BitShares network");
      }
    }
  }

  public async subscribeToPools(callback: (update: any) => void): Promise<void> {
    await this.ensureConnection();
    try {
      Apis.instance().db_api().exec("set_subscribe_callback", [callback, true]);
    } catch (err) {
      console.error("Error setting up subscription:", err);
      throw err;
    }
  }

  public async formatBalance(balance: any, assetDetails: any): Promise<string> {
    const precision = assetDetails.precision;
    const amount = balance.amount / Math.pow(10, precision);
    return `${amount.toFixed(precision)} ${assetDetails.symbol}`;
  }

  public formatAssetAmount(amount: number, precision: number, symbol: string): string {
    const displaySymbol = simplifySymbol(symbol);
    const formattedAmount = (amount / Math.pow(10, precision)).toFixed(precision);
    return `${formattedAmount} ${displaySymbol}`;
  }

  public formatInterestRate(rate: number): string {
    const percentage = rate / 100;
    return `${percentage.toFixed(2)}%`;
  }
}

export default BitSharesAPI.getInstance();
