import { describe, expect, it } from "vitest";
import {
  formatPercentage,
  validateQuestionDraft,
  validateQuizDraft,
} from "../src/utils/validation.js";

describe("validateQuizDraft", () => {
  it("returns no errors for a valid quiz", () => {
    expect(
      validateQuizDraft({ title: "DevOps", category: "Инфраструктура" })
    ).toEqual([]);
  });

  it("reports missing title and category", () => {
    const errors = validateQuizDraft({ title: "  ", category: "" });
    expect(errors).toHaveLength(2);
  });
});

describe("validateQuestionDraft", () => {
  it("accepts a valid single-choice question", () => {
    const errors = validateQuestionDraft({
      text: "Что такое Docker?",
      question_type: "single",
      options: [
        { text: "Платформа контейнеризации", is_correct: true },
        { text: "СУБД", is_correct: false },
      ],
    });
    expect(errors).toEqual([]);
  });

  it("rejects single-choice question with multiple correct options", () => {
    const errors = validateQuestionDraft({
      text: "Вопрос",
      question_type: "single",
      options: [
        { text: "A", is_correct: true },
        { text: "B", is_correct: true },
      ],
    });
    expect(errors.length).toBeGreaterThan(0);
  });

  it("rejects question without any correct option", () => {
    const errors = validateQuestionDraft({
      text: "Вопрос",
      question_type: "multiple",
      options: [
        { text: "A", is_correct: false },
        { text: "B", is_correct: false },
      ],
    });
    expect(errors.length).toBeGreaterThan(0);
  });
});

describe("formatPercentage", () => {
  it("formats numbers and handles null", () => {
    expect(formatPercentage(85)).toBe("85.0%");
    expect(formatPercentage(null)).toBe("—");
  });
});
