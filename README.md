# Launch Deck — Intern Project Showcase Platform

A full-stack platform where interns can showcase their projects to potential employers: upload
projects with images, descriptions, and tags, then generate a shareable link for easy presentation.

**Stack:** React (frontend) · Node/Express (backend API) · MongoDB (database) · Multer (image uploads)

```
intern-showcase-platform/
├── backend/            Express API + MongoDB models
│   ├── config/db.js
│   ├── controllers/projectController.js
│   ├── middleware/upload.js
│   ├── models/Project.js
│   ├── routes/projectRoutes.js
│   ├── uploads/         (uploaded project images are stored here)
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/            React portfolio editor + showcase UI
│   ├── public/index.html
│   ├── src/
│   │   ├── api/api.js
│   │   ├── components/  Navbar, ProjectCard, TagInput, ShareModal
│   │   ├── pages/       Home, Editor, ProjectDetail, SharedProject
│   │   ├── App.jsx / App.css
│   │   └── index.js / index.css
│   ├── .env.example
│   └── package.json
└── README.md
```

## Features

- **Portfolio editor** — interns fill in a form (title, name, role, description, tags, GitHub/live
  links) and upload up to 6 project images with drag-and-drop-style selection and live previews.
- **Project manifest (home page)** — a searchable grid of every published project, styled as a
  "boarding pass" ticket with a serial number, tags, and launch date.
- **Shareable links** — every project gets a unique `shareId` (e.g. `/share/aB3xY9kLmZ`) that opens
  a clean, public read-only page — perfect for a resume or an email to a recruiter.
- **Full CRUD** — create, view, edit, and delete projects; deleting a project also removes its
  uploaded image files from disk.
- **Tag-based search** — the manifest can be filtered with a keyword search across title,
  description, and tags (MongoDB text index).

## Prerequisites

- Node.js 18+
- A running MongoDB instance (local `mongod`, or a free MongoDB Atlas cluster)

## 1. Backend setup

```bash
cd backend
cp .env.example .env      # edit MONGO_URI if needed
npm install
npm run dev                # starts on http://localhost:5000 (nodemon)
# or: npm start
```

The API will:
- Connect to MongoDB using `MONGO_URI`
- Serve uploaded images statically from `/uploads`
- Expose the routes below under `/api/projects`

## 2. Frontend setup

Open a second terminal:

```bash
cd frontend
cp .env.example .env       # edit REACT_APP_API_URL if your backend isn't on :5000
npm install
npm start                   # starts on http://localhost:3000
```

The app opens at `http://localhost:3000`.

## API Reference

| Method | Route                          | Description                                   |
|--------|---------------------------------|------------------------------------------------|
| GET    | `/api/projects`                 | List all published projects (`?search=`, `?tag=`) |
| POST   | `/api/projects`                 | Create a project (multipart form, field `images`) |
| GET    | `/api/projects/:id`              | Get one project by its Mongo `_id`             |
| PUT    | `/api/projects/:id`              | Update a project (append/remove images)        |
| DELETE | `/api/projects/:id`              | Delete a project and its image files            |
| GET    | `/api/projects/share/:shareId`   | Public lookup by shareable link ID              |
| GET    | `/api/health`                    | Health check                                    |

### Example: create a project with curl

```bash
curl -X POST http://localhost:5000/api/projects \
  -F "title=Realtime Chat App" \
  -F "internName=Ada Lovelace" \
  -F "role=Frontend Intern" \
  -F "description=A websocket-based chat app built during my summer internship." \
  -F "tags=react" -F "tags=socket.io" \
  -F "githubLink=https://github.com/example/chat-app" \
  -F "images=@./screenshot1.png"
```

## Data model (MongoDB / Mongoose)

```
Project {
  title: String
  internName: String
  role: String
  description: String
  tags: [String]
  images: [{ url: String, filename: String }]
  githubLink: String
  liveLink: String
  shareId: String (unique, generated with nanoid)
  isPublished: Boolean
  createdAt / updatedAt: Date
}
```

## Notes & next steps

- Authentication isn't included — anyone with the app can create/edit/delete projects. For a
  production deployment, add intern accounts (JWT auth) and scope edit/delete to the project owner.
- Images are stored on local disk under `backend/uploads`. For production, swap the storage
  destination in `middleware/upload.js` for a cloud bucket (S3, Cloudinary, etc.).
- The frontend calls the API via the `REACT_APP_API_URL` environment variable, so the two apps can
  be deployed independently (e.g. frontend on Vercel/Netlify, backend on Render/Railway, database on
  MongoDB Atlas).
