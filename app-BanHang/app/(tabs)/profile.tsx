import Ionicons from "@expo/vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { GET_MY_PROFILE } from "../../services/user.api";

const PRIMARY = "#2563eb";

/* ===== PROFILE IMAGE ===== */
const profileImg = require("../../assets/images/profile.jpg");

export default function ProfileScreen() {
  const [userName, setUserName] = useState<string>("");

  /* ===== LOAD USER ===== */
useEffect(() => {
  const loadUser = async () => {
    try {
      const res = await GET_MY_PROFILE();
      const user = res.data;

      setUserName(`${user.firstName} ${user.lastName}`);
    } catch (err) {
      console.log("Load user failed:", err);
      setUserName("Người dùng");
    }
  };

  loadUser();
}, []);

  /* ===== ACTIONS ===== */
  const handleLogout = async () => {
    await AsyncStorage.clear();
    router.replace("/login");
  };

  /* ===== NAVIGATION ===== */
  const goCart = () => router.push("/cart");
  const goCoupon = () => router.push("/coupon");
  const goEditProfile = () => router.push("../edit-profile");

  const goPendingPayment = () =>
    router.push({ pathname: "/order", params: { status: "wait" } });

  const goProcessingDetail = () =>
    router.push({ pathname: "/order-detail", params: { status: "processing" } });

  const goTrackingDetail = () =>
    router.push({ pathname: "/tracking-detail", params: { status: "shipping" } });

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* ===== TOP BANNER ===== */}
          <View style={styles.topBanner}>
            <View style={styles.topRightIcons}>
              <TouchableOpacity style={styles.roundIconBtn} onPress={goCart}>
                <Ionicons name="cart-outline" size={20} color="#ffffff" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.roundIconBtn}>
                <Ionicons name="ellipsis-horizontal" size={20} color="#ffffff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* ===== AVATAR ===== */}
          <View style={styles.avatarBox}>
            <View style={styles.avatarCircle}>
              <Image source={profileImg} style={styles.avatarImage} />
            </View>

            <Text style={styles.userName}>{userName}</Text>

            {/* EDIT PROFILE */}
            <TouchableOpacity
              style={styles.editBtn}
              onPress={goEditProfile}
            >
              <Ionicons name="create-outline" size={14} color={PRIMARY} />
              <Text style={styles.editText}>Chỉnh sửa hồ sơ</Text>
            </TouchableOpacity>
          </View>

          {/* ===== COUPON + POINT ===== */}
          <View style={styles.cardRow}>
            <TouchableOpacity style={styles.cardItem} onPress={goCoupon}>
              <View style={styles.cardIconCircle}>
                <Ionicons name="pricetag-outline" size={20} color={PRIMARY} />
              </View>
              <Text style={styles.cardLabel}>Mã giảm giá</Text>
              <Text style={styles.cardValue}>69</Text>
            </TouchableOpacity>

            <View style={styles.cardItem}>
              <View style={styles.cardIconCircle}>
                <Ionicons name="trophy-outline" size={20} color={PRIMARY} />
              </View>
              <Text style={styles.cardLabel}>Điểm thưởng</Text>
              <Text style={styles.cardValue}>420</Text>
            </View>
          </View>

          {/* ===== ORDERS ===== */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Đơn hàng</Text>
            </View>

            <View style={styles.orderRow}>
              <TouchableOpacity style={styles.orderItem} onPress={goPendingPayment}>
                <View style={styles.orderIconWrap}>
                  <Ionicons name="card-outline" size={22} color="#6b7280" />
                </View>
                <Text style={styles.orderText}>Chờ thanh toán</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.orderItem} onPress={goProcessingDetail}>
                <View style={styles.orderIconWrap}>
                  <Ionicons name="timer-outline" size={22} color="#6b7280" />
                </View>
                <Text style={styles.orderText}>Đang xử lý</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.orderItem} onPress={goTrackingDetail}>
                <View style={styles.orderIconWrap}>
                  <Ionicons name="cube-outline" size={22} color="#6b7280" />
                </View>
                <Text style={styles.orderText}>Vận chuyển</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ===== SUPPORT ===== */}
          <View style={styles.sectionCard}>
            <View style={styles.supportRow}>
              <View style={styles.supportLeft}>
                <View style={styles.supportIconCircle}>
                  <Ionicons name="headset-outline" size={22} color={PRIMARY} />
                </View>
                <View>
                  <Text style={styles.supportTitle}>Hỗ trợ</Text>
                  <Text style={styles.supportSub}>
                    Gọi hoặc nhắn tin cho chúng tôi
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
            </View>
          </View>

          <Text style={styles.versionText}>version: 1.0.0</Text>
        </View>
      </ScrollView>

      {/* ===== LOGOUT ===== */}
      <View style={styles.logoutBar}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color="#ffffff" />
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f4f6fb" },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 120 },
  container: { width: "100%", maxWidth: 420, alignSelf: "center" },

  topBanner: {
    height: 110,
    backgroundColor: "#0f172a",
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  topRightIcons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    columnGap: 8,
  },
  roundIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: "rgba(15,23,42,0.4)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.7)",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarBox: { alignItems: "center", marginTop: -40, marginBottom: 16 },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 999,
    backgroundColor: "#fff",
    overflow: "hidden",
  },
  avatarImage: { width: "100%", height: "100%" },
  userName: { fontSize: 18, fontWeight: "700", color: "#111827", marginTop: 8 },

  editBtn: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    columnGap: 4,
  },
  editText: {
    fontSize: 13,
    color: PRIMARY,
    fontWeight: "600",
  },

  cardRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    columnGap: 12,
    marginBottom: 12,
  },
  cardItem: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
  },
  cardIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: "#e0f2fe",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  cardLabel: { fontSize: 12, color: "#6b7280" },
  cardValue: { fontSize: 16, fontWeight: "700" },

  sectionCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
  },
  sectionHeader: { marginBottom: 10 },
  sectionTitle: { fontSize: 15, fontWeight: "600" },

  orderRow: { flexDirection: "row", justifyContent: "space-between" },
  orderItem: { flex: 1, alignItems: "center" },
  orderIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  orderText: { fontSize: 12, color: "#374151" },

  supportRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  supportLeft: { flexDirection: "row", alignItems: "center" },
  supportIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: "#e0f2fe",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  supportTitle: { fontSize: 14, fontWeight: "600" },
  supportSub: { fontSize: 12, color: "#6b7280" },

  versionText: {
    fontSize: 11,
    color: "#9ca3af",
    textAlign: "center",
    marginTop: 6,
  },

  logoutBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  logoutBtn: {
    height: 46,
    borderRadius: 999,
    backgroundColor: PRIMARY,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    columnGap: 6,
  },
  logoutText: { fontSize: 14, fontWeight: "600", color: "#fff" },
});
