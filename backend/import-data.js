const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DATA_DIR = path.join(__dirname, '../../general-election-2082-candidates/data');
const MEDIA_DIR = path.join(__dirname, '../../general-election-2082-candidates/media');
const DB_PATH = path.join(__dirname, './database.db');

const db = new sqlite3.Database(DB_PATH);

function findCandidateFiles() {
  const candidates = [];
  const statePath = path.join(DATA_DIR, 'state');
  
  if (!fs.existsSync(statePath)) {
    console.error(`State directory not found: ${statePath}`);
    return candidates;
  }
  
  const stateDirs = fs.readdirSync(statePath).filter(d => /^\d+$/.test(d));
  console.log(`Found ${stateDirs.length} state directories`);
  
  for (const stateId of stateDirs) {
    const stateDirPath = path.join(statePath, stateId);
    
    // Read state-level candidates.json
    const stateCandidatesFile = path.join(stateDirPath, 'candidates.json');
    if (fs.existsSync(stateCandidatesFile)) {
      try {
        const data = JSON.parse(fs.readFileSync(stateCandidatesFile, 'utf8'));
        if (Array.isArray(data)) {
          candidates.push(...data);
          console.log(`  State ${stateId}: ${data.length} candidates`);
        }
      } catch (err) {
        console.error(`  Error reading state ${stateId}:`, err.message);
      }
    } else {
      console.log(`  State ${stateId}: No candidates.json found`);
    }
  }
  
  return candidates;
}

function initDatabase() {
  return new Promise((resolve, reject) => {
    console.log('Initializing database schema...\n');
    
    db.serialize(() => {
      // Drop existing tables if they exist
      db.run('DROP TABLE IF EXISTS popularity_votes');
      db.run('DROP TABLE IF EXISTS election_results');
      db.run('DROP TABLE IF EXISTS candidates');
      db.run('DROP TABLE IF EXISTS admins');
      
      // Create candidates table
      db.run(`CREATE TABLE candidates (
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

      // Create popularity votes table
      db.run(`CREATE TABLE popularity_votes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        candidate_id INTEGER,
        vote_type TEXT CHECK(vote_type IN ('like', 'dislike')),
        ip_address TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (candidate_id) REFERENCES candidates(candidate_id)
      )`);

      // Create election results table
      db.run(`CREATE TABLE election_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        candidate_id INTEGER UNIQUE,
        live_votes INTEGER DEFAULT 0,
        status TEXT CHECK(status IN ('leading', 'won', 'lost', 'counting')),
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (candidate_id) REFERENCES candidates(candidate_id)
      )`);

      // Create admin users table
      db.run(`CREATE TABLE admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password_hash TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`, (err) => {
        if (err) {
          reject(err);
        } else {
          // Insert default admin
          const bcrypt = require('bcryptjs');
          const defaultPassword = bcrypt.hashSync('admin123', 10);
          db.run(`INSERT INTO admins (username, password_hash) VALUES ('admin', ?)`, [defaultPassword], (err) => {
            if (err) reject(err);
            else resolve();
          });
        }
      });
    });
  });
}

async function importCandidates() {
  console.log('Starting candidate import...\n');
  
  // Initialize database schema first
  try {
    await initDatabase();
    console.log('Database schema initialized\n');
  } catch (err) {
    console.error('Failed to initialize database:', err);
    db.close();
    return;
  }
  
  const candidates = findCandidateFiles();
  console.log(`\nTotal candidates found: ${candidates.length}`);
  
  if (candidates.length === 0) {
    console.log('No candidates to import');
    db.close();
    return;
  }
  
  // Import candidates in batches
  const batchSize = 100;
  let imported = 0;
  let errors = 0;
  
  console.log(`Importing ${candidates.length} candidates in batches of ${batchSize}...\n`);
  
  for (let i = 0; i < candidates.length; i += batchSize) {
    const batch = candidates.slice(i, i + batchSize);
    
    await new Promise((resolve, reject) => {
      db.serialize(() => {
        const stmt = db.prepare(`
          INSERT OR REPLACE INTO candidates (
            candidate_id, name, age, gender, party, symbol_code, symbol_name,
            district, state_id, state_name, constituency_id, constituency_name,
            father_name, spouse_name, qualification, institution, experience, address,
            photo_path
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        for (const c of batch) {
          try {
            // Check if photo exists
            const photoFile = `${c.CandidateID}.jpg`;
            const photoPath = fs.existsSync(path.join(MEDIA_DIR, photoFile)) ? photoFile : null;
            
            stmt.run([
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
              photoPath
            ], (err) => {
              if (err) {
                console.error(`Error importing candidate ${c.CandidateID}:`, err.message);
                errors++;
              } else {
                imported++;
              }
            });
          } catch (err) {
            console.error(`Error processing candidate ${c.CandidateID}:`, err.message);
            errors++;
          }
        }
        
        stmt.finalize((err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    });
    
    // Progress update every 5 batches
    if ((i / batchSize + 1) % 5 === 0 || i + batchSize >= candidates.length) {
      console.log(`  Progress: ${Math.min(i + batchSize, candidates.length)}/${candidates.length}`);
    }
  }
  
  console.log(`\nImport complete:`);
  console.log(`  Imported: ${imported}`);
  console.log(`  Errors: ${errors}`);
  
  // Verify count
  const finalCount = await new Promise((resolve, reject) => {
    db.get('SELECT COUNT(*) as count FROM candidates', [], (err, row) => {
      if (err) reject(err);
      else resolve(row.count);
    });
  });
  
  console.log(`  Total in database: ${finalCount}`);
  
  db.close();
}

// Run import
importCandidates();
