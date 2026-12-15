import { describe, expect, it } from "vitest";
import { testimonials } from "@/content/testimonials";
import { originalTestimonials } from "@/content/testimonials.original";

// Test 18: the corrections that the owner approved on 2026-11-11, and the curly
// apostrophes approved on 2026-12-15, from the table in spec section 6.1.2, rule 5. No
// other word of a testimonial may change. "count" is how many times the original has the
// words, so a correction cannot match by chance.
const corrections: Record<
  string,
  { asWritten: string; correction: string; count: number }[]
> = {
  "Jonathon Wigmore": [
    { asWritten: "Ollie's", correction: "Ollie’s", count: 1 },
  ],
  "Kevin Barclay": [
    { asWritten: "wether", correction: "whether", count: 2 },
    {
      asWritten: "his teams well-being",
      correction: "his team’s well-being",
      count: 1,
    },
    {
      asWritten: "in anyway he can",
      correction: "in any way he can",
      count: 1,
    },
  ],
  "Kieran Wrenn": [
    { asWritten: "finds away", correction: "finds a way", count: 1 },
    { asWritten: "his up most", correction: "his utmost", count: 1 },
    { asWritten: "nuget", correction: "NuGet", count: 1 },
    { asWritten: "react", correction: "React", count: 1 },
  ],
  "Mark Tanner": [
    {
      asWritten: "highly intelligence",
      correction: "highly intelligent",
      count: 1,
    },
    { asWritten: ".Net", correction: ".NET", count: 1 },
    { asWritten: "vue.js", correction: "Vue.js", count: 1 },
  ],
};

function countOf(text: string, words: string) {
  return text.split(words).length - 1;
}

function corrected(name: string, paragraphs: readonly string[]) {
  return paragraphs.map((paragraph) =>
    (corrections[name] ?? []).reduce(
      (text, { asWritten, correction }) =>
        text.replaceAll(asWritten, correction),
      paragraph,
    ),
  );
}

describe("the testimonials (test 18)", () => {
  it("has the same six colleagues as the originals", () => {
    const names = testimonials.map(({ name }) => name).sort();
    const originalNames = originalTestimonials.map(({ name }) => name).sort();

    expect(names).toEqual(originalNames);
  });

  it.each(originalTestimonials)(
    "quotes $name exactly, apart from the approved corrections",
    (original) => {
      const testimonial = testimonials.find(
        ({ name }) => name === original.name,
      );

      expect(testimonial?.role).toBe(original.role);
      expect(testimonial?.company).toBe(original.company);
      expect(testimonial?.paragraphs).toEqual(
        corrected(original.name, original.paragraphs),
      );
    },
  );

  it.each(Object.entries(corrections))(
    "finds each correction for %s in the original, as often as the spec says",
    (name, list) => {
      const original = originalTestimonials.find(
        (testimonial) => testimonial.name === name,
      );
      const text = original?.paragraphs.join(" ") ?? "";

      for (const { asWritten, count } of list) {
        expect(countOf(text, asWritten), asWritten).toBe(count);
      }
    },
  );

  it.each(testimonials)(
    "takes the pull quote for $name whole from the text",
    ({ pullQuote, paragraphs }) => {
      const sentences = paragraphs.flatMap(
        (paragraph) => paragraph.match(/[^.!?]+[.!?]/g) ?? [],
      );

      expect(sentences.map((sentence) => sentence.trim())).toContain(pullQuote);
    },
  );
});
