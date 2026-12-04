// Workiz-style design tokens, taken from the Workiz mobile app.
// Every screen uses these instead of hard-coded values.

export const colors = {
  primary: "#FFD100", // Workiz yellow: main buttons, highlights
  primaryPressed: "#E6BC00",
  slate: "#3B4A54", // dark slate: headers, titles
  slateDark: "#2E3A42",
  text: "#2F3B45",
  textMuted: "#7B8891",
  border: "#C9D1D6",
  background: "#F3F5F7", // light gray page background
  card: "#FFFFFF",
  success: "#34C27A",
  danger: "#F05A44",
  link: "#3D8BD9",
  white: "#FFFFFF",
} as const;

export const fonts = {
  regular: "Poppins_400Regular",
  medium: "Poppins_500Medium",
  semibold: "Poppins_600SemiBold",
  bold: "Poppins_700Bold",
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 6, md: 12, pill: 999 } as const;

export const shadow = {
  shadowColor: "#000",
  shadowOpacity: 0.08,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2, // Android
} as const;
