# Real-Estate-Website

🏠 HomeFinder – Real Estate Portal (MERN)

A full-stack real estate portal where users can browse and search property listings, and an admin can manage them.

Tech Stack: React (Vite) · Node.js · Express · MongoDB (Atlas) · JWT Authentication

📁 Project Structure
HomeFinder/                  <- root folder (this is your GitHub repository)
│
├── backend/                 <- Node + Express + MongoDB API
│   ├── server.js            <- entry point of the backend
│   ├── package.json
│   ├── .env.example         <- sample environment variables
│   ├── .env                 <- your real secrets (NOT uploaded to GitHub)
│   ├── models/              <- MongoDB schemas (User, Property, ...)
│   ├── routes/              <- API routes
│   ├── controllers/         <- route logic
│   ├── middleware/          <- JWT auth, error handling
│   └── seed.js              <- creates the admin user / sample data
│
├── frontend/                <- React (Vite) user interface
│   ├── index.html
│   ├── package.json
│   ├── .env.example         <- sample environment variables
│   ├── .env                 <- your real values (NOT uploaded to GitHub)
│   ├── public/
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── components/
│       ├── pages/
│       └── ...
│
├── .gitignore               <- tells Git which files to ignore
└── README.md                <- this file

Folder names inside backend/ and frontend/src/ may differ slightly in your project. The important part is the two main folders: backend and frontend.

⚙️ Prerequisites

Install these first:

Node.js (v18 or newer)
Git
A free MongoDB Atlas account
A GitHub account
🚀 Run Locally
1. Clone the repository
bash
git clone https://github.com/<your-username>/HomeFinder.git
cd HomeFinder
2. Setup the Backend
bash
cd backend
cp .env.example .env

Open backend/.env and fill in the values:

env
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=any_long_random_secret
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password

Then install, seed and start:

bash
npm install
npm run seed      # creates the admin user (run once)
npm run dev       # starts the backend server
3. Setup the Frontend (open a new terminal)
bash
cd frontend
cp .env.example .env

Open frontend/.env:

env
VITE_API_URL=http://localhost:5000/api

Then:

bash
npm install
npm run dev

Open http://localhost:5173 in your browser.

4. Admin Login

Use the ADMIN_EMAIL and ADMIN_PASSWORD that you set in backend/.env.

📤 How to Upload This Project to GitHub
Step 1: Create the folder structure
bash
mkdir HomeFinder
cd HomeFinder
mkdir backend frontend

Now copy your project files:

Put all backend code inside the backend folder.
Put all frontend code inside the frontend folder.
Put README.md and .gitignore in the root HomeFinder folder (not inside backend or frontend).

⚠️ The file named _gitignore must be renamed to .gitignore (with a dot at the start). On Windows you can rename it with: ren _gitignore .gitignore

Step 2: Make sure secrets are not uploaded

Your .gitignore must contain at least:

node_modules/
.env
dist/

Only .env.example files should be uploaded, never .env.

Step 3: Create a new repository on GitHub
Go to github.com/new
Repository name: HomeFinder
Choose Public or Private
Do not tick "Add README" or ".gitignore" (you already have them)
Click Create repository
Step 4: Push your code

Run these commands inside the root HomeFinder folder:

bash
git init
git add .
git commit -m "Initial commit: HomeFinder MERN project"
git branch -M main
git remote add origin https://github.com/<your-username>/HomeFinder.git
git push -u origin main

Replace <your-username> with your GitHub username. If GitHub asks for a password, use a Personal Access Token (GitHub → Settings → Developer settings → Personal access tokens).

Step 5: Update the project later
bash
git add .
git commit -m "Describe your change"
git push
🌐 Deploy Online (Free)
Database: MongoDB Atlas
Create a free cluster.
Database Access → create a database user.
Network Access → allow 0.0.0.0/0.
Copy the connection string into MONGO_URI.
Backend: Render.com
New → Web Service → connect your GitHub repo.
Settings:
Root Directory: backend
Build Command: npm install
Start Command: node server.js
Environment variables:
Variable	Value
MONGO_URI	your Atlas connection string
JWT_SECRET	a long random secret
CLIENT_URL	your frontend (Vercel) URL
ADMIN_EMAIL	admin email
ADMIN_PASSWORD	admin password
After the first deploy, open the Render Shell and run npm run seed once.
Frontend: Vercel.com
Import your GitHub repo.
Settings:
Root Directory: frontend
Framework Preset: Vite
Environment variable:
VITE_API_URL=https://<your-render-app>.onrender.com/api
Deploy.

After the frontend is deployed, copy its URL into CLIENT_URL on Render and redeploy the backend (this fixes CORS errors).

🛠️ Troubleshooting
Problem	Solution
MongoNetworkError	Check Atlas Network Access (0.0.0.0/0) and your MONGO_URI
CORS error in browser	Make sure CLIENT_URL on the backend matches the frontend URL exactly
Frontend can't reach API	Check VITE_API_URL and restart npm run dev after changing .env
Admin login fails	Run npm run seed again and check ADMIN_EMAIL / ADMIN_PASSWORD
Render app is slow at first	Free tier sleeps after inactivity; the first request takes about 30–60 seconds
👤 Author

Prasad Shinde B.E. Computer Engineering, University of Mumbai
