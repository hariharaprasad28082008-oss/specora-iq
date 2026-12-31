# Specora IQ
Needs Node 20.6+ and PostgreSQL.

    npm install
    cp .env.example .env    # edit DATABASE_URL and JWT_SECRET
    npm run db              # creates the database tables
    npm run dev             # http://localhost:3000

Sample analysis works without an API key. "Analyse with AI" needs login and ANTHROPIC_API_KEY.

## Deploy (Render)
Build: `npm install && npx prisma migrate deploy` (commit prisma/migrations first).
Start: `npm start`. Set the .env values and NODE_ENV=production.

## Test by hand
Load the demo, check the Conflicts tab, answer a question, register, Save, reload, Load.

## Not included yet
React/TypeScript frontend, password reset and email verification, PDF/DOCX/OCR parsing,
DOCX/PDF export, multiple projects, teams, chat, notifications, billing, integrations, charts.
