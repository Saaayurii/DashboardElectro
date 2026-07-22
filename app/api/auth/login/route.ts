import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { email, password } = (await request.json()) as { email?: string; password?: string };
  const demoEmail = process.env.DEMO_AUTH_EMAIL || "demo@energy.local";
  const demoPassword = process.env.DEMO_AUTH_PASSWORD || "demo123";

  if (email === demoEmail && password === demoPassword) {
    return NextResponse.json({
      token: "demo-token",
      user: {
        email,
        name: "Роман Павлович",
        role: "Full-stack разработчик",
      },
    });
  }

  return NextResponse.json({ message: "Invalid demo credentials" }, { status: 401 });
}
