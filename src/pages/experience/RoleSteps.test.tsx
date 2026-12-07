import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { pageSuiteRoles } from "@/content/experience";
import { RoleSteps } from "@/pages/experience/RoleSteps";

// The roles a reader can see: a hidden role is in the page but not on screen.
function shownRoles() {
  return screen
    .getAllByRole("heading", { level: 4, hidden: true })
    .filter((heading) => heading.closest("[hidden]") === null)
    .map((heading) => heading.textContent);
}

describe("RoleSteps", () => {
  // Plan section 3.5: without JavaScript, every role shows, oldest first, with its dates,
  // under the same heading as after the script runs (test 2).
  it("puts every role, with its dates, in the pre-rendered HTML, with no steps", () => {
    const page = document.createElement("div");
    page.innerHTML = renderToString(<RoleSteps roles={pageSuiteRoles} />);

    expect(page.querySelector("h3")).toHaveTextContent("The roles");
    expect([...page.querySelectorAll("h4")].map((h) => h.textContent)).toEqual(
      pageSuiteRoles.map((role) => role.title),
    );
    expect(page).toHaveTextContent("June 2020 – May 2021");
    expect(page).toHaveTextContent("May 2022 – March 2023");
    expect(page.querySelectorAll("[hidden], button")).toHaveLength(0);
  });

  it("shows the latest role, and a step shows another, with its dates", async () => {
    const user = userEvent.setup();
    render(<RoleSteps roles={pageSuiteRoles} />);

    expect(shownRoles()).toEqual(["Backend Team Lead"]);
    expect(
      screen.getByRole("heading", { level: 3, name: "The roles" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Choose a step to read that role"),
    ).toBeInTheDocument();

    const junior = screen.getByRole("button", { name: "Junior" });
    expect(junior).toHaveAccessibleDescription(
      "Junior Backend Developer June 2020 – May 2021",
    );
    await user.click(junior);

    expect(shownRoles()).toEqual(["Junior Backend Developer"]);
    expect(screen.getByText("June 2020 – May 2021")).toBeVisible();
    expect(junior).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Team lead" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  // Each step is as wide as the months in that role, and rises with each role.
  it("draws each step to scale, oldest first", () => {
    render(<RoleSteps roles={pageSuiteRoles} />);

    const steps = screen.getAllByRole("button").map((step) => ({
      label: step.textContent,
      months: step.style.getPropertyValue("--months"),
      rise: step.style.getPropertyValue("--rise"),
    }));
    expect(steps).toEqual([
      { label: "Junior", months: "12", rise: "30px" },
      { label: "Developer", months: "7", rise: "56px" },
      { label: "Tech lead", months: "4", rise: "82px" },
      { label: "Team lead", months: "11", rise: "108px" },
    ]);
  });
});
