// Set VITE_API_URL (see frontend/.env.example) when the backend runs somewhere else
const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api";

export async function apiRequest(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");

  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let message = "Something went wrong";
    try {
      const data = await response.json();
      if (data.message) message = data.message;
    } catch {
      if (response.status === 401) message = "Invalid email or password";
    }
    throw new Error(message);
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}