import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { getCurrentUser } from "../../services/auth.utils";
import ReviewSection from "../components/review/ReviewSection";

/* ================= COMPONENT ================= */
import ProductHome from "../components/home/ProductHome";

/* ================= API ================= */
import {
  ADD_PRODUCT_TO_CART,
  GET_MY_CART,
  UPDATE_CART_PRODUCT,
} from "../../services/cart.api";
import {
  GET_PRODUCT_DETAIL_PUBLIC,
  GET_PRODUCT_IMAGE,
  GET_RELATED_PRODUCTS_PUBLIC,
} from "../../services/product.api";

/* ================= TYPES ================= */
interface ProductType {
  productId: number;
  productName: string;
  description: string;
  image: string;
  price: number;
  specialPrice: number;
  discount: number;
  quantity: number;
  categoryId: number;
  categoryName: string;
}

const PRIMARY = "#2563eb";

/* ================= CUSTOM TOAST ================= */
const CustomToast = ({
  message,
  type,
  visible,
}: {
  message: string;
  type: "success" | "error";
  visible: boolean;
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (visible) {
      setShouldRender(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setShouldRender(false));
    }
  }, [visible]);

  if (!shouldRender) return null;

  return (
    <Animated.View
      style={[
        styles.toastContainer,
        {
          opacity: fadeAnim,
          backgroundColor: type === "success" ? "#059669" : "#dc2626",
        },
      ]}
    >
      <Ionicons
        name={type === "success" ? "checkmark-circle" : "alert-circle"}
        size={20}
        color="#fff"
        style={{ marginRight: 8 }}
      />
      <Text style={styles.toastText}>{message}</Text>
    </Animated.View>
  );
};

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<ProductType | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success" as "success" | "error",
  });

  const showToast = (
    msg: string,
    type: "success" | "error" = "success"
  ) => {
    setToast({ visible: true, message: msg, type });
    setTimeout(
      () => setToast((prev) => ({ ...prev, visible: false })),
      2500
    );
  };
  useEffect(() => {
    const loadUser = async () => {
      const u = await getCurrentUser();
      setUser(u);
    };

    loadUser();
  }, []);
  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await GET_PRODUCT_DETAIL_PUBLIC(id);
        setProduct(res.data);

        const relatedRes = await GET_RELATED_PRODUCTS_PUBLIC(
          res.data.productId,
          res.data.categoryId,
          6
        );
        setRelatedProducts(relatedRes.data?.content || []);
      } catch (error) {
        console.error("Lỗi tải dữ liệu:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleAddToCart = async (showMessage = true, isBuyNow = false) => {
    if (!product) return false;
    setAdding(true);

    try {
      const cartRes = await GET_MY_CART();
      const items = cartRes.data?.products || [];
      const existed = items.find(
        (item: any) => item.productId === product.productId
      );

      // LOGIC MỚI:
      if (existed) {
        // Nếu là nút "Mua ngay", không tăng số lượng, chỉ trả về true để chuyển trang
        if (isBuyNow) {
          return true;
        }
        // Nếu là nút "Thêm vào giỏ", mới tiến hành cộng dồn số lượng
        await UPDATE_CART_PRODUCT(
          product.productId,
          existed.quantity + 1
        );
      } else {
        // Nếu chưa có trong giỏ thì bắt buộc phải thêm mới (cả 2 nút đều cần bước này)
        await ADD_PRODUCT_TO_CART(product.productId, 1);
      }

      if (showMessage) {
        showToast(`Đã thêm ${product.productName} vào giỏ`, "success");
      }

      return true;
    } catch (err) {
      showToast("Vui lòng đăng nhập để mua hàng", "error");
      return false;
    } finally {
      setAdding(false);
    }
  };

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PRIMARY} />
      </View>
    );

  if (!product)
    return (
      <View style={styles.center}>
        <Text>Sản phẩm không tồn tại</Text>
      </View>
    );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={styles.container}>
          <View style={styles.imageBox}>
            <Image
              source={{ uri: GET_PRODUCT_IMAGE(product.image) }}
              style={styles.mainImage}
            />
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => {
                if (router.canGoBack()) {
                  router.back();
                } else {
                  router.replace("/home");
                }
              }}
            >
              <Ionicons name="chevron-back" size={22} color="#000" />
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <Text style={styles.productName}>
              {product.productName}
            </Text>
            <Text style={styles.price}>
              {product.specialPrice.toLocaleString()} đ
            </Text>
            <View style={styles.stockInfo}>
              <Ionicons
                name="cube-outline"
                size={16}
                color="#6b7280"
              />
              <Text style={styles.stockText}>
                Kho: {product.quantity}
              </Text>
            </View>
          </View>

          {/* ===== 2 NÚT NẰM Ở GIỮA ===== */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.btnOutline]}
              onPress={() => handleAddToCart()}
              disabled={adding}
            >
              <Ionicons
                name="cart-outline"
                size={18}
                color={PRIMARY}
              />
              <Text style={styles.outlineText}>
                Thêm vào giỏ
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, styles.btnPrimary]}
              onPress={async () => {
                // Tham số 1: false (không hiện toast), Tham số 2: true (đây là hành động Mua ngay)
                const success = await handleAddToCart(false, true);
                if (success) router.push("/cart");
              }}
            >
              <Text style={styles.primaryText}>Mua ngay</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Mô tả</Text>
            <Text style={styles.descriptionText}>
              {product.description}
            </Text>
          </View>

          {relatedProducts.length > 0 && (
            <View style={{ marginTop: 20 }}>
              <Text style={styles.relatedTitle}>
                Sản phẩm tương tự
              </Text>
              <ProductHome products={relatedProducts} />
            </View>
          )}
        </View>
        {product && (
          <ReviewSection
            productId={product.productId}
            currentUserEmail={user?.email}
          />
        )}
      </ScrollView>
      <CustomToast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
      />
    </View>

  );

}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f8fafc" },
  container: { padding: 16 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  imageBox: {
    height: 320,
    backgroundColor: "#fff",
    borderRadius: 20,
    overflow: "hidden",
  },
  mainImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  backBtn: {
    position: "absolute",
    top: 16,
    left: 16,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  card: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 20,
    marginTop: 16,
  },
  productName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1e293b",
  },
  price: {
    fontSize: 22,
    fontWeight: "800",
    color: "#ef4444",
    marginTop: 8,
  },
  stockInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  stockText: { marginLeft: 6, color: "#64748b" },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },
  descriptionText: {
    color: "#475569",
    lineHeight: 22,
  },
  relatedTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 15,
    paddingLeft: 4,
  },

  actionRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  btnOutline: {
    borderColor: PRIMARY,
    borderWidth: 1.5,
  },
  btnPrimary: {
    backgroundColor: PRIMARY,
  },
  outlineText: {
    color: PRIMARY,
    fontWeight: "700",
    marginLeft: 6,
  },
  primaryText: {
    color: "#fff",
    fontWeight: "700",
  },
  toastContainer: {
    position: "absolute",
    bottom: 100,
    left: 20,
    right: 20,
    padding: 14,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    zIndex: 999,
  },
  toastText: {
    color: "#fff",
    fontWeight: "600",
  },
});