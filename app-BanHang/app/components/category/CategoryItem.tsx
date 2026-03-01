import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = {
  name: string;
  icon: any;
  onPress?: () => void;
};

export default function CategoryItem({ name, icon, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.box} onPress={onPress}>
      <View style={styles.iconWrapper}>
        <Image source={icon} style={styles.icon} />
      </View>
      <Text style={styles.text} numberOfLines={2}>{name}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  box: {
    width: "23%",
    alignItems: "center",
  },
  iconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#e0f2fe",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  icon: {
    width: 32,
    height: 32,
    resizeMode: "contain",
  },
  text: {
    fontSize: 10,
    color: "#374151",
    textAlign: "center",
  },
});
