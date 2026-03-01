import { router } from "expo-router";
import React from "react";
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { GET_PRODUCT_IMAGE } from "../../../services/product.api";

type Props = {
  product: any;
  index: number;
  scrollX: Animated.Value;
  cardWidth: number;
};

export default function HorizontalProductCard({
  product,
  index,
  scrollX,
  cardWidth,
}: Props) {
  const price = product.price ?? 0;
  const specialPrice = product.specialPrice ?? price;

  const inputRange = [
    (index - 1) * cardWidth,
    index * cardWidth,
    (index + 1) * cardWidth,
  ];

  const scale = scrollX.interpolate({
    inputRange,
    outputRange: [0.9, 1, 0.9],
    extrapolate: "clamp",
  });

  return (
    <Animated.View
      style={[
        styles.animatedWrap,
        { transform: [{ scale }] },
      ]}
    >
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.9}
        onPress={() =>
          router.push({
            pathname: "/product-detail",
            params: { id: product.productId },
          })
        }
      >
        {/* IMAGE WRAPPER FIX CỐ ĐỊNH */}
        <View style={styles.imageWrapper}>
          <Image
            source={
              product.image
                ? { uri: GET_PRODUCT_IMAGE(product.image) }
                : require("../../../assets/images/image-not-found.png")
            }
            style={styles.image}
          />
        </View>

        {/* NAME */}
        <Text numberOfLines={2} style={styles.name}>
          {product.productName}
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
}

const styles = StyleSheet.create({
  animatedWrap: {
    marginRight: 14,
  },

  card: {
    width: 150,
    height: 230, // 🔥 Cố định chiều cao card
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 10,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  imageWrapper: {
    height: 120, // 🔥 Cố định khung ảnh
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    marginBottom: 8,
  },

  image: {
    width: "85%",
    height: "85%",
    resizeMode: "contain",
  },

  name: {
    fontSize: 13,
    fontWeight: "600",
    minHeight: 36, // 🔥 Giữ form không lệch
    marginBottom: 6,
    color: "#0f172a",
  },

  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  price: {
    color: "#ef4444",
    fontSize: 14,
    fontWeight: "700",
  },

  oldPrice: {
    color: "#94a3b8",
    fontSize: 11,
    textDecorationLine: "line-through",
  },
});