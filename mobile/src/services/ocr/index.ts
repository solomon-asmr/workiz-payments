import { MockOcrService } from "./mockOcr";
import type { OcrService } from "./types";

export type { CardScanResult, CheckScanResult, OcrService } from "./types";

// The ONE line to change for real OCR, e.g. `new MlKitOcrService()`
export const ocr: OcrService = new MockOcrService();
