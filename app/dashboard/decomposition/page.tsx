import { DecompositionView } from "@/components/decomposition-view";
import { getDecompositionData } from "@/lib/decomposition-data";

export default function DecompositionPage() {
  return <DecompositionView initialData={getDecompositionData()} />;
}
