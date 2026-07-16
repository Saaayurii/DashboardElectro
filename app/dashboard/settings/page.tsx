import { DashboardUtilityPage } from "@/components/dashboard-pages";
import { getDecompositionData } from "@/lib/decomposition-data";

export default function SettingsPage() {
  return <DashboardUtilityPage kind="settings" initialData={getDecompositionData()} />;
}
