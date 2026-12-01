export const LOW_CONFIDENCE_THRESHOLD = 70;

export function isInvalidConfidence(confidence: number | null | undefined): boolean {
  if (confidence == null) return false;
  return !Number.isFinite(confidence) || confidence < 0 || confidence > 100;
}

export function isLowConfidence(confidence: number | null | undefined, status: string): boolean {
  if (status !== "awaiting_review") return false;
  if (confidence == null || isInvalidConfidence(confidence)) return false;
  return confidence < LOW_CONFIDENCE_THRESHOLD;
}

export function lowConfidenceHint(confidence: number | null | undefined, status: string): string {
  return isLowConfidence(confidence, status) ? "Check the PDF — low read confidence" : "";
}
