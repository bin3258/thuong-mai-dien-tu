// app/components/cart/OrderSummary.tsx

import React from "react";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  subTotal: number;
  shipping: number;
  promotion: number;
};

export default function OrderSummary({ subTotal, shipping, promotion }: Props) {
  const format = (v: number) => v.toLocaleString("vi-VN") + " đ";
  const total = subTotal + shipping - promotion;

  return (
    <View style={styles.box}>
      <View style={styles.row}>
        <Text style={styles.label}>Price</Text>
        <Text style={styles.value}>{format(subTotal)}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Shipping fee</Text>
        <Text style={styles.value}>{format(shipping)}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Promotion</Text>
        <Text style={[styles.value, { color: "#16a34a" }]}>
          {format(promotion)}
        </Text>
      </View>

      <View style={[styles.row, { marginTop: 4 }]}>
        <Text style={[styles.label, { fontWeight: "700" }]}>Total</Text>
        <Text style={styles.total}>{format(total)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: 10 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  label: { fontSize: 13, color: "#6b7280" },
  value: { fontSize: 13, color: "#111" },
  total: { fontSize: 16, fontWeight: "700", color: "#111827" },
});
