const json = (value, status = 200, headers = {}) => Response.json(value, {
  status,
  headers: { "cache-control": "no-store", "x-content-type-options": "nosniff", ...headers }
});
const PASSWORD_ITERATIONS = 310000;
const encoder = new TextEncoder();
async function hash(value) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}
function hex(bytes) { return [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, "0")).join(""); }
function fromHex(value) {
  if (typeof value !== "string" || !/^(?:[0-9a-f]{2})+$/i.test(value)) return null;
  return Uint8Array.from(value.match(/.{2}/g), pair => parseInt(pair, 16));
}
async function passwordHash(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: PASSWORD_ITERATIONS }, key, 256);
  return `pbkdf2-sha256$${PASSWORD_ITERATIONS}$${hex(salt)}$${hex(bits)}`;
}
async function verifyPassword(password, stored) {
  if (typeof stored !== "string") return false;
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2-sha256") return false;
  const iterations = Number(parts[1]), salt = fromHex(parts[2]), expected = fromHex(parts[3]);
  if (!Number.isInteger(iterations) || iterations < 100000 || iterations > 1000000 || !salt || salt.length !== 16 || !expected || expected.length !== 32) return false;
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256));
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= bits[i] ^ expected[i];
  return diff === 0;
}
function validEmail(email) { return typeof email === "string" && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function validName(value) { return typeof value === "string" && value.trim().length > 0 && value.trim().length <= 100; }
function cookieValue(req, name) {
  const cookie = req.headers.get("cookie") || "";
  for (const part of cookie.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    if (part.slice(0, index).trim() === name) return decodeURIComponent(part.slice(index + 1).trim());
  }
  return "";
}
function sessionToken(req) {
  const auth = req.headers.get("authorization") || "";
  if (auth.startsWith("Bearer ")) return auth.slice(7).trim();
  return cookieValue(req, "omnis_session");
}
function csrfFor(token) { return hash("csrf:" + token); }
async function validCsrf(token, supplied) {
  if (!token || typeof supplied !== "string" || supplied.length !== 64) return false;
  const expected = await csrfFor(token);
  let diff = 0;
  for (let i = 0; i < 64; i++) diff |= expected.charCodeAt(i) ^ supplied.charCodeAt(i);
  return diff === 0;
}
async function init(db) {
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE,password_hash TEXT,role TEXT,created_at TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,user_id TEXT,expires_at TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS orgs(id TEXT PRIMARY KEY,owner_id TEXT,name TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS projects(id TEXT PRIMARY KEY,org_id TEXT,owner_id TEXT,name TEXT,criticality TEXT)")
  ]);
}
async function user(req, db) {
  const token = sessionToken(req);
  if (!token || token.length > 256) return null;
  return db.prepare("SELECT u.id,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?")
    .bind(await hash(token), new Date().toISOString()).first();
}
async function readBody(req) {
  const length = Number(req.headers.get("content-length") || 0);
  if (length > 16384) return null;
  try {
    const raw = await req.text();
    if (raw.length > 16384) return null;
    const body = JSON.parse(raw || "{}");
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch { return null; }
}
export default {
  async fetch(req, env) {
    const db = env.omnis_db;
    if (!db) return json({ error: "database_unavailable" }, 503);
    await init(db);
    const url = new URL(req.url), method = req.method.toUpperCase();
    const cookieSession = !!cookieValue(req, "omnis_session");
    if (method === "POST" && cookieSession) {
      const origin = req.headers.get("origin");
      if (!origin || new URL(origin).origin !== url.origin) return json({ error: "origin_failed" }, 403);
      const token = cookieValue(req, "omnis_session");
      if (!await validCsrf(token, req.headers.get("x-csrf-token") || "")) return json({ error: "csrf_failed" }, 403);
    }
    if (url.pathname === "/api/health" && method === "GET") {
      return json({ service: "OMNIS", status: "ok", runtime: "Cloudflare Worker", environment: "UNVERIFIED", database: "D1", email: "UNAVAILABLE", data_class: "REAL" });
    }
    if (url.pathname === "/api/auth/register" && method === "POST") {
      const body = await readBody(req);
      if (!body) return json({ error: "invalid_json" }, 400);
      if (!validEmail(body.email)) return json({ error: "invalid_email" }, 400);
      if (typeof body.password !== "string" || body.password.length < 12 || body.password.length > 256) return json({ error: "password_must_be_12_to_256_characters" }, 400);
      const id = crypto.randomUUID(), email = body.email.trim().toLowerCase(), stored = await passwordHash(body.password);
      try {
        await db.prepare("INSERT INTO users VALUES(?,?,?,?,?)").bind(id, email, stored, "viewer", new Date().toISOString()).run();
      } catch { return json({ error: "account_creation_failed_email_might_exist" }, 409); }
      return json({ id, email, role: "viewer" }, 201);
    }
    if (url.pathname === "/api/auth/login" && method === "POST") {
      const body = await readBody(req);
      if (!body) return json({ error: "invalid_json" }, 400);
      if (!validEmail(body.email) || typeof body.password !== "string" || body.password.length > 256) return json({ error: "invalid_credentials" }, 401);
      const record = await db.prepare("SELECT * FROM users WHERE email=?").bind(body.email.trim().toLowerCase()).first();
      if (!record || !await verifyPassword(body.password, record.password_hash)) return json({ error: "invalid_credentials" }, 401);
      const token = hex(crypto.getRandomValues(new Uint8Array(32)));
      const expires = new Date(Date.now() + 86400000).toISOString();
      await db.prepare("INSERT INTO sessions VALUES(?,?,?)").bind(await hash(token), record.id, expires).run();
      return json({
        user: { id: record.id, email: record.email, role: record.role },
        csrf_token: await csrfFor(token),
        expires_at: expires
      }, 200, { "set-cookie": `omnis_session=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400` });
    }
    if (url.pathname === "/api/auth/logout" && method === "POST") {
      const token = sessionToken(req);
      if (token) await db.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await hash(token)).run();
      return json({ logged_out: true }, 200, { "set-cookie": "omnis_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0" });
    }
    const currentUser = await user(req, db);
    if (!currentUser) return json({ error: "unauthorized" }, 401);
    if (url.pathname === "/api/me" && method === "GET") return json(currentUser);
    if (url.pathname === "/api/orgs" && method === "POST") {
      const body = await readBody(req);
      if (!body) return json({ error: "invalid_json" }, 400);
      if (!validName(body.name)) return json({ error: "invalid_organization_name" }, 400);
      const id = crypto.randomUUID();
      await db.prepare("INSERT INTO orgs VALUES(?,?,?)").bind(id, currentUser.id, body.name.trim()).run();
      return json({ id, name: body.name.trim() }, 201);
    }
    if (url.pathname === "/api/projects" && method === "POST") {
      const body = await readBody(req);
      if (!body) return json({ error: "invalid_json" }, 400);
      if (!validName(body.name) || typeof body.org_id !== "string" || body.org_id.length > 64) return json({ error: "invalid_project_input" }, 400);
      const organization = await db.prepare("SELECT id FROM orgs WHERE id=? AND owner_id=?").bind(body.org_id, currentUser.id).first();
      if (!organization) return json({ error: "organization_forbidden" }, 403);
      const criticality = body.criticality || "medium";
      if (!["low", "medium", "high", "critical"].includes(criticality)) return json({ error: "invalid_criticality" }, 400);
      const id = crypto.randomUUID();
      await db.prepare("INSERT INTO projects VALUES(?,?,?,?,?)").bind(id, organization.id, currentUser.id, body.name.trim(), criticality).run();
      return json({ id, name: body.name.trim(), criticality }, 201);
    }
    if (url.pathname === "/api/projects" && method === "GET") {
      const rows = await db.prepare("SELECT id,org_id,name,criticality FROM projects WHERE owner_id=? ORDER BY name").bind(currentUser.id).all();
      return json(rows.results || []);
    }
    return json({ error: "not_found" }, 404);
  }
};