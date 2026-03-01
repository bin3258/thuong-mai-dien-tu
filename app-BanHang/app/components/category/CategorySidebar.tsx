import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = {
  parentCategories: { id: number; name: string }[];
  activeParent: number;
  icons: any[];
  onChange: (id: number) => void;
};

export default function CategorySidebar({
  parentCategories,
  activeParent,
  icons,
  onChange,
}: Props) {
  return (
    <View style={styles.sidebar}>
      {parentCategories.map((item) => {
        const isActive = item.id === activeParent;
        return (
          <TouchableOpacity
            key={item.id}
            style={[styles.item, isActive && styles.activeItem]}
            onPress={() => onChange(item.id)}
          >
            {isActive && <View style={styles.leftBar} />}

            <View style={styles.avatarWrap}>
              <View style={[styles.avatar, isActive && styles.avatarActive]}>
                <Image
                  source={icons[item.id % icons.length]}
                  style={styles.icon}
                />
              </View>

              <Text
                style={[styles.text, isActive && styles.textActive]}
                numberOfLines={1}
              >
                {item.name}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 92,
    backgroundColor: "#f3f4f6",
    paddingVertical: 8,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  activeItem: {
    backgroundColor: "#e5f0ff",
  },
  leftBar: {
    width: 3,
    height: "80%",
    backgroundColor: "#2563eb",
    borderRadius: 999,
    marginRight: 6,
  },
  avatarWrap: {
    flex: 1,
    alignItems: "center",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: "#e5e7eb",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  avatarActive: {
    backgroundColor: "#dbeafe",
  },
  icon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  text: {
    fontSize: 10,
    color: "#6b7280",
    textAlign: "center",
  },
  textActive: {
    color: "#2563eb",
    fontWeight: "600",
  },
});
