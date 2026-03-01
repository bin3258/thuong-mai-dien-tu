import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import CategoryHome from "../components/home/CategoryHome";
import HorizontalProductList from "../components/home/HorizontalProductList";
import ProductHome from "../components/home/ProductHome";


import {
  GET_CATEGORIES_PUBLIC,
  GET_DISCOUNT_PRODUCTS_PUBLIC,
  GET_NEW_PRODUCTS_PUBLIC,
  GET_PRODUCTS_PAGE_PUBLIC,
} from "../../services/product.api";

/* =================== BANNER =================== */
const bannerImages = [
  require("../../assets/images/banner-tgdd.jpg"),
  require("../../assets/images/cellphones-xa-kho-hang-cu-3.jpg"),
  require("../../assets/images/banner-slide-laptop-moi-gia-re-nhat-quang-ninh.jpg"),
];

/* =================== CATEGORY ICON (MẶC ĐỊNH) =================== */
const categoryIcons = [
  require("../../assets/images/apple.jpg"),
  require("../../assets/images/xiaomi.png"),
  require("../../assets/images/samsung.png"),
  require("../../assets/images/realme.jpg"),
  require("../../assets/images/honor.png"),
  require("../../assets/images/lenovo.png"),
  require("../../assets/images/macbook.png"),
  require("../../assets/images/gigabyte.png"),
];
const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PAGE_WIDTH = Math.min(SCREEN_WIDTH, 420) - 32;
function CategorySkeleton() {
  return (
    <View style={{ flexDirection: "row", gap: 12, marginBottom: 20 }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <View
          key={i}
          style={{
            width: 70,
            height: 70,
            borderRadius: 16,
            backgroundColor: "#e5e7eb",
          }}
        />
      ))}
    </View>
  );
}

function ProductSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
      {Array.from({ length: count }).map((_, i) => (
        <View
          key={i}
          style={{
            width: "48%",
            backgroundColor: "#fff",
            borderRadius: 18,
            padding: 10,
            marginBottom: 16,
          }}
        >
          <View
            style={{
              height: 150,
              borderRadius: 14,
              backgroundColor: "#e5e7eb",
              marginBottom: 10,
            }}
          />
          <View
            style={{
              height: 14,
              width: "90%",
              backgroundColor: "#e5e7eb",
              borderRadius: 6,
              marginBottom: 6,
            }}
          />
          <View
            style={{
              height: 14,
              width: "60%",
              backgroundColor: "#e5e7eb",
              borderRadius: 6,
            }}
          />
        </View>
      ))}
    </View>
  );
}

export default function Home() {
  /* =================== BANNER =================== */
  const [bannerIndex, setBannerIndex] = useState(0);
  const bannerScrollRef = useRef<ScrollView>(null);

  /* =================== CATEGORY =================== */
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCategory, setLoadingCategory] = useState(true);

  /* =================== PRODUCT =================== */
  const [products, setProducts] = useState<any[]>([]);
  const [loadingProduct, setLoadingProduct] = useState(true);
  /* =================== HORIZONTAL PRODUCTS =================== */
  const [saleProducts, setSaleProducts] = useState<any[]>([]);
  const [latestProducts, setLatestProducts] = useState<any[]>([]);
  const scrollRef = useRef<ScrollView>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  /* =================== AUTO SLIDE BANNER =================== */
  useEffect(() => {
    const timer = setInterval(() => {
      const next = (bannerIndex + 1) % bannerImages.length;
      setBannerIndex(next);

      bannerScrollRef.current?.scrollTo({
        x: next * PAGE_WIDTH,
        animated: true,
      });
    }, 3000);

    return () => clearInterval(timer);
  }, [bannerIndex]);

  /* =================== FETCH CATEGORY =================== */
  useEffect(() => {
    GET_CATEGORIES_PUBLIC(0, 20)
      .then((res) => {
        const mapped = (res.data.content || []).map(
          (c: any, index: number) => ({
            id: c.categoryId,
            name: c.categoryName,
            icon: categoryIcons[index % categoryIcons.length], // 🔥 ảnh mặc định
          })
        );

        setCategories(mapped);
      })
      .catch((err) => {
        console.log("GET_CATEGORIES ERROR:", err);
        setCategories([]);
      })
      .finally(() => setLoadingCategory(false));
  }, []);

  /* =================== FETCH PRODUCT (LOAD ALL PAGE) =================== */
  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        let page = 0;
        let totalPages = 1;
        let all: any[] = [];

        while (page < totalPages) {
          const res = await GET_PRODUCTS_PAGE_PUBLIC(page, 10);
          const data = res.data;

          all = [...all, ...data.content];
          totalPages = data.totalPages;
          page++;
        }

        setProducts(all);
      } catch (err) {
        console.log("GET_PRODUCTS ERROR:", err);
        setProducts([]);
      } finally {
        setLoadingProduct(false);
      }
    };

    fetchAllProducts();
  }, []);
  /* =================== FETCH SALE PRODUCTS =================== */
  useEffect(() => {
    GET_DISCOUNT_PRODUCTS_PUBLIC()
      .then((res) => setSaleProducts(res.data.content || []))
      .catch(() => setSaleProducts([]));
  }, []);

  /* =================== FETCH LATEST PRODUCTS =================== */
  useEffect(() => {
    GET_NEW_PRODUCTS_PUBLIC()
      .then((res) => setLatestProducts(res.data.content || []))
      .catch(() => setLatestProducts([]));
  }, []);

  return (
    <View style={styles.root}>
      {showScrollTop && (
        <TouchableOpacity
          style={styles.scrollTopBtn}
          activeOpacity={0.8}
          onPress={() => {
            scrollRef.current?.scrollTo({ y: 0, animated: true });
          }}
        >
          <Ionicons name="arrow-up" size={22} color="#fff" />
        </TouchableOpacity>
      )}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={(
          e: NativeSyntheticEvent<NativeScrollEvent>
        ) => {
          const offsetY = e.nativeEvent.contentOffset.y;
          setShowScrollTop(offsetY > 300);
        }}
        scrollEventThrottle={16}
      >
        {/* =================== TOP BAR =================== */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.shopTitle}>Tên gian hàng</Text>
            <Text style={styles.shopSub}>
              Chào mừng bạn đến với cửa hàng
            </Text>
          </View>

          <View style={styles.topIcons}>
            <Ionicons
              name="search-outline"
              size={22}
              onPress={() => router.push("/search")}
            />
            <Ionicons
              name="cart-outline"
              size={22}
              onPress={() => router.push("/cart")}
            />
            <Ionicons name="ellipsis-vertical" size={22} />
          </View>
        </View>

        {/* =================== BANNER =================== */}
        <ScrollView
          ref={bannerScrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={styles.bannerCard}
        >
          {bannerImages.map((img, i) => (
            <Image key={i} source={img} style={styles.bannerImage} />
          ))}
        </ScrollView>

        {/* DOT */}
        <View style={styles.bannerDotRow}>
          {bannerImages.map((_, i) => (
            <View
              key={i}
              style={[
                styles.bannerDot,
                i === bannerIndex && styles.bannerDotActive,
              ]}
            />
          ))}
        </View>

        {/* =================== CATEGORY =================== */}
        {loadingCategory ? (
          <CategorySkeleton />
        ) : (
          <CategoryHome categories={categories} />
        )}
        {/* =================== HORIZONTAL PRODUCTS =================== */}
        <HorizontalProductList
          title="🔥 Sản phẩm khuyến mãi"
          products={saleProducts}
        />

        <HorizontalProductList
          title="🆕 Sản phẩm mới nhất"
          products={latestProducts}
        />
        {/* =================== PRODUCT =================== */}
        {/* =================== PRODUCT LIST =================== */}
        <View style={{ marginTop: 20 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "700",
              marginBottom: 12,
            }}
          >
            Danh sách sản phẩm
          </Text>

          {loadingProduct ? (
            <ProductSkeleton count={4} />
          ) : (
            <ProductHome products={products} />
          )}

        </View>

      </ScrollView>
    </View>
  );
}

/* =================== STYLES =================== */
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#f4f6fb",
  },

  scrollContent: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingBottom: 90,
    paddingTop: 12,
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  shopTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  shopSub: {
    fontSize: 12,
    color: "#777",
  },
  topIcons: {
    flexDirection: "row",
    columnGap: 16,
  },

  bannerCard: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 12,
  },
  bannerImage: {
    width: PAGE_WIDTH,
    height: 140,
    resizeMode: "cover",
  },

  bannerDotRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
  },
  bannerDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: "#ccc",
    marginHorizontal: 4,
  },
  bannerDotActive: {
    backgroundColor: "#2563eb",
  },

  scrollTopBtn: {
    position: "absolute",
    bottom: 110,
    right: 20,
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 999,

    zIndex: 999,
    elevation: 20,

    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
});
