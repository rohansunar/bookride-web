import { describe, expect, it } from "vitest";
import { REJECTION_REASON_PRESETS } from "@/src/features/operator/components/bookings/rejection-reasons";

describe("rejection reason presets", () => {
  it("keeps every message within the 500-character backend limit", () => {
    for (const preset of REJECTION_REASON_PRESETS) {
      expect(preset.message.length).toBeLessThanOrEqual(500);
    }
  });

  it("has unique ids and labels, and one blank 'Other' option", () => {
    const ids = REJECTION_REASON_PRESETS.map((preset) => preset.id);
    const labels = REJECTION_REASON_PRESETS.map((preset) => preset.label);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(labels).size).toBe(labels.length);
    expect(REJECTION_REASON_PRESETS.filter((preset) => preset.message === "")).toHaveLength(1);
  });
});
