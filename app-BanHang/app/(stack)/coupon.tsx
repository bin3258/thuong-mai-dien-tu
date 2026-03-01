import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import React from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const PRIMARY = "#2563eb";

/* ===== DEMO LOGO (GIỐNG HÌNH) ===== */
const tikiLogo = require("../../assets/images/product1.png"); 
// nếu chưa có, bạn đặt 1 ảnh vuông màu xanh tên tiki.png vào assets/images

export default function CouponScreen() {
  return (
    <View style={styles.root}>
      {/* ===== HEADER ===== */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile")}>
          <Ionicons name="chevron-back" size={22} color="#111827" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Mã giảm giá</Text>

        <View style={styles.headerRight}>
          <Ionicons name="ellipsis-horizontal" size={20} color="#6b7280" />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* ===== COUPON ITEM ===== */}
        <CouponItem />
        <CouponItem />
      </ScrollView>
    </View>
  );
}

/* ================= COMPONENT ================= */

function CouponItem() {
  return (
    <View style={styles.couponCard}>
      {/* LOGO */}
      <View style={styles.logoBox}>
        <Image source={tikiLogo} style={styles.logo} />
      </View>

      {/* INFO */}
      <View style={styles.couponInfo}>
        <View style={styles.tagRow}>
          <Text style={styles.tag}>New user</Text>
          <Text style={styles.tag}>App only</Text>
        </View>

        <Text style={styles.couponTitle}>Coupon title</Text>
        <Text style={styles.couponDesc}>Coupon description</Text>
        <Text style={styles.expired}>Expired at: dd/mm/yyyy</Text>
      </View>

      {/* ACTION */}
      <TouchableOpacity style={styles.saveBtn}>
        <Text style={styles.saveText}>Save</Text>
      </TouchableOpacity>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#f4f6fb",
  },

  /* ===== HEADER ===== */
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#ffffff",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  headerRight: {
    width: 22,
    alignItems: "flex-end",
  },

  content: {
    padding: 16,
  },

  /* ===== COUPON CARD ===== */
  couponCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },

  logoBox: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  logo: {
    width: 40,
    height: 40,
    resizeMode: "contain",
  },

  couponInfo: {
    flex: 1,
  },

  tagRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  tag: {
    fontSize: 10,
    color: PRIMARY,
    borderWidth: 1,
    borderColor: PRIMARY,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginRight: 6,
  },

  couponTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  couponDesc: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 2,
  },
  expired: {
    fontSize: 11,
    color: "#9ca3af",
    marginTop: 4,
  },

  saveBtn: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  saveText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#ffffff",
  },
});
