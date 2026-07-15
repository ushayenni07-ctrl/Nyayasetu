import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export function login({ email, password }) {
  return api
    .post("/auth/login", { email, password })
    .then((r) => r.data);
}

export function register({ name, email, password, role }) {
  return api
    .post("/auth/register", { name, email, password, role })
    .then((r) => r.data);
}

export function getProfile(token) {
  return api
    .get("/auth/profile", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    .then((r) => r.data);
}

