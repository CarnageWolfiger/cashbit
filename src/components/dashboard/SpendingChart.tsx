import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrency } from "@/contexts/CurrencyContext";

interface CategorySpending {
  name: string;
  value: number;
  color: string;
}

const COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

const SpendingChart = () => {
  const { user } = useAuth();
  const { formatAmount, convertAmount } = useCurrency();
  const [data, setData] = useState<CategorySpending[]>([]);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

      const { data: expenses } = await supabase
        .from("expenses")
        .select(`
          amount,
          categories (name, color)
        `)
        .gte("date", startOfMonth)
        .lte("date", endOfMonth);

      if (!expenses || expenses.length === 0) {
        setData([{ name: "No expenses", value: 1, color: "#374151" }]);
        return;
      }

      const categoryMap = new Map<string, { value: number; color: string }>();
      
      expenses.forEach((expense, index) => {
        const categoryName = expense.categories?.name || "Uncategorized";
        const categoryColor = expense.categories?.color || COLORS[index % COLORS.length];
        const current = categoryMap.get(categoryName) || { value: 0, color: categoryColor };
        categoryMap.set(categoryName, {
          value: current.value + Number(expense.amount),
          color: current.color,
        });
      });

      const chartData = Array.from(categoryMap.entries()).map(([name, { value, color }]) => ({
        name,
        value,
        color,
      }));

      setData(chartData);
    };

    fetchData();
  }, [user]);

  return (
    <Card className="bg-card border-border/50">
      <CardHeader>
        <CardTitle className="text-foreground">Spending by Category</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => [formatAmount(value), "Amount"]}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default SpendingChart;
