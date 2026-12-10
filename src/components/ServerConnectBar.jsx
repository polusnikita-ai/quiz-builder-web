import { useState } from "react";

export default function ServerConnectBar({
  serverUrl,
  status,
  statusMessage,
  onConnect,
}) {
  const [inputValue, setInputValue] = useState(serverUrl || "localhost:8000");

  const handleSubmit = (event) => {
    event.preventDefault();
    onConnect(inputValue);
  };

  return (
    <section className="connect-bar" aria-label="Настройка адреса сервера">
      <form className="connect-form" onSubmit={handleSubmit}>
        <label htmlFor="server-url-input" className="connect-label">
          Адрес сервера API:
        </label>
        <input
          id="server-url-input"
          type="text"
          className="input connect-input"
          placeholder="localhost:8000"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          Подключиться
        </button>
      </form>
      <div className="connect-status">
        <span className={`badge badge-${status}`}>
          {status === "online"
            ? "Сервер доступен"
            : status === "loading"
            ? "Проверка..."
            : "Нет подключения"}
        </span>
        {statusMessage && <span className="status-hint">{statusMessage}</span>}
      </div>
    </section>
  );
}
