"use client";

import axios from "axios";
import type { DecompositionResponse } from "./types";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "",
  headers: {
    "Content-Type": "application/json",
  },
});

export async function login(email: string, password: string) {
  const { data } = await api.post("/api/auth/login", { email, password });
  return data as { user: { email: string; name: string; role: string }; token: string };
}

export async function fetchDecomposition() {
  const { data } = await api.get<DecompositionResponse>("/api/decomposition");
  return data;
}
