import api from "./client.js";

function getToken() {
  return localStorage.getItem("nyayasetu_token") ||
    sessionStorage.getItem("nyayasetu_token");
}

function withAuthHeaders(headers = {}) {
  const token = getToken();
  return {
    ...headers,
    Authorization: `Bearer ${token}`,
  };
}

export function getAdminDashboardStats() {
  return api
    .get("/admin/dashboard", {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    })
    .then((r) => r.data);
}

export function getAdminUsers() {
  return api
    .get("/admin/users", {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    })
    .then((r) => r.data);
}

export function updateAdminUserRole(id, role) {
  return api
    .put(`/admin/users/${id}/role`, { role }, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    })
    .then((r) => r.data);
}

export function deleteAdminUser(id) {
  return api
    .delete(`/admin/users/${id}`, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    })
    .then((r) => r.data);
}

export function setAdminUserActive(id, isActive) {
  // New endpoint to be added on backend
  return api
    .put(
      `/admin/users/${id}/active`,
      { isActive },
      {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      }
    )
    .then((r) => r.data);
}

export function getAdminFirs() {
  return api
    .get("/admin/firs", {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    })
    .then((r) => r.data);
}

export function deleteAdminFirDraft(id) {
  return api
    .delete(`/admin/firs/${id}`, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    })
    .then((r) => r.data);
}

export function getAdminAnalytics() {
  return api
    .get("/admin/analytics", {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    })
    .then((r) => r.data);
}

