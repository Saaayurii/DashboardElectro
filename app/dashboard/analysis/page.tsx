import { DashboardUtilityPage } from "@/components/dashboard-pages";
import { getDecompositionData } from "@/lib/decomposition-data";

export default function AnalysisPage() {
  return <DashboardUtilityPage kind="analysis" initialData={getDecompositionData()} />;
}
