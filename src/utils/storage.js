export const SERVER_URL_KEY = "quiz_builder_server_url";

export function normalizeServerUrl(rawInput) {
  const trimmed = String(rawInput ?? "").trim();
  if (!trimmed) {
    return "";
  }
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `http://${trimmed}`;
  return withProtocol.replace(/\/+$/, "");
}

export function getSavedServerUrl(storage = globalThis.localStorage) {
  if (!storage) {
    return "";
  }
  const saved = storage.getItem(SERVER_URL_KEY);
  return saved ? normalizeServerUrl(saved) : "";
}

export function saveServerUrl(rawInput, storage = globalThis.localStorage) {
  const normalized = normalizeServerUrl(rawInput);
  if (!normalized) {
    throw new Error("Укажите корректный адрес сервера (например, localhost:8000)");
  }
  if (storage) {
    storage.setItem(SERVER_URL_KEY, normalized);
  }
  return normalized;
}

export function clearServerUrl(storage = globalThis.localStorage) {
  if (storage) {
    storage.removeItem(SERVER_URL_KEY);
  }
}
