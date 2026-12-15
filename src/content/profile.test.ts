import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";

// Spec section 6.1.1, the Introduction.
describe("profile", () => {
  it("has the job title Full Stack Developer", () => {
    expect(profile.jobTitle).toBe("Full Stack Developer");
  });

  it("has a summary of three or four sentences, the last one leading to the other pages", () => {
    const sentences = [...profile.summary, profile.readOn];

    expect(sentences.length).toBeGreaterThanOrEqual(3);
    expect(sentences.length).toBeLessThanOrEqual(4);
  });

  it("leads the reader to Experience, Projects and Claude", () => {
    const addresses = profile.readOn
      .filter((part) => typeof part !== "string")
      .map((link) => link.href);

    expect(addresses).toEqual(["/experience/", "/projects/", "/claude/"]);
  });

  it("no longer calls the owner a .NET Developer", () => {
    expect(profile.summary.join(" ")).not.toContain(".NET Developer");
  });
});
