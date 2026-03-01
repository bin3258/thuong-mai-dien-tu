import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect } from "react";
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, {
    Easing,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";

const PRIMARY = "#ef4444";

export default function PaymentFailedScreen() {
  const params = useLocalSearchParams();
  const reason = params.reason ?? "cancelled";

  const scale = useSharedValue(0.6);
  const rotate = useSharedValue(0);

  useEffect(() => {
    // Scale mượt khi vào màn
    scale.value = withTiming(1, {
      duration: 400,
      easing: Easing.out(Easing.exp),
    });

    // Xoay nhẹ liên tục
    rotate.value = withRepeat(
      withTiming(360, {
        duration: 2000,
        easing: Easing.linear,
      }),
      -1,
      false
    );

    const timer = setTimeout(() => {
      router.replace("/(tabs)/home");
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const animatedIcon = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  return (
    <LinearGradient
      colors={["#fff1f2", "#ffe4e6", "#ffffff"]}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={styles.root}>
        <View style={styles.container}>
          {/* ICON X TỰ VẼ */}
          <Animated.View style={[styles.circle, animatedIcon]}>
            <View style={styles.line1} />
            <View style={styles.line2} />
          </Animated.View>

          {/* TITLE */}
          <Animated.Text
            entering={FadeInUp.delay(200)}
            style={styles.title}
          >
            Thanh toán thất bại
          </Animated.Text>

          {/* DESC */}
          <Animated.Text
            entering={FadeInUp.delay(300)}
            style={styles.desc}
          >
            {reason === "cancelled"
              ? "Bạn đã hủy giao dịch thanh toán."
              : "Giao dịch không thành công. Vui lòng thử lại."}
          </Animated.Text>

          {/* BUTTON */}
          <Animated.View
            entering={FadeInUp.delay(400)}
            style={{ width: "100%" }}
          >
            <TouchableOpacity
              style={styles.btnRetry}
              activeOpacity={0.85}
              onPress={() => router.replace("/(tabs)/home")}
            >
              <Text style={styles.btnText}>
                Quay về trang chủ
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  /* ===== ICON ===== */

  circle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: PRIMARY,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 6,
  },

  line1: {
    position: "absolute",
    width: 36,
    height: 4,
    backgroundColor: "#fff",
    borderRadius: 2,
    transform: [{ rotate: "45deg" }],
  },

  line2: {
    position: "absolute",
    width: 36,
    height: 4,
    backgroundColor: "#fff",
    borderRadius: 2,
    transform: [{ rotate: "-45deg" }],
  },

  /* ===== TEXT ===== */

  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 12,
  },

  desc: {
    fontSize: 15,
    color: "#6b7280",
    textAlign: "center",
    marginBottom: 40,
    lineHeight: 22,
    paddingHorizontal: 10,
  },

  /* ===== BUTTON ===== */

  btnRetry: {
    backgroundColor: PRIMARY,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 6,
  },

  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});