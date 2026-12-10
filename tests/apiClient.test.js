import { describe, expect, it, vi } from "vitest";
import { QuizApiClient } from "../src/api/client.js";

function mockResponse(status, body) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

describe("QuizApiClient", () => {
  it("calls /health on normalized URL", async () => {
    const fetchMock = vi
      .fn()
      .mockReturnValue(mockResponse(200, { status: "ok", quizzes_count: 2 }));
    const client = new QuizApiClient("localhost:8000/", fetchMock);
    const data = await client.checkHealth();

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8000/health",
      expect.objectContaining({ headers: {} })
    );
    expect(data.quizzes_count).toBe(2);
  });

  it("submits answers with JSON body", async () => {
    const fetchMock = vi
      .fn()
      .mockReturnValue(mockResponse(200, { score: 2, max_score: 2, percentage: 100 }));
    const client = new QuizApiClient("http://localhost:8000", fetchMock);
    const result = await client.submitQuiz(1, "Иван", [
      { question_id: 10, selected_option_ids: [101] },
    ]);

    expect(result.percentage).toBe(100);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8000/api/quizzes/1/submit",
      expect.objectContaining({ method: "POST" })
    );
  });

  it("throws server detail message on HTTP 404", async () => {
    const fetchMock = vi
      .fn()
      .mockReturnValue(mockResponse(404, { detail: "Викторина не найдена" }));
    const client = new QuizApiClient("http://localhost:8000", fetchMock);

    await expect(client.getQuiz(999)).rejects.toThrow("Викторина не найдена");
  });

  it("handles 204 No Content on delete", async () => {
    const fetchMock = vi.fn().mockReturnValue(mockResponse(204, null));
    const client = new QuizApiClient("http://localhost:8000", fetchMock);
    await expect(client.deleteQuiz(1)).resolves.toBeNull();
  });
});
