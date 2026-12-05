import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, radius } from "../theme";

/** A small selectable filter pill. Selected = slate with yellow text (Workiz colors). */
export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected && styles.selected]}
    >
      <Text style={[styles.text, selected && styles.selectedText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  selected: { backgroundColor: colors.slate, borderColor: colors.slate },
  text: { fontFamily: fonts.medium, fontSize: 13, color: colors.slate },
  selectedText: { color: colors.primary },
});
