import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { caseStudies } from "@/content/projects";
import { HowItsBuilt } from "@/pages/projects/HowItsBuilt";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
} from "@/test/browserFakes";

const [jwt, draughts] = caseStudies;

beforeEach(() => {
  fakeMatchMedia(false);
  fakeIntersectionObserver(1);
});

afterEach(() => {
  removeBrowserFakes();
});

describe("HowItsBuilt", () => {
  it("shows both parts, with what each one does and its technology", () => {
    render(<HowItsBuilt parts={draughts.parts} lanes={draughts.lanes} />);

    for (const part of draughts.parts) {
      expect(
        screen.getByRole("heading", { level: 4, name: part.title }),
      ).toBeInTheDocument();
      expect(screen.getByText(part.text)).toBeInTheDocument();
    }
    expect(screen.getByText("Flex Consumption")).toBeInTheDocument();
  });

  it("names what goes each way between the parts", () => {
    render(<HowItsBuilt parts={jwt.parts} lanes={jwt.lanes} />);

    expect(screen.getByText(jwt.lanes.request)).toBeInTheDocument();
    expect(screen.getByText(jwt.lanes.response)).toBeInTheDocument();
  });

  it("lists the steps that run inside a part", () => {
    render(<HowItsBuilt parts={jwt.parts} lanes={jwt.lanes} />);

    expect(
      screen.getAllByRole("listitem").map((item) => item.textContent),
    ).toEqual(["Signature", "Issuer", "Audience", "Expiry"]);
  });

  it("shows the time limit as text, not only as a bar", () => {
    render(<HowItsBuilt parts={draughts.parts} lanes={draughts.lanes} />);

    expect(screen.getByText("Hard thinks")).toBeInTheDocument();
    expect(screen.getByText("up to 1,000 ms")).toBeInTheDocument();
  });

  it("shows the install command as code", () => {
    render(<HowItsBuilt parts={jwt.parts} lanes={jwt.lanes} />);

    expect(screen.getByText("dotnet add package JWTValidator").tagName).toBe(
      "CODE",
    );
  });

  // The design review of T16 found the Portfolio part showing its backticks.
  it("shows code in what a part does as code, without its backticks", () => {
    const portfolio = caseStudies.find((study) => study.id === "portfolio");
    if (!portfolio) throw new Error("No Portfolio case study");

    render(<HowItsBuilt parts={portfolio.parts} lanes={portfolio.lanes} />);

    expect(screen.getByText("main").tagName).toBe("CODE");
    expect(screen.queryByText(/`/)).toBeNull();
  });
});
