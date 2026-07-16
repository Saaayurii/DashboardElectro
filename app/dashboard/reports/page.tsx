import { DashboardUtilityPage } from "@/components/dashboard-pages";
import { getDecompositionData } from "@/lib/decomposition-data";

export default function ReportsPage() {
  return <DashboardUtilityPage kind="reports" initialData={getDecompositionData()} />;
}
