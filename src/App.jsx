import { useCallback, useEffect, useMemo, useState } from "react";
import { QuizApiClient } from "./api/client.js";
import AttemptHistory from "./components/AttemptHistory.jsx";
import QuizEditor from "./components/QuizEditor.jsx";
import QuizList from "./components/QuizList.jsx";
import QuizPlayer from "./components/QuizPlayer.jsx";
import ServerConnectBar from "./components/ServerConnectBar.jsx";
import { getSavedServerUrl, saveServerUrl } from "./utils/storage.js";

export default function App() {
  const [serverUrl, setServerUrl] = useState(() => getSavedServerUrl());
  const [connStatus, setConnStatus] = useState("offline");
  const [connMessage, setConnMessage] = useState(
    serverUrl ? "" : "Введите адрес локального сервера (например, localhost:8000)"
  );

  const [view, setView] = useState("catalog");
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [search, setSearch] = useState("");
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [globalError, setGlobalError] = useState("");

  const client = useMemo(
    () => (serverUrl ? new QuizApiClient(serverUrl) : null),
    [serverUrl]
  );

  const loadCatalog = useCallback(
    async (apiClient, searchQuery = "") => {
      if (!apiClient) return;
      const [quizData, attemptsData] = await Promise.all([
        apiClient.listQuizzes({ search: searchQuery }),
        apiClient.listAttempts(30),
      ]);
      setQuizzes(quizData);
      setAttempts(attemptsData);
    },
    []
  );

  const connectToServer = useCallback(
    async (rawUrl) => {
      setGlobalError("");
      let normalized;
      try {
        normalized = saveServerUrl(rawUrl);
      } catch (err) {
        setConnStatus("offline");
        setConnMessage(err.message);
        return;
      }
      setServerUrl(normalized);
      setConnStatus("loading");
      setConnMessage(`Подключение к ${normalized}...`);
      const nextClient = new QuizApiClient(normalized);
      try {
        const health = await nextClient.checkHealth();
        setConnStatus("online");
        setConnMessage(`API активно (викторин в базе: ${health.quizzes_count})`);
        await loadCatalog(nextClient, "");
      } catch (err) {
        setConnStatus("offline");
        setConnMessage(err.message);
      }
    },
    [loadCatalog]
  );

  useEffect(() => {
    if (serverUrl) {
      connectToServer(serverUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (connStatus === "online" && client) {
      loadCatalog(client, search).catch((err) => setGlobalError(err.message));
    }
  }, [search, connStatus, client, loadCatalog]);

  const handleOpenPlay = async (quizId) => {
    if (!client) return;
    setGlobalError("");
    try {
      const playQuiz = await client.getQuizForPlay(quizId);
      setActiveQuiz(playQuiz);
      setView("play");
    } catch (err) {
      setGlobalError(err.message);
    }
  };

  const handleOpenEdit = async (quizId) => {
    if (!client) return;
    setGlobalError("");
    try {
      const detail = await client.getQuiz(quizId);
      setActiveQuiz(detail);
      setView("edit");
    } catch (err) {
      setGlobalError(err.message);
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!client) return;
    setGlobalError("");
    try {
      await client.deleteQuiz(quizId);
      await loadCatalog(client, search);
    } catch (err) {
      setGlobalError(err.message);
    }
  };

  const handleSaveMeta = async (payload) => {
    if (!client) return;
    if (!activeQuiz) {
      const created = await client.createQuiz(payload);
      setActiveQuiz(created);
    } else {
      const updated = await client.updateQuiz(activeQuiz.id, payload);
      setActiveQuiz(updated);
    }
    await loadCatalog(client, search);
  };

  const handleAddQuestion = async (questionPayload) => {
    if (!client || !activeQuiz) return;
    await client.addQuestion(activeQuiz.id, questionPayload);
    const refreshed = await client.getQuiz(activeQuiz.id);
    setActiveQuiz(refreshed);
    await loadCatalog(client, search);
  };

  const handleDeleteQuestion = async (questionId) => {
    if (!client || !activeQuiz) return;
    await client.deleteQuestion(activeQuiz.id, questionId);
    const refreshed = await client.getQuiz(activeQuiz.id);
    setActiveQuiz(refreshed);
    await loadCatalog(client, search);
  };

  const handleSubmitQuiz = async (quizId, playerName, answers) => {
    const res = await client.submitQuiz(quizId, playerName, answers);
    await loadCatalog(client, search);
    return res;
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="brand">
          <h1>Конструктор викторин</h1>
          <span className="brand-sub">Веб-интерфейс для REST API</span>
        </div>
        <nav className="nav-tabs" aria-label="Навигация">
          <button
            type="button"
            className={`tab ${view === "catalog" ? "active" : ""}`}
            onClick={() => setView("catalog")}
          >
            Каталог
          </button>
          <button
            type="button"
            className={`tab ${view === "history" ? "active" : ""}`}
            onClick={() => setView("history")}
          >
            История ({attempts.length})
          </button>
        </nav>
      </header>

      <main className="main-content">
        <ServerConnectBar
          serverUrl={serverUrl}
          status={connStatus}
          statusMessage={connMessage}
          onConnect={connectToServer}
        />

        {globalError && <div className="alert alert-error">{globalError}</div>}

        {connStatus !== "online" ? (
          <section className="panel empty-state">
            Запустите Docker-контейнер сервера (например, на порту <code>8000</code>),
            укажите его адрес выше и нажмите <strong>Подключиться</strong>.
          </section>
        ) : view === "catalog" ? (
          <QuizList
            quizzes={quizzes}
            search={search}
            onSearchChange={setSearch}
            onCreateNew={() => {
              setActiveQuiz(null);
              setView("edit");
            }}
            onPlay={handleOpenPlay}
            onEdit={handleOpenEdit}
            onDelete={handleDeleteQuiz}
          />
        ) : view === "edit" ? (
          <QuizEditor
            key={activeQuiz?.id ?? "new"}
            initialQuiz={activeQuiz}
            onSaveMeta={handleSaveMeta}
            onAddQuestion={handleAddQuestion}
            onDeleteQuestion={handleDeleteQuestion}
            onBack={() => setView("catalog")}
          />
        ) : view === "play" && activeQuiz ? (
          <QuizPlayer
            quiz={activeQuiz}
            onSubmit={handleSubmitQuiz}
            onBack={() => setView("catalog")}
          />
        ) : (
          <AttemptHistory
            attempts={attempts}
            onRefresh={() => loadCatalog(client, search)}
          />
        )}
      </main>
    </div>
  );
}
