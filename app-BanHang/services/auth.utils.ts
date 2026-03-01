import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";

interface JwtPayload {
  sub: string;   // email thường nằm ở sub
  email?: string;
  role?: string;
}

export const getCurrentUser = async () => {
  const token = await AsyncStorage.getItem("jwt-token");
  if (!token) return null;

  const decoded: JwtPayload = jwtDecode(token);

  return {
    email: decoded.email || decoded.sub,
    role: decoded.role,
  };
};