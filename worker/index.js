const json = (value, status = 200) => Response.json(value, {
  status,
  headers: { "cache-control": "no-store", "x-content-type-options": "nosniff" }
});

const PASSWORD_ITERATIONS = 310000;
const encoder = new TextEncoder();

async function hash(value) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

function hex(bytes) {
  return [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

function fromHex(value) {
  if (typeof value !== "string" || !/^(?:[0-9a-f]{2})+$/i.test(value)) return null;
  return Uint8Array.from(value.match(/.{2}/g), pair => parseInt(pair, 16));
}

async function passwordHash(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: PASSWORD_ITERATIONS },
    key,
    256
  );
  return `pbkdf2-sha256$${PASSWORD_ITERATIONS}$${hex(salt)}$${hex(bits)}`;
}

async function verifyPassword(password, stored) {
  if (typeof stored !== "string") return false;
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2-sha256") return false;
  const iterations = Number(parts[1]);
  const salt = fromHex(parts[2]);
  const expected = fromHex(parts[3]);
  if (!Number.isInteger(iterations) || iterations < 100000 || iterations > 1000000 || !salt || salt.length !== 16 || !expected || expected.length !== 32) return false;
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    key,
    256
  ));
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= bits[i] ^ expected[i];
  return diff === 0;
}

function validEmail(email) {
  return typeof email === "string" && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validName(value) {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= 100;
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
  const header = req.headers.get("authorization") || "";
  if (!header.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  if (!token || token.length > 256) return null;
  return db.prepare(
    "SELECT u.id,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?"
  ).bind(await hash(token), new Date().toISOString()).first();
}

async function readBody(req) {
  const length = Number(req.headers.get("content-length") || 0);
  if (length > 16384) return null;
  try {
    const body = await req.json();
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export default {
  async fetch(req, env) {
    const db = env.omnis_db;
    if (!db) return json({ error: "database_unavailable" }, 503);
    await init(db);

    const url = new URL(req.url);
    const method = req.method.toUpperCase();

    if (url.pathname === "/api/health" && method === "GET") {
      return json({
        service: "OMNIS",
        status: "ok",
        runtime: "Cloudflare Worker",
        environment: "UNVERIFIED",
        database: "D1",
        email: "UNAVAILABLE",
        data_class: "REAL"
      });
    }

    if (url.pathname === "/api/auth/register" && method === "POST") {
      const body = await readBody(req);
      if (!body) return json({ error: "invalid_json" }, 400);
      if (!validEmail(body.email)) return json({ error: "invalid_email" }, 400);
      if (typeof body.password !== "string" || body.password.length < 12 || body.password.length > 256) {
        return json({ error: "password_must_be_12_to_256_characters" }, 400);
      }

      const id = crypto.randomUUID();
      const email = body.email.trim().toLowerCase();
      const stored = await passwordHash(body.password);
      try {
        await db.prepare("INSERT INTO users VALUES(?,?,?,?,?)")
          .bind(id, email, stored, "viewer", new Date().toISOString()).run();
      } catch {
        return json({ error: "account_creation_failed_email_might_exist" }, 409);
      }
      return json({ id, email, role: "viewer" }, 201);
    }

    if (url.pathname === "/api/auth/login" && method === "POST") {
      const body = await readBody(req);
      if (!body) return json({ error: "invalid_json" }, 400);
      if (!validEmail(body.email) || typeof body.password !== "string" || body.password.length > 256) {
        return json({ error: "invalid_credentials" }, 401);
      }
      const email = body.email.trim().toLowerCase();
      const record = await db.prepare("SELECT * FROM users WHERE email=?").bind(email).first();
      if (!record || !(await verifyPassword(body.password, record.password_hash))) {
        return json({ error: "invalid_credentials" }, 401);
      }

      const token = hex(crypto.getRandomValues(new Uint8Array(32)));
      const expires = new Date(Date.now() + 86400000).toISOString();
      await db.prepare("INSERT INTO sessions VALUES(?,?,?)")
        .bind(await hash(token), record.id, expires).run();

      return json({
        token,
        expires_at: expires,
        user: { id: record.id, email: record.email, role: record.role }
      });
    }

    if (url.pathname === "/api/auth/logout" && method === "POST") {
      const header = req.headers.get("authorization") || "";
      const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
      if (token) await db.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await hash(token)).run();
      return json({ logged_out: true });
    }

    const currentUser = await user(req, db);
    if (!currentUser) return json({ error: "unauthorized" }, 401);

    if (url.pathname === "/api/me" && method === "GET") return json(currentUser);

    if (url.pathname === "/api/orgs" && method === "POST") {
      const body = await readBody(req);
      if (!body) return json({ error: "invalid_json" }, 400);
      if (!validName(body.name)) return json({ error: "invalid_organization_name" }, 400);
      const id = crypto.randomUUID();
      await db.prepare("INSERT INTO orgs VALUES(?,?,?)")
        .bind(id, currentUser.id, body.name.trim()).run();
      return json({ id, name: body.name.trim() }, 201);
    }

    if (url.pathname === "/api/projects" && method === "POST") {
      const body = await readBody(req);
      if (!body) return json({ error: "invalid_json" }, 400);
      if (!validName(body.name) || typeof body.org_id !== "string" || body.org_id.length > 64) {
        return json({ error: "invalid_project_input" }, 400);
      }
      const organization = await db.prepare("SELECT id FROM orgs WHERE id=? AND owner_id=?")
        .bind(body.org_id, currentUser.id).first();
      if (!organization) return json({ error: "organization_forbidden" }, 403);
      const allowed = ["low", "medium", "high", "critical"];
      const criticality = body.criticality || "medium";
      if (!allowed.includes(criticality)) return json({ error: "invalid_criticality" }, 400);

      const id = crypto.randomUUID();
      await db.prepare("INSERT INTO projects VALUES(?,?,?,?,?)")
        .bind(id, organization.id, currentUser.id, body.name.trim(), criticality).run();
      return json({ id, name: body.name.trim(), criticality }, 201);
    }

    if (url.pathname === "/api/projects" && method === "GET") {
      const rows = await db.prepare(
        "SELECT id,org_id,name,criticality FROM projects WHERE owner_id=? ORDER BY name"
      ).bind(currentUser.id).all();
      return json(rows.results || []);
    }

    return json({ error: "not_found" }, 404);
  }
};