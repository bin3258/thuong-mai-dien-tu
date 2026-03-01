import React from "react";
import { StyleSheet, Text, View } from "react-native";

/* ===== BACKEND STATUS (có thể phát sinh thêm như PAID) ===== */
export type OrderStatus =
  | "CREATED"
  | "ACCEPTED"
  | "SHIPPED"
  | "DONE"
  | "CANCELED"
  | "PAID"; // nếu DB đang có

type Props = {
  status?: string | null; // ✅ cho phép undefined/null/chuỗi lạ
};

export default function OrderStatusBadge({ status }: Props) {
  const map: Record<string, { text: string; bg: string; color: string }> = {
    CREATED: { text: "Wait for payment", bg: "#fee2e2", color: "#dc2626" },
    ACCEPTED: { text: "Processing", bg: "#fef9c3", color: "#ca8a04" },
    SHIPPED: { text: "Shipping", bg: "#e0f2fe", color: "#0284c7" },
    DONE: { text: "Delivered", bg: "#dcfce7", color: "#16a34a" },
    CANCELED: { text: "Canceled", bg: "#f3f4f6", color: "#9ca3af" },

    // ✅ nếu bạn còn dùng PAID trong DB
    PAID: { text: "Processing", bg: "#fef9c3", color: "#ca8a04" },
  };

  // ✅ chuẩn hóa status (null/undefined -> "CREATED" hoặc UNKNOWN)
  const key = (status ?? "CREATED").toUpperCase();

  // ✅ fallback để không bao giờ undefined
  const s =
    map[key] ??
    { text: key, bg: "#f3f4f6", color: "#111827" }; // fallback status lạ

  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.text, { color: s.color }]}>{s.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});
