# POSTGRESQL-RUNTIME-VERIFICATION.md
BLOCKED: embedded PostgreSQL binary EACCES in this VM, no system PostgreSQL/Docker. Runtime not verified. SQLite 29/29.

Update 2026-12-14: Real PostgreSQL started locally as nobody user. Migrations 001-011 all passed after fixing 001 INSERT OR IGNORE to ON CONFLICT. CRUD insert/select passed.
