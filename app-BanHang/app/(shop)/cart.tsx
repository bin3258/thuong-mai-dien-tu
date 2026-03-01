import Ionicons from "@expo/vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import Toast from "react-native-toast-message";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInUp, ZoomIn } from "react-native-reanimated";

import CartItemRow from "../components/cart/CartItemRow";
import OrderSummary from "../components/cart/OrderSummary";

import {
  CLEAR_MY_CART,
  GET_MY_CART,
  REMOVE_PRODUCT_FROM_CART,
  UPDATE_CART_PRODUCT,
} from "../../services/cart.api";

import { GET_PRODUCT_IMAGE } from "../../services/product.api";

type CartItem = {
  productId: number;
  name: string;
  price: number;
  qty: number;
  img?: string;
};

export default function CartScreen() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartId, setCartId] = useState<number | null>(null);
  const [confirmItem, setConfirmItem] = useState<CartItem | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD DATA ================= */

  // Hàm refresh dữ liệu chuẩn từ server mà KHÔNG bật vòng xoay loading
  const refreshCart = async () => {
    try {
      const res = await GET_MY_CART();
      const data = res.data;
      setCartId(data?.cartId ?? null);
      const products = data?.products ?? [];
      setItems(
        products.map((p: any) => ({
          productId: p.productId,
          name: p.productName,
          price: p.specialPrice ?? p.price,
          qty: p.quantity,
          img: p.image,
        }))
      );
    } catch (error) {
      console.error("Lỗi khi đồng bộ giỏ hàng:", error);
    }
  };

  const loadCart = async () => {
    try {
      setLoading(true);
      await refreshCart();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  /* ================= COMPUTED ================= */
  const isEmpty = items.length === 0;
  const subTotal = useMemo(
    () => items.reduce((sum, it) => sum + it.price * it.qty, 0),
    [items]
  );

  const format = (v: number) => v.toLocaleString("vi-VN") + " đ";

  /* ================= ACTIONS ================= */

  const handleUpdateCart = async (productId: number, newQty: number, previousItems: CartItem[]) => {
    try {
      await UPDATE_CART_PRODUCT(productId, newQty);
      await refreshCart();
    } catch (error: any) {
      // Hoàn tác số lượng trên giao diện ngay lập tức nếu lỗi
      setItems(previousItems);

      // Lấy message từ server: "Sản phẩm trong kho không đủ!"
      const serverMessage = error.response?.data?.message || "Không thể cập nhật số lượng";

      // 2. Gọi Toast thay vì Alert
      Toast.show({
        type: "error",
        text1: "Giỏ hàng",
        text2: serverMessage,
        position: 'top',
        visibilityTime: 3000,
      });
    }
  };

  const increase = async (item: CartItem) => {
    const previousItems = [...items];
    // Optimistic UI: Tăng trên màn hình trước cho mượt
    setItems(prev =>
      prev.map(it => (it.productId === item.productId ? { ...it, qty: it.qty + 1 } : it))
    );
    await handleUpdateCart(item.productId, item.qty + 1, previousItems);
  };

  const decrease = async (item: CartItem) => {
    if (item.qty <= 1) return;
    const previousItems = [...items];
    setItems(prev =>
      prev.map(it => (it.productId === item.productId ? { ...it, qty: it.qty - 1 } : it))
    );
    await handleUpdateCart(item.productId, item.qty - 1, previousItems);
  };

  const removeItem = async () => {
    if (!confirmItem) return;

    const targetId = confirmItem.productId;
    const previousItems = [...items]; // Lưu lại dự phòng

    // 1. Cập nhật UI ngay lập tức (Xóa trên màn hình cho nhanh)
    setItems(prev => prev.filter(it => it.productId !== targetId));
    setConfirmItem(null); // Đóng Modal xóa

    try {
      // 2. Gọi API xóa
      await REMOVE_PRODUCT_FROM_CART(targetId);

      // 3. Thông báo thành công
      Toast.show({
        type: "success",
        text1: "Giỏ hàng",
        text2: "Đã xóa sản phẩm khỏi giỏ hàng",
      });

      // 4. Đồng bộ lại dữ liệu chuẩn từ server
      await refreshCart();
    } catch (error: any) {
      // Nếu API lỗi, trả lại sản phẩm cũ trên màn hình
      setItems(previousItems);

      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: error.response?.data?.message || "Không thể xóa sản phẩm này",
      });
    }
  };
  const clearCart = async () => {
    try {
      await CLEAR_MY_CART();
      setConfirmClear(false);
      await loadCart();
    } catch {
      Alert.alert("Lỗi", "Không thể làm trống giỏ hàng.");
    }
  };

  const onGoToCheckout = async () => {
    try {
      let email: string | null = null;
      if (Platform.OS === "web") {
        email = localStorage.getItem("user-email") || (await AsyncStorage.getItem("user-email"));
      } else {
        email = await AsyncStorage.getItem("user-email");
      }

      if (!email) {
        Alert.alert("Yêu cầu đăng nhập", "Vui lòng đăng nhập để thanh toán.");
        return;
      }
      if (!cartId || isEmpty) {
        Alert.alert("Thông báo", "Giỏ hàng đang trống.");
        return;
      }

      router.push({
        pathname: "/(shop)/checkout",
        params: { cartId: String(cartId), email, subTotal: String(subTotal) },
      });
    } catch {
      Alert.alert("Lỗi", "Không thể chuyển sang thanh toán.");
    }
  };

  /* ================= RENDER ================= */

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 10 }}>Đang tải giỏ hàng...</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.replace("/home")}>
          <Ionicons name="chevron-back" size={24} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Giỏ hàng</Text>
        {!isEmpty ? (
          <TouchableOpacity onPress={() => setConfirmClear(true)}>
            <Ionicons name="trash-outline" size={22} color="#ef4444" />
          </TouchableOpacity>
        ) : <View style={{ width: 24 }} />}
      </View>

      {isEmpty ? (
        <View style={styles.emptyContainer}>
          <Animated.View entering={ZoomIn.springify()} style={styles.emptyCircle}>
            <Ionicons name="cart-outline" size={70} color="#9ca3af" />
          </Animated.View>
          <Text style={styles.emptyTitle}>Giỏ hàng đang trống</Text>
          <TouchableOpacity style={styles.homeButton} onPress={() => router.replace("/home")}>
            <Text style={styles.homeButtonText}>Tiếp tục mua sắm</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.container}>
              <View style={styles.card}>
                {items.map((item, index) => (
                  <React.Fragment key={item.productId}>
                    <CartItemRow
                      item={{
                        id: String(item.productId),
                        name: item.name,
                        price: item.price,
                        qty: item.qty,
                        img: item.img
                          ? { uri: GET_PRODUCT_IMAGE(item.img) }
                          : require("../../assets/images/image-not-found.png"),
                      }}
                      index={index}
                      isLast={index === items.length - 1}
                      onIncrease={() => increase(item)}
                      onDecrease={() => decrease(item)}
                      onRemove={() => setConfirmItem(item)}
                    />
                  </React.Fragment>
                ))}
                <OrderSummary subTotal={subTotal} shipping={0} promotion={0} />
              </View>
            </View>
          </ScrollView>

          <View style={styles.bottomBar}>
            <TouchableOpacity style={styles.payBtn} onPress={onGoToCheckout}>
              <Text style={styles.payText}>THANH TOÁN {format(subTotal)}</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Modal xác nhận xóa lẻ */}
      <Modal visible={!!confirmItem} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmTitle}>Xóa sản phẩm này?</Text>
            <View style={styles.confirmRow}>
              <TouchableOpacity style={styles.confirmBtn} onPress={() => setConfirmItem(null)}>
                <Text>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.confirmBtn, styles.confirmYes]} onPress={removeItem}>
                <Text style={{ color: "#ef4444" }}>Xóa</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal xác nhận xóa hết */}
      <Modal visible={confirmClear} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmTitle}>Xóa toàn bộ giỏ hàng?</Text>
            <View style={styles.confirmRow}>
              <TouchableOpacity style={styles.confirmBtn} onPress={() => setConfirmClear(false)}>
                <Text>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.confirmBtn, styles.confirmYes]} onPress={clearCart}>
                <Text style={{ color: "#ef4444" }}>Xóa hết</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f4f6fb" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  topBar: {
    paddingTop: 60,
    paddingHorizontal: 16,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  topTitle: { fontSize: 18, fontWeight: "700" },
  container: { padding: 16 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16 },
  bottomBar: { padding: 20, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: '#eee' },
  payBtn: {
    height: 52,
    borderRadius: 12,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
  },
  payText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 30 },
  emptyCircle: { width: 140, height: 140, borderRadius: 70, backgroundColor: "#eef2ff", justifyContent: "center", alignItems: "center", marginBottom: 20 },
  emptyTitle: { fontSize: 18, fontWeight: "700", marginBottom: 20 },
  homeButton: { backgroundColor: "#2563eb", paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10 },
  homeButtonText: { color: "#fff", fontWeight: "600" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" },
  confirmBox: { width: "80%", backgroundColor: "#fff", padding: 24, borderRadius: 20 },
  confirmTitle: { fontSize: 16, fontWeight: "700", marginBottom: 20, textAlign: "center" },
  confirmRow: { flexDirection: "row", gap: 12 },
  confirmBtn: { flex: 1, height: 48, borderRadius: 12, justifyContent: "center", alignItems: "center", backgroundColor: "#f3f4f6" },
  confirmYes: { backgroundColor: "#fee2e2" },
});