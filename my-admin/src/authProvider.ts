import { AuthProvider, HttpError } from "react-admin";
import axios from "axios";

const API_URL = "http://localhost:8080/api";
const ADMIN_TOKEN_KEY = "admin-jwt-token";
const ADMIN_USERNAME_KEY = "admin-username";

export const authProvider: AuthProvider = {
  login: async ({ username, password }) => {
    const res = await axios.post(`${API_URL}/admin/login`, {
      email: username,
      password,
    });

    const token = res.data?.["jwt-token"];
    if (!token) return Promise.reject(new Error("Không nhận được token"));

    // lưu token admin riêng
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
    localStorage.setItem(ADMIN_USERNAME_KEY, username);

    return Promise.resolve();
  },

  logout: () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_USERNAME_KEY);
    return Promise.resolve();
  },

  checkAuth: () => {
    return localStorage.getItem(ADMIN_TOKEN_KEY) ? Promise.resolve() : Promise.reject();
  },

  checkError: (error: HttpError) => {
    if (error.status === 401 || error.status === 403) {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      localStorage.removeItem(ADMIN_USERNAME_KEY);
      return Promise.reject();
    }
    return Promise.resolve();
  },

  getIdentity: async () => {
    const username = localStorage.getItem(ADMIN_USERNAME_KEY);
    if (!username) return Promise.reject();

    return Promise.resolve({ id: username, fullName: username });
  },

  getPermissions: () => Promise.resolve(),
};
