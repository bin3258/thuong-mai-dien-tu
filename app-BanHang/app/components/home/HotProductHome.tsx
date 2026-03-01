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

// ================== TYPE ==================
type HotProduct = {
  id: string;
  img: any;
  price: string;
  oldPrice: string;
  rating: number;
};

type HotProductProps = {
  products: HotProduct[];
};

export default function HotProductHome({ products }: HotProductProps) {
  const goToDetail = (id: string) => {
    router.push({
      pathname: "/product-detail",
      params: { id },
    });
  };

  return (
    <>
      {/* HEADER */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Hôm nay có gì hot</Text>

        <TouchableOpacity>
          <Text style={styles.moreText}>Xem thêm</Text>
        </TouchableOpacity>
      </View>

      {/* LIST */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.hotScroll}
      >
        {products.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.hotCard}
            onPress={() => goToDetail(item.id)}
          >
            <Image source={item.img} style={styles.hotImage} />

            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>-20%</Text>
            </View>

            <Text style={styles.productName} numberOfLines={1}>
              Tên sản phẩm
            </Text>

            <View style={styles.ratingRow}>
              <Ionicons name="star" size={12} color="#facc15" />
              <Text style={styles.ratingValue}>{item.rating}</Text>
              <Text style={styles.ratingCount}>(1.2k)</Text>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.price}>{item.price}</Text>
              <Text style={styles.oldPrice}>{item.oldPrice}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    marginTop: 10,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: "#111" },
  moreText: { fontSize: 13, color: "#2563eb", fontWeight: "600" },

  hotScroll: { paddingBottom: 4 },

  hotCard: {
    width: 160,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 8,
    marginRight: 14,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },

  hotImage: { width: "100%", height: 120, borderRadius: 12, marginBottom: 8 },

  discountBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#ef4444",
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  discountText: { fontSize: 10, color: "#fff", fontWeight: "700" },

  productName: {
    fontSize: 13,
    fontWeight: "500",
    color: "#111",
  },

  ratingRow: { flexDirection: "row", alignItems: "center", marginTop: 2 },
  ratingValue: { fontSize: 11, marginLeft: 2, fontWeight: "500" },
  ratingCount: { fontSize: 10, marginLeft: 4, color: "#888" },

  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    columnGap: 6,
  },
  price: { fontSize: 14, fontWeight: "700", color: "#ef4444" },
  oldPrice: {
    fontSize: 11,
    color: "#9ca3af",
    textDecorationLine: "line-through",
  },
});
