import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subWeeks, subMonths } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrency } from "@/contexts/CurrencyContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Download, FileText, FileSpreadsheet } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface ExpenseWithCategory {
  id: string;
  amount: number;
  description: string | null;
  date: string;
  categories: {
    name: string;
    color: string;
  } | null;
}

interface CategorySummary {
  name: string;
  color: string;
  total: number;
  count: number;
}

const Reports = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { formatAmount, convertAmount, currency } = useCurrency();
  const [periodType, setPeriodType] = useState<"week" | "month">("month");
  const [periodOffset, setPeriodOffset] = useState(0);
  const [expenses, setExpenses] = useState<ExpenseWithCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const getPeriodDates = () => {
    const now = new Date();
    if (periodType === "week") {
      const targetDate = subWeeks(now, periodOffset);
      return {
        start: startOfWeek(targetDate, { weekStartsOn: 1 }),
        end: endOfWeek(targetDate, { weekStartsOn: 1 }),
      };
    } else {
      const targetDate = subMonths(now, periodOffset);
      return {
        start: startOfMonth(targetDate),
        end: endOfMonth(targetDate),
      };
    }
  };

  const { start, end } = getPeriodDates();

  const periodLabel =
    periodType === "week"
      ? `${format(start, "MMM d")} - ${format(end, "MMM d, yyyy")}`
      : format(start, "MMMM yyyy");

  useEffect(() => {
    const fetchExpenses = async () => {
      if (!user) return;
      setIsLoading(true);

      const { data, error } = await supabase
        .from("expenses")
        .select("id, amount, description, date, categories(name, color)")
        .gte("date", format(start, "yyyy-MM-dd"))
        .lte("date", format(end, "yyyy-MM-dd"))
        .order("date", { ascending: false });

      if (error) {
        console.error("Error fetching expenses:", error);
      } else {
        setExpenses(data || []);
      }
      setIsLoading(false);
    };

    fetchExpenses();
  }, [user, periodType, periodOffset]);

  const totalSpending = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);

  const categorySummary: CategorySummary[] = expenses.reduce((acc, exp) => {
    const categoryName = exp.categories?.name || "Uncategorized";
    const categoryColor = exp.categories?.color || "#6b7280";
    
    const existing = acc.find((c) => c.name === categoryName);
    if (existing) {
      existing.total += Number(exp.amount);
      existing.count += 1;
    } else {
      acc.push({
        name: categoryName,
        color: categoryColor,
        total: Number(exp.amount),
        count: 1,
      });
    }
    return acc;
  }, [] as CategorySummary[]);

  categorySummary.sort((a, b) => b.total - a.total);

  const exportToCSV = () => {
    const headers = ["Date", "Description", "Category", `Amount (${currency.code})`];
    const rows = expenses.map((exp) => [
      format(new Date(exp.date), "yyyy-MM-dd"),
      exp.description || "",
      exp.categories?.name || "Uncategorized",
      convertAmount(Number(exp.amount)).toFixed(2),
    ]);

    // Add summary section
    rows.push([]);
    rows.push(["Summary by Category"]);
    rows.push(["Category", "Total", "Transactions"]);
    categorySummary.forEach((cat) => {
      rows.push([cat.name, convertAmount(cat.total).toFixed(2), cat.count.toString()]);
    });
    rows.push([]);
    rows.push(["Total Spending", convertAmount(totalSpending).toFixed(2)]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `spending-report-${periodLabel.replace(/\s/g, "-")}.csv`;
    link.click();

    toast({
      title: "Exported",
      description: "CSV report downloaded successfully.",
    });
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Title
    doc.setFontSize(20);
    doc.text("Spending Report", pageWidth / 2, 20, { align: "center" });
    
    doc.setFontSize(12);
    doc.text(periodLabel, pageWidth / 2, 28, { align: "center" });

    // Total spending
    doc.setFontSize(14);
    doc.text(`Total Spending: ${formatAmount(totalSpending)}`, 14, 42);

    // Category summary table
    doc.setFontSize(12);
    doc.text("Spending by Category", 14, 55);

    autoTable(doc, {
      startY: 60,
      head: [["Category", "Amount", "Transactions"]],
      body: categorySummary.map((cat) => [
        cat.name,
        formatAmount(cat.total),
        cat.count.toString(),
      ]),
      theme: "striped",
      headStyles: { fillColor: [99, 102, 241] },
    });

    // Transactions table
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.text("Transaction Details", 14, finalY);

    autoTable(doc, {
      startY: finalY + 5,
      head: [["Date", "Description", "Category", "Amount"]],
      body: expenses.map((exp) => [
        format(new Date(exp.date), "MMM d, yyyy"),
        exp.description || "-",
        exp.categories?.name || "Uncategorized",
        formatAmount(Number(exp.amount)),
      ]),
      theme: "striped",
      headStyles: { fillColor: [99, 102, 241] },
    });

    doc.save(`spending-report-${periodLabel.replace(/\s/g, "-")}.pdf`);

    toast({
      title: "Exported",
      description: "PDF report downloaded successfully.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold">Spending Reports</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={exportToCSV}>
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              CSV
            </Button>
            <Button variant="outline" size="sm" onClick={exportToPDF}>
              <FileText className="w-4 h-4 mr-2" />
              PDF
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Period selector */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <Select value={periodType} onValueChange={(v) => { setPeriodType(v as "week" | "month"); setPeriodOffset(0); }}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Weekly</SelectItem>
              <SelectItem value="month">Monthly</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPeriodOffset((p) => p + 1)}
            >
              Previous
            </Button>
            <span className="text-sm font-medium min-w-[160px] text-center">
              {periodLabel}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPeriodOffset((p) => Math.max(0, p - 1))}
              disabled={periodOffset === 0}
            >
              Next
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : expenses.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No expenses found for this period.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Spending
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{formatAmount(totalSpending)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Transactions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{expenses.length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Categories
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{categorySummary.length}</p>
                </CardContent>
              </Card>
            </div>

            {/* Category breakdown */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Spending by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {categorySummary.map((cat) => (
                    <div key={cat.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="font-medium">{cat.name}</span>
                        <span className="text-sm text-muted-foreground">
                          ({cat.count} {cat.count === 1 ? "transaction" : "transactions"})
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatAmount(cat.total)}</p>
                        <p className="text-xs text-muted-foreground">
                          {((cat.total / totalSpending) * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Transaction list */}
            <Card>
              <CardHeader>
                <CardTitle>All Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenses.map((exp) => (
                      <TableRow key={exp.id}>
                        <TableCell className="font-medium">
                          {format(new Date(exp.date), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>{exp.description || "-"}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: exp.categories?.color || "#6b7280" }}
                            />
                            {exp.categories?.name || "Uncategorized"}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatAmount(Number(exp.amount))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
};

export default Reports;
