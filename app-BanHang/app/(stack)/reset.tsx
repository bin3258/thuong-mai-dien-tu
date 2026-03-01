import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import AuthInput from "../components/AuthInput";
import PrimaryButton from "../components/PrimaryButton";

export default function ResetPassword() {
  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <AuthInput placeholder="New Password" secureTextEntry />
        <AuthInput placeholder="Confirm Password" secureTextEntry />

        <PrimaryButton
          title="Update Password"
          onPress={() =>
            router.push({
              pathname: "/success" as const,
              params: { message: "Password updated Successfully!" },
            })
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // nền full giống login
  screen: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
  },

  // thẻ trắng giống login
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
});
