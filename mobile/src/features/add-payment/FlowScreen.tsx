import { useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  KeyboardAwareScrollView,
  KeyboardStickyView,
} from "react-native-keyboard-controller";
import { colors, spacing } from "../../theme";
import { FlowHeader } from "./FlowHeader";

type Props = {
  title: string;
  showBack?: boolean;
  children: ReactNode;
  footer?: ReactNode; // the main button(s), pinned to the bottom
};

/**
 * Shared layout for every Add Payment screen: header, scrollable content, bottom buttons.
 * When the keyboard opens, the buttons ride on top of it and the focused field
 * scrolls into view above them (works the same on iOS and Android).
 */
export function FlowScreen({ title, showBack, children, footer }: Props) {
  const insets = useSafeAreaInsets();
  const [footerHeight, setFooterHeight] = useState(0);
  const footerBottomPadding = Math.max(insets.bottom, spacing.md);

  return (
    <View style={styles.container}>
      <FlowHeader title={title} showBack={showBack} />
      <KeyboardAwareScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        bottomOffset={footerHeight + spacing.md} // keep the focused field above the buttons
      >
        {children}
      </KeyboardAwareScrollView>
      {footer ? (
        // Moves up with the keyboard. The safe-area padding isn't needed above the keyboard.
        <KeyboardStickyView
          offset={{ opened: footerBottomPadding - spacing.sm }}
        >
          <View
            onLayout={(event) =>
              setFooterHeight(event.nativeEvent.layout.height)
            }
            style={[styles.footer, { paddingBottom: footerBottomPadding }]}
          >
            {footer}
          </View>
        </KeyboardStickyView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, flexGrow: 1 },
  footer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
});
