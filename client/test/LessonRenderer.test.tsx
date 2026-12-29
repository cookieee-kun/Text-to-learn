// @vitest-environment jsdom
import { render, fireEvent, screen } from "@testing-library/react";
import { test, expect } from "vitest";
import { LessonRenderer } from "../src/components/LessonRenderer";
import { firstLessons } from "../src/data/content";

test("renders all five PDF blocks and gives retry and answer feedback", () => {
  render(<LessonRenderer content={firstLessons.python!} />);
  expect(screen.getByRole("heading").textContent).toContain("Give a value");
  expect(screen.getByText(/A variable lets/)).toBeTruthy();
  expect(screen.getByRole("code").textContent).toContain("print(total)");
  expect(screen.getByRole("link").getAttribute("href")).toContain(
    "youtube.com/results",
  );
  fireEvent.click(screen.getByLabelText("27"));
  expect(screen.getByRole("status").textContent).toContain("Try again");
  fireEvent.click(screen.getByLabelText("50"));
  expect(screen.getByRole("status").textContent).toContain("multiplies");
});
