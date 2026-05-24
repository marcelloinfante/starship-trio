import { createRef } from "react";
import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";

import { Button, IconButton } from "./button";
import { Card } from "./card";
import { MobileNavButton } from "./mobile-nav-button";
import { RatingStars } from "./rating-stars";
import { SearchBar } from "./search-bar";
import { TextField } from "./textfield";
import { Typography } from "./typography";
import { cn } from "./utils";

describe("component primitives", () => {
  it("joins class names with cn", () => {
    expect(cn("alpha", false, undefined, "beta", null)).toBe("alpha beta");
  });

  it("renders button variants and icon buttons with accessible defaults", () => {
    render(
      <>
        <Button>Launch</Button>
        <IconButton aria-label="Open navigation">
          <span aria-hidden="true">+</span>
        </IconButton>
      </>,
    );

    expect(screen.getByRole("button", { name: "Launch" })).toHaveAttribute(
      "type",
      "button",
    );
    expect(screen.getByRole("button", { name: "Launch" })).toHaveClass(
      "bg-accent",
    );
    expect(screen.getByRole("button", { name: "Open navigation" })).toHaveClass(
      "rounded-full",
    );
  });

  it("renders cards, typography, and rating stars with their expected semantics", () => {
    render(
      <>
        <Card interactive padding="lg" data-testid="card">
          Card content
        </Card>
        <Typography as="h2" variant="title" tone="accent">
          Heading
        </Typography>
        <RatingStars value={7} max={5} />
      </>,
    );

    expect(screen.getByTestId("card")).toHaveClass(
      "p-6",
      "hover:-translate-y-0.5",
    );
    expect(screen.getByRole("heading", { name: "Heading" })).toHaveClass(
      "text-accent",
    );
    expect(
      screen.getByRole("img", { name: "Rating: 5 out of 5" }),
    ).toBeInTheDocument();
  });

  it("renders text fields with error messaging and search bars with a forwarded ref", () => {
    const ref = createRef<HTMLInputElement>();

    render(
      <>
        <TextField label="Ship name" error="Required" hint="Ignored hint" />
        <SearchBar ref={ref} label="Catalog search" />
      </>,
    );

    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Required")).toBeInTheDocument();
    expect(screen.queryByText("Ignored hint")).not.toBeInTheDocument();
    expect(
      screen.getByRole("searchbox", { name: "Catalog search" }),
    ).toHaveAttribute("type", "search");
    expect(
      screen.getByRole("searchbox", { name: "Catalog search" }),
    ).toHaveAttribute("placeholder", "Search");
    expect(ref.current).toBe(
      screen.getByRole("searchbox", { name: "Catalog search" }),
    );
  });

  it("renders mobile navigation buttons as pressed when active", () => {
    render(
      <MobileNavButton
        active
        icon={<span aria-hidden="true">*</span>}
        label="Favorites"
      />,
    );

    expect(screen.getByRole("button", { name: "Favorites" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
