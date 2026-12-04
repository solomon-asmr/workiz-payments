import { StyleSheet, View, type ViewProps } from "react-native";
import { colors, radius, shadow, spacing } from "../theme";

/** White rounded card with a soft shadow, like Workiz job cards. */
export function Card({ style, ...props }: ViewProps) {
  return <View {...props} style={[styles.card, style]} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    ...shadow,
  },
});
