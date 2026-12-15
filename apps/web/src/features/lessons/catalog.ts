import type { SignMetadata } from "../../types/sign";
export interface Question {
  id: string;
  signId: string;
  prompt: string;
  choices: { id: string; label: string }[];
  correctChoiceId?: string;
  reviewStatus: string;
}
export const approved = (s: SignMetadata) =>
  s.reviewStatus === "approved" &&
  Boolean(
    s.label &&
    s.description &&
    s.referenceSource &&
    s.reviewerReference &&
    s.verificationEvidence?.length &&
    s.durationSeconds,
  );
