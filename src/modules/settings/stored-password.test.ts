import { describe, expect, it } from "vitest";
import { openStoredPassword } from "@/modules/settings/stored-password";

describe("openStoredPassword", () => {
  it("returns an empty string when nothing is stored", () => {
    expect(openStoredPassword(null, () => "secret")).toBe("");
    expect(openStoredPassword("", () => "secret")).toBe("");
  });

  it("returns the decrypted password", () => {
    expect(openStoredPassword("v1:aa:bb:cc", (value) => `open:${value}`)).toBe(
      "open:v1:aa:bb:cc",
    );
  });

  it("returns an empty string when decrypt fails", () => {
    expect(
      openStoredPassword("v1:aa:bb:cc", () => {
        throw new Error("bad envelope");
      }),
    ).toBe("");
  });
});
