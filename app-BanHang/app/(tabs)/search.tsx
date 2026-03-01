import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import React, { memo, useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

import {
  GET_CATEGORIES_PUBLIC,
  SEARCH_PRODUCTS_ADVANCED_PUBLIC,
} from "../../services/product.api";
import ProductHome from "../components/home/ProductHome";

/* ================= TYPE ================= */
type Category = {
  categoryId: number;
  categoryName: string;
};

/* ================= UTILS ================= */
const formatCurrencyInput = (value: string) =>
  value.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const parseCurrencyInput = (value: string) => value.replace(/\./g, "");

/* ================= SUB-COMPONENT (FIX LỖI NHẢY CON TRỎ) ================= */
// Việc tách ra memo component giúp Android không render lại toàn bộ màn hình khi bạn gõ phím
const PriceInput = memo(({ value, onChange, placeholder, isFocused, onFocus, onBlur }: any) => {
  return (
    <View style={[styles.priceBox, isFocused && styles.inputFocus]}>
      <Text style={styles.currency}>₫</Text>
      <TextInput
        style={styles.priceInput}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        keyboardType="numeric"
        value={value}
        onChangeText={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        disableFullscreenUI={true} // Quan trọng cho Android
        underlineColorAndroid="transparent"
      />
    </View>
  );
});

/* ================= MAIN COMPONENT ================= */
export default function SearchScreen() {
  const [searchText, setSearchText] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<"search" | "min" | "max" | null>(null);

  // Load danh mục
  useEffect(() => {
    GET_CATEGORIES_PUBLIC(0, 50)
      .then((res) => setCategories(res.data.content || []))
      .catch(() => setCategories([]));
  }, []);

  // Hàm Search
  const handleSearch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await SEARCH_PRODUCTS_ADVANCED_PUBLIC({
        keyword: searchText,
        categoryId,
        minPrice: minPrice ? Number(parseCurrencyInput(minPrice)) : null,
        maxPrice: maxPrice ? Number(parseCurrencyInput(maxPrice)) : null,
        page: 0,
        size: 100,
      });
      setProducts(res.data.content || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [searchText, categoryId, minPrice, maxPrice]);

  // Debounce search cho ô Search chính
  useEffect(() => {
    if (focused === "min" || focused === "max") return;
    const timer = setTimeout(() => {
      handleSearch();
    }, 600);
    return () => clearTimeout(timer);
  }, [searchText, categoryId]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.root}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* HEADER & INPUTS */}
          <View style={styles.headerContainer}>
            <View style={styles.topBar}>
              <View style={styles.titleWrapper}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                  <Ionicons name="arrow-back" size={22} color="#0f172a" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Tìm kiếm</Text>
              </View>
              <TouchableOpacity onPress={() => router.push("/cart")}>
                <Ionicons name="cart-outline" size={24} color="#2563eb" />
              </TouchableOpacity>
            </View>

            {/* Ô SEARCH CHÍNH */}
            <View style={[styles.inputBox, focused === "search" && styles.inputFocus]}>
              <Ionicons name="search-outline" size={18} color="#64748b" />
              <TextInput
                style={styles.textInput}
                placeholder="Bạn đang tìm gì?"
                placeholderTextColor="#94a3b8"
                value={searchText}
                onChangeText={setSearchText}
                onFocus={() => setFocused("search")}
                onBlur={() => setFocused(null)}
                onSubmitEditing={handleSearch}
              />
            </View>

            {/* Ô GIÁ (PRICE FILTER) */}
            <View style={styles.filterRow}>
              <PriceInput
                placeholder="Thấp nhất"
                value={minPrice}
                isFocused={focused === "min"}
                onChange={(t: string) => setMinPrice(formatCurrencyInput(t))}
                onFocus={() => setFocused("min")}
                onBlur={() => { setFocused(null); handleSearch(); }}
              />
              <View style={styles.dash} />
              <PriceInput
                placeholder="Cao nhất"
                value={maxPrice}
                isFocused={focused === "max"}
                onChange={(t: string) => setMaxPrice(formatCurrencyInput(t))}
                onFocus={() => setFocused("max")}
                onBlur={() => { setFocused(null); handleSearch(); }}
              />
            </View>

            {/* DANH MỤC */}
            <View style={styles.categoryContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <TouchableOpacity
                  style={[styles.categoryTag, categoryId === null && styles.categoryTagActive]}
                  onPress={() => setCategoryId(null)}
                >
                  <Text style={[styles.categoryText, categoryId === null && styles.categoryTextActive]}>Tất cả</Text>
                </TouchableOpacity>
                {categories.map((c) => (
                  <TouchableOpacity
                    key={c.categoryId}
                    style={[styles.categoryTag, categoryId === c.categoryId && styles.categoryTagActive]}
                    onPress={() => setCategoryId(c.categoryId)}
                  >
                    <Text style={[styles.categoryText, categoryId === c.categoryId && styles.categoryTextActive]}>
                      {c.categoryName}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          {/* KẾT QUẢ */}
          <View style={styles.resultHeader}>
            <Text style={styles.resultTitle}>Kết quả tìm kiếm</Text>
            <Text style={styles.resultSub}>{products.length} sản phẩm phù hợp</Text>
          </View>

          {loading ? (
            <View style={styles.centerBox}><ActivityIndicator size="large" color="#f59e0b" /></View>
          ) : products.length === 0 ? (
            <View style={styles.centerBox}><Text style={styles.emptyText}>Không tìm thấy sản phẩm</Text></View>
          ) : (
            <ProductHome products={products} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },

  root: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },

  /* ================= HEADER ================= */

  headerContainer: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  titleWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },

  backButton: {
    marginRight: 10,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },

  /* ================= INPUT ================= */

  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1.2,
    borderColor: "#e2e8f0",
    marginBottom: 12,
  },

  inputFocus: {
    borderColor: "#2563eb",
    borderWidth: 1.4,
    backgroundColor: "#ffffff",
  },

  textInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: "#0f172a",
  },

  /* ================= PRICE FILTER ================= */

  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  priceBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1.2,
    borderColor: "#e2e8f0",
  },

  currency: {
    marginRight: 4,
    color: "#64748b",
    fontWeight: "500",
    fontSize: 13,
  },

  priceInput: {
    flex: 1,
    fontSize: 13,
    color: "#0f172a",
  },

  dash: {
    width: 10,
    height: 2,
    backgroundColor: "#cbd5e1",
    marginHorizontal: 8,
    borderRadius: 2,
  },

  /* ================= CATEGORY ================= */

  categoryContainer: {
    marginTop: 4,
  },

  categoryTag: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },

  categoryTagActive: {
    backgroundColor: "#2563eb",
    borderColor: "#2563eb",
  },

  categoryText: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "500",
  },

  categoryTextActive: {
    color: "#ffffff",
    fontWeight: "600",
  },

  /* ================= RESULT ================= */

  resultHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },

  resultTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 2,
  },

  resultSub: {
    fontSize: 12,
    color: "#64748b",
  },

  /* ================= EMPTY / LOADING ================= */

  centerBox: {
    marginTop: 60,
    alignItems: "center",
  },

  emptyText: {
    color: "#64748b",
    fontSize: 15,
  },
});