import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";
import { careerBlocks, pageSuiteRoles } from "@/content/experience";
import { CareerStrip } from "@/pages/home/CareerStrip";

function Strip() {
  return <CareerStrip blocks={careerBlocks} pageSuiteRoles={pageSuiteRoles} />;
}

function renderStrip() {
  const Stub = createRoutesStub([{ path: "/", Component: Strip }]);
  return render(<Stub />);
}

describe("CareerStrip", () => {
  it("shows a PageSuite role and its dates while the pointer is over its step", async () => {
    const user = userEvent.setup();
    const { container } = renderStrip();
    const pageSuite = await screen.findByRole("link", { name: /PageSuite/ });
    const steps = container.querySelectorAll('a[href$="#pagesuite"] i');
    expect(steps).toHaveLength(4);

    await user.hover(steps[2]);
    expect(pageSuite).toHaveTextContent(
      "Backend Technical Lead, January 2022 – April 2022",
    );

    await user.unhover(steps[2]);
    expect(pageSuite).toHaveTextContent("Four roles, June 2020 – March 2023");
  });

  it("puts no control inside a block's link", async () => {
    const { container } = renderStrip();
    await screen.findByRole("link", { name: /PageSuite/ });

    const inside = container.querySelectorAll(
      "ol a :is(a, button, input, [tabindex])",
    );
    expect(inside).toHaveLength(0);
  });
});
