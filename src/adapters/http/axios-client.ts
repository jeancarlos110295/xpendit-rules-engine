import axios, { type AxiosInstance } from "axios";

export function crearAxios(params: {
  baseUrl: string;
  timeoutMs: number;
  headers?: Record<string, string>;
}): AxiosInstance {
  const client = axios.create({
    baseURL: params.baseUrl,
    timeout: params.timeoutMs,
    headers: params.headers
  });

  client.interceptors.request.use((config) => {
    return config;
  });

  return client;
}
