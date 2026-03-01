import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  GET_MY_ORDERS_BY_STATUS,
} from "../../services/order.api";

/* ===== FILTER TYPE ===== */
type FilterType = "UNPAID" | "ACCEPTED";

export default function OrderScreen() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("UNPAID");

  useEffect(() => {
    loadOrders();
  }, [filter]);

  const translateOrderStatus = (status?: string) => {
    switch (status) {
      case "CREATED":
        return "Chờ xử lý";
      case "ACCEPTED":
        return "Đã xác nhận";
      case "SHIPPED":
        return "Đang giao hàng";
      case "DONE":
        return "Hoàn thành";
      case "CANCELED":
        return "Đã hủy";
      default:
        return status || "Không xác định";
    }
  };

  const translatePaymentStatus = (status?: string) => {
    switch (status) {
      case "PENDING":
        return "Chưa thanh toán";
      case "PAID":
        return "Đã thanh toán";
      default:
        return status || "Không xác định";
    }
  };
  const loadOrders = async () => {
    try {
      setLoading(true);

      let status:
        | "PENDING"
        | "ACCEPTED"
        | "SHIPPED"
        | "DONE"
        | undefined;

      if (filter === "UNPAID") {
        status = "PENDING";
      }

      if (filter === "ACCEPTED") {
        status = "ACCEPTED";
      }

      const res = await GET_MY_ORDERS_BY_STATUS(status);
      setOrders(res.data || []);
    } catch (e) {
      console.log("❌ Load orders error:", e);
    } finally {
      setLoading(false);
    }
  };

  /* ===== SORT DESC theo ngày ===== */
  const sortedOrders = useMemo(() => {
    return [...orders].sort(
      (a, b) =>
        new Date(b.orderDate).getTime() -
        new Date(a.orderDate).getTime()
    );
  }, [orders]);

  return (
    <View style={styles.root}>
      {/* ===== HEADER ===== */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} />
        </TouchableOpacity>
        <Text style={styles.title}>Đơn hàng của tôi</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* ===== FILTER BUTTONS ===== */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[
            styles.filterBtn,
            filter === "UNPAID" && styles.filterActive,
          ]}
          onPress={() => setFilter("UNPAID")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "UNPAID" && styles.filterTextActive,
            ]}
          >
            Chưa thanh toán
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterBtn,
            filter === "ACCEPTED" && styles.filterActive,
          ]}
          onPress={() => setFilter("ACCEPTED")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "ACCEPTED" && styles.filterTextActive,
            ]}
          >
            Đã xác nhận
          </Text>
        </TouchableOpacity>
      </View>

      {/* ===== LIST ===== */}
      {loading ? (
        <ActivityIndicator size="large" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView style={{ padding: 12 }}>
          {sortedOrders.length === 0 && (
            <Text style={styles.empty}>Không có đơn hàng</Text>
          )}

          {sortedOrders.map((order) => (
            <TouchableOpacity
              key={order.orderId}
              style={styles.row}
              onPress={() =>
                router.push({
                  pathname: "/order-detail",
                  params: { orderId: String(order.orderId) },
                })
              }
            >
              <Text style={styles.cell}>
                Ngày:{" "}
                {new Date(order.orderDate).toLocaleDateString()}
              </Text>

              <Text style={styles.cell}>
                Trạng thái: {translateOrderStatus(order.orderStatus)}
              </Text>

              <Text style={styles.cell}>
                Thanh toán: {translatePaymentStatus(order.paymentStatus)}
              </Text>

              <Text style={styles.amount}>
                {order.totalAmount?.toLocaleString()} đ
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

/* ===== STYLES ===== */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f4f6fb" },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
  },
  title: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
  },

  filterRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 12,
    gap: 12,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#e5e7eb",
    alignItems: "center",
  },
  filterActive: {
    backgroundColor: "#2563eb",
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  filterTextActive: {
    color: "#fff",
  },

  row: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  cell: {
    fontSize: 13,
    marginBottom: 4,
  },
  amount: {
    fontWeight: "700",
    marginTop: 4,
  },
  empty: {
    textAlign: "center",
    marginTop: 40,
    color: "#6b7280",
  },
});