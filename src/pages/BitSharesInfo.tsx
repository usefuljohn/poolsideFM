
import { useState, useEffect } from "react";
import Header from "@/components/Header";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import bitsharesApi from "@/lib/bitsharesApi";
import { Info, ArrowLeft, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import AccountBalances from "@/components/AccountBalances";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface BitSharesInfo {
  price: number;
  volume_24h: number;
  percent_change_24h: number;
  percent_change_30d: number;
  total_supply: number;
  beta_value: number;
}

const BitSharesInfoPage = () => {
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [bitsharesInfo, setBitsharesInfo] = useState<BitSharesInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isAccountSelectorOpen, setIsAccountSelectorOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    async function connectAndFetch() {
      try {
        await bitsharesApi.connect();
        fetchBitsharesInfo();
      } catch (err) {
        console.error("Connection error:", err);
        setFetchError("Failed to connect to BitShares network");
        toast({
          variant: "destructive",
          title: "Connection failed",
          description: "Failed to connect to BitShares network"
        });
        // Even if connection fails, try to fetch the API data
        fetchBitsharesInfo();
      }
    }
    
    connectAndFetch();
  }, []);

  const fetchBitsharesInfo = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://api.coinpaprika.com/v1/tickers/bts-bitshares');
      if (!response.ok) {
        throw new Error('Failed to fetch BitShares information');
      }
      const data = await response.json();
      
      setBitsharesInfo({
        price: data.quotes.USD.price,
        volume_24h: data.quotes.USD.volume_24h,
        percent_change_24h: data.quotes.USD.percent_change_24h,
        percent_change_30d: data.quotes.USD.percent_change_30d,
        total_supply: data.total_supply,
        beta_value: data.beta_value
      });
      
      toast({
        title: "BitShares info loaded",
        description: "Successfully loaded BitShares information"
      });
      setFetchError(null);
    } catch (err) {
      console.error("Error fetching BitShares info:", err);
      setFetchError("Error fetching BitShares information");
      toast({
        variant: "destructive",
        title: "Failed to load data",
        description: "Could not fetch BitShares information"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAccountSelected = (accountName: string) => {
    setSelectedAccount(accountName);
  };

  const formatNumber = (num: number) => {
    if (num === null || num === undefined) return 'N/A';
    
    // Format different types of numbers appropriately
    if (Math.abs(num) < 0.01) {
      return num.toFixed(6);
    } else if (Math.abs(num) < 1) {
      return num.toFixed(4);
    } else if (Math.abs(num) >= 1000000) {
      return `${(num / 1000000).toFixed(2)}M`;
    } else if (Math.abs(num) >= 1000) {
      return `${(num / 1000).toFixed(2)}K`;
    }
    
    return num.toFixed(2);
  };

  const getChangeClass = (value: number) => {
    if (value > 0) return "text-green-600";
    if (value < 0) return "text-red-600";
    return "text-muted-foreground";
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header 
        onAccountSelected={handleAccountSelected} 
        selectedAccount={selectedAccount} 
        isAccountSelectorOpen={isAccountSelectorOpen}
        onAccountSelectorOpenChange={setIsAccountSelectorOpen}
      />
      
      <main className="container mx-auto py-8 px-4 flex-grow">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="outline" size="sm" className="flex items-center gap-2 hover:bg-accent/50">
                <ArrowLeft className="h-4 w-4" />
                Back to Pools
              </Button>
            </Link>
            <h2 className="text-2xl font-bold text-foreground">BitShares Info</h2>
          </div>
          <div className="flex items-center gap-3">
            {fetchError ? (
              <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
                Data error
              </Badge>
            ) : (
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                Live data
              </Badge>
            )}
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* About BitShares Card (moved up) */}
            <Card className="bg-card shadow-sm border-t-4 border-t-bitshares-primary">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium flex items-center gap-2">
                  <Info className="h-5 w-5 text-bitshares-primary" />
                  About BitShares (BTS)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  BitShares is a decentralized exchange that allows users to trade cryptocurrencies without the need for a central authority.
                </p>
                
                {loading ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((item) => (
                      <div key={item} className="bg-accent/20 animate-pulse h-16 rounded-md"></div>
                    ))}
                  </div>
                ) : bitsharesInfo ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-accent/20 p-3 rounded-md">
                      <div className="text-xs text-muted-foreground">Price (USD)</div>
                      <div className="text-lg font-semibold">${formatNumber(bitsharesInfo.price)}</div>
                    </div>
                    
                    <div className="bg-accent/20 p-3 rounded-md">
                      <div className="text-xs text-muted-foreground">24h Volume</div>
                      <div className="text-lg font-semibold">${formatNumber(bitsharesInfo.volume_24h)}</div>
                    </div>
                    
                    <div className="bg-accent/20 p-3 rounded-md">
                      <div className="text-xs text-muted-foreground">24h Change</div>
                      <div className={`text-lg font-semibold ${getChangeClass(bitsharesInfo.percent_change_24h)}`}>
                        {bitsharesInfo.percent_change_24h > 0 ? '+' : ''}
                        {formatNumber(bitsharesInfo.percent_change_24h)}%
                      </div>
                    </div>
                    
                    <div className="bg-accent/20 p-3 rounded-md">
                      <div className="text-xs text-muted-foreground">30d Change</div>
                      <div className={`text-lg font-semibold ${getChangeClass(bitsharesInfo.percent_change_30d)}`}>
                        {bitsharesInfo.percent_change_30d > 0 ? '+' : ''}
                        {formatNumber(bitsharesInfo.percent_change_30d)}%
                      </div>
                    </div>
                    
                    <div className="bg-accent/20 p-3 rounded-md">
                      <div className="text-xs text-muted-foreground">Total Supply</div>
                      <div className="text-lg font-semibold">{formatNumber(bitsharesInfo.total_supply)}</div>
                    </div>
                    
                    <div className="bg-accent/20 p-3 rounded-md">
                      <div className="text-xs text-muted-foreground">Beta Value</div>
                      <div className="text-lg font-semibold">{formatNumber(bitsharesInfo.beta_value)}</div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-destructive/10 text-destructive rounded-md">
                    Failed to load BitShares information
                  </div>
                )}
                
                <div className="flex items-center justify-between mt-4">
                  <Badge variant="secondary" className="bg-bitshares-soft text-bitshares-primary">
                    API: CoinPaprika
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* External Resources Card (moved down) */}
            <Card className="bg-card shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-medium text-card-foreground">
                  External Resources
                </CardTitle>
                <CardDescription>
                  Find related services and tools
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <a 
                    href="https://eosbuilder.vercel.app/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <Button 
                      variant="outline" 
                      className="flex items-center gap-2 bg-accent/50 border-bitshares-soft text-bitshares-primary hover:bg-accent"
                    >
                      <span>Looking for VAULTA (formerly EOS)?</span>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                  <a 
                    href="https://vaulta-exchange-haven.vercel.app/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <Button 
                      variant="outline" 
                      className="flex items-center gap-2 bg-accent/50 border-bitshares-soft text-bitshares-primary hover:bg-accent"
                    >
                      <span>Looking for PRIVACY?</span>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                  <a 
                    href="https://github.com/beetapp/beeteos/releases" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <Button 
                      variant="outline" 
                      className="flex items-center gap-2 bg-accent/50 border-bitshares-soft text-bitshares-primary hover:bg-accent"
                    >
                      <span>Looking for Beet Wallet?</span>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                  <a 
                    href="https://github.com/BTS-CM/astro-ui/releases/tag/v0.4.21" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <Button 
                      variant="outline" 
                      className="flex items-center gap-2 bg-accent/50 border-bitshares-soft text-bitshares-primary hover:bg-accent"
                    >
                      <span>BitShares Modern UI</span>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                  <a 
                    href="https://bts-vote-prep.vercel.app/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <Button 
                      variant="outline" 
                      className="flex items-center gap-2 bg-accent/50 border-bitshares-soft text-bitshares-primary hover:bg-accent"
                    >
                      <span>Portfolio</span>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                  <a 
                    href="https://bit20-beacon.vercel.app/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <Button 
                      variant="outline" 
                      className="flex items-center gap-2 bg-accent/50 border-bitshares-soft text-bitshares-primary hover:bg-accent"
                    >
                      <span>Bit20 Beacon</span>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="space-y-6">
            <AccountBalances account={selectedAccount} />
            
            {!selectedAccount && (
              <div className="beetify-card p-6 text-center space-y-4 hidden">
                <div className="rounded-full bg-bitshares-soft p-3 inline-flex">
                  <img 
                    src="/lovable-uploads/bc266b34-aea3-48c2-9811-c80e83b0a1b1.png" 
                    alt="BitShares Logo" 
                    className="h-6 w-6"
                  />
                </div>
                <h3 className="text-lg font-medium dark:text-white">Connect Your Account</h3>
                <p className="text-muted-foreground text-sm dark:text-gray-300">
                  Select an account to see your balances and interact with BitShares
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <footer className="py-6 border-t border-border">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2025 BitShares Info</p>
          <div className="flex justify-center gap-4 mt-2">
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default BitSharesInfoPage;
