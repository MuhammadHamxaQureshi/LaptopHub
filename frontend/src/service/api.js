import axios from "axios";

let accessToken = null;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000",
});

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export function clearAccessToken() {
  accessToken = null;
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && accessToken) {
      clearAccessToken();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("laptophub:session-expired"));
      }
    }
    return Promise.reject(error);
  },
);

export async function registerUser(data) {
  return await api.post("/auth/register", data);
}

export async function loginUser(data) {
  return await api.post("/auth/login", data);
}

export async function addProduct(data) {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (key === "image") {
      if (value?.[0]) formData.append("image", value[0]);
      return;
    }
    formData.append(key, value);
  });
  return await api.post("/products/add", formData);
}

export async function getProducts() {
  return await api.get("/products");
}

export async function getAdminProducts() {
  return await api.get("/products/admin");
}

export async function getMyProducts() {
  return await api.get("/products/mine");
}

export async function updateProduct(data) {
  return await api.post("/products/update", data);
}

export async function deleteProduct(data) {
  return await api.post("/products/delete", data);
}

export async function searchProducts(data) {
  return await api.post("/products/search", data);
}

export async function placeOrder(data) {
  return await api.post("/orders/place", data);
}

export async function getMyOrders() {
  return await api.get("/orders/mine");
}

export async function deleteOrder(data) {
  return await api.post("/orders/cancel", data);
}

export async function getProfile() {
  return await api.get("/profile");
}

export async function updateProfile(data) {
  return await api.post("/profile/update", data);
}
