import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import CategoryGroupList from "../components/category/CategoryGroupList";
import CategorySidebar from "../components/category/CategorySidebar";

// ====== ICONS ======
const categoryIcons = [
  require("../../assets/images/category1.png"),
  require("../../assets/images/category2.png"),
  require("../../assets/images/category3.png"),
];

// ====== DATA ======
const parentCategories = [
  { id: 1, name: "Danh mục 1" },
  { id: 2, name: "Danh mục 2" },
  { id: 3, name: "Danh mục 3" },
  { id: 4, name: "Danh mục 4" },
  { id: 5, name: "Danh mục 5" },
];

const childGroups = [
  {
    parentId: 1,
    title: "Danh mục 1.1",
    items: [
      { id: "1.1", name: "Danh mục 1.1.1" },
      { id: "1.2", name: "Danh mục 1.1.2" },
      { id: "1.3", name: "Danh mục 1.1.3" },
    ],
  },
  {
    parentId: 2,
    title: "Danh mục 2.1",
    items: [
      { id: "2.1", name: "Danh mục 2.1.1" },
      { id: "2.2", name: "Danh mục 2.1.2" },
    ],
  },
];

export default function CategoriesScreen() {
  const [activeParent, setActiveParent] = useState(1);

  const activeGroups = childGroups.filter(
    (g) => g.parentId === activeParent
  );

  const handleGoDetail = (id: string, name: string) => {
    router.push({
      pathname: "/category-detail",
      params: { id, name },
    });
  };

  return (
    <View style={styles.root}>
      {/* TOP BAR */}
      <View style={styles.topBar}>
        <Text style={styles.title}>Danh mục</Text>

        <View style={styles.icons}>
          <Ionicons name="search-outline" size={22} color="#111" />

          {/* 👉 ICON GIỎ HÀNG → CART */}
          <TouchableOpacity onPress={() => router.push("/cart")}>
            <Ionicons name="cart-outline" size={22} color="#111" />
          </TouchableOpacity>

          <Ionicons name="options-outline" size={22} color="#111" />
        </View>
      </View>

      {/* BODY */}
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.row}>
          <CategorySidebar
            parentCategories={parentCategories}
            activeParent={activeParent}
            icons={categoryIcons}
            onChange={setActiveParent}
          />

          <View style={styles.right}>
            <CategoryGroupList
              groups={activeGroups}
              icons={categoryIcons}
              onPressItem={handleGoDetail}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

/* ====================== STYLES ====================== */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f4f6fb" },

  topBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#f9fafb",
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
  },

  icons: {
    flexDirection: "row",
    columnGap: 16,
    alignItems: "center",
  },

  body: {
    paddingBottom: 80,
  },

  row: {
    flexDirection: "row",
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
  },

  right: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 8,
  },
});
