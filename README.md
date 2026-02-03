note : you need https://github.com/Grizz1e/general-election-2082-candidates to fetch the data

# Nepal Election 2082 - Web Application

A comprehensive web application for Nepal's General Election 2082 (House of Representatives) featuring:
- **Popularity Voting**: Like/dislike candidates to gauge public opinion
- **Live Results**: Real-time election vote counting and results
- **Interactive Map**: Clickable Nepal map with 7 provinces
- **Admin Panel**: Manage and update election results

## Features

### 1. Popularity Section
- Browse all 2000+ candidates with photos
- Vote (like/dislike) with 24-hour IP-based limit
- Filter by province, district, and party
- Top candidates leaderboard

### 2. Live Election Results
- Real-time vote counts by constituency
- Province-wise filtering with interactive map
- Party standings and seat distribution
- Winner announcements with status indicators

### 3. Interactive Nepal Map
- SVG-based map with all 7 provinces
- Click to filter by province
- Color-coded by winning party
- Hover tooltips with province info

### 4. Admin Dashboard
- Secure login with JWT authentication
- Update vote counts for each candidate
- Bulk update functionality
- Export candidate data

## Tech Stack

**Backend:**
- Node.js + Express
- SQLite database
- JWT authentication
- RESTful API

**Frontend:**
- React + TypeScript
- Vite build tool
- Tailwind CSS
- Recharts for data visualization
- React Router

## Project Structure

```
nepalelection-app/
├── backend/
│   ├── server.js           # Express server
│   ├── database.db         # SQLite database
│   ├── package.json
│   └── import-data.js      # Data import script
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Utility functions
│   │   ├── api.ts          # API client
│   │   ├── App.tsx         # Main app
│   │   └── main.tsx        # Entry point
│   ├── package.json
│   ├── vite.config.ts
│   └── index.html
└── README.md
```

## Setup Instructions

### 1. Install Dependencies

```bash
# Backend
cd nepalelection-app/backend
npm install

# Frontend (in a new terminal)
cd nepalelection-app/frontend
npm install
```

### 2. Import Candidate Data

```bash
cd nepalelection-app/backend
node import-data.js
```

This will import all candidates from the JSON files into the SQLite database.

### 3. Start the Backend Server

```bash
cd nepalelection-app/backend
npm start
# or for development with auto-reload:
npm run dev
```

Server will run on http://localhost:3001

### 4. Start the Frontend Development Server

```bash
cd nepalelection-app/frontend
npm run dev
```

Frontend will run on http://localhost:5173

### 5. Access the Application

- Main site: http://localhost:5173
- Admin panel: http://localhost:5173/admin
  - Default credentials: `admin` / `admin123`

## API Endpoints

### Public Endpoints
- `GET /api/candidates` - List all candidates (with filters)
- `GET /api/candidates/:id` - Get single candidate
- `POST /api/candidates/:id/vote` - Vote on candidate (like/dislike)
- `GET /api/results` - Get election results
- `GET /api/stats` - Get statistics

### Admin Endpoints (Requires JWT)
- `POST /api/admin/login` - Login
- `POST /api/admin/results` - Update single result
- `POST /api/admin/results/bulk` - Bulk update results
- `POST /api/admin/import-candidates` - Import candidates

## Database Schema

**candidates**: Candidate information
**popularity_votes**: Like/dislike votes with IP tracking
**election_results**: Live vote counts and status
**admins**: Admin user accounts

## Production Deployment

### Option 1: Build and Deploy

```bash
# Build frontend
cd frontend
npm run build

# The build folder contains static files
# Serve with any static server or copy to backend/public
```

### Option 2: Environment Variables

Create `.env` files:

**Backend (.env)**
```
PORT=3001
JWT_SECRET=your-secret-key
```

**Frontend (.env)**
```
VITE_API_URL=http://your-api-domain.com
```

## Customization

### Adding Party Colors
Edit `frontend/src/utils/index.ts` - `getPartyColor()` function:

```typescript
const colors: Record<string, string> = {
  'Your Party Name': '#HEXCOLOR',
  // ...
};
```

### Modifying Vote Limits
Edit `backend/server.js` - change the time limit in the vote check query.

## Data Source

Candidate data and photos from: https://result.election.gov.np

## License

This project is for educational and informational purposes related to Nepal's democratic process.

## Support

For issues or questions, please check the Election Commission website for official results.
