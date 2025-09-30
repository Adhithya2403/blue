const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'carbon-registry-secret-key';

app.use(cors());
app.use(express.json());

// Database connection
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'password',
  database: 'carbon_registry'
};

// Create connection pool
const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Utility functions
const generateHash = (data) => crypto.createHash('sha256').update(data).digest('hex');
const generateTokenId = () => `0x${crypto.randomBytes(32).toString('hex')}`;
const generateTransactionHash = () => `0x${crypto.randomBytes(32).toString('hex')}`;

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE email = ? AND is_active = TRUE',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];
    // For demo, we'll skip password verification since we're using simple passwords
    // In production, use: const validPassword = await bcrypt.compare(password, user.password_hash);
    
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.role,
        name: user.name 
      }, 
      JWT_SECRET, 
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        wallet_address: user.wallet_address
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, role } = req.body;
    
    // Check if user exists
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);
    const walletAddress = `0x${crypto.randomBytes(20).toString('hex')}`;

    const [result] = await pool.execute(
      'INSERT INTO users (email, password_hash, name, role, wallet_address) VALUES (?, ?, ?, ?, ?)',
      [email, passwordHash, name, role, walletAddress]
    );

    const token = jwt.sign(
      { 
        id: result.insertId, 
        email: email, 
        role: role,
        name: name 
      }, 
      JWT_SECRET, 
      { expiresIn: '24h' }
    );

    res.status(201).json({
      token,
      user: {
        id: result.insertId,
        email,
        name,
        role,
        wallet_address: walletAddress
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Projects Routes
app.get('/api/projects', authenticateToken, async (req, res) => {
  try {
    let query = `
      SELECT p.*, u.name as user_name, u.email as user_email 
      FROM projects p 
      JOIN users u ON p.user_id = u.id 
      WHERE 1=1
    `;
    const params = [];

    // Role-based filtering
    if (req.user.role === 'project_developer') {
      query += ' AND p.user_id = ?';
      params.push(req.user.id);
    } else if (req.user.role === 'verifier') {
      // Verifiers see assigned and unverified projects
      query += ' AND (p.verified = FALSE AND p.rejected = FALSE)';
    }

    query += ' ORDER BY p.created_at DESC';

    const [projects] = await pool.execute(query, params);
    res.json(projects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/projects', authenticateToken, async (req, res) => {
  try {
    const {
      name, project_type, description, state, latitude, longitude,
      area, plantation_date, organization, participants, storage_urls
    } = req.body;

    const data_hash = generateHash(JSON.stringify(req.body) + Date.now());

    const [result] = await pool.execute(
      `INSERT INTO projects (
        user_id, name, project_type, description, state, latitude, longitude,
        area, plantation_date, organization, participants, storage_urls, data_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id, name, project_type, description, state, latitude, longitude,
        area, plantation_date, organization, participants, 
        storage_urls ? JSON.stringify(storage_urls) : null, data_hash
      ]
    );

    // Get the created project
    const [projects] = await pool.execute(
      'SELECT p.*, u.name as user_name FROM projects p JOIN users u ON p.user_id = u.id WHERE p.id = ?',
      [result.insertId]
    );

    res.status(201).json(projects[0]);
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/projects/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { verified, rejected, verified_by } = req.body;

    // Check permissions
    if ((verified || rejected) && req.user.role !== 'admin' && req.user.role !== 'verifier') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    let updateFields = [];
    let params = [];

    if (verified !== undefined) {
      updateFields.push('verified = ?', 'verified_at = NOW()', 'verified_by = ?');
      params.push(verified, req.user.id);
    }

    if (rejected !== undefined) {
      updateFields.push('rejected = ?');
      params.push(rejected);
    }

    params.push(id);

    const [result] = await pool.execute(
      `UPDATE projects SET ${updateFields.join(', ')}, updated_at = NOW() WHERE id = ?`,
      params
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Get updated project
    const [projects] = await pool.execute(
      'SELECT p.*, u.name as user_name FROM projects p JOIN users u ON p.user_id = u.id WHERE p.id = ?',
      [id]
    );

    res.json(projects[0]);
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Carbon Credits Routes
app.get('/api/credits', authenticateToken, async (req, res) => {
  try {
    let query = `
      SELECT cc.*, p.name as project_name, p.state as project_location, 
             u.name as owner_name, u.email as owner_email
      FROM carbon_credits cc
      JOIN projects p ON cc.project_id = p.id
      JOIN users u ON cc.minted_to = u.id
      WHERE 1=1
    `;
    const params = [];

    // Role-based filtering
    if (req.user.role === 'project_developer' || req.user.role === 'company') {
      query += ' AND cc.minted_to = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY cc.created_at DESC';

    const [credits] = await pool.execute(query, params);
    res.json(credits);
  } catch (error) {
    console.error('Get credits error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/credits/mint', authenticateToken, async (req, res) => {
  try {
    const { project_id, credits_amount } = req.body;

    // Verify project exists and is verified
    const [projects] = await pool.execute(
      'SELECT * FROM projects WHERE id = ? AND verified = TRUE',
      [project_id]
    );

    if (projects.length === 0) {
      return res.status(404).json({ error: 'Project not found or not verified' });
    }

    const project = projects[0];

    // Check if user owns the project
    if (req.user.role === 'project_developer' && project.user_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only mint credits for your own projects' });
    }

    const token_id = generateTokenId();
    const transaction_hash = generateTransactionHash();

    const [result] = await pool.execute(
      `INSERT INTO carbon_credits (
        project_id, credits_amount, vintage, minted_to, token_id, transaction_hash
      ) VALUES (?, ?, YEAR(NOW()), ?, ?, ?)`,
      [project_id, credits_amount, req.user.id, token_id, transaction_hash]
    );

    // Record the mint transaction
    await pool.execute(
      `INSERT INTO credit_transactions (
        credit_id, from_user, to_user, amount, transaction_type, transaction_hash, status
      ) VALUES (?, 'system', ?, ?, 'mint', ?, 'completed')`,
      [result.insertId, req.user.id, credits_amount, transaction_hash]
    );

    // Get the created credit
    const [credits] = await pool.execute(
      `SELECT cc.*, p.name as project_name, p.state as project_location 
       FROM carbon_credits cc 
       JOIN projects p ON cc.project_id = p.id 
       WHERE cc.id = ?`,
      [result.insertId]
    );

    res.status(201).json(credits[0]);
  } catch (error) {
    console.error('Mint credits error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Market Routes
app.get('/api/market/listings', authenticateToken, async (req, res) => {
  try {
    const [listings] = await pool.execute(`
      SELECT ml.*, cc.credits_amount, p.name as project_name, p.state as project_location,
             u.name as seller_name, u.email as seller_email
      FROM market_listings ml
      JOIN carbon_credits cc ON ml.credit_id = cc.id
      JOIN projects p ON cc.project_id = p.id
      JOIN users u ON ml.seller_id = u.id
      WHERE ml.status = 'active'
      ORDER BY ml.created_at DESC
    `);

    res.json(listings);
  } catch (error) {
    console.error('Get market listings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/market/list', authenticateToken, async (req, res) => {
  try {
    const { credit_id, amount, price_per_credit } = req.body;

    // Verify credit ownership
    const [credits] = await pool.execute(
      'SELECT * FROM carbon_credits WHERE id = ? AND minted_to = ? AND status = "active"',
      [credit_id, req.user.id]
    );

    if (credits.length === 0) {
      return res.status(404).json({ error: 'Credit not found or not available for listing' });
    }

    const credit = credits[0];
    
    if (amount > credit.credits_amount) {
      return res.status(400).json({ error: 'Amount exceeds available credits' });
    }

    const [result] = await pool.execute(
      'INSERT INTO market_listings (credit_id, seller_id, amount, price_per_credit) VALUES (?, ?, ?, ?)',
      [credit_id, req.user.id, amount, price_per_credit]
    );

    res.status(201).json({ 
      message: 'Credit listed successfully', 
      listing_id: result.insertId 
    });
  } catch (error) {
    console.error('List credit error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/market/purchase', authenticateToken, async (req, res) => {
  try {
    const { listing_id } = req.body;

    // Get listing
    const [listings] = await pool.execute(`
      SELECT ml.*, cc.id as credit_id, cc.minted_to as current_owner
      FROM market_listings ml
      JOIN carbon_credits cc ON ml.credit_id = cc.id
      WHERE ml.id = ? AND ml.status = 'active'
    `, [listing_id]);

    if (listings.length === 0) {
      return res.status(404).json({ error: 'Listing not found or not active' });
    }

    const listing = listings[0];

    // Cannot buy from yourself
    if (listing.seller_id === req.user.id) {
      return res.status(400).json({ error: 'Cannot purchase your own listing' });
    }

    // Start transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Update listing status
      await connection.execute(
        'UPDATE market_listings SET status = "sold", updated_at = NOW() WHERE id = ?',
        [listing_id]
      );

      // Create new credit for buyer (simulating token transfer)
      const new_token_id = generateTokenId();
      const transaction_hash = generateTransactionHash();

      const [newCredit] = await connection.execute(
        `INSERT INTO carbon_credits (
          project_id, credits_amount, vintage, minted_to, token_id, 
          transaction_hash, status, price_per_credit
        ) VALUES (?, ?, ?, ?, ?, ?, 'active', ?)`,
        [
          (await connection.execute('SELECT project_id FROM carbon_credits WHERE id = ?', [listing.credit_id]))[0][0].project_id,
          listing.amount,
          new Date().getFullYear(),
          req.user.id,
          new_token_id,
          transaction_hash,
          listing.price_per_credit
        ]
      );

      // Record transaction
      await connection.execute(
        `INSERT INTO credit_transactions (
          credit_id, from_user, to_user, amount, price_per_credit, total_value,
          transaction_type, transaction_hash, status
        ) VALUES (?, ?, ?, ?, ?, ?, 'trade', ?, 'completed')`,
        [
          listing.credit_id,
          listing.seller_id,
          req.user.id,
          listing.amount,
          listing.price_per_credit,
          listing.amount * listing.price_per_credit,
          transaction_hash
        ]
      );

      await connection.commit();

      res.json({ 
        message: 'Purchase completed successfully',
        transaction_hash,
        credit_id: newCredit.insertId
      });

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Purchase error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin Routes
app.get('/api/admin/stats', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const [stats] = await pool.execute(`
      SELECT 
        (SELECT COUNT(*) FROM projects) as total_projects,
        (SELECT COUNT(*) FROM projects WHERE verified = TRUE) as verified_projects,
        (SELECT COUNT(*) FROM projects WHERE verified = FALSE AND rejected = FALSE) as pending_projects,
        (SELECT COUNT(*) FROM carbon_credits) as total_credits,
        (SELECT SUM(credits_amount) FROM carbon_credits WHERE status = 'active') as active_credits,
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM market_listings WHERE status = 'active') as active_listings
    `);

    res.json(stats[0]);
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Carbon Registry API server running on port ${PORT}`);
});