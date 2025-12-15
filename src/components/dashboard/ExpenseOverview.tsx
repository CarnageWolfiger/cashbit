import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrency } from "@/contexts/CurrencyContext";
import { DollarSign, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";

interface OverviewData {
  totalSpent: number;
  monthlySpent: number;
  monthlyBudget: number;
  totalSavings: number;
}

const ExpenseOverview = () => {
  const { user } = useAuth();
  const { formatAmount } = useCurrency();
  const [data, setData] = useState<OverviewData>({
    totalSpent: 0,
    monthlySpent: 0,
    monthlyBudget: 0,
    totalSavings: 0,
  });

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();

      // Fetch monthly expenses
      const { data: expenses } = await supabase
        .from("expenses")
        .select("amount")
        .gte("date", startOfMonth.split('T')[0])
        .lte("date", endOfMonth.split('T')[0]);

      // Fetch monthly budgets
      const { data: budgets } = await supabase
        .from("budgets")
        .select("amount")
        .eq("month", now.getMonth() + 1)
        .eq("year", now.getFullYear());

      // Fetch goals (savings)
      const { data: goals } = await supabase
        .from("goals")
        .select("current_amount");

      const monthlySpent = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
      const monthlyBudget = budgets?.reduce((sum, b) => sum + Number(b.amount), 0) || 0;
      const totalSavings = goals?.reduce((sum, g) => sum + Number(g.current_amount), 0) || 0;

      setData({
        totalSpent: monthlySpent,
        monthlySpent,
        monthlyBudget,
        totalSavings,
      });
    };

    fetchData();
  }, [user]);

  const cards = [
    {
      title: "Monthly Spending",
      value: data.monthlySpent,
      icon: TrendingDown,
      color: "text-rose-500",
      bgColor: "bg-rose-500/10",
    },
    {
      title: "Monthly Budget",
      value: data.monthlyBudget,
      icon: DollarSign,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Budget Remaining",
      value: Math.max(0, data.monthlyBudget - data.monthlySpent),
      icon: TrendingUp,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
    },
    {
      title: "Total Savings",
      value: data.totalSavings,
      icon: PiggyBank,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.title} className="bg-card border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{card.title}</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {formatAmount(card.value)}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-xl ${card.bgColor} flex items-center justify-center`}>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ExpenseOverview;
