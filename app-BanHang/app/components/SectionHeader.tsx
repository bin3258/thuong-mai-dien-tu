import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function SectionHeader({
  title,
  rightText = "Xem thêm",
  onPressMore,
}: any) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>

      {onPressMore && (
        <TouchableOpacity style={styles.more} onPress={onPressMore}>
          <Text style={styles.moreText}>{rightText}</Text>
          <Ionicons name="chevron-forward" size={16} color="#2563eb" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    marginTop: 12,
  },
  title: { fontSize: 18, fontWeight: "700" },
  more: { flexDirection: "row", alignItems: "center" },
  moreText: { fontSize: 13, color: "#2563eb", marginRight: 2 },
});
