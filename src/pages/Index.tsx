import { useState, useEffect } from "react";
import { LiquidityPool } from "@/types";
import Header from "@/components/Header";
import PoolTable from "@/components/PoolTable";
import StakedBtsCounter from "@/components/StakedBtsCounter";
import { useToast } from "@/components/ui/use-toast";
import bitsharesApi from "@/lib/bitsharesApi";
import { ArrowRight, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";

const Index = () => {
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [pools, setPools] = useState<LiquidityPool[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAccountSelectorOpen, setIsAccountSelectorOpen] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  useEffect(() => {
    async function connectToBitShares() {
      try {
        const connected = await bitsharesApi.connect();
        if (connected) {
          fetchPools();
        } else {
          toast({
            variant: "destructive",
            title: "Connection failed",
            description: "Failed to connect to BitShares network"
          });
        }
      } catch (err) {
        console.error("Connection error:", err);
        toast({
          variant: "destructive",
          title: "Connection error",
          description: "Could not connect to BitShares network"
        });
      }
    }
    connectToBitShares();
  }, []);

  const fetchPools = async () => {
    setLoading(true);
    try {
      const poolData = await bitsharesApi.getLiquidityPools();
      setPools(poolData);
    } catch (err) {
      console.error("Error fetching pools:", err);
      toast({
        variant: "destructive",
        title: "Failed to load pools",
        description: "Error fetching liquidity pool data"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAccountSelected = (accountName: string) => {
    setSelectedAccount(accountName);
  };

  const handleSwap = (poolId: string) => {
    console.log(`Swap in pool ${poolId}`);
  };

  const handleManageLiquidity = (poolId: string) => {
    console.log(`Manage liquidity in pool ${poolId}`);
    // In a real app, navigate to liquidity management page or open modal
  };

  // Include pool 28 in BTS page if it has BTS as assetA
  let btsPools = (pools || []).filter(pool => pool.assetA.symbol === "BTS");

  // Sort by descending Asset A amount (display amount, so convert for precision)
  btsPools = btsPools
    .slice()
    .sort(
      (a, b) =>
        (b.assetA.amount / Math.pow(10, b.assetA.precision)) -
        (a.assetA.amount / Math.pow(10, a.assetA.precision))
    );

  const totalAssets = btsPools.length;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header 
        onAccountSelected={handleAccountSelected} 
        selectedAccount={selectedAccount} 
        isAccountSelectorOpen={isAccountSelectorOpen}
        onAccountSelectorOpenChange={setIsAccountSelectorOpen}
      />
      <main className="container mx-auto py-8 px-4 flex-grow">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-muted-foreground">BitShares Liquidity Pools</h2>
          <Link to="/bitshares-info">
            <Button variant="outline" className="flex items-center gap-2">
              BitShares Info
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
            
        <div className="mb-6">
          <StakedBtsCounter pools={btsPools} />
        </div>
        
        {!selectedAccount ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-accent/50 p-6 mb-4">
              <UserRound className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-medium mb-2 text-muted-foreground">Select an Account to View Pools</h3>
            <p className="text-muted-foreground max-w-md mb-6">
              Connect your BitShares account to view your balances and interact with the liquidity pools.
            </p>
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => setIsAccountSelectorOpen(true)}
            >
              <UserRound className="h-4 w-4" />
              Select Account
            </Button>
          </div>
        ) : (
          <div className="bg-card shadow-sm border border-border rounded-lg">
            <PoolTable 
              pools={btsPools} 
              loading={loading}
            />
          </div>
        )}
          
        <div className="mt-8 flex justify-center">
          <Link to="/other-pools">
            <Button variant="secondary">Other Pools</Button>
          </Link>
        </div>
      </main>
      <footer className="py-6 border-t border-border">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          © 2025 Bit20 Creative Group
        </div>
      </footer>
    </div>
  );
}

export default Index;
