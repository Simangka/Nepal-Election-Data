const express = require('express');
const cors = require('cors');
const compression = require('compression');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = 'nepalelection-secret-key-2024';

// Middleware
app.use(cors());
app.use(compression()); // Enable gzip compression
app.use(express.json());
app.use(express.static('public', {
  maxAge: '1d', // Cache static assets for 1 day
  etag: true,
  lastModified: true
}));

// Cache middleware for API responses
const cacheMiddleware = (duration = 300) => { // default 5 minutes
  const cache = new Map();
  
  return (req, res, next) => {
    const key = req.originalUrl || req.url;
    const cached = cache.get(key);
    
    if (cached && Date.now() - cached.timestamp < duration * 1000) {
      res.set('X-Cache', 'HIT');
      return res.json(cached.data);
    }
    
    res.sendResponse = res.json;
    res.json = (body) => {
      cache.set(key, { data: body, timestamp: Date.now() });
      res.set('X-Cache', 'MISS');
      res.set('Cache-Control', `public, max-age=${duration}`);
      return res.sendResponse(body);
    };
    
    next();
  };
};

// Database setup
const db = new sqlite3.Database('./database.db');

// Initialize database tables
db.serialize(() => {
  // Candidates table
  db.run(`CREATE TABLE IF NOT EXISTS candidates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    candidate_id INTEGER UNIQUE,
    name TEXT,
    age INTEGER,
    gender TEXT,
    party TEXT,
    symbol_code INTEGER,
    symbol_name TEXT,
    district TEXT,
    state_id INTEGER,
    state_name TEXT,
    constituency_id INTEGER,
    constituency_name INTEGER,
    total_votes INTEGER DEFAULT 0,
    father_name TEXT,
    spouse_name TEXT,
    qualification TEXT,
    institution TEXT,
    experience TEXT,
    address TEXT,
    photo_path TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Popularity votes table
  db.run(`CREATE TABLE IF NOT EXISTS popularity_votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    candidate_id INTEGER,
    vote_type TEXT CHECK(vote_type IN ('like', 'dislike')),
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (candidate_id) REFERENCES candidates(candidate_id)
  )`);

  // Election results table
  db.run(`CREATE TABLE IF NOT EXISTS election_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    candidate_id INTEGER,
    live_votes INTEGER DEFAULT 0,
    status TEXT CHECK(status IN ('leading', 'won', 'lost', 'counting')),
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (candidate_id) REFERENCES candidates(candidate_id)
  )`);

  // Admin users table
  db.run(`CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password_hash TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Create indexes for better performance
  db.run(`CREATE INDEX IF NOT EXISTS idx_candidates_state ON candidates(state_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_candidates_district ON candidates(district)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_candidates_party ON candidates(party)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_candidates_name ON candidates(name)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_votes_candidate ON popularity_votes(candidate_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_results_candidate ON election_results(candidate_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_votes_ip ON popularity_votes(candidate_id, ip_address)`);

  // Insert default admin
  const defaultPassword = bcrypt.hashSync('admin123', 10);
  db.run(`INSERT OR IGNORE INTO admins (username, password_hash) VALUES ('admin', ?)`, [defaultPassword]);
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.sendStatus(401);
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Routes

// Get all candidates with popularity stats
app.get('/api/candidates', cacheMiddleware(60), (req, res) => { // Cache for 1 minute
  const { state, district, party, search } = req.query;
  let sql = `
    SELECT 
      c.*,
      COUNT(CASE WHEN pv.vote_type = 'like' THEN 1 END) as likes,
      COUNT(CASE WHEN pv.vote_type = 'dislike' THEN 1 END) as dislikes,
      COALESCE(er.live_votes, 0) as live_votes,
      er.status
    FROM candidates c
    LEFT JOIN popularity_votes pv ON c.candidate_id = pv.candidate_id
    LEFT JOIN election_results er ON c.candidate_id = er.candidate_id
    WHERE 1=1
  `;
  const params = [];

  if (state) {
    sql += ` AND c.state_id = ?`;
    params.push(state);
  }
  if (district) {
    sql += ` AND c.district = ?`;
    params.push(district);
  }
  if (party) {
    sql += ` AND c.party LIKE ?`;
    params.push(`%${party}%`);
  }
  if (search) {
    sql += ` AND (c.name LIKE ? OR c.party LIKE ? OR c.district LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  sql += ` GROUP BY c.candidate_id ORDER BY c.state_id, c.district, c.constituency_id`;

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Get single candidate
app.get('/api/candidates/:id', (req, res) => {
  const sql = `
    SELECT 
      c.*,
      COUNT(CASE WHEN pv.vote_type = 'like' THEN 1 END) as likes,
      COUNT(CASE WHEN pv.vote_type = 'dislike' THEN 1 END) as dislikes,
      COALESCE(er.live_votes, 0) as live_votes,
      er.status
    FROM candidates c
    LEFT JOIN popularity_votes pv ON c.candidate_id = pv.candidate_id
    LEFT JOIN election_results er ON c.candidate_id = er.candidate_id
    WHERE c.candidate_id = ?
    GROUP BY c.candidate_id
  `;
  
  db.get(sql, [req.params.id], (err, row) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (!row) return res.status(404).json({ error: 'Candidate not found' });
    res.json(row);
  });
});

// Vote on candidate (popularity)
app.post('/api/candidates/:id/vote', (req, res) => {
  const { vote_type } = req.body;
  const candidateId = req.params.id;
  const ipAddress = req.ip || req.connection.remoteAddress;

  if (!['like', 'dislike'].includes(vote_type)) {
    return res.status(400).json({ error: 'Invalid vote type' });
  }

  // Check if user already voted (by IP in last 24 hours)
  const checkSql = `
    SELECT id FROM popularity_votes 
    WHERE candidate_id = ? AND ip_address = ? 
    AND created_at > datetime('now', '-24 hours')
  `;
  
  db.get(checkSql, [candidateId, ipAddress], (err, row) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (row) {
      return res.status(429).json({ error: 'You have already voted on this candidate in the last 24 hours' });
    }

    // Insert vote
    const insertSql = `INSERT INTO popularity_votes (candidate_id, vote_type, ip_address) VALUES (?, ?, ?)`;
    db.run(insertSql, [candidateId, vote_type, ipAddress], function(err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Database error' });
      }
      
      // Get updated counts
      const countSql = `
        SELECT 
          COUNT(CASE WHEN vote_type = 'like' THEN 1 END) as likes,
          COUNT(CASE WHEN vote_type = 'dislike' THEN 1 END) as dislikes
        FROM popularity_votes 
        WHERE candidate_id = ?
      `;
      
      db.get(countSql, [candidateId], (err, counts) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ error: 'Database error' });
        }
        res.json({ 
          success: true, 
          message: 'Vote recorded successfully',
          likes: counts.likes,
          dislikes: counts.dislikes
        });
      });
    });
  });
});

// Get election results by constituency
app.get('/api/results', cacheMiddleware(30), (req, res) => {
  const { state, district } = req.query;
  let sql = `
    SELECT 
      c.*,
      er.live_votes,
      er.status,
      RANK() OVER (PARTITION BY c.state_id, c.district, c.constituency_id ORDER BY er.live_votes DESC) as rank
    FROM candidates c
    LEFT JOIN election_results er ON c.candidate_id = er.candidate_id
    WHERE 1=1
  `;
  const params = [];

  if (state) {
    sql += ` AND c.state_id = ?`;
    params.push(state);
  }
  if (district) {
    sql += ` AND c.district = ?`;
    params.push(district);
  }

  sql += ` ORDER BY c.state_id, c.district, c.constituency_id, er.live_votes DESC`;

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Admin login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  
  const sql = `SELECT * FROM admins WHERE username = ?`;
  db.get(sql, [username], (err, user) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ username: user.username }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, username: user.username });
  });
});

// Admin: Update election results
app.post('/api/admin/results', authenticateToken, (req, res) => {
  const { candidate_id, live_votes, status } = req.body;
  
  if (!candidate_id || live_votes === undefined) {
    return res.status(400).json({ error: 'candidate_id and live_votes are required' });
  }

  const sql = `
    INSERT INTO election_results (candidate_id, live_votes, status, updated_at)
    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(candidate_id) DO UPDATE SET
    live_votes = excluded.live_votes,
    status = excluded.status,
    updated_at = CURRENT_TIMESTAMP
  `;

  db.run(sql, [candidate_id, live_votes, status || 'counting'], function(err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ success: true, message: 'Results updated successfully' });
  });
});

// Admin: Bulk update results
app.post('/api/admin/results/bulk', authenticateToken, (req, res) => {
  const { results } = req.body;
  
  if (!Array.isArray(results)) {
    return res.status(400).json({ error: 'results array is required' });
  }

  const stmt = db.prepare(`
    INSERT INTO election_results (candidate_id, live_votes, status, updated_at)
    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(candidate_id) DO UPDATE SET
    live_votes = excluded.live_votes,
    status = excluded.status,
    updated_at = CURRENT_TIMESTAMP
  `);

  db.serialize(() => {
    results.forEach(result => {
      stmt.run(result.candidate_id, result.live_votes, result.status || 'counting');
    });
    stmt.finalize();
  });

  res.json({ success: true, message: `${results.length} results updated` });
});

// Admin: Import candidates from JSON
app.post('/api/admin/import-candidates', authenticateToken, (req, res) => {
  const { candidates } = req.body;
  
  if (!Array.isArray(candidates)) {
    return res.status(400).json({ error: 'candidates array is required' });
  }

  const stmt = db.prepare(`
    INSERT OR REPLACE INTO candidates (
      candidate_id, name, age, gender, party, symbol_code, symbol_name,
      district, state_id, state_name, constituency_id, constituency_name,
      father_name, spouse_name, qualification, institution, experience, address,
      photo_path
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.serialize(() => {
    candidates.forEach(c => {
      stmt.run(
        c.CandidateID,
        c.CandidateName,
        c.AGE_YR,
        c.Gender,
        c.PoliticalPartyName,
        c.SYMBOLCODE,
        c.SymbolName,
        c.DistrictName,
        c.STATE_ID,
        c.StateName,
        c.SCConstID,
        c.ConstName,
        c.FATHER_NAME,
        c.SPOUCE_NAME,
        c.QUALIFICATION,
        c.NAMEOFINST,
        c.EXPERIENCE,
        c.ADDRESS,
        c.photo_path || null
      );
    });
    stmt.finalize();
  });

  res.json({ success: true, message: `${candidates.length} candidates imported` });
});

// Get statistics
app.get('/api/stats', cacheMiddleware(300), (req, res) => {
  const queries = {
    totalCandidates: `SELECT COUNT(*) as count FROM candidates`,
    totalVotes: `SELECT COUNT(*) as count FROM popularity_votes`,
    totalLikes: `SELECT COUNT(*) as count FROM popularity_votes WHERE vote_type = 'like'`,
    totalDislikes: `SELECT COUNT(*) as count FROM popularity_votes WHERE vote_type = 'dislike'`,
    states: `SELECT state_id, state_name, COUNT(*) as count FROM candidates GROUP BY state_id`,
    parties: `SELECT party, COUNT(*) as count FROM candidates GROUP BY party`,
    topCandidates: `
      SELECT c.*, 
        COUNT(CASE WHEN pv.vote_type = 'like' THEN 1 END) as likes,
        COUNT(CASE WHEN pv.vote_type = 'dislike' THEN 1 END) as dislikes
      FROM candidates c
      LEFT JOIN popularity_votes pv ON c.candidate_id = pv.candidate_id
      GROUP BY c.candidate_id
      ORDER BY likes DESC
      LIMIT 10
    `
  };

  const stats = {};
  let completed = 0;
  const total = Object.keys(queries).length;

  Object.entries(queries).forEach(([key, sql]) => {
    db.all(sql, [], (err, rows) => {
      if (err) {
        console.error(err);
        stats[key] = { error: err.message };
      } else {
        stats[key] = rows;
      }
      completed++;
      if (completed === total) {
        res.json(stats);
      }
    });
  });
});

// Serve candidate photos
app.use('/media', express.static(path.join(__dirname, '../../general-election-2082-candidates/media')));

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
