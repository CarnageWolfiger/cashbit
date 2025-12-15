import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface EditBudgetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budget: {
    id: string;
    categoryName: string;
    budgetAmount: number;
  } | null;
  onSuccess: () => void;
}

const EditBudgetModal = ({ open, onOpenChange, budget, onSuccess }: EditBudgetModalProps) => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (budget) {
      setAmount(budget.budgetAmount.toString());
    }
  }, [budget]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !budget) return;

    setIsLoading(true);

    const { error } = await supabase
      .from("budgets")
      .update({ amount: parseFloat(amount) })
      .eq("id", budget.id);

    setIsLoading(false);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update budget. Please try again.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Budget updated successfully!",
      });
      onOpenChange(false);
      onSuccess();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Budget - {budget?.categoryName}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-budget-amount">Monthly Budget Amount</Label>
            <Input
              id="edit-budget-amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Updating..." : "Update Budget"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditBudgetModal;
