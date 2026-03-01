import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { GET_MY_ORDER_DETAIL_API } from "../../services/order.api";

const PRIMARY = "#2563eb";
const BASE_IMAGE_URL =
  "http://192.168.226.1:8080/api/public/products/image";

/* ================= HÀM DỊCH TRẠNG THÁI ================= */

const translateOrderStatus = (status: string) => {
  switch (status) {
    case "CREATED":
      return "Chờ xử lý";
    case "ACCEPTED":
      return "Đã xác nhận";
    case "SHIPPED":
      return "Đang giao hàng";
    case "DONE":
      return "Hoàn thành";
    default:
      return status;
  }
};

const translatePaymentStatus = (status: string) => {
  switch (status) {
    case "PENDING":
      return "Chưa thanh toán";
    case "PAID":
      return "Đã thanh toán";
    default:
      return status;
  }
};

export default function OrderDetailScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) loadOrder();
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const res = await GET_MY_ORDER_DETAIL_API(Number(orderId));
      setOrder(res.data);
    } catch (error) {
      console.error("❌ Lỗi tải chi tiết đơn hàng:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PRIMARY} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.center}>
        <Text>Không tìm thấy đơn hàng</Text>
      </View>
    );
  }
  return (
    <View style={styles.root}>
      {/* ===== HEADER ===== */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace("/order"); // chỉnh lại đúng route màn danh sách đơn hàng của bạn
            }
          }}
        >
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết đơn hàng</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* ===== THÔNG TIN ĐƠN HÀNG ===== */}
        <Card title="Thông tin đơn hàng">
          <InfoRow label="Mã đơn hàng" value={order.orderId} />
          <InfoRow label="Email" value={order.email} />
          <InfoRow
            label="Ngày đặt"
            value={new Date(order.orderDate).toLocaleDateString("vi-VN")}
          />
          <InfoRow
            label="Trạng thái đơn"
            value={translateOrderStatus(order.orderStatus)}
          />
          <InfoRow
            label="Trạng thái thanh toán"
            value={translatePaymentStatus(order.paymentStatus)}
          />
        </Card>

        {/* ===== THÔNG TIN GIAO HÀNG ===== */}
        <Card title="Thông tin giao hàng">
          <InfoRow label="Người nhận" value={order.receiverName} />
          <InfoRow label="Số điện thoại" value={order.receiverPhone} />
          <InfoRow label="Địa chỉ" value={order.shippingStreet} />
          <InfoRow label="Phường/Xã" value={order.shippingWard} />
          <InfoRow label="Quận/Huyện" value={order.shippingDistrict} />
          <InfoRow label="Tỉnh/Thành phố" value={order.shippingCity} />
          <InfoRow label="Quốc gia" value={order.shippingCountry} />
          <InfoRow label="Mã bưu điện" value={order.shippingPincode} />
          <InfoRow label="Khoảng cách (km)" value={order.distanceKm} />
        </Card>

        {/* ===== SẢN PHẨM ===== */}
        <Card title="Danh sách sản phẩm">
          {order.orderItems?.map((item: any) => (
            <ProductRow
              key={item.orderItemId}
              image={`${BASE_IMAGE_URL}/${item.product.image}`}
              name={item.product.productName}
              quantity={item.quantity}
              price={item.orderedProductPrice}
            />
          ))}
        </Card>

        {/* ===== THANH TOÁN ===== */}
        <Card title="Thanh toán">
          <InfoRow
            label="Phương thức thanh toán"
            value={order.payment?.paymentMethod || "Không xác định"}
          />
        </Card>

        {/* ===== TỔNG KẾT ===== */}
        <Card title="Tổng kết">
          <PriceRow label="Phí vận chuyển" value={order.shippingFee || 0} />
          <PriceRow
            label="Tổng thanh toán"
            value={order.totalAmount}
            valueStyle={{ fontWeight: "700" }}
          />
        </Card>
      </ScrollView>
    </View>
  );
}

/* ================= COMPONENTS ================= */

function Card({ title, children }: any) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

function InfoRow({ label, value, valueStyle }: any) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, valueStyle]}>{value}</Text>
    </View>
  );
}

function ProductRow({ image, name, quantity, price }: any) {
  return (
    <View style={styles.productRow}>
      <Image source={{ uri: image }} style={styles.productImg} />
      <View style={{ flex: 1 }}>
        <Text style={styles.bold}>{name}</Text>
        <Text style={styles.subText}>Số lượng: {quantity}</Text>
      </View>
      <Text style={styles.value}>
        {price.toLocaleString("vi-VN")} đ
      </Text>
    </View>
  );
}

function PriceRow({ label, value, valueStyle }: any) {
  return (
    <View style={styles.priceRow}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, valueStyle]}>
        {value.toLocaleString("vi-VN")} đ
      </Text>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f4f6fb" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#0f172a",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: "#ffffff",
  },

  content: { padding: 16 },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
    color: "#111827",
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  label: { fontSize: 12, color: "#6b7280" },
  value: { fontSize: 12, color: "#111827" },

  bold: { fontSize: 13, fontWeight: "600", color: "#111827" },
  subText: { fontSize: 12, color: "#6b7280" },

  productRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  productImg: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 10,
    backgroundColor: "#e5e7eb",
  },

  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});