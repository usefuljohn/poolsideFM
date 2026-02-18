
export interface DeeplinkParams {
  requestedOperation: string;
  operationName: string;
  type?: string;
  broadcastType?: string;
  parameters: Record<string, any>;
}

/**
 * Create a deeplink to Beet
 * @param {Object} params - The parameters for the deeplink
 * @returns {string} - A URL that can be used to open Beet
 */
export const generateBeetLink = (params: DeeplinkParams): string => {
  const details = btoa(JSON.stringify(params));
  return `beet:/${details}`;
};

/**
 * Open a deeplink to Beet
 * @param {Object} params - The parameters for the deeplink
 * @returns {boolean} - Whether the deeplink was opened successfully
 */
export const openBeetLink = (params: DeeplinkParams): boolean => {
  try {
    const url = generateBeetLink(params);
    console.log("Opening Beet deeplink:", url);
    
    // Check if the browser supports the protocol
    const link = document.createElement('a');
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Note: We can't definitively know if the link was handled successfully,
    // as browsers don't provide feedback on custom protocol handling
    return true;
  } catch (error) {
    console.error("Failed to open Beet deeplink:", error);
    return false;
  }
};

/**
 * Create a liquidity pool exchange (swap) operation
 * @param {string} account - The account name that will perform the swap
 * @param {string} poolId - The pool id to swap in
 * @param {string} assetAId - The id of the first asset
 * @param {string} assetBId - The id of the second asset
 * @param {number} amountToSell - The amount to sell
 * @param {number} minToReceive - The minimum amount to receive
 * @returns {Object} - A params object that can be used with openBeetLink
 */
export const createSwapOperation = (
  account: string,
  poolId: string,
  assetAId: string,
  assetBId: string,
  amountToSell: number,
  minToReceive: number
): DeeplinkParams => {
  return {
    requestedOperation: "63",
    operationName: "liquidity_pool_exchange",
    broadcastType: "active",
    parameters: {
      fee: {
        amount: 0,
        asset_id: "1.3.0"
      },
      account: account,
      pool: poolId,
      amount_to_sell: {
        amount: amountToSell,
        asset_id: assetAId
      },
      min_to_receive: {
        amount: minToReceive,
        asset_id: assetBId
      },
      extensions: []
    }
  };
};
