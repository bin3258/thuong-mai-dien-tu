import AsyncStorage from "@react-native-async-storage/async-storage";
import { publicApi } from "./api";

export async function POST_LOGIN(email: string, password: string): Promise<string> {
  const response = await publicApi.post("/login", { email, password });

  // Kiểm tra nhiều trường hợp key phổ biến: "jwt-token", "token", hoặc "accessToken"
  const token = response.data["jwt-token"] || response.data.token || response.data.accessToken;

  if (!token) {
    console.error("❌ Login Response lacks token:", response.data);
    throw new Error("Không nhận được JWT token từ hệ thống.");
  }

  await AsyncStorage.setItem("jwt-token", token);
  return token;
}

export const FORGOT_PASSWORD = (email: string) => {
  return publicApi.post("/public/forgot-password", { email });
};