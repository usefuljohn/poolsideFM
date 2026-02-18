
import { useState, useEffect } from "react";
import AccountSelector from "./AccountSelector";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";

interface HeaderProps {
  onAccountSelected: (accountName: string) => void;
  selectedAccount: string | null;
  isAccountSelectorOpen: boolean;
  onAccountSelectorOpenChange: (open: boolean) => void;
}

export default function Header({ 
  onAccountSelected, 
  selectedAccount,
  isAccountSelectorOpen,
  onAccountSelectorOpenChange
}: HeaderProps) {
  const [theme, setTheme] = useState<"light" | "dark">("dark"); // Changed default to dark
  
  // Set initial theme when component mounts
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);
  
  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };
  
  return (
    <div className="w-full sticky top-0 z-10 backdrop-blur-md bg-background/80 border-b">
      <div className="container mx-auto flex justify-between items-center py-4">
        <div className="flex items-center gap-2">
          <img src="/lovable-uploads/20a8560d-b701-4d13-8529-04f3c21fa2c5.png" alt="BitShares Logo" className="h-8 w-8" />
          <h1 className="text-xl font-bold">
            <span className="text-bitshares-primary">BitShares</span>
            <span> Pools</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>
          
          <AccountSelector
            onAccountSelected={onAccountSelected}
            selectedAccount={selectedAccount}
            open={isAccountSelectorOpen}
            onOpenChange={onAccountSelectorOpenChange}
          />
        </div>
      </div>
    </div>
  );
}
