import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "../../../components/Button";
import { useAddPayment } from "../../../features/add-payment/AddPaymentContext";
import { ocr } from "../../../services/ocr";
import { formatCardNumberInput } from "../../../utils/inputMasks";
import { colors, fonts, spacing } from "../../../theme";

// Real camera -> photo -> OCR (behind the OcrService interface) -> fill the draft -> go back
export default function ScanScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { mode } = useLocalSearchParams<{ mode: "card" | "check" }>();
  const isCheck = mode === "check";
  const { update } = useAddPayment();

  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraReady, setCameraReady] = useState(false);
  const [reading, setReading] = useState(false);

  // 1. Permission not known yet
  if (!permission) return <View style={styles.black} />;

  // 2. No permission: explain why we need the camera
  if (!permission.granted) {
    return (
      <View
        style={[styles.permission, { paddingTop: insets.top + spacing.xl }]}
      >
        <Ionicons name="camera-outline" size={56} color={colors.slate} />
        <Text style={styles.permissionTitle}>Camera access needed</Text>
        <Text style={styles.permissionText}>
          {isCheck
            ? "Checks are scanned with the camera to read the routing, account and check numbers."
            : "Scan the card with the camera to fill in the number and expiry date."}
        </Text>
        {permission.canAskAgain ? (
          <Button
            title="Allow camera"
            onPress={requestPermission}
            style={styles.fullWidth}
          />
        ) : (
          <Button
            title="Open settings"
            onPress={() => Linking.openSettings()}
            style={styles.fullWidth}
          />
        )}
        <Button
          title="Cancel"
          variant="outline"
          onPress={() => router.back()}
          style={styles.fullWidth}
        />
      </View>
    );
  }

  async function capture() {
    if (!cameraRef.current || !cameraReady || reading) return;
    setReading(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.6 });
      if (isCheck) {
        const result = await ocr.scanCheck(photo.uri);
        update({ ...result, checkScanned: true, manuallyCorrected: false });
      } else {
        const result = await ocr.scanCard(photo.uri);
        update({
          cardNumber: formatCardNumberInput(result.cardNumber),
          expiry: result.expiry,
        });
      }
      router.back();
    } catch {
      Alert.alert(
        "Couldn't read it",
        "Hold the phone steady in good light and try again.",
      );
      setReading(false);
    }
  }

  // 3. The camera, with a frame showing where to place the card / check
  return (
    <View style={styles.black}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
        onCameraReady={() => setCameraReady(true)}
      />

      <View style={[styles.overlay, { paddingTop: insets.top + spacing.md }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={styles.closeButton}
          accessibilityLabel="Close camera"
        >
          <Ionicons name="close" size={28} color={colors.white} />
        </Pressable>

        <View style={styles.center}>
          <View
            style={[
              styles.frame,
              isCheck ? styles.frameCheck : styles.frameCard,
            ]}
          >
            {isCheck ? <View style={styles.micrGuide} /> : null}
          </View>
          <Text style={styles.hint}>
            {isCheck
              ? "Fit the check in the frame, with the numbers at the bottom inside the yellow line"
              : "Fit the front of the card inside the frame"}
          </Text>
          <Text style={styles.demo}>Demo OCR: returns test data</Text>
        </View>

        <View
          style={[styles.bottom, { paddingBottom: insets.bottom + spacing.lg }]}
        >
          {reading ? (
            <View style={styles.reading}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.readingText}>
                Reading {isCheck ? "check" : "card"}…
              </Text>
            </View>
          ) : (
            <Pressable
              onPress={capture}
              disabled={!cameraReady}
              style={({ pressed }) => [
                styles.shutter,
                (pressed || !cameraReady) && { opacity: 0.6 },
              ]}
              accessibilityLabel="Take photo"
            >
              <View style={styles.shutterInner} />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  black: { flex: 1, backgroundColor: "#000" },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: "space-between",
  },
  closeButton: { alignSelf: "flex-end", marginRight: spacing.md, padding: 4 },
  center: { alignItems: "center", paddingHorizontal: spacing.lg },
  frame: {
    borderWidth: 3,
    borderColor: colors.white,
    borderRadius: 14,
    width: "100%",
    justifyContent: "flex-end",
  },
  frameCard: { aspectRatio: 1.586 }, // real credit card proportions
  frameCheck: { aspectRatio: 2.3 }, // real check proportions
  micrGuide: {
    height: 3,
    backgroundColor: colors.primary,
    marginHorizontal: 12,
    marginBottom: 14,
  },
  hint: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.white,
    textAlign: "center",
    marginTop: spacing.md,
  },
  bottom: { alignItems: "center" },
  shutter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  shutterInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
  },
  reading: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    height: 76,
  },
  readingText: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.white,
  },
  permission: {
    flex: 1,
    backgroundColor: colors.white,
    padding: spacing.lg,
    gap: spacing.md,
    alignItems: "center",
  },
  fullWidth: { alignSelf: "stretch" },
  permissionTitle: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.slate,
  },
  permissionText: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.textMuted,
    textAlign: "center",
    marginBottom: spacing.md,
  },
  demo: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.primary,
    marginTop: spacing.sm,
  },
});
