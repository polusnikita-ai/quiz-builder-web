import { useState } from "react";
import { validateQuestionDraft, validateQuizDraft } from "../utils/validation.js";

const EMPTY_QUESTION = () => ({
  text: "",
  question_type: "single",
  options: [
    { text: "", is_correct: true },
    { text: "", is_correct: false },
  ],
});

export default function QuizEditor({
  initialQuiz,
  onSaveMeta,
  onAddQuestion,
  onDeleteQuestion,
  onBack,
}) {
  const isNew = !initialQuiz;
  const [title, setTitle] = useState(initialQuiz?.title ?? "");
  const [description, setDescription] = useState(initialQuiz?.description ?? "");
  const [category, setCategory] = useState(initialQuiz?.category ?? "Общие");
  const [metaError, setMetaError] = useState("");
  const [savingMeta, setSavingMeta] = useState(false);

  const [questionDraft, setQuestionDraft] = useState(EMPTY_QUESTION);
  const [questionError, setQuestionError] = useState("");
  const [addingQuestion, setAddingQuestion] = useState(false);

  const handleMetaSubmit = async (e) => {
    e.preventDefault();
    const errors = validateQuizDraft({ title, category });
    if (errors.length > 0) {
      setMetaError(errors.join(". "));
      return;
    }
    setMetaError("");
    setSavingMeta(true);
    try {
      await onSaveMeta({ title, description, category });
    } catch (err) {
      setMetaError(err.message);
    } finally {
      setSavingMeta(false);
    }
  };

  const updateOption = (index, patch) => {
    setQuestionDraft((prev) => {
      const nextOptions = prev.options.map((opt, idx) => {
        if (idx === index) {
          return { ...opt, ...patch };
        }
        if (patch.is_correct === true && prev.question_type === "single") {
          return { ...opt, is_correct: false };
        }
        return opt;
      });
      return { ...prev, options: nextOptions };
    });
  };

  const addOptionRow = () => {
    if (questionDraft.options.length >= 8) return;
    setQuestionDraft((prev) => ({
      ...prev,
      options: [...prev.options, { text: "", is_correct: false }],
    }));
  };

  const removeOptionRow = (index) => {
    if (questionDraft.options.length <= 2) return;
    setQuestionDraft((prev) => ({
      ...prev,
      options: prev.options.filter((_, idx) => idx !== index),
    }));
  };

  const handleQuestionSubmit = async (e) => {
    e.preventDefault();
    const cleaned = {
      ...questionDraft,
      options: questionDraft.options
        .map((o) => ({ text: o.text.trim(), is_correct: Boolean(o.is_correct) }))
        .filter((o) => o.text.length > 0),
    };
    const errors = validateQuestionDraft(cleaned);
    if (errors.length > 0) {
      setQuestionError(errors.join(". "));
      return;
    }
    setQuestionError("");
    setAddingQuestion(true);
    try {
      await onAddQuestion(cleaned);
      setQuestionDraft(EMPTY_QUESTION());
    } catch (err) {
      setQuestionError(err.message);
    } finally {
      setAddingQuestion(false);
    }
  };

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>{isNew ? "Создание новой викторины" : `Редактор: ${initialQuiz.title}`}</h2>
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          ← К каталогу
        </button>
      </div>

      <form className="form-card" onSubmit={handleMetaSubmit}>
        <h3>Основные параметры</h3>
        {metaError && <div className="alert alert-error">{metaError}</div>}
        <div className="form-row">
          <label>
            Название
            <input
              type="text"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Основы Docker"
            />
          </label>
          <label>
            Категория
            <input
              type="text"
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="DevOps"
            />
          </label>
        </div>
        <label>
          Описание
          <textarea
            className="input"
            rows="2"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Краткое описание викторины"
          />
        </label>
        <button type="submit" className="btn btn-primary" disabled={savingMeta}>
          {isNew ? "Создать викторину и перейти к вопросам" : "Сохранить параметры"}
        </button>
      </form>

      {!isNew && (
        <>
          <div className="questions-section">
            <h3>Вопросы ({initialQuiz.questions.length})</h3>
            {initialQuiz.questions.length === 0 ? (
              <p className="muted">Пока нет ни одного вопроса. Добавьте первый ниже.</p>
            ) : (
              <div className="question-list">
                {initialQuiz.questions.map((q, idx) => (
                  <div key={q.id} className="question-item">
                    <div className="question-item-header">
                      <strong>
                        {idx + 1}. {q.text}
                      </strong>
                      <div className="question-meta">
                        <span className="pill">
                          {q.question_type === "single" ? "Один ответ" : "Несколько ответов"}
                        </span>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => onDeleteQuestion(q.id)}
                        >
                          Удалить
                        </button>
                      </div>
                    </div>
                    <ul className="option-preview">
                      {q.options.map((opt) => (
                        <li key={opt.id} className={opt.is_correct ? "correct-opt" : ""}>
                          {opt.is_correct ? "✓ " : "• "}
                          {opt.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form className="form-card" onSubmit={handleQuestionSubmit}>
            <h3>Добавить новый вопрос</h3>
            {questionError && <div className="alert alert-error">{questionError}</div>}
            <label>
              Текст вопроса
              <input
                type="text"
                className="input"
                value={questionDraft.text}
                onChange={(e) =>
                  setQuestionDraft((prev) => ({ ...prev, text: e.target.value }))
                }
                placeholder="Введите формулировку вопроса"
              />
            </label>
            <label>
              Тип выбора
              <select
                className="input"
                value={questionDraft.question_type}
                onChange={(e) =>
                  setQuestionDraft((prev) => ({
                    ...prev,
                    question_type: e.target.value,
                  }))
                }
              >
                <option value="single">Один правильный ответ</option>
                <option value="multiple">Несколько правильных ответов</option>
              </select>
            </label>

            <div className="options-builder">
              <span className="small muted">Варианты ответов (отметьте правильные):</span>
              {questionDraft.options.map((opt, idx) => (
                <div key={idx} className="option-row">
                  <input
                    type={questionDraft.question_type === "single" ? "radio" : "checkbox"}
                    name="correct-option"
                    checked={opt.is_correct}
                    onChange={(e) => updateOption(idx, { is_correct: e.target.checked })}
                    title="Правильный ответ"
                  />
                  <input
                    type="text"
                    className="input"
                    value={opt.text}
                    onChange={(e) => updateOption(idx, { text: e.target.value })}
                    placeholder={`Вариант ${idx + 1}`}
                  />
                  {questionDraft.options.length > 2 && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => removeOptionRow(idx)}
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={addOptionRow}
              >
                + Добавить вариант
              </button>
            </div>

            <button type="submit" className="btn btn-primary" disabled={addingQuestion}>
              Добавить вопрос
            </button>
          </form>
        </>
      )}
    </section>
  );
}
