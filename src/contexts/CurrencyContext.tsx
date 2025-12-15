import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useAuth } from "./AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
  rate: number; // Rate relative to USD
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: "USD", symbol: "$", name: "US Dollar", rate: 1 },
  { code: "EUR", symbol: "€", name: "Euro", rate: 0.92 },
  { code: "GBP", symbol: "£", name: "British Pound", rate: 0.79 },
  { code: "INR", symbol: "₹", name: "Indian Rupee", rate: 83.12 },
  { code: "JPY", symbol: "¥", name: "Japanese Yen", rate: 149.50 },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", rate: 1.36 },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", rate: 1.53 },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan", rate: 7.24 },
  { code: "BRL", symbol: "R$", name: "Brazilian Real", rate: 4.97 },
  { code: "MXN", symbol: "$", name: "Mexican Peso", rate: 17.15 },
];

interface CurrencyContextType {
  currency: CurrencyInfo;
  setCurrency: (code: string) => Promise<void>;
  formatAmount: (amount: number) => string;
  convertAmount: (amount: number) => number;
  isLoading: boolean;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [currency, setCurrencyState] = useState<CurrencyInfo>(CURRENCIES[0]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCurrency = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("currency")
          .eq("id", user.id)
          .single();

        if (error) throw error;

        if (data?.currency) {
          const found = CURRENCIES.find((c) => c.code === data.currency);
          if (found) setCurrencyState(found);
        }
      } catch (error) {
        console.error("Error fetching currency preference:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCurrency();
  }, [user]);

  const setCurrency = async (code: string) => {
    if (!user) return;

    const found = CURRENCIES.find((c) => c.code === code);
    if (!found) return;

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ currency: code })
        .eq("id", user.id);

      if (error) throw error;
      setCurrencyState(found);
    } catch (error) {
      console.error("Error updating currency preference:", error);
      throw error;
    }
  };

  const convertAmount = (amount: number): number => {
    // All amounts in DB are stored in USD, convert to selected currency
    return amount * currency.rate;
  };

  const formatAmount = (amount: number): string => {
    const converted = convertAmount(amount);
    return `${currency.symbol}${converted.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  return (
    <CurrencyContext.Provider
      value={{ currency, setCurrency, formatAmount, convertAmount, isLoading }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
};
