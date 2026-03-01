import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Dimensions, Platform, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const TAB_COUNT = 5;
const TAB_WIDTH = width / TAB_COUNT;

/* ================= ICON SCALE ================= */

function AnimatedTabIcon({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  const style = useAnimatedStyle(() => ({
    transform: [
      {
        scale: withSpring(focused ? 1.2 : 1),
      },
    ],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
}

/* ================= FLOATING CHAT ICON (FIXED) ================= */

function FloatingChatIcon({ focused }: { focused: boolean }) {
  const style = useAnimatedStyle(() => ({
    transform: [
      {
        scale: withSpring(focused ? 1.15 : 1),
      },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.floatingButton,
        style,
        { backgroundColor: focused ? "#1d4ed8" : "#2563eb" },
      ]}
    >
      <Ionicons
        name={
          focused
            ? "chatbubble-ellipses"
            : "chatbubble-ellipses-outline"
        }
        size={30}
        color="white"
      />
    </Animated.View>
  );
}

/* ================= LAYOUT ================= */

export default function TabLayout() {
  const activeIndex = useSharedValue(0);

  const underlineStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: withSpring(activeIndex.value * TAB_WIDTH),
      },
    ],
  }));

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: "#2563eb",
          tabBarInactiveTintColor: "#9ca3af",
          tabBarStyle: {
            height: 70,
            borderTopWidth: 0,
            backgroundColor: "#ffffff",
            elevation: 10,
          },
        }}
      >
        <Tabs.Screen
          name="home"
          listeners={{ tabPress: () => (activeIndex.value = 0) }}
          options={{
            title: "Trang chủ",
            tabBarIcon: ({ focused }) => (
              <AnimatedTabIcon focused={focused}>
                <Ionicons
                  name="home-outline"
                  size={24}
                  color={focused ? "#2563eb" : "#9ca3af"}
                />
              </AnimatedTabIcon>
            ),
          }}
        />

        <Tabs.Screen
          name="categories"
          listeners={{ tabPress: () => (activeIndex.value = 1) }}
          options={{
            title: "Danh mục",
            tabBarIcon: ({ focused }) => (
              <AnimatedTabIcon focused={focused}>
                <Ionicons
                  name="grid-outline"
                  size={24}
                  color={focused ? "#2563eb" : "#9ca3af"}
                />
              </AnimatedTabIcon>
            ),
          }}
        />

        <Tabs.Screen
          name="chatbot"
          listeners={{ tabPress: () => (activeIndex.value = 2) }}
          options={{
            tabBarLabel: "",
            tabBarIcon: ({ focused }) => (
              <FloatingChatIcon focused={focused} />
            ),
          }}
        />

        <Tabs.Screen
          name="search"
          listeners={{ tabPress: () => (activeIndex.value = 3) }}
          options={{
            title: "Tìm kiếm",
            tabBarIcon: ({ focused }) => (
              <AnimatedTabIcon focused={focused}>
                <Ionicons
                  name="search-outline"
                  size={24}
                  color={focused ? "#2563eb" : "#9ca3af"}
                />
              </AnimatedTabIcon>
            ),
          }}
        />

        <Tabs.Screen
          name="profile"
          listeners={{ tabPress: () => (activeIndex.value = 4) }}
          options={{
            title: "Tài khoản",
            tabBarIcon: ({ focused }) => (
              <AnimatedTabIcon focused={focused}>
                <Ionicons
                  name="person-outline"
                  size={24}
                  color={focused ? "#2563eb" : "#9ca3af"}
                />
              </AnimatedTabIcon>
            ),
          }}
        />
      </Tabs>

      <Animated.View
        style={[
          styles.underline,
          { width: TAB_WIDTH },
          underlineStyle,
        ]}
      />
    </SafeAreaView>
  );
}

/* ================= STYLE ================= */

const styles = StyleSheet.create({
  floatingButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginTop: Platform.OS === "ios" ? -35 : -45,
    borderWidth: 6,
    borderColor: "#ffffff",
    elevation: 6,
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },

  underline: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 18 : 12,
    height: 3,
    backgroundColor: "#2563eb",
    borderRadius: 999,
  },
});