import { DashboardUtilityPage } from "@/components/dashboard-pages";
import { getDecompositionData } from "@/lib/decomposition-data";

export default function DataPage() {
  return <DashboardUtilityPage kind="data" initialData={getDecompositionData()} />;
}
