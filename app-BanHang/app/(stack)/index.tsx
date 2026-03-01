import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Platform, View } from "react-native";

export default function Index() {
  const router = useRouter();
  const params = useLocalSearchParams(); 

  useEffect(() => {
    const checkAuth = async () => {
      if (Platform.OS === "web") {
        const isSessionLock = sessionStorage.getItem("session_lock");

        // ƯU TIÊN 1: Nếu từ VNPay về (có cartId), tuyệt đối KHÔNG xóa token
        if (params.cartId) {
          console.log("💰 Có CartId từ VNPay, bỏ qua lệnh xóa token.");
          sessionStorage.setItem("session_lock", "active"); 
          // Đợi 1 chút cho app ổn định rồi sang trang Success
          setTimeout(() => {
            router.replace({
              pathname: "/success",
              params: { cartId: params.cartId, total: params.total }
            });
          }, 200);
          return;
        }

        // ƯU TIÊN 2: Nếu là khởi động mới (không có Lock) thì mới xóa
        if (!isSessionLock) {
          console.log("🚀 Khởi động mới hoàn toàn: Dọn dẹp bộ nhớ");
          await AsyncStorage.removeItem("jwt-token");
          localStorage.removeItem("jwt-token");
          sessionStorage.setItem("session_lock", "active");
        }
      }

      // KIỂM TRA TOKEN ĐỂ ĐIỀU HƯỚNG
      const token = await AsyncStorage.getItem("jwt-token");
      if (token && token !== "null") {
        router.replace("/(tabs)/home");
      } else {
        router.replace("/login");
      }
    };

    checkAuth();
  }, [params.cartId]); // Quan trọng: theo dõi cartId

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ActivityIndicator size="large" color="#ff3d00" />
    </View>
  );
}