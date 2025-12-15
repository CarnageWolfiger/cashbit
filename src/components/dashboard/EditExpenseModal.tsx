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
import { DEFAULT_CATEGORIES } from "@/lib/defaultCategories";

interface Category {
  id: string;
  name: string;
  color: string;
}

interface Expense {
  id: string;
  description: string | null;
  amount: number;
  date: string;
  category_id: string | null;
}

interface EditExpenseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expense: Expense | null;
  onSuccess: () => void;
}

const EditExpenseModal = ({ open, onOpenChange, expense, onSuccess }: EditExpenseModalProps) => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    amount: "",
    description: "",
    category_id: "",
    date: "",
  });

  useEffect(() => {
    if (expense) {
      setFormData({
        amount: expense.amount.toString(),
        description: expense.description || "",
        category_id: expense.category_id || "",
        date: expense.date,
      });
    }
  }, [expense]);

  const createDefaultCategories = async () => {
    if (!user) return;

    const categoriesToInsert = DEFAULT_CATEGORIES.map((cat) => ({
      user_id: user.id,
      name: cat.name,
      color: cat.color,
      icon: cat.icon,
      is_default: true,
    }));

    const { data } = await supabase
      .from("categories")
      .insert(categoriesToInsert)
      .select("id, name, color");

    return data;
  };

  useEffect(() => {
    if (!user || !open) return;

    const fetchCategories = async () => {
      const { data } = await supabase
        .from("categories")
        .select("id, name, color")
        .order("name");

      if (data && data.length > 0) {
        setCategories(data);
      } else {
        // No categories exist, create defaults
        const newCategories = await createDefaultCategories();
        if (newCategories) {
          setCategories(newCategories);
        }
      }
    };

    fetchCategories();
  }, [user, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !expense) return;

    setIsLoading(true);

    const { error } = await supabase
      .from("expenses")
      .update({
        amount: parseFloat(formData.amount),
        description: formData.description || null,
        category_id: formData.category_id || null,
        date: formData.date,
      })
      .eq("id", expense.id);

    setIsLoading(false);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update expense.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Expense updated successfully!",
      });
      onOpenChange(false);
      onSuccess();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-amount">Amount</Label>
            <Input
              id="edit-amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description">Description</Label>
            <Input
              id="edit-description"
              placeholder="What was this expense for?"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-category">Category</Label>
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
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: cat.color }} 
                      />
                      {cat.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-date">Date</Label>
            <Input
              id="edit-date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditExpenseModal;
