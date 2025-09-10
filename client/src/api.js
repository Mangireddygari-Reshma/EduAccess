import axios from "axios";

const runtimeUrl = typeof window !== "undefined" && window.__APP_CONFIG__?.API_URL;
const envUrl = import.meta.env.VITE_API_URL;
const fallbackUrl = "/api";

const api = axios.create({
	baseURL: runtimeUrl || envUrl || fallbackUrl,
});

api.interceptors.request.use((config) => {
	const token = localStorage.getItem("token");
	if (token) config.headers.Authorization = `Bearer ${token}`;
	return config;
});

export default api;


