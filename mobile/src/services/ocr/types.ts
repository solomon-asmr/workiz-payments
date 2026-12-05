// The OCR contract. Screens only know this interface, never the implementation.
// Swapping the mock for a real OCR engine means writing one new class.

export type CardScanResult = {
  cardNumber: string; // digits only
  expiry: string; // "MM/YY"
};

export type CheckScanResult = {
  routingNumber: string;
  accountNumber: string;
  checkNumber: string;
};

export interface OcrService {
  /** Reads the number and expiry from a photo of the front of a card. */
  scanCard(imageUri: string): Promise<CardScanResult>;
  /** Reads the MICR line (bottom of a check): routing, account and check numbers. */
  scanCheck(imageUri: string): Promise<CheckScanResult>;
}
