// Centralized pool logo configuration
// Maps pool IDs to their logo paths for easy maintenance

export interface PoolLogoConfig {
  src: string;
  alt: string;
  rounded?: 'full' | 'sm';
}

// Pool ID to logo mapping
export const POOL_LOGOS: Record<string, PoolLogoConfig> = {
  // Gold logo
  "523": { src: "/lovable-uploads/gold-logo.jpg", alt: "Gold Logo" },
  
  // LTC logo
  "462": { src: "/lovable-uploads/xbtsx-ltc-logo.png", alt: "XBTSX.LTC Logo" },
  
  // HIVE logo
  "121": { src: "/lovable-uploads/hive-logo.png", alt: "HIVE Logo" },
  
  // Pool 532 logo
  "532": { src: "/lovable-uploads/8a881f67-b29b-49c6-a616-218680f7a7f8.png", alt: "Pool 532 Logo" },
  
  // WRAM logos
  "530": { src: "/lovable-uploads/d9b328e8-b3b9-4cde-8e75-1405dc96ab2b.png", alt: "WRAM Logo" },
  "507": { src: "/lovable-uploads/d9b328e8-b3b9-4cde-8e75-1405dc96ab2b.png", alt: "WRAM Logo" },
  
  // Custom Pool 28 logo
  "28": { src: "/lovable-uploads/74e4ae89-8147-46e9-b2f9-83c410ef3e6c.png", alt: "Custom Pool 28 Logo" },
  
  // Custom Pool 176 logo
  "176": { src: "/lovable-uploads/dadc157a-4999-457d-8333-055b58daacad.png", alt: "Custom Pool 176 Logo" },
  
  // IO logos
  "133": { src: "/lovable-uploads/882f1d72-5536-4cae-9267-c97fa71b5bab.png", alt: "io Logo" },
  "399": { src: "/lovable-uploads/882f1d72-5536-4cae-9267-c97fa71b5bab.png", alt: "io Logo" },
  
  // Custom Pool 59 logo
  "59": { src: "/lovable-uploads/bf429f30-9d9e-4db6-a480-390c1f68902d.png", alt: "Custom Pool 59 Logo" },
  
  // Bitcoin logo for pool 140
  "140": { src: "/lovable-uploads/5974d701-61f3-4ae4-b598-6ebddbc019b9.png", alt: "Bitcoin Logo Pool 140" },
  
  // Custom Pool 61 logo
  "61": { src: "/lovable-uploads/5dbaf03f-4b82-495b-9f5d-63fc6f36b3bf.png", alt: "Custom Pool 61 Logo" },
  
  // Custom uploaded logos (pools 60, 2)
  "60": { src: "/lovable-uploads/dd760ef7-16ee-44a3-b79b-00afb83df74c.png", alt: "Custom Pool Logo" },
  "2": { src: "/lovable-uploads/dd760ef7-16ee-44a3-b79b-00afb83df74c.png", alt: "Custom Pool Logo" },
  
  // Custom red logo for pool 186
  "186": { src: "/lovable-uploads/8ef7752d-7007-4803-ae3f-f8f8f92adb71.png", alt: "Custom Pool 186 Logo" },
  
  // STH logo
  "181": { src: "/lovable-uploads/9de1c8ca-0585-4970-84ad-7f7914fccb59.png", alt: "STH Pool Logo" },
  
  // BTWTY logos
  "41": { src: "/lovable-uploads/4dc1efc5-91bb-467b-8f92-ac5bbe6f38a2.png", alt: "BTWTY Logo" },
  "276": { src: "/lovable-uploads/4dc1efc5-91bb-467b-8f92-ac5bbe6f38a2.png", alt: "BTWTY Logo" },
  "165": { src: "/lovable-uploads/4dc1efc5-91bb-467b-8f92-ac5bbe6f38a2.png", alt: "BTWTY Logo" },
  "222": { src: "/lovable-uploads/4dc1efc5-91bb-467b-8f92-ac5bbe6f38a2.png", alt: "BTWTY Logo" },
  "170": { src: "/lovable-uploads/4dc1efc5-91bb-467b-8f92-ac5bbe6f38a2.png", alt: "BTWTY Logo" },
  "464": { src: "/lovable-uploads/4dc1efc5-91bb-467b-8f92-ac5bbe6f38a2.png", alt: "BTWTY Logo" },
  
  // BIT20 logo for pool 391
  "391": { src: "/lovable-uploads/5f042403-c9d5-4618-9bbd-6051b0bddf0a.png", alt: "BIT20 Logo" },
  
  // BIT20 logo for pool 277
  "277": { src: "/lovable-uploads/e0bdb871-5c5c-4a88-bc85-fdbf80825620.png", alt: "BIT20 Logo for Pool 277" },
  
  // B20 logos
  "116": { src: "/lovable-uploads/2d9c1f34-245a-4da8-a0ea-a69977cc15cd.png", alt: "B20 Logo" },
  "0": { src: "/lovable-uploads/2d9c1f34-245a-4da8-a0ea-a69977cc15cd.png", alt: "B20 Logo" },
  "112": { src: "/lovable-uploads/2d9c1f34-245a-4da8-a0ea-a69977cc15cd.png", alt: "B20 Logo" },
  "44": { src: "/lovable-uploads/d033a6a2-9598-4818-9727-20b9b746bc9d.png", alt: "Custom Logo" }, // Uses new logo
  "42": { src: "/lovable-uploads/2d9c1f34-245a-4da8-a0ea-a69977cc15cd.png", alt: "B20 Logo" },
  "115": { src: "/lovable-uploads/2d9c1f34-245a-4da8-a0ea-a69977cc15cd.png", alt: "B20 Logo" },
  "173": { src: "/lovable-uploads/2d9c1f34-245a-4da8-a0ea-a69977cc15cd.png", alt: "B20 Logo" },
  "527": { src: "/lovable-uploads/2d9c1f34-245a-4da8-a0ea-a69977cc15cd.png", alt: "B20 Logo" },
  "273": { src: "/lovable-uploads/3bd61344-f21d-470e-a53b-37cb57ea832a.png", alt: "VSA Logo", rounded: "sm" }, // VSA takes priority
  "248": { src: "/lovable-uploads/2d9c1f34-245a-4da8-a0ea-a69977cc15cd.png", alt: "B20 Logo" },
  "468": { src: "/lovable-uploads/2d9c1f34-245a-4da8-a0ea-a69977cc15cd.png", alt: "B20 Logo" },
  "201": { src: "/lovable-uploads/2d9c1f34-245a-4da8-a0ea-a69977cc15cd.png", alt: "B20 Logo" },
  
  // VSA logos
  "501": { src: "/lovable-uploads/3bd61344-f21d-470e-a53b-37cb57ea832a.png", alt: "VSA Logo", rounded: "sm" },
  "508": { src: "/lovable-uploads/3bd61344-f21d-470e-a53b-37cb57ea832a.png", alt: "VSA Logo", rounded: "sm" },
  
  // Alt logos (also VSA style)
  "465": { src: "/lovable-uploads/3bd61344-f21d-470e-a53b-37cb57ea832a.png", alt: "VSA Logo", rounded: "sm" },
  "495": { src: "/lovable-uploads/3bd61344-f21d-470e-a53b-37cb57ea832a.png", alt: "VSA Logo", rounded: "sm" },
  "513": { src: "/lovable-uploads/3bd61344-f21d-470e-a53b-37cb57ea832a.png", alt: "VSA Logo", rounded: "sm" },
  
  // BTC logos
  "122": { src: "/lovable-uploads/88471ddf-7823-4c8c-a759-c80afa25ac47.png", alt: "BTC Logo" },
  "113": { src: "/lovable-uploads/88471ddf-7823-4c8c-a759-c80afa25ac47.png", alt: "BTC Logo" },
  "58": { src: "/lovable-uploads/88471ddf-7823-4c8c-a759-c80afa25ac47.png", alt: "BTC Logo" },
  "66": { src: "/lovable-uploads/88471ddf-7823-4c8c-a759-c80afa25ac47.png", alt: "BTC Logo" },
  
  // New logo for pool 57
  "57": { src: "/lovable-uploads/d033a6a2-9598-4818-9727-20b9b746bc9d.png", alt: "Custom Logo" },
  
  // New pool 43 logo
  "43": { src: "/lovable-uploads/6c72ad64-ad9a-468c-b18e-b6d5cdbeb075.png", alt: "New Pool 43 Logo" },
  
  // Custom logo pool 48
  "48": { src: "/lovable-uploads/d4d33d6c-4565-465e-bd5b-d42ad1b0ca20.png", alt: "Custom Logo" },
  
  // BTS logo pool 305
  "305": { src: "/lovable-uploads/84a411b6-ec06-4413-a907-5e9e973e35df.png", alt: "BitShares Logo" },
  
  // EOS logo pool 129
  "129": { src: "/lovable-uploads/86ce08a2-601b-4066-b3de-b9fb1db039c1.png", alt: "A Logo" },
  
  // Doge logo pool 397
  "397": { src: "/lovable-uploads/17d10f5a-0e0b-4c60-aef8-8c41a1142b4d.png", alt: "Dogecoin Logo Pool 397" },
  
  // GBP logo pool 184
  "184": { src: "/lovable-uploads/2a78f67a-f7a1-41d0-9dd6-6fe2bb9c8814.png", alt: "GBP Pool Logo" },
};

// Helper function to get pool logo
export function getPoolLogo(poolId: string): PoolLogoConfig | null {
  return POOL_LOGOS[poolId] || null;
}

// Centralized symbol simplification function
export function simplifySymbol(symbol: string): string {
  if (symbol === "VAULTA") return symbol;
  if (symbol === "XBTSX.STH") return "STH";
  if (symbol === "EOS") return "A";
  if (symbol.includes(".")) return symbol.split(".").pop()!;
  return symbol;
}
