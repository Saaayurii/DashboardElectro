"use client";

import axios from "axios";
import type { DecompositionResponse, NilmInferenceResponse, NilmMiningResponse, NilmModelInfo, NilmRealInferenceResponse, NilmUploadResponse } from "./types";

export const api = axios.create({
  baseURL: "",
  headers: {
    "Content-Type": "application/json",
  },
});

const nilmApi = axios.create({
  baseURL: "/api/nilm",
  headers: { "Content-Type": "application/json" },
});

export async function login(email: string, password: string) {
  const { data } = await api.post("/api/auth/login", { email, password });
  return data as { user: { email: string; name: string; role: string }; token: string };
}

export async function fetchNilmDatasets() {
  const { data } = await nilmApi.get<{ datasets: string[] }>("/api/v1/datasets");
  return data.datasets;
}

export async function uploadNilmDataset(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await nilmApi.post<NilmUploadResponse>("/api/v1/datasets/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

/** @deprecated Legacy demo endpoint retained only for inactive compatibility views. */
export async function fetchDecomposition() {
  const { data } = await api.get<DecompositionResponse>("/api/decomposition");
  return data;
}

export async function fetchNilmModel() {
  const { data } = await nilmApi.get<NilmModelInfo>("/api/v1/model");
  return data;
}

export async function trainNilmModel(payload: { dataset_name: string; nominal_power_w: Record<string, number>; epochs: number; batch_size: number }) {
  const { data } = await nilmApi.post<NilmModelInfo>("/api/v1/model/train", payload);
  return data;
}

export async function runNilmInference(payload: { dataset_name: string; appliances: string[]; points: number; seed?: number | null }) {
  const { data } = await nilmApi.post<NilmInferenceResponse>("/api/v1/model/inference", payload);
  return data;
}

export async function runNilmRealInference(payload: { dataset_name: string }) {
  const { data } = await nilmApi.post<NilmRealInferenceResponse>("/api/v1/model/inference-real", payload);
  return data;
}

export async function runMiningDetection(payload: { dataset_name: string; points: number; seed?: number | null; additional_appliance_probability: number }) {
  const { data } = await nilmApi.post<NilmMiningResponse>("/api/v1/model/mining-detection", payload);
  return data;
}

export function getNilmDownloadUrl(downloadUrl: string) {
  return `/api/nilm${downloadUrl}`;
}
