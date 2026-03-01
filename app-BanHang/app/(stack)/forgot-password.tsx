import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { FORGOT_PASSWORD } from "../../services/auth.api";

/* ================= COLOR ================= */
const COLORS = {
  primary: "#2563EB",
  primaryLight: "#DBEAFE",
  inputBg: "#F8FAFC",
  border: "#E5E7EB",
  focus: "#F59E0B",
  text: "#0F172A",
  textSub: "#64748B",
  success: "#16A34A",
};

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [newPassword, setNewPassword] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!email.trim()) return;

    try {
      setLoading(true);
      setSuccess(false);
      setNewPassword(null);

      const res = await FORGOT_PASSWORD(email.trim().toLowerCase());
      const msg: string = res.data.message || "";
      const password = msg.split(":").pop()?.trim();

      if (password) {
        setNewPassword(password);
        setSuccess(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
      <LinearGradient colors={["#FFFFFF", COLORS.primaryLight]} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons
                name="lock-reset"
                size={34}
                color={COLORS.primary}
              />
            </View>
            <Text style={styles.title}>Quên mật khẩu</Text>
            <Text style={styles.subtitle}>
              Nhập email để nhận mật khẩu mới
            </Text>
          </View>

          {/* CARD */}
          <View style={styles.card}>
            <View style={[styles.inputBox, focused && styles.inputFocus]}>
              <MaterialCommunityIcons
                name="email-outline"
                size={22}
                color={COLORS.textSub}
                style={{ marginRight: 10 }}
              />
              <TextInput
                style={styles.input}
                placeholder="Email đã đăng ký"
                placeholderTextColor={COLORS.textSub}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
              />
            </View>

            {success && (
              <Text style={styles.successText}>
                ✔️ Đổi mật khẩu thành công
              </Text>
            )}

            {newPassword && (
              <View style={styles.passwordBox}>
                <Text style={styles.passwordLabel}>Mật khẩu mới</Text>
                <View style={styles.passwordRow}>
                  <Text selectable style={styles.passwordValue}>
                    {newPassword}
                  </Text>
                  <TouchableOpacity
                    onPress={() => Clipboard.setStringAsync(newPassword)}
                  >
                    <MaterialCommunityIcons
                      name="content-copy"
                      size={22}
                      color={COLORS.primary}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <TouchableOpacity
              style={[styles.button, loading && { opacity: 0.7 }]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>GỬI YÊU CẦU</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* FOOTER */}
          <View style={styles.footer}>
            <TouchableOpacity onPress={() => router.replace("/login")}>
              <Text style={styles.backText}>← Quay lại đăng nhập</Text>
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
    padding: 24,
    paddingBottom: 60,
    justifyContent: "center",
  },

  header: {
    alignItems: "center",
    marginBottom: 32,
  },

  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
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
    textAlign: "center",
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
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
  },

  inputFocus: {
    borderColor: COLORS.focus,
    borderWidth: 1.5,
    borderRadius: 18,
    shadowColor: COLORS.focus,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    borderWidth: 0,
    outlineStyle: "none" as any,
  },

  successText: {
    marginTop: 14,
    color: COLORS.success,
    fontSize: 14,
    fontWeight: "600",
  },

  passwordBox: {
    marginTop: 14,
    backgroundColor: "#F1F5F9",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },

  passwordLabel: {
    fontSize: 13,
    color: COLORS.textSub,
    marginBottom: 6,
  },

  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  passwordValue: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.text,
    letterSpacing: 1,
  },

  button: {
    marginTop: 20,
    backgroundColor: COLORS.primary,
    height: 56,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 1,
  },

  footer: {
    alignItems: "center",
    marginTop: 26,
  },

  backText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: "600",
  },
});
