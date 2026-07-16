import { DashboardUtilityPage } from "@/components/dashboard-pages";
import { getDecompositionData } from "@/lib/decomposition-data";

export default function ModelsPage() {
  return <DashboardUtilityPage kind="models" initialData={getDecompositionData()} />;
}
