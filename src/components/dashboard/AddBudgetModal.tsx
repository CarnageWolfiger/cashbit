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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface Category {
  id: string;
  name: string;
}

interface AddBudgetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddBudgetModal = ({ open, onOpenChange }: AddBudgetModalProps) => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const now = new Date();
  const [formData, setFormData] = useState({
    amount: "",
    category_id: "",
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  });

  useEffect(() => {
    if (!user || !open) return;

    const fetchCategories = async () => {
      const { data } = await supabase
        .from("categories")
        .select("id, name")
        .order("name");

      if (data) setCategories(data);
    };

    fetchCategories();
  }, [user, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsLoading(true);

    const { error } = await supabase.from("budgets").upsert({
      user_id: user.id,
      amount: parseFloat(formData.amount),
      category_id: formData.category_id || null,
      month: formData.month,
      year: formData.year,
    }, {
      onConflict: 'user_id,category_id,month,year'
    });

    setIsLoading(false);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to set budget. Please try again.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Budget set successfully!",
      });
      setFormData({
        amount: "",
        category_id: "",
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      });
      onOpenChange(false);
      window.location.reload();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Set Budget</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="budget-amount">Monthly Budget Amount</Label>
            <Input
              id="budget-amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget-category">Category</Label>
            <Select
              value={formData.category_id}
              onValueChange={(value) => setFormData({ ...formData, category_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Setting..." : "Set Budget"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddBudgetModal;
