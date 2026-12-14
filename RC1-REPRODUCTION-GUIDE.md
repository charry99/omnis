# Reproduce
npm ci --ignore-scripts
npm test
OMNIS_DB=omnis.db npm start
Env: PORT, OMNIS_DB, OMNIS_ADMIN_EMAIL, OMNIS_ADMIN_PASSWORD, DATABASE_URL (PostgreSQL unverified).
