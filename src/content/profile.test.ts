import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";

// Spec section 6.1.1, the Introduction.
describe("profile", () => {
  it("has the job title Full Stack Developer", () => {
    expect(profile.jobTitle).toBe("Full Stack Developer");
  });

  it("has a summary of three or four sentences", () => {
    const sentences = profile.summary.split(/(?<=[.!?])\s+(?=[A-Z])/);

    expect(sentences.length).toBeGreaterThanOrEqual(3);
    expect(sentences.length).toBeLessThanOrEqual(4);
  });

  it("no longer calls the owner a .NET Developer", () => {
    expect(profile.summary).not.toContain(".NET Developer");
  });
});
