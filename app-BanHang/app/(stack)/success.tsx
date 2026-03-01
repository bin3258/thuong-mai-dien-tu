import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInUp,
  ZoomIn,
} from "react-native-reanimated";

const PRIMARY = "#2563eb";

export default function SuccessScreen() {
  const params = useLocalSearchParams();

  const cartId = params.cartId ?? "";
  const totalAmount = Number(params.totalAmount ?? 0);

  // ✅ TỰ ĐỘNG QUAY VỀ HOME
  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/(tabs)/home");
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.container}>
        {/* ICON SUCCESS */}
        <Animated.View
          entering={ZoomIn.springify().damping(14)}
          style={styles.iconWrapper}
        >
          <Ionicons
            name="checkmark-circle"
            size={120}
            color="#10b981"
          />
        </Animated.View>

        {/* TITLE */}
        <Animated.Text
          entering={FadeInUp.delay(150)}
          style={styles.title}
        >
          Đặt hàng thành công!
        </Animated.Text>

        {/* DESCRIPTION */}
        <Animated.Text
          entering={FadeInUp.delay(250)}
          style={styles.desc}
        >
          Cảm ơn bạn đã mua sắm. Đơn hàng #{cartId} đang được xử lý.
        </Animated.Text>

        {/* PRICE */}
        <Animated.Text
          entering={FadeInUp.delay(250)}
          style={styles.desc}
        >
          Thanh toán thành công. Đơn hàng #{cartId} đang được xử lý.
        </Animated.Text>

        {/* LOADING */}
        <Animated.View
          entering={FadeIn.delay(500)}
          style={styles.loadingSection}
        >
          <ActivityIndicator size="small" color="#6b7280" />
          <Text style={styles.redirectText}>
            Đang quay về trang chủ...
          </Text>
        </Animated.View>

        {/* BUTTON */}
        <Animated.View entering={FadeInUp.delay(600)} style={{ width: "100%" }}>
          <TouchableOpacity
            style={styles.btnHome}
            onPress={() => router.replace("/(tabs)/home")}
          >
            <Text style={styles.btnHomeText}>
              TIẾP TỤC MUA SẮM
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

/* ================= STYLE ================= */

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  iconWrapper: {
    marginBottom: 20,
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 6,
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1f2937",
    marginBottom: 10,
  },

  desc: {
    fontSize: 15,
    color: "#6b7280",
    textAlign: "center",
    marginBottom: 30,
    lineHeight: 22,
  },

  priceBox: {
    backgroundColor: "#f9fafb",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#f3f4f6",
    width: "100%",
  },

  priceLabel: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 4,
  },

  amount: {
    fontSize: 24,
    fontWeight: "800",
    color: "#ef4444",
  },

  loadingSection: {
    marginTop: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  redirectText: {
    fontSize: 13,
    color: "#9ca3af",
  },

  btnHome: {
    marginTop: 20,
    backgroundColor: PRIMARY,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },

  btnHomeText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
