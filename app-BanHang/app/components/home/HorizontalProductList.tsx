import React, { useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  Animated,
  Dimensions,
} from "react-native";
import HorizontalProductCard from "./HorizontalProductCard";

interface ProductItem {
  productId: number;
  productName: string;
  image?: string;
  price?: number;
  specialPrice?: number;
  discount?: number;
}

const CARD_WIDTH = 150;
const CARD_SPACING = 14;
const { width } = Dimensions.get("window");

type Props = {
  title: string;
  products: ProductItem[];
};

export default function HorizontalProductList({ title, products }: Props) {
  if (!products?.length) return null;

  const scrollX = useRef(new Animated.Value(0)).current;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      <Animated.FlatList
        data={products}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.productId.toString()}
        contentContainerStyle={{
          paddingHorizontal: (width - CARD_WIDTH) / 2,
        }}
        snapToInterval={CARD_WIDTH + CARD_SPACING}
        decelerationRate="fast"
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        renderItem={({ item, index }) => (
          <HorizontalProductCard
            product={item}
            index={index}
            scrollX={scrollX}
            cardWidth={CARD_WIDTH + CARD_SPACING}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 18,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 16,
    marginBottom: 12,
  },
});