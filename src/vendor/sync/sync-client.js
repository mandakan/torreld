// sync-client.js: the HTTP client for gelopard-sync (service spec
// 04-api.md, playbook contracts/save-sync.md). Game-neutral: knows only
// baseUrl, gameId and fetch; what the payload holds and how two blobs merge
// is the game's (its blob rules). No method throws: every call gives
// { ok: true, ... } or { ok: false, error, status }, where error is the
// service's code ("VERSION_CONFLICT", "INVALID_CODE", ...) or
// "network"/"timeout"/"invalid" when no usable answer came.
// VERSION_CONFLICT carries the service's current record as current.
// No cookies, no credentials flag: the secret goes as a bearer.
const DEFAULT_TIMEOUT_MS = 8000;

export function createSyncClient({ baseUrl, gameId, fetch, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const root = `${String(baseUrl).replace(/\/+$/, "")}/v1/${gameId}`;

  async function call(method, path, { secret = null, body = undefined, keepalive = false } = {}) {
    const headers = { accept: "application/json" };
    if (secret) headers.authorization = `Bearer ${secret}`;
    if (body !== undefined) headers["content-type"] = "application/json";
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = setTimeout(() => controller?.abort(), timeoutMs);
    let res;
    try {
      res = await fetch(`${root}${path}`, {
        method, headers, keepalive,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller?.signal,
      });
    } catch (e) {
      clearTimeout(timer);
      return { ok: false, error: e?.name === "AbortError" ? "timeout" : "network", status: 0 };
    }
    clearTimeout(timer);
    if (res.status === 204) return { ok: true };
    let data = null;
    try { data = await res.json(); } catch { data = null; }
    if (res.ok) return data && typeof data === "object" ? { ok: true, ...data } : { ok: false, error: "invalid", status: res.status };
    const err = data?.error && typeof data.error === "object" ? data.error : {};
    const out = { ok: false, error: typeof err.code === "string" ? err.code : "invalid", status: res.status };
    if (err.current !== undefined) out.current = err.current;
    return out;
  }

  return {
    // First link: registers the player with the current save and gets this
    // device's secret. secret only when the device already has one.
    register: ({ playerId, state, secret = null }) => call("POST", "/players", { secret, body: { playerId, state } }),
    getState: ({ playerId, secret }) => call("GET", `/players/${playerId}/state`, { secret }),
    putState: ({ playerId, secret, schemaVersion, baseVersion, payload, keepalive = false }) =>
      call("PUT", `/players/${playerId}/state`, { secret, body: { schemaVersion, baseVersion, payload }, keepalive }),
    issueCode: ({ playerId, secret }) => call("POST", "/link-codes", { secret, body: { playerId } }),
    redeem: ({ code }) => call("POST", `/link-codes/${encodeURIComponent(code)}/redeem`),
    entitlements: ({ playerId, secret }) => call("GET", `/players/${playerId}/entitlements`, { secret }),
    devices: ({ playerId, secret }) => call("GET", `/players/${playerId}/devices`, { secret }),
    revokeDevice: ({ playerId, secret, deviceId }) => call("DELETE", `/players/${playerId}/devices/${deviceId}`, { secret }),
    erase: ({ playerId, secret }) => call("DELETE", `/players/${playerId}`, { secret }),
  };
}
