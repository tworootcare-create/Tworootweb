import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import AboutPage from "./page";

// SiteHeader and SiteFooter are async Server Components, which Testing
// Library's client render can't resolve.
vi.mock("@/_components/SiteHeader", () => ({ SiteHeader: () => <header /> }));
vi.mock("@/_components/SiteFooter", () => ({ SiteFooter: () => <footer /> }));

it("shows the about page with a way into the shop", () => {
  render(<AboutPage />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    /about us/i,
  );
  expect(
    screen.getByRole("link", { name: /explore the collection/i }),
  ).toBeInTheDocument();
});
