import Ionicons from "@expo/vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import { GET_MY_PROFILE, UPDATE_MY_PROFILE } from "../../services/user.api";

const PRIMARY = "#2563eb";

export default function EditProfileScreen() {
  const [userId, setUserId] = useState<number | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [originalEmail, setOriginalEmail] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [address, setAddress] = useState({
    buildingName: "",
    street: "",
    city: "",
    state: "",
    country: "Vietnam",
    pincode: "",
  });
  const handleAddressChange = (key: string, value: string) => {
    setAddress(prev => ({ ...prev, [key]: value }));
  };

  /* ================= LOAD PROFILE ================= */
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await GET_MY_PROFILE();
        const u = res.data;

        setUserId(u.userId);
        setFirstName(u.firstName || "");
        setLastName(u.lastName || "");
        setMobileNumber(u.mobileNumber || "");
        setEmail(u.email || "");
        setOriginalEmail(u.email || "");

        if (u.address) {
          setAddress({
            buildingName: u.address.buildingName || "",
            street: u.address.street || "",
            city: u.address.city || "",
            state: u.address.state || "",
            country: u.address.country || "Vietnam",
            pincode: u.address.pincode || "",
          });
        }
      } catch {
        Toast.show({
          type: "error",
          text1: "Lỗi",
          text2: "Không tải được thông tin người dùng",
        });
      }
    };

    loadProfile();
  }, []);

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!userId) return;

    const emailChanged = email !== originalEmail;
    const passwordChanged = newPassword.length > 0;

    // ===== VALIDATE PASSWORD =====
    if (passwordChanged) {
      if (newPassword.length < 6) {
        Toast.show({
          type: "error",
          text1: "Lỗi",
          text2: "Mật khẩu phải có ít nhất 6 ký tự",
        });
        return;
      }

      if (newPassword !== confirmPassword) {
        Toast.show({
          type: "error",
          text1: "Lỗi",
          text2: "Mật khẩu xác nhận không khớp",
        });
        return;
      }
    }

    try {
      await UPDATE_MY_PROFILE(userId, {
        firstName,
        lastName,
        mobileNumber,
        email,
        ...(passwordChanged && { password: newPassword }),
        address
      });


      const mustRelogin = emailChanged || passwordChanged;

      Toast.show({
        type: "success",
        text1: "Cập nhật thành công",
        text2: mustRelogin
          ? "Vui lòng đăng nhập lại"
          : "Thông tin đã được lưu",
      });

      // 🔥 BẮT BUỘC logout nếu đổi email / password
      if (mustRelogin) {
        await AsyncStorage.clear();
        setTimeout(() => {
          router.replace("/login");
        }, 900);
      } else {
        setTimeout(() => {
          router.back();
        }, 900);
      }
    } catch {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Cập nhật thất bại",
      });
    }
  };

  /* ================= UI ================= */
  return (
    <View style={styles.root}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chỉnh sửa hồ sơ</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.label}>Tên</Text>
          <TextInput
            style={styles.input}
            value={firstName}
            onChangeText={setFirstName}
          />

          <Text style={styles.label}>Họ</Text>
          <TextInput
            style={styles.input}
            value={lastName}
            onChangeText={setLastName}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Số điện thoại</Text>
          <TextInput
            style={styles.input}
            value={mobileNumber}
            onChangeText={setMobileNumber}
            keyboardType="phone-pad"
          />
          <Text style={styles.section}>Thông tin địa chỉ</Text>

          <Text style={styles.label}>Tòa nhà</Text>
          <TextInput
            style={styles.input}
            value={address.buildingName}
            onChangeText={(v) => handleAddressChange("buildingName", v)}
          />

          <Text style={styles.label}>Đường</Text>
          <TextInput
            style={styles.input}
            value={address.street}
            onChangeText={(v) => handleAddressChange("street", v)}
          />

          <Text style={styles.label}>Quận</Text>
          <TextInput
            style={styles.input}
            value={address.city}
            onChangeText={(v) => handleAddressChange("city", v)}
          />

          <Text style={styles.label}>Tỉnh / Thành</Text>
          <TextInput
            style={styles.input}
            value={address.state}
            onChangeText={(v) => handleAddressChange("state", v)}
          />

          <Text style={styles.label}>Mã PIN</Text>
          <TextInput
            style={styles.input}
            value={address.pincode}
            onChangeText={(v) => handleAddressChange("pincode", v)}
            keyboardType="numeric"
          />


          {/* PASSWORD */}
          <Text style={styles.label}>Mật khẩu mới</Text>
          <TextInput
            style={styles.input}
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Để trống nếu không đổi"
            secureTextEntry
          />

          <Text style={styles.label}>Xác nhận mật khẩu</Text>
          <TextInput
            style={styles.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Nhập lại mật khẩu"
            secureTextEntry
          />
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveText}>Lưu thay đổi</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f4f6fb" },

  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    backgroundColor: "#fff",
  },
  headerTitle: { fontSize: 16, fontWeight: "600" },

  content: { padding: 16 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },

  label: { fontSize: 13, color: "#6b7280", marginTop: 12 },
  input: {
    height: 44,
    backgroundColor: "#f3f4f6",
    borderRadius: 10,
    paddingHorizontal: 12,
    marginTop: 6,
  },
  section: {
    marginTop: 24,
    marginBottom: 8,
    fontSize: 14,
    fontWeight: "600",
    color: "#2563eb",
  },

  saveBtn: {
    height: 48,
    borderRadius: 999,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
