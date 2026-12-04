import { View } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AddPaymentButton } from "../../../components/AddPaymentButton";
import { colors, fonts } from "../../../theme";

const TAB_BAR_HEIGHT = 60;

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.success, // Workiz highlights the active tab in green
          tabBarInactiveTintColor: colors.slate,
          tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12 },
          tabBarStyle: {
            height: TAB_BAR_HEIGHT + insets.bottom,
            paddingBottom: insets.bottom,
            paddingTop: 6,
            backgroundColor: colors.white,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="home-outline"
                color={color as string}
                size={size}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="reports"
          options={{
            title: "Payments",
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="receipt-outline"
                color={color as string}
                size={size}
              />
            ),
          }}
        />
      </Tabs>

      {/* Sits above the tab bar on every tab: "Add Payment from any screen" */}
      <AddPaymentButton bottom={TAB_BAR_HEIGHT + insets.bottom + 16} />
    </View>
  );
}
