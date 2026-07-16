import { DashboardUtilityPage } from "@/components/dashboard-pages";
import { getDecompositionData } from "@/lib/decomposition-data";

export default function VisualizationPage() {
  return <DashboardUtilityPage kind="visualization" initialData={getDecompositionData()} />;
}
