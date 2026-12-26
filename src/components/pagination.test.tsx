import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";

import { Pagination } from "./pagination";

describe("Pagination", () => {
  it("renders a condensed page range and triggers navigation callbacks", () => {
    const onPageChange = jest.fn();
    const onPrevious = jest.fn();
    const onNext = jest.fn();

    render(
      <Pagination
        currentPage={5}
        totalPages={10}
        onPageChange={onPageChange}
        onPrevious={onPrevious}
        onNext={onNext}
      />,
    );

    expect(
      screen.getByRole("navigation", { name: "Results pages" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Page 5, current page" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Page 5, current page" }),
    ).toHaveClass("border-border-subtle");
    expect(
      screen.getByRole("button", { name: "Page 5, current page" }),
    ).not.toHaveClass("border-accent");
    expect(
      screen.getByRole("button", { name: "Go to page 4" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Go to page 6" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Previous")).toBeInTheDocument();
    expect(screen.getByText("Next")).toBeInTheDocument();
    expect(screen.getAllByText("...")).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Go to page 6" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Go to previous page" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Go to next page" }));

    expect(onPageChange).toHaveBeenCalledWith(6);
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("disables previous navigation on the first page", () => {
    render(<Pagination currentPage={1} totalPages={3} />);

    expect(
      screen.getByRole("button", { name: "Go to previous page" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Go to next page" }),
    ).not.toBeDisabled();
  });
});
