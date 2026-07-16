import type { Metadata } from "next";
import { DayStory } from "@/components/day-story";
import { getDayStoryData } from "@/lib/day-story-data";

export const metadata: Metadata = {
  title: "История одного дня",
  description: "Интерактивный разбор суточного профиля нагрузки электрической сети по тренду, сезонности и аномалиям.",
};

export default function DayStoryPage() {
  return <DayStory data={getDayStoryData()} />;
}
