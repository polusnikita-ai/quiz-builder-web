import { normalizeServerUrl } from "../utils/storage.js";

export class QuizApiClient {
  constructor(baseUrl, fetchImpl = null) {
    this.baseUrl = normalizeServerUrl(baseUrl);
    this.fetchImpl = fetchImpl;
  }

  async request(path, options = {}) {
    if (!this.baseUrl) {
      throw new Error("Адрес сервера не задан");
    }
    const url = `${this.baseUrl}${path}`;
    const headers = {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers ?? {}),
    };

    const doFetch = this.fetchImpl ?? ((...args) => globalThis.fetch(...args));
    let response;
    try {
      response = await doFetch(url, { ...options, headers });
    } catch {
      throw new Error(
        `Не удалось подключиться к серверу ${this.baseUrl}. Проверьте, что контейнер запущен.`
      );
    }
    
    if (response.status === 204) {
      return null;
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      const detail =
        typeof payload?.detail === "string"
          ? payload.detail
          : Array.isArray(payload?.detail)
          ? payload.detail.map((d) => d.msg).join("; ")
          : `Ошибка сервера (HTTP ${response.status})`;
      throw new Error(detail);
    }
    return payload;
  }

  checkHealth() {
    return this.request("/health");
  }

  listQuizzes({ category = "", search = "" } = {}) {
    const params = new URLSearchParams();
    if (category.trim()) params.set("category", category.trim());
    if (search.trim()) params.set("search", search.trim());
    const qs = params.toString();
    return this.request(`/api/quizzes${qs ? `?${qs}` : ""}`);
  }

  getQuiz(quizId) {
    return this.request(`/api/quizzes/${quizId}`);
  }

  getQuizForPlay(quizId) {
    return this.request(`/api/quizzes/${quizId}/play`);
  }

  createQuiz(data) {
    return this.request("/api/quizzes", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  updateQuiz(quizId, data) {
    return this.request(`/api/quizzes/${quizId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  deleteQuiz(quizId) {
    return this.request(`/api/quizzes/${quizId}`, { method: "DELETE" });
  }

  addQuestion(quizId, data) {
    return this.request(`/api/quizzes/${quizId}/questions`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  updateQuestion(quizId, questionId, data) {
    return this.request(`/api/quizzes/${quizId}/questions/${questionId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  deleteQuestion(quizId, questionId) {
    return this.request(`/api/quizzes/${quizId}/questions/${questionId}`, {
      method: "DELETE",
    });
  }

  submitQuiz(quizId, playerName, answers) {
    return this.request(`/api/quizzes/${quizId}/submit`, {
      method: "POST",
      body: JSON.stringify({ player_name: playerName, answers }),
    });
  }

  getQuizStats(quizId) {
    return this.request(`/api/quizzes/${quizId}/stats`);
  }

  listAttempts(limit = 30) {
    return this.request(`/api/attempts?limit=${limit}`);
  }
}
