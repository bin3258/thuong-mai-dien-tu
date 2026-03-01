import { MaterialCommunityIcons } from "@expo/vector-icons";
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
import Toast from "react-native-toast-message";

import { publicApi } from "../../services/api";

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

export default function SignUpScreen() {
  const [focused, setFocused] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [address, setAddress] = useState({
    buildingName: "",
    street: "",
    city: "",
    state: "",
    country: "Vietnam",
    pincode: "",
  });

  /* ================= VALIDATE ================= */
  const validateForm = () => {
    if (!firstName || !lastName || !email || !password || !mobileNumber) {
      Toast.show({
        type: "error",
        text1: "Thiếu thông tin",
        text2: "Vui lòng nhập đầy đủ thông tin bắt buộc",
      });
      return false;
    }

    if (!email.includes("@")) {
      Toast.show({
        type: "error",
        text1: "Email không hợp lệ",
        text2: "Vui lòng kiểm tra lại email",
      });
      return false;
    }

    if (password.length < 6) {
      Toast.show({
        type: "error",
        text1: "Mật khẩu quá ngắn",
        text2: "Mật khẩu phải có ít nhất 6 ký tự",
      });
      return false;
    }

    if (mobileNumber.length !== 10) {
      Toast.show({
        type: "error",
        text1: "Số điện thoại không hợp lệ",
        text2: "Số điện thoại phải đủ 10 chữ số",
      });
      return false;
    }

    if (address.pincode.length < 6) {
      Toast.show({
        type: "error",
        text1: "Mã bưu điện không hợp lệ",
        text2: "Mã bưu điện phải từ 6 ký tự",
      });
      return false;
    }

    return true;
  };

  /* ================= REGISTER ================= */
  const registerUser = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      await publicApi.post("/public/register", {
        firstName,
        lastName,
        mobileNumber,
        email,
        password,
        address,
      });

      Toast.show({
        type: "success",
        text1: "Đăng ký thành công 🎉",
        text2: "Đang chuyển sang đăng nhập...",
      });

      setTimeout(() => {
        router.replace("/login");
      }, 1200);
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        "Email này đã được đăng ký tài khoản";

      Toast.show({
        type: "error",
        text1: "Đăng ký thất bại",
        text2: message,
      });
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (name: string) => [
    styles.inputBox,
    focused === name && styles.inputFocus,
  ];

  /* ================= UI ================= */
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <LinearGradient
        colors={[COLORS.background, COLORS.primaryLight]}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons
                name="account-plus-outline"
                size={34}
                color={COLORS.primary}
              />
            </View>
            <Text style={styles.title}>Tạo tài khoản</Text>
            <Text style={styles.subtitle}>Bắt đầu mua sắm ngay hôm nay</Text>
          </View>

          {/* CARD */}
          <View style={styles.card}>
            {/* HỌ / TÊN */}
            <View style={styles.row}>
              <View style={[inputStyle("lastName"), styles.halfLeft]}>
                <TextInput
                  placeholder="Họ"
                  style={styles.input}
                  value={lastName}
                  onChangeText={setLastName}
                  onFocus={() => setFocused("lastName")}
                  onBlur={() => setFocused(null)}
                />
              </View>
              <View style={[inputStyle("firstName"), styles.halfRight]}>
                <TextInput
                  placeholder="Tên"
                  style={styles.input}
                  value={firstName}
                  onChangeText={setFirstName}
                  onFocus={() => setFocused("firstName")}
                  onBlur={() => setFocused(null)}
                />
              </View>
            </View>

            {/* SĐT */}
            <View style={inputStyle("phone")}>
              <TextInput
                placeholder="Số điện thoại"
                keyboardType="phone-pad"
                style={styles.input}
                value={mobileNumber}
                onChangeText={setMobileNumber}
                maxLength={10}
                onFocus={() => setFocused("phone")}
                onBlur={() => setFocused(null)}
              />
            </View>

            {/* EMAIL */}
            <View style={inputStyle("email")}>
              <TextInput
                placeholder="Email"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                onFocus={() => setFocused("email")}
                onBlur={() => setFocused(null)}
              />
            </View>

            {/* PASSWORD */}
            <View style={inputStyle("password")}>
              <TextInput
                placeholder="Mật khẩu"
                secureTextEntry={!showPassword}
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocused("password")}
                onBlur={() => setFocused(null)}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
              >
                <MaterialCommunityIcons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={22}
                  color={COLORS.textSub}
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.section}>Thông tin địa chỉ</Text>

            {/* BUILDING */}
            <View style={inputStyle("building")}>
              <TextInput
                placeholder="Tên tòa nhà"
                style={styles.input}
                value={address.buildingName}
                onChangeText={(t: string) =>
                  setAddress({ ...address, buildingName: t })
                }
                onFocus={() => setFocused("building")}
                onBlur={() => setFocused(null)}
              />
            </View>

            {/* STREET */}
            <View style={inputStyle("street")}>
              <TextInput
                placeholder="Số nhà / Tên đường"
                style={styles.input}
                value={address.street}
                onChangeText={(t: string) =>
                  setAddress({ ...address, buildingName: t })
                }
                onFocus={() => setFocused("street")}
                onBlur={() => setFocused(null)}
              />
            </View>

            {/* CITY / PINCODE */}
            <View style={styles.row}>
              <View style={[inputStyle("city"), styles.halfLeft]}>
                <TextInput
                  placeholder="Thành phố"
                  style={styles.input}
                  value={address.city}
                  onChangeText={(t: string) =>
                    setAddress({ ...address, buildingName: t })
                  }
                  onFocus={() => setFocused("city")}
                  onBlur={() => setFocused(null)}
                />
              </View>
              <View style={[inputStyle("pincode"), styles.halfRight]}>
                <TextInput
                  placeholder="Mã bưu điện"
                  keyboardType="number-pad"
                  style={styles.input}
                  value={address.pincode}
                  onChangeText={(t: string) =>
                    setAddress({ ...address, buildingName: t })
                  }
                  onFocus={() => setFocused("pincode")}
                  onBlur={() => setFocused(null)}
                />
              </View>
            </View>

            {/* STATE / COUNTRY */}
            <View style={styles.row}>
              <View style={[inputStyle("state"), styles.halfLeft]}>
                <TextInput
                  placeholder="Tỉnh"
                  style={styles.input}
                  value={address.state}
                  onChangeText={(t: string) =>
                    setAddress({ ...address, buildingName: t })
                  }
                  onFocus={() => setFocused("state")}
                  onBlur={() => setFocused(null)}
                />
              </View>
              <View
                style={[
                  styles.inputBox,
                  styles.halfRight,
                  { backgroundColor: "#E8ECEF" },
                ]}
              >
                <TextInput
                  style={styles.input}
                  value="Vietnam"
                  editable={false}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.button, loading && { opacity: 0.6 }]}
              onPress={registerUser}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>ĐĂNG KÝ</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* FOOTER */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Đã có tài khoản? </Text>
            <TouchableOpacity onPress={() => router.replace("/login")}>
              <Text style={styles.link}>Đăng nhập</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: { padding: 24, paddingBottom: 60 },

  header: { alignItems: "center", marginBottom: 30 },

  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  title: { fontSize: 26, fontWeight: "700", color: COLORS.text },
  subtitle: { fontSize: 14, color: COLORS.textSub },

  card: {
    backgroundColor: COLORS.background,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  section: {
    marginVertical: 14,
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.primary,
  },

  row: { flexDirection: "row", marginBottom: 12 },
  halfLeft: { flex: 1, marginRight: 6 },
  halfRight: { flex: 1, marginLeft: 6 },

  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.inputBg,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    marginBottom: 12,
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
    outlineStyle: "none" as any,
  },

  button: {
    backgroundColor: COLORS.primary,
    height: 56,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 18,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 1,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 26,
  },

  footerText: { fontSize: 14, color: COLORS.textSub },
  link: { fontSize: 14, color: COLORS.primary, fontWeight: "700" },
});
