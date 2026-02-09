let cachedUrl = null;

export async function getBackendUrl() {
  if (cachedUrl) return cachedUrl;

  const isTauri =
    typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
  if (isTauri) {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      cachedUrl = await invoke("backend_url");
      return cachedUrl;
    } catch {}
  }

  cachedUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:3001";
  return cachedUrl;
}

export async function api(path, init) {
  const base = await getBackendUrl();
  const res = await fetch(`${base}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}
