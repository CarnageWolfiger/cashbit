import { useAuth } from "@/contexts/AuthContext";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import ExpenseOverview from "@/components/dashboard/ExpenseOverview";
import SpendingChart from "@/components/dashboard/SpendingChart";
import TrendChart from "@/components/dashboard/TrendChart";
import RecentTransactions from "@/components/dashboard/RecentTransactions";
import BudgetProgress from "@/components/dashboard/BudgetProgress";
import GoalsSection from "@/components/dashboard/GoalsSection";
import QuickActions from "@/components/dashboard/QuickActions";

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, {user?.user_metadata?.name?.split(' ')[0] || 'there'}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's your financial overview
          </p>
        </div>

        <QuickActions />
        
        <ExpenseOverview />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <SpendingChart />
          <TrendChart />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2">
            <RecentTransactions />
          </div>
          <div className="space-y-6">
            <BudgetProgress />
            <GoalsSection />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
