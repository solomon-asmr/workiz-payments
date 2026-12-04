import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type ViewStyle,
} from "react-native";
import { colors, fonts, radius } from "../theme";

type Props = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "outline";
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
};

/** Workiz pill button: yellow (primary) or outlined (secondary). */
export function Button({
  title,
  onPress,
  variant = "primary",
  loading,
  disabled,
  style,
}: Props) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        variant === "primary" ? styles.primary : styles.outline,
        pressed &&
          variant === "primary" && { backgroundColor: colors.primaryPressed },
        pressed && variant === "outline" && { opacity: 0.7 },
        isDisabled && { opacity: 0.6 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.slate} />
      ) : (
        <Text style={styles.text}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  primary: { backgroundColor: colors.primary },
  outline: {
    borderWidth: 1.5,
    borderColor: colors.slate,
    backgroundColor: "transparent",
  },
  text: { fontFamily: fonts.semibold, fontSize: 16, color: colors.slate },
});
