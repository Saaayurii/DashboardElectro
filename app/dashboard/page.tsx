import { DashboardOverview } from "@/components/dashboard-overview";
import { getDecompositionData } from "@/lib/decomposition-data";

export default function DashboardPage() {
  return <DashboardOverview initialData={getDecompositionData()} />;
}
