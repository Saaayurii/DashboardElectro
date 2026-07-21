import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isMaxConfigured, sendMaxNotification } from "@/lib/max-notifications";

type MaxEvent =
  | { type: "test" }
  | { type: "anomaly"; time: string; load: number; residual: number };

export async function POST(request: Request) {
  const token = (await cookies()).get("energy_auth")?.value;
  if (token !== "demo-token") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const event = (await request.json()) as MaxEvent;
  if (event.type !== "test" && event.type !== "anomaly") {
    return NextResponse.json({ message: "Unsupported notification event" }, { status: 400 });
  }

  if (!isMaxConfigured()) {
    return NextResponse.json({ message: "MAX notifications are not configured" }, { status: 503 });
  }

  try {
    if (event.type === "test") {
      await sendMaxNotification({
        title: "ЭнергоАналитика: тестовое оповещение",
        lines: ["Интеграция с MAX подключена и готова к отправке событий."],
        dashboardPath: "/dashboard/settings",
      });
    } else {
      if (!Number.isFinite(event.load) || !Number.isFinite(event.residual) || !/^\d{2}:00$/.test(event.time)) {
        return NextResponse.json({ message: "Invalid anomaly payload" }, { status: 400 });
      }

      await sendMaxNotification({
        title: "ЭнергоАналитика: обнаружена аномалия",
        lines: [
          `Время: ${event.time}`,
          `Нагрузка: ${Math.round(event.load).toLocaleString("ru-RU")} МВт`,
          `Отклонение от модели: ${event.residual > 0 ? "+" : ""}${Math.round(event.residual).toLocaleString("ru-RU")} МВт`,
        ],
        dashboardPath: "/dashboard/day-story",
      });
    }
  } catch {
    return NextResponse.json({ message: "Unable to send MAX notification" }, { status: 502 });
  }

  return NextResponse.json({ status: "sent" });
}
