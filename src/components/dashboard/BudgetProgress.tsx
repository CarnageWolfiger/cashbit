import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrency } from "@/contexts/CurrencyContext";
import { toast } from "@/hooks/use-toast";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import EditBudgetModal from "./EditBudgetModal";

interface BudgetItem {
  id: string;
  categoryName: string;
  budgetAmount: number;
  spentAmount: number;
  color: string;
}

const BudgetProgress = () => {
  const { user } = useAuth();
  const { formatAmount } = useCurrency();
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [editingBudget, setEditingBudget] = useState<BudgetItem | null>(null);
  const [deletingBudget, setDeletingBudget] = useState<BudgetItem | null>(null);

  const fetchBudgets = async () => {
    if (!user) return;

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

    const { data: budgetData } = await supabase
      .from("budgets")
      .select(`
        id,
        amount,
        categories (id, name, color)
      `)
      .eq("month", now.getMonth() + 1)
      .eq("year", now.getFullYear());

    if (!budgetData || budgetData.length === 0) {
      setBudgets([]);
      return;
    }

    const { data: expenses } = await supabase
      .from("expenses")
      .select("amount, category_id")
      .gte("date", startOfMonth)
      .lte("date", endOfMonth);

    const spentByCategory = new Map<string, number>();
    expenses?.forEach((e) => {
      if (e.category_id) {
        const current = spentByCategory.get(e.category_id) || 0;
        spentByCategory.set(e.category_id, current + Number(e.amount));
      }
    });

    const items: BudgetItem[] = budgetData.map((b) => ({
      id: b.id,
      categoryName: b.categories?.name || "Unknown",
      budgetAmount: Number(b.amount),
      spentAmount: spentByCategory.get(b.categories?.id || "") || 0,
      color: b.categories?.color || "#6366f1",
    }));

    setBudgets(items);
  };

  useEffect(() => {
    fetchBudgets();
  }, [user]);

  const handleDelete = async () => {
    if (!deletingBudget) return;

    const { error } = await supabase
      .from("budgets")
      .delete()
      .eq("id", deletingBudget.id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete budget.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Budget deleted successfully!",
      });
      fetchBudgets();
    }
    setDeletingBudget(null);
  };

  return (
    <>
      <Card className="bg-card border-border/50">
        <CardHeader>
          <CardTitle className="text-foreground">Budget Progress</CardTitle>
        </CardHeader>
        <CardContent>
          {budgets.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No budgets set. Create one to track spending!
            </p>
          ) : (
            <div className="space-y-4">
              {budgets.map((budget) => {
                const percentage = Math.min((budget.spentAmount / budget.budgetAmount) * 100, 100);
                const isOverBudget = budget.spentAmount > budget.budgetAmount;

                return (
                  <div key={budget.id} className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-foreground">{budget.categoryName}</span>
                      <div className="flex items-center gap-2">
                        <span className={isOverBudget ? "text-destructive" : "text-muted-foreground"}>
                          {formatAmount(budget.spentAmount)} / {formatAmount(budget.budgetAmount)}
                        </span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditingBudget(budget)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => setDeletingBudget(budget)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                    <Progress
                      value={percentage}
                      className="h-2"
                      style={{ 
                        "--progress-background": isOverBudget ? "hsl(var(--destructive))" : budget.color 
                      } as React.CSSProperties}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <EditBudgetModal
        open={!!editingBudget}
        onOpenChange={(open) => !open && setEditingBudget(null)}
        budget={editingBudget}
        onSuccess={fetchBudgets}
      />

      <AlertDialog open={!!deletingBudget} onOpenChange={(open) => !open && setDeletingBudget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Budget</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the budget for "{deletingBudget?.categoryName}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default BudgetProgress;
