export function validateQuestionDraft(question) {
  const errors = [];
  const text = String(question?.text ?? "").trim();
  if (!text) {
    errors.push("Введите текст вопроса");
  }

  const options = Array.isArray(question?.options) ? question.options : [];
  const nonEmptyOptions = options.filter(
    (opt) => String(opt?.text ?? "").trim().length > 0
  );
  if (nonEmptyOptions.length < 2) {
    errors.push("Добавьте минимум 2 заполненных варианта ответа");
  }

  const correctCount = nonEmptyOptions.filter((opt) => Boolean(opt.is_correct)).length;
  if (correctCount === 0) {
    errors.push("Отметьте хотя бы один правильный вариант ответа");
  }
  if (question?.question_type === "single" && correctCount > 1) {
    errors.push("Для одиночного выбора можно указать только один правильный ответ");
  }
  return errors;
}

export function validateQuizDraft(quiz) {
  const errors = [];
  if (!String(quiz?.title ?? "").trim()) {
    errors.push("Введите название викторины");
  }
  if (!String(quiz?.category ?? "").trim()) {
    errors.push("Укажите категорию викторины");
  }
  return errors;
}

export function formatPercentage(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—";
  }
  return `${Number(value).toFixed(1)}%`;
}
