import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrency } from "@/contexts/CurrencyContext";

interface MonthlyData {
  month: string;
  amount: number;
}

const TrendChart = () => {
  const { user } = useAuth();
  const { formatAmount, convertAmount, currency } = useCurrency();
  const [data, setData] = useState<MonthlyData[]>([]);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const now = new Date();
      const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

      const { data: expenses } = await supabase
        .from("expenses")
        .select("amount, date")
        .gte("date", sixMonthsAgo.toISOString().split('T')[0]);

      const monthlyMap = new Map<string, number>();
      
      // Initialize last 6 months
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = date.toLocaleString("default", { month: "short" });
        monthlyMap.set(key, 0);
      }

      expenses?.forEach((expense) => {
        const date = new Date(expense.date);
        const key = date.toLocaleString("default", { month: "short" });
        const current = monthlyMap.get(key) || 0;
        monthlyMap.set(key, current + Number(expense.amount));
      });

      const chartData = Array.from(monthlyMap.entries()).map(([month, amount]) => ({
        month,
        amount,
      }));

      setData(chartData);
    };

    fetchData();
  }, [user]);

  return (
    <Card className="bg-card border-border/50">
      <CardHeader>
        <CardTitle className="text-foreground">Spending Trend</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="month"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickFormatter={(value) => `${currency.symbol}${convertAmount(value).toFixed(0)}`}
              />
              <Tooltip
                formatter={(value: number) => [formatAmount(value), "Spending"]}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="hsl(var(--primary))"
                strokeWidth={3}
                dot={{ fill: "hsl(var(--primary))", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default TrendChart;
