# Job Application Tracker

A MERN app that helps job seekers record where they applied and track each application's status.

## Features
- Register and log in (JWT, bcrypt-hashed passwords)
- Add, edit and delete applications
- Search by company or role, filter by status
- Status counts
- Input validation and error messages

## Technologies
MongoDB, Mongoose, Express.js, React (Vite), Node.js

## Architecture
React UI → Express REST API → MongoDB

- `client/src`: screens and API helper
- `server/models.js`: data models
- `server/auth.js`: register, login, token check
- `server/applications.js`: application routes
- `server/validate.js`: input checks

## Setup and run
Requires Node 20.6+ and a MongoDB Atlas connection string.

1. `cd server && npm install`
2. Copy `.env.example` to `.env` and set `PORT`, `MONGO_URI`, `JWT_SECRET`
3. `npm start`
4. In a second terminal: `cd client && npm install && npm run dev`
5. Open http://localhost:5173

## API
| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Log in |
| GET | /api/applications | List, search, filter |
| GET | /api/applications/stats | Status counts |
| POST | /api/applications | Add |
| PUT | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |

## Testing
`cd server && npm test` runs the validation unit tests.

Manual checks: TODO (list what you tested and the results)

## Screenshots
TODO: add login, list, filter and edit screenshots

## AI development experience
The first version of this project was generated with Claude. TODO: describe how you then used Code0.

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| TODO | | | |
| TODO | | | |
| TODO | | | |

## Known limitations
- Login token is stored in localStorage
- No rate limiting, pagination or password reset
- Automated tests cover validation only