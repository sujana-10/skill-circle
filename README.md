# Skill Circle

A time-credit skill exchange platform. One hour of help equals one credit,
whatever the skill. Members earn credits by teaching and spend them to learn,
so knowledge and time, not money, are the currency.

## Features

- **Accounts and roles**: registration and login with JWT, roles for members
  and administrators
- **Skills**: offer, edit and remove skills; browse by category and search by
  title
- **Sessions**: request, accept, decline and cancel sessions for 1 to 4 hours
- **Credit safety**: credits are reserved when a provider accepts and move
  only after both people confirm the session happened
- **Business rules**: nobody can spend more credits than they have available,
  and a provider cannot have two overlapping accepted sessions
- **Ledger**: every credit movement is recorded and shown in a credit history
- **Reviews**: 1 to 5 star ratings and comments after completed sessions;
  ratings appear on skill cards
- **Disputes**: either person can report a problem; an administrator refunds
  the learner or pays the provider
- **Smart matching**: recommended skills ranked from learning interests,
  mutual interests, shared free time and ratings

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, plain CSS |
| Backend | Java 21, Spring Boot, Spring Security |
| Persistence | Hibernate (JPA), MySQL |
| Authentication | JSON Web Tokens (JWT), BCrypt password hashing |
| Testing | JUnit 5, Mockito, AssertJ |

## Project structure

```
SkillCircle
├── backend
│   └── src/main/java/com/skillcircle/backend
│       ├── config        security, CORS, data seeding
│       ├── controller    REST endpoints
│       ├── dto           request and response objects
│       ├── entity        JPA entities
│       ├── enums         status and type enums
│       ├── exception     global error handling
│       ├── repository    Spring Data JPA repositories
│       ├── security      JWT service and filter
│       └── service       business rules
└── frontend
    └── src
        ├── api           fetch helper that adds the JWT
        ├── components    Navbar, SkillCard, ProtectedRoute, CreditBox
        ├── context       AuthContext (logged-in user)
        └── pages         Login, Browse, Sessions, Credits, Admin, ...
```

## Run it locally

Requirements: JDK 21, Node.js, MySQL.

1. Create the database:
   ```sql
   CREATE DATABASE skillcircle;
   ```
2. Open `backend/src/main/resources/application.properties` and set:
   - `spring.datasource.url` (host, port and database)
   - `spring.datasource.username` and `spring.datasource.password`
   - `jwt.secret` (any random text of at least 32 characters)
3. Start the backend by running `BackendApplication` in your IDE, or from the
   `backend` folder:
   ```
   mvnw.cmd spring-boot:run
   ```
   It runs on `http://localhost:8080`. Tables and the starter categories are
   created automatically on first start.
4. Start the frontend:
   ```
   cd frontend
   npm install
   npm run dev
   ```
   It runs on `http://localhost:5173`.
5. Create an administrator: register an account, then run
   ```sql
   UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@example.com';
   ```
   and log in again. An administrator cannot resolve disputes in their own
   sessions, so use a separate account for that.
   After the first administrator, more can be added or removed from the Users tab on the profile page.

## Run the tests

From the `backend` folder:

```
mvnw.cmd test -Dtest=CreditServiceTest
```

The tests cover the welcome bonus, reserving credits, blocking overspending,
releasing credits and settling a session.

## How credits work

- Every new member receives 5 credits.
- Available credits = total balance minus reserved credits.
- A provider accepting a session reserves the learner's credits.
- Cancelling before the start releases the reservation.
- When both people confirm, the credits are transferred and the session is
  completed.
- If someone reports a problem, the credits stay reserved until an
  administrator decides.
- Every step is written to the ledger, so a user's balance always matches
  their transaction history.
- Reserving and settling run inside database transactions with row locks, so
  two requests at the same moment cannot spend the same credits twice.

## How matching works

Each recommendation gets a score out of 100:

| Points | Reason |
|---|---|
| 35 | The skill is in a category the member wants to learn |
| 15 | The provider wants to learn a category the member offers |
| up to 25 | Shared free time slots (day plus morning, afternoon or evening) |
| up to 25 | The provider's average rating (10 points if there are no reviews yet) |

Members set their interests and free time on the preferences page. The
"For you" page lists the top matches and the reasons behind each score.

## API overview

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Categories | `GET /api/categories` |
| Skills | `GET /api/skills`, `GET /api/skills/{id}`, `GET /api/skills/mine`, `POST /api/skills`, `PUT /api/skills/{id}`, `DELETE /api/skills/{id}` |
| Sessions | `POST /api/sessions`, `GET /api/sessions/outgoing`, `GET /api/sessions/incoming`, `POST /api/sessions/{id}/accept`, `decline`, `cancel`, `confirm` |
| Credits | `GET /api/credits`, `GET /api/credits/transactions` |
| Reviews | `POST /api/reviews`, `GET /api/reviews/skill/{id}`, `GET /api/reviews/reviewed-sessions` |
| Disputes | `POST /api/disputes`, `GET /api/disputes/mine` |
| Admin | `GET /api/admin/disputes`, `POST /api/admin/disputes/{id}/resolve`, `GET /api/admin/users`, `POST /api/admin/users/{id}/admin`, `DELETE /api/admin/users/{id}/admin` |
| Matching | `GET /api/matching/profile`, `PUT /api/matching/profile`, `GET /api/matching/recommendations` |

All endpoints except registration, login, health, categories and the skill
list require a JWT in the `Authorization: Bearer <token>` header. Admin
endpoints also require the `ADMIN` role.

## Known limitations

- Availability is a weekly grid, not exact times.
- Overlap checking covers providers only, not learners.
- No email notifications.
- Recommendations are scored in application code, which is fine for a small
  number of skills but would move into database queries at larger scale.
