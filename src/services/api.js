async function http(base, path, init = {}) {
  const url = `${base}${path}`;
  const opts = { ...init };
  if (opts.body && typeof opts.body !== "string") {
    opts.headers = {
      "Content-Type": "application/json",
      ...(opts.headers || {}),
    };
    opts.body = JSON.stringify(opts.body);
  }
  const res = await fetch(url, opts);
  if (!res.ok) {
    const msg = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}${msg ? ` — ${msg}` : ""}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export const api = { http };
export const health = (base) => http(base, "/api/health");
export const listCameras = (base) => http(base, "/api/cameras");
export const selectCamera = (base, index) =>
  http(base, "/api/cameras/select", { method: "POST", body: { index } });
export const readFeature = (base) => http(base, "/api/feature");
export const switchFeature = (base, name) =>
  http(base, "/api/feature", { method: "POST", body: { name } });
