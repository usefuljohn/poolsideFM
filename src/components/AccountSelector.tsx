
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { UserRound } from 'lucide-react';

interface AccountSelectorProps {
  onAccountSelected: (accountName: string) => void;
  selectedAccount: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AccountSelector: React.FC<AccountSelectorProps> = ({ 
  onAccountSelected, 
  selectedAccount,
  open,
  onOpenChange
}) => {
  const [accountName, setAccountName] = useState("");
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!accountName.trim()) {
      toast({
        variant: "destructive",
        title: "Account name required",
        description: "Please enter a BitShares account name."
      });
      return;
    }
    
    onAccountSelected(accountName);
    onOpenChange(false);
    toast({
      title: "Account selected",
      description: `Connected to account: ${accountName}`
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 min-w-[180px]">
          <UserRound className="h-4 w-4" />
          {selectedAccount ? selectedAccount : "Select Account"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-bitshares-primary">Connect to BitShares Account</DialogTitle>
          <DialogDescription>
            Enter your BitShares account name to view your balances and interact with pools.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="account" className="text-right">
                Account
              </Label>
              <Input
                id="account"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="e.g. bitsharesuser"
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" className="bg-bitshares-primary hover:bg-bitshares-secondary">Connect</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AccountSelector;
