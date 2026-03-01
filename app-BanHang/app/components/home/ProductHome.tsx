import { router } from "expo-router";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";

import { GET_PRODUCT_IMAGE } from "../../../services/product.api";

/* ================= TYPE ================= */

type ProductItem = {
  productId: number;
  productName: string;
  image?: string;
  price?: number;
  specialPrice?: number;
  discount?: number;
};

type ProductHomeProps = {
  products: ProductItem[];
};

export default function ProductHome({ products }: ProductHomeProps) {
  if (!Array.isArray(products) || products.length === 0) {
    return (
      <Text style={styles.emptyText}>
        Không có sản phẩm phù hợp
      </Text>
    );
  }

  return (
    <View style={styles.grid}>
      {products.map((item, index) => {
        const price = item.price ?? 0;
        const specialPrice = item.specialPrice ?? price;
        const discount = item.discount ?? 0;

        return (
          <Animated.View
            key={item.productId}
            entering={FadeInUp.delay(index * 80)}
            style={{ width: "48%" }} // ⚠️ giữ layout 2 cột
          >
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.85}
              onPress={() =>
                router.push({
                  pathname: "/product-detail",
                  params: { id: item.productId },
                })
              }
            >
              {/* IMAGE */}
              <View style={styles.imageWrapper}>
                <Image
                  source={
                    item.image
                      ? { uri: GET_PRODUCT_IMAGE(item.image) }
                      : require("../../../assets/images/image-not-found.png")
                  }
                  style={styles.image}
                />

                {/* DISCOUNT */}
                {discount > 0 && (
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>
                      -{discount}%
                    </Text>
                  </View>
                )}
              </View>

              {/* NAME */}
              <Text style={styles.name} numberOfLines={2}>
                {item.productName}
              </Text>

              {/* PRICE */}
              <View style={styles.priceRow}>
                <Text style={styles.price}>
                  {specialPrice.toLocaleString()} đ
                </Text>

                {specialPrice < price && (
                  <Text style={styles.oldPrice}>
                    {price.toLocaleString()} đ
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          </Animated.View>
        );
      })}
    </View>
  );
}

/* ================= STYLE ================= */

const styles = StyleSheet.create({
  emptyText: {
    textAlign: "center",
    color: "#64748b",
    marginTop: 20,
    fontSize: 14,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 16,
    paddingHorizontal: 2,
  },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 10,

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },

  imageWrapper: {
    position: "relative",
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 8,
  },

  image: {
    width: "100%",
    height: 150,
    borderRadius: 14,
  },

  discountBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#ef4444",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },

  discountText: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "700",
  },

  name: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0f172a",
    marginBottom: 6,
    minHeight: 36,
  },

  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 6,
  },

  price: {
    color: "#ef4444",
    fontSize: 15,
    fontWeight: "700",
  },

  oldPrice: {
    color: "#94a3b8",
    textDecorationLine: "line-through",
    fontSize: 12,
  },
});
