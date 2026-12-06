# Final Hackathon (MERN)

## Server
cd server
cp .env.example .env     # set MONGO_URI and two different JWT secrets
npm install              # new packages were added: run this again after updating
npm run dev              # http://localhost:5000

## Client
cd client
cp .env.example .env
npm install
npm run dev              # http://localhost:5173

## Endpoints
Auth
POST /api/auth/signup              {name, email, password}
POST /api/auth/login               {email, password}
POST /api/auth/google              {credential}  (Google ID token)
POST /api/auth/refresh             (httpOnly cookie)
POST /api/auth/logout
GET  /api/auth/me                  (Bearer)
POST /api/auth/verify-email        {token}
POST /api/auth/resend-verification (Bearer)
POST /api/auth/forgot-password     {email}
POST /api/auth/reset-password      {token, password}

Profile (Bearer)
PATCH /api/users/me                {name}
PATCH /api/users/me/password       {currentPassword, newPassword}
POST  /api/users/me/avatar         multipart, field "avatar"

Example CRUD (Bearer, owner-scoped)
GET    /api/items?page=1&limit=10&search=abc&status=done&sort=-createdAt
POST   /api/items                  {title, description?, status?}
GET    /api/items/:id
PATCH  /api/items/:id
DELETE /api/items/:id
POST   /api/items/:id/image        multipart, field "image"

Admin
GET /api/admin/users               (admin only)

## New feature in 10 minutes
1. Copy models/Item.js -> models/Thing.js and change the fields
2. Copy routes/items.js -> routes/things.js, change the Zod schema and the crudFactory options
3. app.use("/api/things", require("./routes/things")) in app.js

## Emails
Without SMTP settings in .env, emails are printed in the server terminal
(copy the token from the link). For real emails use SMTP (e.g. Gmail app password).

## Make an admin (mongosh)
db.users.updateOne({email:"you@mail.com"},{$set:{role:"admin"}})

## Google login
1. Google Cloud Console -> new project -> OAuth consent screen (External) -> Credentials ->
   Create OAuth client ID -> Web application.
2. Authorized JavaScript origins: http://localhost:5173 and your deployed client URL.
3. Copy the Client ID into server/.env (GOOGLE_CLIENT_ID) and client/.env (VITE_GOOGLE_CLIENT_ID).
4. npm install in both folders (new packages), restart both.
