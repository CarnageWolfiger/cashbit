import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Target, Wallet, Camera } from "lucide-react";
import AddExpenseModal from "./AddExpenseModal";
import AddBudgetModal from "./AddBudgetModal";
import AddGoalModal from "./AddGoalModal";
import ScanReceiptModal from "./ScanReceiptModal";

const QuickActions = () => {
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [scanModalOpen, setScanModalOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap gap-3 mb-6">
        <Button
          onClick={() => setExpenseModalOpen(true)}
          className="bg-primary hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Expense
        </Button>
        <Button
          variant="outline"
          onClick={() => setScanModalOpen(true)}
          className="border-primary/50 hover:bg-primary/10"
        >
          <Camera className="w-4 h-4 mr-2" />
          Scan Receipt
        </Button>
        <Button
          variant="outline"
          onClick={() => setBudgetModalOpen(true)}
        >
          <Wallet className="w-4 h-4 mr-2" />
          Set Budget
        </Button>
        <Button
          variant="outline"
          onClick={() => setGoalModalOpen(true)}
        >
          <Target className="w-4 h-4 mr-2" />
          New Goal
        </Button>
      </div>

      <AddExpenseModal open={expenseModalOpen} onOpenChange={setExpenseModalOpen} />
      <AddBudgetModal open={budgetModalOpen} onOpenChange={setBudgetModalOpen} />
      <AddGoalModal open={goalModalOpen} onOpenChange={setGoalModalOpen} />
      <ScanReceiptModal open={scanModalOpen} onOpenChange={setScanModalOpen} />
    </>
  );
};

export default QuickActions;
