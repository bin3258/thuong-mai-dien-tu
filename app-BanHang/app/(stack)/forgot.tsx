import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import AuthInput from "../components/AuthInput";
import PrimaryButton from "../components/PrimaryButton";

export default function ForgotPassword() {
  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.description}>
          Enter your email to receive a reset link.
        </Text>

        <AuthInput placeholder="Email" keyboardType="email-address" />

        <PrimaryButton
          title="Continue"
          onPress={() => router.push("/reset")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#ffffff",
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 3,
  },
  description: {
    color: "#555",
    marginBottom: 12,
  },
});
