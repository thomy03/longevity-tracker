import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DATA_DIR = join(ROOT, 'data');
const PHOTOS_DIR = join(DATA_DIR, 'photos');
const DIST_DIR = join(ROOT, 'dist');

// Ensure directories exist
if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
if (!existsSync(PHOTOS_DIR)) mkdirSync(PHOTOS_DIR, { recursive: true });

// ── Database ──
const db = new Database(join(DATA_DIR, 'longevity.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    data TEXT NOT NULL DEFAULT '{}',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS supplements (
    id TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    name TEXT NOT NULL,
    phase INTEGER DEFAULT 1,
    dosage TEXT,
    timing TEXT,
    cost_month REAL DEFAULT 0,
    days_supply INTEGER DEFAULT 30,
    days_left INTEGER DEFAULT 30,
    reorder_at INTEGER DEFAULT 7,
    url TEXT,
    notes TEXT,
    active INTEGER DEFAULT 1,
    FOREIGN KEY (profile_id) REFERENCES profiles(id)
  );

  CREATE TABLE IF NOT EXISTS weights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id TEXT NOT NULL,
    date TEXT NOT NULL,
    value REAL NOT NULL,
    FOREIGN KEY (profile_id) REFERENCES profiles(id)
  );

  CREATE TABLE IF NOT EXISTS blood_work (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id TEXT NOT NULL,
    marker_id TEXT NOT NULL,
    date TEXT NOT NULL,
    value REAL NOT NULL,
    FOREIGN KEY (profile_id) REFERENCES profiles(id)
  );

  CREATE TABLE IF NOT EXISTS trainings (
    id TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    date TEXT NOT NULL,
    template TEXT,
    name TEXT NOT NULL,
    type TEXT,
    duration INTEGER,
    notes TEXT,
    feeling INTEGER DEFAULT 3,
    exercises TEXT DEFAULT '[]',
    FOREIGN KEY (profile_id) REFERENCES profiles(id)
  );

  CREATE TABLE IF NOT EXISTS pullups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id TEXT NOT NULL,
    date TEXT NOT NULL,
    max_reps INTEGER NOT NULL,
    FOREIGN KEY (profile_id) REFERENCES profiles(id)
  );

  CREATE TABLE IF NOT EXISTS measurements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id TEXT NOT NULL,
    date TEXT NOT NULL,
    waist REAL,
    hips REAL,
    thigh REAL,
    arm REAL,
    FOREIGN KEY (profile_id) REFERENCES profiles(id)
  );

  CREATE TABLE IF NOT EXISTS photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id TEXT NOT NULL,
    date TEXT NOT NULL,
    type TEXT DEFAULT 'progress',
    filename TEXT NOT NULL,
    notes TEXT,
    FOREIGN KEY (profile_id) REFERENCES profiles(id)
  );
`);

// Seed default profiles if empty
const profileCount = db.prepare('SELECT COUNT(*) as c FROM profiles').get().c;
if (profileCount === 0) {
  const insertProfile = db.prepare('INSERT INTO profiles (id, name, data) VALUES (?, ?, ?)');
  insertProfile.run('thomas', 'Thomas', JSON.stringify({
    age: 40, weight: 85, height: 170, targetWeight: [75, 78],
    diet: 'Pesco-végétarien', fasting: '16:8 (12h-20h)',
    conditions: ['TDAH', 'Hypertension tendancielle'],
    goals: ['Longévité', 'Baisse tension', 'Progression tractions', 'Perte de gras'],
  }));
  insertProfile.run('iana', 'Iana', JSON.stringify({
    conditions: ['Césarienne (7 mois)', 'Cholécystectomie (récente)'],
    goals: ['Reprise Step niveau 3', 'Rééducation abdominale', 'Récupération post-op'],
    stepStartDate: new Date().toISOString().split('T')[0],
  }));

  // Seed Thomas supplements
  const insertSupp = db.prepare('INSERT INTO supplements (id, profile_id, name, phase, dosage, timing, cost_month, days_supply, days_left, reorder_at, url, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const thomasSupps = [
    ['d3k2', 'thomas', 'Vitamine D3+K2', 1, '5000 UI + 100µg', 'midi', 5, 90, 90, 14, 'https://www.iherb.com', 'Avec repas gras'],
    ['omega3', 'thomas', 'Oméga-3 EPA/DHA', 1, '2-3g', 'midi', 14, 60, 60, 10, 'https://www.iherb.com', 'California Gold Nutrition'],
    ['mag', 'thomas', 'Magnésium Bisglycinate', 1, '400mg', 'coucher', 5, 90, 90, 14, 'https://www.iherb.com', 'NOW Foods, 30 min avant zinc'],
    ['creatine', 'thomas', 'Créatine Monohydrate', 1, '5g', 'matin', 6, 120, 120, 14, 'https://www.iherb.com', 'Compatible jeûne'],
    ['zinc', 'thomas', 'Zinc Bisglycinate', 1, '25mg', 'coucher', 3, 90, 90, 14, 'https://www.iherb.com', '30 min après magnésium'],
    ['protein', 'thomas', 'Protéines Pois+Riz', 1, '25-30g', 'après-midi', 25, 30, 30, 7, 'https://www.iherb.com', 'Shake 16h'],
    ['nmn', 'thomas', 'NMN Sublingual', 2, '500mg', 'matin', 35, 30, 30, 7, 'https://donotage.org', '60 sec sous la langue, à jeun'],
    ['coq10', 'thomas', 'CoQ10 Ubiquinol', 2, '100mg', 'midi', 10, 60, 60, 10, 'https://www.iherb.com', 'Jarrow Formulas'],
    ['ashwa', 'thomas', 'Ashwagandha KSM-66', 2, '600mg', 'dîner', 8, 60, 60, 10, 'https://www.iherb.com', 'Cycles 8 sem ON / 2 OFF'],
    ['lion', 'thomas', 'Lion\'s Mane', 2, '1000mg', 'après-midi', 14, 30, 30, 7, 'https://www.iherb.com', 'Real Mushrooms'],
    ['taurine', 'thomas', 'Taurine', 2, '2g', 'matin', 3, 90, 90, 14, 'https://www.iherb.com', 'Poudre, avec créatine'],
  ];
  for (const s of thomasSupps) insertSupp.run(...s);

  // Seed initial weight
  const today = new Date().toISOString().split('T')[0];
  db.prepare('INSERT INTO weights (profile_id, date, value) VALUES (?, ?, ?)').run('thomas', today, 85);
  db.prepare('INSERT INTO pullups (profile_id, date, max_reps) VALUES (?, ?, ?)').run('thomas', today, 4);

  console.log('✅ Base de données initialisée avec les profils Thomas et Iana');
}

// ── Express App ──
const app = express();
app.use(cors());
app.use(express.json());

// Photo upload config
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, PHOTOS_DIR),
    filename: (req, file, cb) => {
      const ext = file.originalname.split('.').pop();
      cb(null, `${req.params.profileId}_${Date.now()}.${ext}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 Mo max
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Seules les images sont acceptées'));
  },
});

// ── API Routes ──

// Profiles
app.get('/api/profiles', (req, res) => {
  const profiles = db.prepare('SELECT * FROM profiles').all();
  res.json(profiles.map(p => ({ ...p, data: JSON.parse(p.data) })));
});

app.get('/api/profiles/:id', (req, res) => {
  const p = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.params.id);
  if (!p) return res.status(404).json({ error: 'Profil non trouvé' });
  res.json({ ...p, data: JSON.parse(p.data) });
});

app.put('/api/profiles/:id', (req, res) => {
  const { data } = req.body;
  db.prepare('UPDATE profiles SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(JSON.stringify(data), req.params.id);
  res.json({ ok: true });
});

// Supplements
app.get('/api/supplements/:profileId', (req, res) => {
  const supps = db.prepare('SELECT * FROM supplements WHERE profile_id = ? AND active = 1 ORDER BY phase, name').all(req.params.profileId);
  res.json(supps);
});

app.post('/api/supplements/:profileId', (req, res) => {
  const { id, name, phase, dosage, timing, cost_month, days_supply, days_left, reorder_at, url, notes } = req.body;
  const suppId = id || `custom_${Date.now()}`;
  db.prepare('INSERT INTO supplements (id, profile_id, name, phase, dosage, timing, cost_month, days_supply, days_left, reorder_at, url, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(suppId, req.params.profileId, name, phase || 1, dosage, timing, cost_month || 0, days_supply || 30, days_left || 30, reorder_at || 7, url, notes);
  res.json({ id: suppId });
});

app.put('/api/supplements/:id', (req, res) => {
  const fields = req.body;
  const sets = Object.keys(fields).map(k => `${k} = ?`).join(', ');
  const vals = Object.values(fields);
  db.prepare(`UPDATE supplements SET ${sets} WHERE id = ?`).run(...vals, req.params.id);
  res.json({ ok: true });
});

app.delete('/api/supplements/:id', (req, res) => {
  db.prepare('UPDATE supplements SET active = 0 WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Decrement supplement days (daily use)
app.post('/api/supplements/:id/take', (req, res) => {
  db.prepare('UPDATE supplements SET days_left = MAX(0, days_left - 1) WHERE id = ?').run(req.params.id);
  const s = db.prepare('SELECT * FROM supplements WHERE id = ?').get(req.params.id);
  res.json(s);
});

// Restock supplement
app.post('/api/supplements/:id/restock', (req, res) => {
  db.prepare('UPDATE supplements SET days_left = days_supply WHERE id = ?').run(req.params.id);
  const s = db.prepare('SELECT * FROM supplements WHERE id = ?').get(req.params.id);
  res.json(s);
});

// Weights
app.get('/api/weights/:profileId', (req, res) => {
  const w = db.prepare('SELECT * FROM weights WHERE profile_id = ? ORDER BY date ASC').all(req.params.profileId);
  res.json(w);
});

app.post('/api/weights/:profileId', (req, res) => {
  const { date, value } = req.body;
  const r = db.prepare('INSERT INTO weights (profile_id, date, value) VALUES (?, ?, ?)').run(req.params.profileId, date, value);
  res.json({ id: r.lastInsertRowid });
});

// Blood work
app.get('/api/blood/:profileId', (req, res) => {
  const b = db.prepare('SELECT * FROM blood_work WHERE profile_id = ? ORDER BY date ASC').all(req.params.profileId);
  res.json(b);
});

app.post('/api/blood/:profileId', (req, res) => {
  const { marker_id, date, value } = req.body;
  const r = db.prepare('INSERT INTO blood_work (profile_id, marker_id, date, value) VALUES (?, ?, ?, ?)').run(req.params.profileId, marker_id, date, value);
  res.json({ id: r.lastInsertRowid });
});

// Trainings
app.get('/api/trainings/:profileId', (req, res) => {
  const t = db.prepare('SELECT * FROM trainings WHERE profile_id = ? ORDER BY date DESC LIMIT 100').all(req.params.profileId);
  res.json(t.map(x => ({ ...x, exercises: JSON.parse(x.exercises || '[]') })));
});

app.post('/api/trainings/:profileId', (req, res) => {
  const { id, date, template, name, type, duration, notes, feeling, exercises } = req.body;
  const tid = id || `t_${Date.now()}`;
  db.prepare('INSERT INTO trainings (id, profile_id, date, template, name, type, duration, notes, feeling, exercises) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(tid, req.params.profileId, date, template, name, type, duration, notes, feeling, JSON.stringify(exercises || []));
  res.json({ id: tid });
});

// Pullups
app.get('/api/pullups/:profileId', (req, res) => {
  const p = db.prepare('SELECT * FROM pullups WHERE profile_id = ? ORDER BY date ASC').all(req.params.profileId);
  res.json(p);
});

app.post('/api/pullups/:profileId', (req, res) => {
  const { date, max_reps } = req.body;
  const r = db.prepare('INSERT INTO pullups (profile_id, date, max_reps) VALUES (?, ?, ?)').run(req.params.profileId, date, max_reps);
  res.json({ id: r.lastInsertRowid });
});

// Measurements
app.get('/api/measurements/:profileId', (req, res) => {
  const m = db.prepare('SELECT * FROM measurements WHERE profile_id = ? ORDER BY date ASC').all(req.params.profileId);
  res.json(m);
});

app.post('/api/measurements/:profileId', (req, res) => {
  const { date, waist, hips, thigh, arm } = req.body;
  const r = db.prepare('INSERT INTO measurements (profile_id, date, waist, hips, thigh, arm) VALUES (?, ?, ?, ?, ?, ?)')
    .run(req.params.profileId, date, waist, hips, thigh, arm);
  res.json({ id: r.lastInsertRowid });
});

// Photos
app.get('/api/photos/:profileId', (req, res) => {
  const p = db.prepare('SELECT * FROM photos WHERE profile_id = ? ORDER BY date DESC').all(req.params.profileId);
  res.json(p);
});

app.post('/api/photos/:profileId', upload.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Aucune image' });
  const { date, type, notes } = req.body;
  const r = db.prepare('INSERT INTO photos (profile_id, date, type, filename, notes) VALUES (?, ?, ?, ?, ?)')
    .run(req.params.profileId, date || new Date().toISOString().split('T')[0], type || 'progress', req.file.filename, notes);
  res.json({ id: r.lastInsertRowid, filename: req.file.filename });
});

// Serve photos
app.use('/photos', express.static(PHOTOS_DIR));

// ── Serve React build ──
if (existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(join(DIST_DIR, 'index.html'));
    }
  });
}

// ── Start ──
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🧬 Longevity Tracker lancé !`);
  console.log(`   Local:   http://localhost:${PORT}`);
  console.log(`   Réseau:  http://<IP_DU_PI>:${PORT}`);
  console.log(`   Base:    ${join(DATA_DIR, 'longevity.db')}`);
  console.log(`   Photos:  ${PHOTOS_DIR}\n`);
});
