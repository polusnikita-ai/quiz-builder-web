import { formatPercentage } from "../utils/validation.js";

export default function QuizList({
  quizzes,
  search,
  onSearchChange,
  onCreateNew,
  onPlay,
  onEdit,
  onDelete,
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Каталог викторин</h2>
          <p className="muted">
            Выберите викторину для прохождения или откройте её в конструкторе.
          </p>
        </div>
        <div className="panel-actions">
          <input
            type="search"
            className="input"
            placeholder="Поиск викторины..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <button type="button" className="btn btn-primary" onClick={onCreateNew}>
            + Новая викторина
          </button>
        </div>
      </div>

      {quizzes.length === 0 ? (
        <div className="empty-state">
          Викторины не найдены. Создайте первую викторину с помощью кнопки выше.
        </div>
      ) : (
        <div className="quiz-grid">
          {quizzes.map((quiz) => (
            <article key={quiz.id} className="quiz-card">
              <div className="quiz-card-top">
                <span className="pill">{quiz.category}</span>
                <span className="muted small">Вопросов: {quiz.question_count}</span>
              </div>
              <h3>{quiz.title}</h3>
              <p className="quiz-desc">{quiz.description || "Без описания"}</p>
              <div className="quiz-metrics">
                <span>Попыток: {quiz.attempt_count}</span>
                <span>Средний балл: {formatPercentage(quiz.avg_percentage)}</span>
              </div>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={quiz.question_count === 0}
                  onClick={() => onPlay(quiz.id)}
                >
                  Пройти
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onEdit(quiz.id)}
                >
                  Редактировать
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => onDelete(quiz.id)}
                >
                  Удалить
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
