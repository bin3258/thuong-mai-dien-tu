import React from "react";
import {
    StyleSheet,
    TextInput,
    TextInputProps,
} from "react-native";

export default function AuthInput(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor="#9ca3af"
      {...props}
      style={[styles.input, props.style]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 16,
    marginBottom: 12,
    backgroundColor: "#ffffff",
    fontSize: 16,
  },
});
