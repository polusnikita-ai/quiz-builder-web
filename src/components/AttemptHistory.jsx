export default function AttemptHistory({ attempts, onRefresh }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>История прохождений</h2>
          <p className="muted">Последние результаты всех участников.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onRefresh}>
          Обновить
        </button>
      </div>

      {attempts.length === 0 ? (
        <div className="empty-state">
          Пока нет ни одной попытки. Пройдите любую викторину из каталога.
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Викторина</th>
                <th>Участник</th>
                <th>Баллы</th>
                <th>Точность</th>
                <th>Время (UTC)</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a.id}>
                  <td>{a.quiz_title}</td>
                  <td>{a.player_name}</td>
                  <td>
                    {a.score} / {a.max_score}
                  </td>
                  <td>{a.percentage}%</td>
                  <td>{new Date(a.created_at).toLocaleString("ru-RU")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
