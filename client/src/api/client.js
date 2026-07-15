import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export const recommendSections = (incidentText, inputMode = "text") =>
  api.post("/sections/recommend", { incidentText, inputMode }).then((r) => r.data);

export const lookupByIpc = (number) =>
  api.get(`/sections/ipc/${number}`).then((r) => r.data);

export const lookupByBns = (number) =>
  api.get(`/sections/bns/${number}`).then((r) => r.data);

export const listAllSections = () => api.get("/sections").then((r) => r.data);

export const compareSection = (payload) =>
  api.post("/sections/compare", payload).then((r) => r.data);

export const generateFir = (payload) =>
  api.post("/fir/generate", payload).then((r) => r.data);

export default api;
