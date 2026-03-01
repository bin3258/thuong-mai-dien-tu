import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import SectionHeader from "../SectionHeader";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PAGE_WIDTH = Math.min(SCREEN_WIDTH, 420) - 32;

interface Category {
  id: string | number;
  name: string;
  icon: any;
}

type Props = {
  categories: Category[];
};

const PER_PAGE = 8; // 4 cột × 2 hàng

export default function CategorySection({ categories }: Props) {
  const [page, setPage] = useState<number>(0);

  if (!categories?.length) return null;

  /* =================== CHIA PAGE =================== */
  const pages = useMemo(() => {
    const result: Category[][] = [];
    for (let i = 0; i < categories.length; i += PER_PAGE) {
      result.push(categories.slice(i, i + PER_PAGE));
    }
    return result;
  }, [categories]);

  /* =================== SCROLL HANDLER =================== */
  const handleScrollEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const newPage = Math.round(
      e.nativeEvent.contentOffset.x / PAGE_WIDTH
    );
    setPage(newPage);
  };

  return (
    <>
      <SectionHeader title="Danh mục" />

      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        scrollEventThrottle={16}
      >
        {pages.map((block, pageIndex) => (
          <View
            key={`page-${pageIndex}`}
            style={styles.page}
          >
            <View style={styles.grid}>
              {block.map((item, index) => (
                <Animated.View
                  key={item.id.toString()}
                  entering={FadeInUp.delay(index * 50)}
                  style={[
                    styles.item,
                    (index + 1) % 4 === 0 && styles.noMarginRight,
                  ]}
                >
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() =>
                      router.push({
                        pathname: "/category-detail",
                        params: {
                          id: item.id,
                          name: item.name,
                        },
                      })
                    }
                  >
                    <View style={styles.iconWrap}>
                      <Image
                        source={item.icon}
                        style={styles.icon}
                        resizeMode="contain"
                      />
                    </View>

                    <Text
                      style={styles.name}
                      numberOfLines={2}
                    >
                      {item.name}
                    </Text>
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* =================== INDICATOR =================== */}
      {pages.length > 1 && (
        <View style={styles.indicatorRow}>
          {pages.map((_, i) => (
            <View
              key={`dot-${i}`}
              style={[
                styles.dot,
                i === page && styles.dotActive,
              ]}
            />
          ))}
        </View>
      )}
    </>
  );
}

/* =================== LAYOUT =================== */

const ITEM_WIDTH = (PAGE_WIDTH - 32 - 36) / 4;
// 32 = paddingHorizontal 16 + 16
// 36 = 3 khoảng cách 12px giữa 4 item

const styles = StyleSheet.create({
  page: {
    width: PAGE_WIDTH,
    paddingHorizontal: 16,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  item: {
    width: ITEM_WIDTH,
    alignItems: "center",
    marginBottom: 16,
    marginRight: 12,
  },

  noMarginRight: {
    marginRight: 0,
  },

  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: "#e0f2fe",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },

  icon: {
    width: 34,
    height: 34,
  },

  name: {
    fontSize: 11,
    color: "#374151",
    textAlign: "center",
  },

  indicatorRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 6,
    marginBottom: 18,
  },

  dot: {
    width: 18,
    height: 4,
    borderRadius: 999,
    backgroundColor: "#e5e7eb",
    marginHorizontal: 4,
  },

  dotActive: {
    backgroundColor: "#2563eb",
  },
});