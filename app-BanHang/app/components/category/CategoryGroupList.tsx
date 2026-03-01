import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import CategoryItem from "./CategoryItem";

type Props = {
  groups: {
    title: string;
    items: { id: string; name: string }[];
  }[];
  icons: any[];
  onPressItem: (id: string, name: string) => void;
};

export default function CategoryGroupList({
  groups,
  icons,
  onPressItem,
}: Props) {
  if (!groups || groups.length === 0) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>Chưa có danh mục con</Text>
      </View>
    );
  }

  return (
    <>
      {groups.map((group) => (
        <View key={group.title} style={styles.card}>
          {/* ===== HEADER ===== */}
          <View style={styles.header}>
            <Text style={styles.title}>{group.title}</Text>
            <Ionicons
              name="chevron-forward"
              size={16}
              color="#6b7280"
            />
          </View>

          {/* ===== GRID ITEM ===== */}
          <View style={styles.grid}>
            {group.items.map((item, idx) => (
              <CategoryItem
                key={item.id}
                name={item.name}
                icon={icons[idx % icons.length]}
                onPress={() => onPressItem(item.id, item.name)}
              />
            ))}
          </View>
        </View>
      ))}
    </>
  );
}

/* ================= STYLE ================= */

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
  },

  emptyBox: {
    marginTop: 30,
    padding: 18,
    borderRadius: 14,
    backgroundColor: "#f1f5f9",
  },

  emptyText: {
    textAlign: "center",
    fontSize: 14,
    color: "#475569",
  },
});
