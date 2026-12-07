import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CodeText } from "@/pages/projects/CodeText";

describe("CodeText", () => {
  it("shows each part in backticks as code, and the rest as text", () => {
    const { container } = render(
      <p>
        <CodeText text="Run `dotnet test` and `npm test` first." />
      </p>,
    );

    expect(container.querySelector("p")?.textContent).toBe(
      "Run dotnet test and npm test first.",
    );
    expect(
      [...container.querySelectorAll("code")].map((code) => code.textContent),
    ).toEqual(["dotnet test", "npm test"]);
  });

  it("shows text with no backticks as it is", () => {
    const { container } = render(<CodeText text="No code here." />);

    expect(container.innerHTML).toBe("No code here.");
  });
});
