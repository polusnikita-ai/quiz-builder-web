import { useState } from "react";

export default function QuizPlayer({ quiz, onSubmit, onBack }) {
  const [playerName, setPlayerName] = useState("Студент");
  const [selected, setSelected] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const toggleOption = (questionId, optionId, questionType) => {
    setSelected((prev) => {
      const current = prev[questionId] ?? [];
      if (questionType === "single") {
        return { ...prev, [questionId]: [optionId] };
      }
      const exists = current.includes(optionId);
      return {
        ...prev,
        [questionId]: exists
          ? current.filter((id) => id !== optionId)
          : [...current, optionId],
      };
    });
  };

  const handleFinish = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const answers = quiz.questions.map((q) => ({
        question_id: q.id,
        selected_option_ids: selected[q.id] ?? [],
      }));
      const res = await onSubmit(quiz.id, playerName.trim() || "Гость", answers);
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <section className="panel">
        <div className="panel-header">
          <h2>Результат: {quiz.title}</h2>
          <button type="button" className="btn btn-secondary" onClick={onBack}>
            ← К каталогу
          </button>
        </div>

        <div className="result-banner">
          <div className="result-score">
            {result.score} / {result.max_score}
          </div>
          <div>
            <strong>{result.percentage}% правильных ответов</strong>
            <p className="muted">Участник: {result.player_name}</p>
          </div>
        </div>

        <div className="question-list">
          {result.details.map((item, idx) => (
            <div
              key={item.question_id}
              className={`question-item ${item.is_correct ? "result-ok" : "result-fail"}`}
            >
              <strong>
                {idx + 1}. {item.question_text}
              </strong>
              <p className="small">
                {item.is_correct ? "✓ Ответ верный" : "✕ Ответ неверный"}
              </p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <span className="pill">{quiz.category}</span>
          <h2>{quiz.title}</h2>
          <p className="muted">{quiz.description}</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          ← Выйти
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleFinish} className="play-form">
        <label className="player-name-field">
          Ваше имя
          <input
            type="text"
            className="input"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Введите имя"
          />
        </label>

        {quiz.questions.map((q, idx) => (
          <div key={q.id} className="question-item">
            <div className="question-item-header">
              <strong>
                {idx + 1}. {q.text}
              </strong>
              <span className="small muted">
                {q.question_type === "single" ? "Один ответ" : "Несколько ответов"}
              </span>
            </div>
            <div className="play-options">
              {q.options.map((opt) => {
                const isChecked = (selected[q.id] ?? []).includes(opt.id);
                return (
                  <label key={opt.id} className={`play-option ${isChecked ? "selected" : ""}`}>
                    <input
                      type={q.question_type === "single" ? "radio" : "checkbox"}
                      name={`q-${q.id}`}
                      checked={isChecked}
                      onChange={() => toggleOption(q.id, opt.id, q.question_type)}
                    />
                    <span>{opt.text}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Отправка..." : "Завершить и проверить ответы"}
        </button>
      </form>
    </section>
  );
}
