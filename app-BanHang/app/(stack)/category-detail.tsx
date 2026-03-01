import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

/* ===== COMPONENT ===== */
import ProductHome from "../components/home/ProductHome";

/* ===== API ===== */
import { GET_PRODUCTS_BY_CATEGORY_PUBLIC } from "../../services/product.api";

export default function CategoryDetail() {
  const { id, name } = useLocalSearchParams<{
    id: string;
    name?: string;
  }>();

  const navigation = useNavigation();

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const categoryName = name || `Danh mục ${id}`;

  /* ===== HIDE TAB BAR ===== */
  useFocusEffect(
    useCallback(() => {
      const parent = navigation.getParent();
      parent?.setOptions({ tabBarStyle: { display: "none" } });
      return () => parent?.setOptions({ tabBarStyle: undefined });
    }, [navigation])
  );

  /* ===== FETCH PRODUCTS BY CATEGORY ===== */
  useEffect(() => {
    if (!id) return;

    setLoading(true);
    GET_PRODUCTS_BY_CATEGORY_PUBLIC(id, 0, 20)
      .then((res) => {
        setProducts(res.data.content || []);
      })
      .catch((err) => {
        console.log("GET_PRODUCTS_BY_CATEGORY ERROR:", err);
        setProducts([]);
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* ===== TOP BAR ===== */}
          <View style={styles.topBar}>
            <View style={styles.topLeft}>
              <TouchableOpacity onPress={() => router.back()}>
                <Ionicons name="chevron-back" size={22} color="#111827" />
              </TouchableOpacity>

              <Text style={styles.title}>{categoryName}</Text>
            </View>

            <View style={styles.topIcons}>
              <Ionicons name="search-outline" size={22} />
              <Ionicons name="cart-outline" size={22} />
            </View>
          </View>

          {/* ===== CONTENT ===== */}
          {loading ? (
            <ActivityIndicator size="large" color="#2563eb" />
          ) : products.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Không có sản phẩm</Text>
              <Text style={styles.emptyDesc}>
                Danh mục này hiện chưa có sản phẩm.
              </Text>
            </View>
          ) : (
            <ProductHome products={products} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f4f6fb" },
  scrollContent: { paddingBottom: 24 },
  container: {
    width: "100%",
    maxWidth: 420,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  topLeft: { flexDirection: "row", alignItems: "center" },
  title: { marginLeft: 8, fontSize: 18, fontWeight: "700" },
  topIcons: { flexDirection: "row", columnGap: 16 },

  emptyBox: { paddingVertical: 40, alignItems: "center" },
  emptyTitle: { fontSize: 16, fontWeight: "700" },
  emptyDesc: { marginTop: 6, color: "#6b7280" },
});
