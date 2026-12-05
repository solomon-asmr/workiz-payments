import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRouter } from "expo-router";
import { colors, fonts, spacing } from "../../theme";

/** Closes the whole Add Payment modal, returning to the screen it was opened from. */
export function useCloseFlow() {
  const navigation = useNavigation();
  return () => navigation.getParent()?.goBack();
}

/** Workiz-style header: slate bar, yellow title, back arrow and close (X). */
export function FlowHeader({
  title,
  showBack = true,
}: {
  title: string;
  showBack?: boolean;
}) {
  const router = useRouter();
  const close = useCloseFlow();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.header, { paddingTop: Math.max(insets.top, spacing.md) }]}
    >
      <View style={styles.side}>
        {showBack && (
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityLabel="Back"
          >
            <Ionicons name="chevron-back" size={26} color={colors.primary} />
          </Pressable>
        )}
      </View>
      <Text style={styles.title}>{title}</Text>
      <View style={[styles.side, { alignItems: "flex-end" }]}>
        <Pressable onPress={close} hitSlop={10} accessibilityLabel="Close">
          <Ionicons name="close" size={26} color={colors.white} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.slate,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  side: { width: 40 },
  title: {
    flex: 1,
    textAlign: "center",
    fontFamily: fonts.semibold,
    fontSize: 18,
    color: colors.primary,
  },
});
