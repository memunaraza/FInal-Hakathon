# Hackathon Starter (MERN) - Secure Auth Backend

## Run
cd server
cp .env.example .env     # then set the two JWT secrets to long random strings
npm install
npm run dev

## Endpoints
POST /api/auth/signup    {name, email, password}
POST /api/auth/login     {email, password}
POST /api/auth/refresh   (uses httpOnly cookie)
POST /api/auth/logout
GET  /api/auth/me        (Bearer accessToken)
GET  /api/admin/users    (admin only)

## Make an admin (in mongosh)
db.users.updateOne({email:"you@mail.com"},{$set:{role:"admin"}})
