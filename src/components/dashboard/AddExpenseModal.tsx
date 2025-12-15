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
import { Plus } from "lucide-react";
import { DEFAULT_CATEGORIES } from "@/lib/defaultCategories";

interface Category {
  id: string;
  name: string;
  color: string;
}

interface AddExpenseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PRESET_COLORS = [
  "#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", 
  "#06b6d4", "#ec4899", "#14b8a6", "#f97316", "#84cc16"
];

const AddExpenseModal = ({ open, onOpenChange }: AddExpenseModalProps) => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryColor, setNewCategoryColor] = useState(PRESET_COLORS[0]);
  const [formData, setFormData] = useState({
    amount: "",
    description: "",
    category_id: "",
    date: new Date().toISOString().split("T")[0],
  });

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

  const fetchCategories = async () => {
    if (!user) return;
    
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

  useEffect(() => {
    if (!user || !open) return;
    fetchCategories();
  }, [user, open]);

  const handleCreateCategory = async () => {
    if (!user || !newCategoryName.trim()) return;

    const { data, error } = await supabase
      .from("categories")
      .insert({
        user_id: user.id,
        name: newCategoryName.trim(),
        color: newCategoryColor,
      })
      .select("id, name, color")
      .single();

    if (error) {
      toast({
        title: "Error",
        description: "Failed to create category.",
        variant: "destructive",
      });
      return;
    }

    if (data) {
      setCategories([...categories, data]);
      setFormData({ ...formData, category_id: data.id });
      setNewCategoryName("");
      setShowNewCategory(false);
      toast({
        title: "Category created",
        description: `"${data.name}" has been added.`,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsLoading(true);

    const { error } = await supabase.from("expenses").insert({
      user_id: user.id,
      amount: parseFloat(formData.amount),
      description: formData.description || null,
      category_id: formData.category_id || null,
      date: formData.date,
    });

    setIsLoading(false);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to add expense. Please try again.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Expense added successfully!",
      });
      setFormData({
        amount: "",
        description: "",
        category_id: "",
        date: new Date().toISOString().split("T")[0],
      });
      onOpenChange(false);
      window.location.reload();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="What was this expense for?"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="category">Category</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={() => setShowNewCategory(!showNewCategory)}
              >
                <Plus className="h-3 w-3 mr-1" />
                New
              </Button>
            </div>
            
            {showNewCategory && (
              <div className="p-3 border border-border rounded-lg space-y-3 bg-muted/30">
                <Input
                  placeholder="Category name"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Color</Label>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`w-6 h-6 rounded-full transition-all ${
                          newCategoryColor === color 
                            ? "ring-2 ring-offset-2 ring-offset-background ring-primary scale-110" 
                            : "hover:scale-105"
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => setNewCategoryColor(color)}
                      />
                    ))}
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="w-full"
                  onClick={handleCreateCategory}
                  disabled={!newCategoryName.trim()}
                >
                  Create Category
                </Button>
              </div>
            )}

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
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Adding..." : "Add Expense"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddExpenseModal;
