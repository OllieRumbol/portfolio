import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { testimonials } from "@/content/testimonials";
import { Testimonials } from "@/pages/home/Testimonials";

// The voices that show: a hidden voice is in the page but not on screen.
function shownNames() {
  return screen
    .getAllByRole("figure", { hidden: true })
    .filter((figure) => figure.closest("[hidden]") === null)
    .map((figure) => figure.querySelector("strong")?.textContent);
}

describe("Testimonials", () => {
  // Spec section 4.1, defect 10: the text is in the HTML and nothing loads at run time.
  // Spec section 6.7: without JavaScript, every testimonial shows, each with its link to
  // the full text, which opens without a script.
  it("puts every testimonial, in full, in the pre-rendered HTML", () => {
    const page = document.createElement("div");
    page.innerHTML = renderToString(
      <Testimonials testimonials={testimonials} />,
    );

    for (const testimonial of testimonials) {
      expect(page).toHaveTextContent(testimonial.pullQuote);
      for (const paragraph of testimonial.paragraphs) {
        expect(page).toHaveTextContent(paragraph);
      }
    }
    expect(page.querySelectorAll("[hidden]")).toHaveLength(0);
    expect(page.querySelectorAll("button")).toHaveLength(0);
  });

  it("shows one colleague at a time, chosen with the name buttons", async () => {
    const user = userEvent.setup();
    render(<Testimonials testimonials={testimonials} />);

    expect(shownNames()).toEqual(["Benjamin Loveridge-Rowe"]);
    expect(
      screen.getByRole("button", { name: "Benjamin Loveridge-Rowe" }),
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Kieran Wrenn" }));

    expect(shownNames()).toEqual(["Kieran Wrenn"]);
    expect(
      screen.getByRole("button", { name: "Kieran Wrenn" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: "Benjamin Loveridge-Rowe" }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("shows the pull quote, who said it and their role", () => {
    render(<Testimonials testimonials={testimonials} />);

    const figure = screen.getAllByRole("figure")[0];
    expect(figure).toHaveTextContent(
      "“Oli is a hardworking, dedicated and highly talented developer who always brings innovative solutions to the team.”",
    );
    expect(figure).toHaveTextContent(
      "Benjamin Loveridge-Rowe, Backend Developer at PageSuite",
    );
  });

  // The owner chose option C on 2026-12-04: the whole testimonial is one tap away.
  it("opens the whole testimonial in place", async () => {
    const user = userEvent.setup();
    render(<Testimonials testimonials={testimonials} />);
    await user.click(screen.getByRole("button", { name: "Mark Tanner" }));

    const link = screen.getByText("Read Mark’s full testimonial");
    const details = link.closest("details");
    expect(details).not.toHaveAttribute("open");

    await user.click(link);

    expect(details).toHaveAttribute("open");
    expect(details).toHaveTextContent(
      "Ollie is hardworking, loyal, highly intelligent but also very humble",
    );
  });
});
