import React from 'react';
import { useEffect, useState, useMemo } from "react";
import { LiquidityPool } from "@/types";
import Header from "@/components/Header";
import PoolSection from "@/components/PoolSection";
import { useToast } from "@/components/ui/use-toast";
import bitsharesApi from "@/lib/bitsharesApi";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import { applyPoolOverrides } from "@/lib/poolUtils";

const OtherPools = () => {
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [pools, setPools] = useState<LiquidityPool[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAccountSelectorOpen, setIsAccountSelectorOpen] = useState(false);
  const { toast } = useToast();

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
    // eslint-disable-next-line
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

  const filteredPools = useMemo(() => applyPoolOverrides(pools || []), [pools]);

  // Featured Pools section - keep the existing logic for the first 6 pools
  const featuredPools = filteredPools.slice(0, 6);
  
  // New WRAM pools section - filter for the specific pool IDs 530, 507, and 532
  const wramPools = filteredPools.filter(pool => 
    ["530", "507", "532"].includes(pool.id.split('.')[2])
  );

  return (
    <div className="min-h-screen flex flex-col bg-background dark:bg-gradient-to-b dark:from-background dark:to-accent/5">
      <Header 
        onAccountSelected={setSelectedAccount} 
        selectedAccount={selectedAccount}
        isAccountSelectorOpen={isAccountSelectorOpen}
        onAccountSelectorOpenChange={setIsAccountSelectorOpen}
      />
      <main className="container mx-auto py-8 flex-grow px-4 sm:px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-r from-bitshares-primary to-bitshares-secondary p-[2px] rounded-lg">
              <h2 className="text-2xl font-bold dark:text-white bg-background dark:bg-card px-4 py-2 rounded-lg">
                Bit20 Pools
              </h2>
            </div>
          </div>
          <Link to="/">
            <Button variant="outline" className="group hover:border-bitshares-primary transition-all duration-300 hover:bg-accent/50">
              <ArrowUp className="h-4 w-4 mr-1 transform rotate-[-90deg] group-hover:text-bitshares-primary transition-colors" />
              Back to Main Pools
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block p-4 animate-pulse-glow">
              <div className="h-8 w-8 rounded-full border-4 border-t-bitshares-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
            </div>
            <p className="mt-4 text-muted-foreground">Loading pool data...</p>
          </div>
        ) : (
          <div className="space-y-8 animate-fade-in">
            <PoolSection
              pools={featuredPools}
              referencePricePool={pools?.find(p => p.id === "1.19.248")}
              bit20Pools={["248", "112", "391", "42", "41", "276", "165"]}
              title="Featured Pools"
            />
            <PoolSection
              pools={wramPools}
              referencePricePool={pools?.find(p => p.id === "1.19.248")}
              bit20Pools={["530", "507", "532"]}
              title="WRAM Markets"
            />
          </div>
        )}
      </main>
      <footer className="py-6 border-t border-border backdrop-blur-sm">
        <div className="container mx-auto text-center text-sm text-muted-foreground dark:text-gray-400">
          © 2025 Bit20 Creative Group
        </div>
      </footer>
    </div>
  );
};

export default OtherPools;
