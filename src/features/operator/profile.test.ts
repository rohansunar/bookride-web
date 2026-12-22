import { describe, expect, it } from "vitest";
import {
  formatFieldList,
  getMissingProfileFields,
  UPI_ID_PATTERN,
} from "./profile";

describe("operator profile helpers", () => {
  it("detects missing required profile fields", () => {
    expect(
      getMissingProfileFields({
        display_name: "Asha",
        phone: null,
        upi_id: "  ",
      })
    ).toEqual(["Phone", "UPI ID"]);
    expect(
      getMissingProfileFields({
        display_name: "Asha",
        phone: "9845012345",
        upi_id: "asha@bank",
      })
    ).toEqual([]);
  });

  it("formats missing field lists for prompts", () => {
    expect(formatFieldList(["Phone"])).toBe("Phone");
    expect(formatFieldList(["Phone", "UPI ID"])).toBe("Phone and UPI ID");
    expect(formatFieldList(["Name", "Phone", "UPI ID"])).toBe(
      "Name, Phone, and UPI ID"
    );
  });

  it("accepts expected UPI IDs and rejects malformed ones", () => {
    expect(UPI_ID_PATTERN.test("asha@bank")).toBe(true);
    expect(UPI_ID_PATTERN.test("asha.rao-1@okaxis")).toBe(true);
    expect(UPI_ID_PATTERN.test("not-a-upi")).toBe(false);
    expect(UPI_ID_PATTERN.test("@bank")).toBe(false);
  });
});
