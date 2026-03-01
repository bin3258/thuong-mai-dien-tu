import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

// Đảm bảo IP này là IP máy tính chạy Backend của bạn
export const BASE_URL = "http://192.168.1.98:8080";

export const publicApi = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: { "Content-Type": "application/json" },
});

export const privateApi = axios.create({
  baseURL: `${BASE_URL}/api`,
});

/* ================= REQUEST INTERCEPTOR ================= */
privateApi.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("jwt-token");
    
    // Log để kiểm tra Token có bị mất khi nhấn thanh toán không
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log(`✅ [Request] ${config.method?.toUpperCase()} ${config.url} - Token attached`);
    } else {
      console.warn(`⚠️ [Request] ${config.url} - No token found!`);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* ================= RESPONSE INTERCEPTOR ================= */
privateApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.log("🔴 [Response Error] Status:", error.response.status);
      console.log("🔴 [Response Error] Data:", error.response.data);
      
      // Nếu 401/403 thì chỉ log, việc văng về login nên để UI quyết định hoặc dùng AuthGuard
      if (error.response.status === 401) {
        console.error("Phiên đăng nhập đã hết hạn.");
      }
    } else {
      console.error("🔴 [Network Error] Không thể kết nối tới Server");
    }
    return Promise.reject(error);
  }
);