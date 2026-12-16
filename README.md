# Job Application Tracker
A MERN app that helps job seekers keep track of where they applied and what happened next.

## Features
Register and log in (JWT, hashed passwords), add, edit and delete applications, search, filter by status, status counts, validation and error messages.

## Stack and architecture
React (Vite) -> Express REST API -> MongoDB (Mongoose). The dev server proxies `/api` to port 5000.
`client/src` holds the UI; `server` holds models, validation, auth routes and application routes.

## Setup (Node 20.6+)
1. `cd server && npm install`, copy `.env.example` to `.env`, fill in the values, then `npm start`.
2. In a second terminal: `cd client && npm install && npm run dev`, then open http://localhost:5173.

Unit tests: `cd server && npm test`.

## API
POST /api/auth/register, /api/auth/login. Authenticated: GET, POST /api/applications; GET /api/applications/stats; PUT, DELETE /api/applications/:id.

## Known limitations
Token is kept in localStorage (exposed if the site had an XSS bug), no rate limiting, no pagination, no password reset. Automated tests cover validation only.

## Screenshots
TODO

## AI development experience
TODO: state which AI tools you used, including for the initial code.

| Code0 task | How it helped | What I verified | Outcome |
|---|---|---|---|
| TODO | | | |
| TODO | | | |
| TODO | | | |
