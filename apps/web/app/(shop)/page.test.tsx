import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HomePage from "./page";

// SiteFooter is an async Server Component (it reads site settings), which
// RTL's client render can't resolve. This test only checks the main landmark,
// so a sync stub is enough.
vi.mock("@/_components/SiteFooter", () => ({
  SiteFooter: () => <footer />,
}));
// SiteHeader is async too (it reads which categories pre-order mode hides).
vi.mock("@/_components/SiteHeader", () => ({
  SiteHeader: () => <header />,
}));

vi.mock("@/_components/InstagramGrid", () => ({ InstagramGrid: () => null }));
// There is no real request in a test, so no preview either.
vi.mock("next/headers", () => ({
  draftMode: async () => ({ isEnabled: false }),
}));

// HomePage is an async Server Component that queries real catalog data via
// @palmpocket/core, so this needs a real DATABASE_URL, same convention as the
// integration tests in packages/core and packages/database.
describe.skipIf(!process.env.DATABASE_URL)("HomePage", () => {
  it("renders a main landmark", async () => {
    render(await HomePage());
    expect(screen.getByRole("main")).toBeInTheDocument();
  });
});
