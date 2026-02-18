import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowUpDown, Download } from "lucide-react";
import { LiquidityPool } from "@/types";
import { createSwapOperation, openBeetLink } from "@/lib/deeplink";
import { useToast } from "@/components/ui/use-toast";
import bitsharesApi from "@/lib/bitsharesApi";

interface SwapDialogProps {
  pool: LiquidityPool | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountName: string | null;
}

// Helper function to simplify asset symbols for display
const simplifySymbol = (symbol: string): string => {
  if (symbol === "VAULTA") return symbol;
  if (symbol.includes(".")) return symbol.split(".").pop()!;
  return symbol;
};

export default function SwapDialog({ pool, open, onOpenChange, accountName }: SwapDialogProps) {
  const [isSwapReversed, setIsSwapReversed] = useState(false);
  const [inputAmount, setInputAmount] = useState("");
  const [estimatedOutput, setEstimatedOutput] = useState("");
  const { toast } = useToast();

  // Reset values when dialog opens or pool changes
  useEffect(() => {
    if (open && pool) {
      setInputAmount("");
      setEstimatedOutput("");
      setIsSwapReversed(false);
    }
  }, [open, pool]);

  // When input amount changes, calculate estimated output
  useEffect(() => {
    if (!pool || !inputAmount || parseFloat(inputAmount) <= 0) {
      setEstimatedOutput("");
      return;
    }

    // In a real implementation, you would call the pool's price calculation function
    // This is a simplified example just for demonstration purposes
    const inputValue = parseFloat(inputAmount);
    
    // Simple approximation formula - in real world, use proper formula based on pool ratios
    if (!isSwapReversed) {
      // A → B: This is a very simplified calculation and should be replaced with proper formula
      const price = pool.assetB.amount / pool.assetA.amount;
      setEstimatedOutput((inputValue * price * 0.997).toFixed(pool.assetB.precision)); // 0.997 accounts for 0.3% fee
    } else {
      // B → A
      const price = pool.assetA.amount / pool.assetB.amount;
      setEstimatedOutput((inputValue * price * 0.997).toFixed(pool.assetA.precision));
    }
  }, [inputAmount, pool, isSwapReversed]);

  const handleSwapDirection = () => {
    setIsSwapReversed(!isSwapReversed);
    setInputAmount("");
    setEstimatedOutput("");
  };

  const createSwapTransaction = () => {
    if (!pool || !accountName) {
      return null;
    }

    if (!inputAmount || parseFloat(inputAmount) <= 0) {
      return null;
    }

    try {
      const inputAssetId = isSwapReversed ? pool.assetB.id : pool.assetA.id;
      const outputAssetId = isSwapReversed ? pool.assetA.id : pool.assetB.id;
      
      const inputAmountRaw = Math.floor(
        parseFloat(inputAmount) * 10 ** (isSwapReversed ? pool.assetB.precision : pool.assetA.precision)
      );
      
      // For minimum to receive, we apply a 1% slippage tolerance
      const minToReceiveAmount = Math.floor(
        parseFloat(estimatedOutput) * 0.99 * 10 ** (isSwapReversed ? pool.assetA.precision : pool.assetB.precision)
      );

      return createSwapOperation(
        accountName,
        pool.id,
        inputAssetId,
        outputAssetId,
        inputAmountRaw,
        minToReceiveAmount
      );
    } catch (error) {
      console.error("Swap transaction creation error:", error);
      return null;
    }
  };

  const handleExecuteSwap = () => {
    if (!pool || !accountName) {
      toast({
        title: "Error",
        description: "Please connect your account first",
        variant: "destructive"
      });
      return;
    }

    if (!inputAmount || parseFloat(inputAmount) <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid amount to swap",
        variant: "destructive"
      });
      return;
    }

    try {
      const swapParams = createSwapTransaction();
      if (!swapParams) {
        throw new Error("Failed to create swap transaction");
      }

      // Open the BeetEOS deeplink
      openBeetLink(swapParams);
      
      // Close the dialog
      onOpenChange(false);
      
      // Show toast notification
      toast({
        title: "Swap Initiated",
        description: "BeetEOS has been requested to execute the swap"
      });
    } catch (error) {
      console.error("Swap error:", error);
      toast({
        title: "Swap Failed",
        description: "There was an error initiating the swap",
        variant: "destructive"
      });
    }
  };

  const handleDownloadTransaction = () => {
    const swapParams = createSwapTransaction();
    if (!swapParams) {
      toast({
        title: "Error",
        description: "Failed to create swap transaction",
        variant: "destructive"
      });
      return;
    }

    // Create a blob from the transaction JSON
    const blob = new Blob([JSON.stringify(swapParams, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    // Create a link and trigger download
    const link = document.createElement("a");
    link.href = url;
    link.download = `swap-${pool?.assetA.symbol}-${pool?.assetB.symbol}-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    URL.revokeObjectURL(url);
    
    toast({
      title: "Transaction Downloaded",
      description: "Import this JSON file into your Beet wallet"
    });
  };

  if (!pool) return null;

  const inputAsset = isSwapReversed ? pool.assetB : pool.assetA;
  const outputAsset = isSwapReversed ? pool.assetA : pool.assetB;
  
  const inputAssetSimplified = simplifySymbol(inputAsset.symbol);
  const outputAssetSimplified = simplifySymbol(outputAsset.symbol);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Swap Assets</DialogTitle>
          <DialogDescription>
            Exchange {inputAssetSimplified} for {outputAssetSimplified} using the liquidity pool.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <label htmlFor="input-amount" className="text-sm font-medium">
              You Pay ({inputAssetSimplified})
            </label>
            <Input
              id="input-amount"
              type="number"
              placeholder={`0.00 ${inputAssetSimplified}`}
              value={inputAmount}
              onChange={(e) => setInputAmount(e.target.value)}
            />
          </div>

          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSwapDirection}
              className="rounded-full h-8 w-8 bg-accent"
            >
              <ArrowUpDown className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2">
            <label htmlFor="output-amount" className="text-sm font-medium">
              You Receive ({outputAssetSimplified})
            </label>
            <Input
              id="output-amount"
              type="text"
              placeholder={`0.00 ${outputAssetSimplified}`}
              value={estimatedOutput}
              readOnly
              className="bg-muted"
            />
          </div>

          <div className="text-xs text-muted-foreground mt-2">
            <p>Exchange rate: Calculated based on pool liquidity</p>
            <p>Fee: 0.3% of swap amount</p>
          </div>
        </div>

        <DialogFooter>
          <Button 
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            variant="outline"
            onClick={handleDownloadTransaction}
            disabled={!accountName || !inputAmount || parseFloat(inputAmount) <= 0}
            className="flex items-center gap-1"
          >
            <Download className="h-4 w-4" /> Download JSON
          </Button>
          <Button 
            onClick={handleExecuteSwap}
            disabled={!accountName || !inputAmount || parseFloat(inputAmount) <= 0}
            className="bg-bitshares-primary hover:bg-bitshares-secondary"
          >
            Swap with BeetEOS
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
