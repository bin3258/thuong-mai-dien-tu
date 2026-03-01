import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

import { POST_LOGIN } from "../../services/auth.api";

/* ================= COLOR SYSTEM ================= */
const COLORS = {
  primary: "#2563EB",
  primaryLight: "#DBEAFE",
  background: "#FFFFFF",
  inputBg: "#F8FAFC",
  border: "#E5E7EB",
  focus: "#F59E0B",
  text: "#0F172A",
  textSub: "#64748B",
};

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<"email" | "password" | null>(null);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  /* ================= LOGIN LOGIC ================= */
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Toast.show({
        type: "error",
        text1: "Thiếu thông tin",
        text2: "Vui lòng nhập email và mật khẩu",
      });
      return;
    }

    if (!email.includes("@")) {
      Toast.show({
        type: "error",
        text1: "Email không hợp lệ",
        text2: "Vui lòng kiểm tra lại email",
      });
      return;
    }

    try {
      setLoading(true);
      const token = await POST_LOGIN(email, password);

      await AsyncStorage.multiSet([
        ["jwt-token", token],
        ["user-email", email],
      ]);

      Toast.show({
        type: "success",
        text1: "Đăng nhập thành công",
        text2: "Chào mừng bạn quay trở lại 👋",
      });

      setTimeout(() => {
        router.replace("/(tabs)/home");
      }, 800);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Đăng nhập thất bại",
        text2: "Email hoặc mật khẩu không đúng",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI RENDER ================= */
  return (
    <KeyboardAvoidingView
      // Đối với Android, 'padding' hoặc undefined thường ổn định hơn 'height'
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1 }}
    >
      <LinearGradient
        colors={[COLORS.background, COLORS.primaryLight]}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          // Ngăn việc chạm vào màn hình làm đóng bàn phím ngay lập tức
          keyboardShouldPersistTaps="always"
          // Tắt tối ưu hóa cắt view để tránh lỗi render trên React Native mới
          removeClippedSubviews={false}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.logoCircle}>
              <MaterialCommunityIcons
                name="chip"
                size={44}
                color={COLORS.primary}
              />
            </View>
            <Text style={styles.title}>Chào mừng trở lại</Text>
            <Text style={styles.subtitle}>
              Đăng nhập để tiếp tục mua sắm
            </Text>
          </View>

          {/* FORM CARD */}
          <View style={styles.card}>
            {/* EMAIL INPUT */}
            <View style={[styles.inputBox, focused === "email" && styles.inputFocus]}>
              <MaterialCommunityIcons
                name="account-outline"
                size={22}
                color={focused === "email" ? COLORS.focus : COLORS.textSub}
                style={{ marginRight: 10 }}
              />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor={COLORS.textSub}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoCorrect={false}
                importantForAutofill="no"
                autoComplete="off"
                textContentType="none"
                onFocus={() => setFocused("email")}
                onBlur={() => setFocused(null)}
              />
            </View>

            {/* PASSWORD INPUT */}
            <View style={[styles.inputBox, focused === "password" && styles.inputFocus]}>
              <MaterialCommunityIcons
                name="lock-outline"
                size={22}
                color={focused === "password" ? COLORS.focus : COLORS.textSub}
                style={{ marginRight: 10 }}
              />
              <TextInput
                style={styles.input}
                placeholder="Mật khẩu"
                placeholderTextColor={COLORS.textSub}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocused("password")}
                onBlur={() => setFocused(null)}
                underlineColorAndroid="transparent"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialCommunityIcons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={22}
                  color={COLORS.textSub}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.forgot}
              onPress={() => router.push("/forgot-password")}
            >
              <Text style={styles.forgotText}>Quên mật khẩu?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                loading && { opacity: 0.6 },
              ]}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? "ĐANG ĐĂNG NHẬP..." : "ĐĂNG NHẬP"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* FOOTER */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Chưa có tài khoản? </Text>
            <TouchableOpacity onPress={() => router.push("/signup")}>
              <Text style={styles.link}>Đăng ký ngay</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 36,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSub,
    marginTop: 6,
  },
  card: {
    backgroundColor: COLORS.background,
    borderRadius: 22,
    padding: 22,
    // Đổ bóng nhẹ cho card (không thay đổi khi focus để tránh lag)
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.inputBg,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    marginBottom: 14,
  },

  inputFocus: {
    borderColor: COLORS.focus,
  }, input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    paddingVertical: 10,
    borderWidth: 0,
  },
  forgot: {
    alignSelf: "flex-end",
    marginBottom: 18,
  },
  forgotText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.primary,
  },
  button: {
    backgroundColor: COLORS.primary,
    height: 56,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 1,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 28,
  },
  footerText: {
    color: COLORS.textSub,
    fontSize: 14,
  },
  link: {
    color: COLORS.primary,
    fontWeight: "700",
    fontSize: 14,
  },
});