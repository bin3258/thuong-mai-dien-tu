import React from "react";
import {
  Image,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from "react-native";
import OrderStatusBadge from "./OrderStatusBadge";

/* ===== BACKEND STATUS ===== */
export type OrderStatus =
  | "CREATED"
  | "ACCEPTED"
  | "SHIPPED"
  | "DONE"
  | "CANCELED";

type Props = {
  status: OrderStatus;
  name: string;
  qty: number;
  price: string;
  payment: string;
  image: any;
  onPress?: () => void; // ✅ THÊM
};

export default function OrderItemCard({
  status,
  name,
  qty,
  price,
  payment,
  image,
  onPress,
}: Props) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={onPress}
      disabled={!onPress}
    >
      {/* ===== STATUS ===== */}
      <OrderStatusBadge status={status} />

      {/* ===== PRODUCT ===== */}
      <View style={styles.row}>
        <Image source={image} style={styles.image} />

        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={2}>
            {name}
          </Text>
          <Text style={styles.sub}>
            {qty} × {price}
          </Text>
        </View>
      </View>

      <View style={styles.line} />

      {/* ===== PAYMENT ===== */}
      <View style={styles.payRow}>
        <Text style={styles.payLabel}>Payment method</Text>
        <Text style={styles.payValue}>{payment}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  image: {
    width: 48,
    height: 48,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: "#e5e7eb",
  },
  name: {
    fontSize: 14,
    fontWeight: "600",
  },
  sub: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 2,
  },
  line: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 10,
  },
  payRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  payLabel: {
    fontSize: 12,
    color: "#6b7280",
  },
  payValue: {
    fontSize: 12,
    fontWeight: "600",
  },
});
