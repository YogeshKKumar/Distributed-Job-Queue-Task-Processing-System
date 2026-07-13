import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api/v1",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers = config.headers ?? {};
    (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const refresh = localStorage.getItem("refreshToken");
    const requestConfig = error.config as typeof error.config & { __retried?: boolean };
    if (error.response?.status === 401 && refresh && !requestConfig.__retried) {
      requestConfig.__retried = true;
      const { data } = await axios.post("/api/v1/auth/refresh", { refresh_token: refresh });
      localStorage.setItem("accessToken", data.access_token);
      localStorage.setItem("refreshToken", data.refresh_token);
      requestConfig.headers = requestConfig.headers ?? {};
      (requestConfig.headers as Record<string, string>).Authorization = `Bearer ${data.access_token}`;
      return api.request(requestConfig);
    }
    throw error;
  },
);
