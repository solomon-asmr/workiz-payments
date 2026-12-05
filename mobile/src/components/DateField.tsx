import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import DateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";
import { colors, fonts, radius } from "../theme";

type Props = {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
  minimumDate?: Date;
  maximumDate?: Date;
};

/**
 * A date picker that feels native on both platforms:
 * iOS shows a compact date button that opens a calendar,
 * Android opens the system calendar dialog.
 */
export function DateField({
  label,
  value,
  onChange,
  minimumDate,
  maximumDate,
}: Props) {
  if (Platform.OS === "ios") {
    return (
      <View style={styles.field}>
        <Text style={styles.label}>{label}</Text>
        <DateTimePicker
          value={value}
          mode="date"
          display="compact"
          themeVariant="light"
          accentColor={colors.slate}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onChange={(_event, date) => date && onChange(date)}
        />
      </View>
    );
  }

  function openAndroidPicker() {
    DateTimePickerAndroid.open({
      value,
      mode: "date",
      minimumDate,
      maximumDate,
      onChange: (event, date) => {
        if (event.type === "set" && date) onChange(date);
      },
    });
  }

  return (
    <Pressable
      style={styles.field}
      onPress={openAndroidPicker}
      accessibilityRole="button"
    >
      <Text style={styles.label}>{label}</Text>
      <View style={styles.androidButton}>
        <Text style={styles.androidText}>
          {value.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, gap: 4 },
  label: { fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted },
  androidButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: colors.white,
  },
  androidText: { fontFamily: fonts.medium, fontSize: 14, color: colors.text },
});
