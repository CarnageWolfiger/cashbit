import { useState, useRef, useEffect } from "react";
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
import { Camera, Upload, Loader2, X } from "lucide-react";
import { DEFAULT_CATEGORIES } from "@/lib/defaultCategories";

interface Category {
  id: string;
  name: string;
  color: string;
}

interface ScanReceiptModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ScanReceiptModal = ({ open, onOpenChange }: ScanReceiptModalProps) => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [scannedData, setScannedData] = useState<{
    amount: string;
    description: string;
    category_id: string;
    date: string;
  } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchCategories = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from("categories")
      .select("id, name, color")
      .order("name");

    if (data && data.length > 0) {
      setCategories(data);
    }
  };

  useEffect(() => {
    if (!user || !open) return;
    fetchCategories();
  }, [user, open]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Convert to base64
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setImagePreview(base64);
      await scanReceipt(base64);
    };
    reader.readAsDataURL(file);
  };

  const scanReceipt = async (imageBase64: string) => {
    setIsScanning(true);
    
    try {
      const { data, error } = await supabase.functions.invoke("scan-receipt", {
        body: { imageBase64 },
      });

      if (error) throw error;

      if (data?.success && data?.data) {
        const extracted = data.data;
        
        // Find matching category
        let categoryId = "";
        if (extracted.category) {
          const matchedCat = categories.find(
            (c) => c.name.toLowerCase() === extracted.category.toLowerCase()
          );
          if (matchedCat) {
            categoryId = matchedCat.id;
          }
        }

        setScannedData({
          amount: extracted.amount?.toString() || "",
          description: extracted.description || "",
          category_id: categoryId,
          date: extracted.date || new Date().toISOString().split("T")[0],
        });

        toast({
          title: "Receipt scanned",
          description: "Transaction details extracted. Please review and confirm.",
        });
      } else {
        throw new Error(data?.error || "Failed to scan receipt");
      }
    } catch (error) {
      console.error("Scan error:", error);
      toast({
        title: "Scan failed",
        description: error instanceof Error ? error.message : "Could not extract receipt details",
        variant: "destructive",
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !scannedData) return;

    setIsSubmitting(true);

    const { error } = await supabase.from("expenses").insert({
      user_id: user.id,
      amount: parseFloat(scannedData.amount),
      description: scannedData.description || null,
      category_id: scannedData.category_id || null,
      date: scannedData.date,
    });

    setIsSubmitting(false);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to add expense. Please try again.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Expense added from receipt!",
      });
      handleReset();
      onOpenChange(false);
      window.location.reload();
    }
  };

  const handleReset = () => {
    setImagePreview(null);
    setScannedData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="w-5 h-5" />
            Scan Receipt
          </DialogTitle>
        </DialogHeader>

        {!imagePreview ? (
          <div className="space-y-4">
            <div
              className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-1">
                Click to upload or take a photo
              </p>
              <p className="text-xs text-muted-foreground/70">
                Supports JPG, PNG, HEIC
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative">
              <img
                src={imagePreview}
                alt="Receipt preview"
                className="w-full max-h-48 object-contain rounded-lg bg-muted"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 bg-background/80 hover:bg-background"
                onClick={handleReset}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {isScanning ? (
              <div className="flex items-center justify-center gap-2 py-4">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm text-muted-foreground">Scanning receipt...</span>
              </div>
            ) : scannedData ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="scan-amount">Amount</Label>
                  <Input
                    id="scan-amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={scannedData.amount}
                    onChange={(e) =>
                      setScannedData({ ...scannedData, amount: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="scan-description">Description</Label>
                  <Input
                    id="scan-description"
                    placeholder="What was this expense for?"
                    value={scannedData.description}
                    onChange={(e) =>
                      setScannedData({ ...scannedData, description: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="scan-category">Category</Label>
                  <Select
                    value={scannedData.category_id}
                    onValueChange={(value) =>
                      setScannedData({ ...scannedData, category_id: value })
                    }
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
                  <Label htmlFor="scan-date">Date</Label>
                  <Input
                    id="scan-date"
                    type="date"
                    value={scannedData.date}
                    onChange={(e) =>
                      setScannedData({ ...scannedData, date: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={handleReset}
                  >
                    Scan Another
                  </Button>
                  <Button type="submit" className="flex-1" disabled={isSubmitting}>
                    {isSubmitting ? "Adding..." : "Add Expense"}
                  </Button>
                </div>
              </form>
            ) : null}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ScanReceiptModal;
