# Job Application Tracker

A MERN app that helps job seekers record where they applied and track each application's status.

## Features
- Register and log in (JWT, bcrypt-hashed passwords)
- Add, edit and delete applications (company, role, status, date, notes)
- Each user sees only their own applications
- Search by company or role, filter by status
- Status counts
- Pagination (`page` and `limit`) with Previous / Next buttons
- Input validation and error messages

## Technologies
MongoDB, Mongoose, Express.js, React (Vite), Node.js, bcrypt, JSON Web Tokens

## Architecture
React UI → Express REST API → MongoDB

- `client/src`: screens (`App.jsx`, `Login.jsx`, `Tracker.jsx`) and the API helper (`api.js`)
- `server/index.js`: app setup, middleware, routing, error handling
- `server/models.js`: data models
- `server/auth.js`: register, login, token check
- `server/applications.js`: application routes
- `server/validate.js`: input checks

### How authentication works
1. Register validates input, lowercases the email, hashes the password with bcrypt and returns a JWT. Login checks the password hash; bad credentials return 401.
2. The JWT holds the user ID, is signed with `JWT_SECRET` and expires after one day.
3. The client stores the token in `localStorage`, and `api.js` sends `Authorization: Bearer <token>` on every request.
4. `requireAuth` protects `/api/applications`: it verifies the token and sets `req.userId`. Missing or invalid tokens get 401.
5. If a request returns 401 while the client had a token, `api.js` clears it and reloads, returning the user to the login screen.
6. Every application query includes the user ID, so users cannot access each other's records.

## Setup and run
Requires Node 20.6+ and a MongoDB Atlas connection string.

1. `cd server && npm install`
2. Copy `.env.example` to `.env` and set `PORT`, `MONGO_URI`, `JWT_SECRET` (never commit `.env`)
3. `npm start` (you should see `API running on http://localhost:5000`)
4. In a second terminal: `cd client && npm install && npm run dev`
5. Open http://localhost:5173

## API
| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Log in |
| GET | /api/applications | List, search, filter, paginate |
| GET | /api/applications/stats | Status counts |
| POST | /api/applications | Add |
| PUT | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |

### Pagination
`GET /api/applications?page=2&limit=10`

- `limit` without `page` defaults to page 1.
- `page` without `limit`, or values that are not positive integers, return 400.
- With neither parameter the full array is returned, so existing clients still work.
- Filters and newest-first order are unchanged.
- The UI shows 10 per page, fetches one extra item to decide whether Next is enabled, and resets to page 1 when search or status changes.

## Testing
Run tests from the `server` folder (the repo root has no `package.json`):

```
cd server
npm test
```

**Latest result:** 6 tests, 6 passing, 0 failing
- paginates application results with page and limit
- defaults page to 1 when limit is supplied alone
- rejects invalid pagination and requires limit when page is supplied
- rejects bad credentials
- accepts good credentials
- drops protected fields

Manual checks:
- [x] Register, log in, add, edit, delete
- [x] Search and status filter
- [x] Page 1 and page 2 differ; buttons disable at the ends; filter resets to page 1
- [x] Wrong password shows an error; request without a token returns 401
- [x] Two accounts cannot see each other's data
- [x] Stopping the server shows an error in the UI

## Screenshots
![Login](screenshots/login.png)
![List](screenshots/list.png)
![Filter](screenshots/filter.png)
![Edit](screenshots/edit.png)

## AI development experience
The first version of this project (scaffold, models, auth, CRUD API and React UI) was generated with Claude. I reviewed and ran it and learned how it works. The changes below were made with the Code0 VS Code extension, and I reviewed and tested each one myself.

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| Understand auth across `auth.js` and `api.js` | Read both files plus `App.jsx`, `Login.jsx` and `index.js`, then explained registration/login, the one-day JWT, the bearer header, `requireAuth` and the 401 handling | TODO (e.g. compared its answer with the code) | TODO |
| Add `page` and `limit` to `GET /api/applications` | Planned first, then edited `applications.js` to parse the parameters, default page to 1, return 400 for invalid input, keep unpaginated requests unchanged, and added 3 route tests | Ran `npm test` in `server/`: 6 of 6 passing, including the 3 pagination tests | Kept. Code0's own `npm test` run failed because its approved command ran from the repo root, which has no `package.json`; I ran the tests from `server/` myself |
| Add Previous / Next buttons in `Tracker.jsx` | Added the controls with 10 items per page, an extra fetched item to enable Next, and a page reset when search or status changes | TODO (buttons disable at the ends; filter resets to page 1) | TODO |

## Known limitations
- Login token is stored in `localStorage` (exposed to XSS; httpOnly cookies would be safer)
- No rate limiting or password reset
- Sessions expire after one day; there are no refresh tokens
- Automated tests cover validation, auth checks and pagination parameters only; there are no tests for creating or deleting applications or for the React UI