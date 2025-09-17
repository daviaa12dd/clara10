import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const router = express.Router();

// Demo users for development
const demoUsers = [
  {
    id: '1',
    email: 'admin@empresaa.com',
    password: '$2b$10$sxI6Ai8icfl0P3tKdF67wOsCmweeQvr314iAs/wIb3DDvowy60qP.', // 123456
    name: 'Admin Empresa A',
    role: 'admin' as const,
    client: {
      id: '1',
      name: 'Empresa A',
      email: 'admin@empresaa.com',
      plan_type: 'enterprise' as const
    }
  },
  {
    id: '2',
    email: 'gestor@empresab.com',
    password: '$2b$10$FQFgcSr3nPefMuPT0aQ5wuYykPvVvlQcLua.yUNy4hpb.VZPCM8Be', // senha123
    name: 'Gestor Empresa B',
    role: 'viewer' as const,
    client: {
      id: '2',
      name: 'Empresa B',
      email: 'gestor@empresab.com',
      plan_type: 'pro' as const
    }
  },
  {
    id: '3',
    email: 'executivo@empresa.com',
    password: '$2b$10$sxI6Ai8icfl0P3tKdF67wOsCmweeQvr314iAs/wIb3DDvowy60qP.', // 123456
    name: 'Executivo Demo',
    role: 'admin' as const,
    client: {
      id: '3',
      name: 'Empresa Demo',
      email: 'executivo@empresa.com',
      plan_type: 'starter' as const
    }
  }
];

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    // Find user
    const user = demoUsers.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Generate JWT token with more secure secret handling
    const jwtSecret = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' 
      ? (() => { throw new Error('JWT_SECRET is required in production'); })()
      : 'demo-secret-key-for-development-only');
    
    const token = jwt.sign(
      { 
        userId: user.id,
        email: user.email,
        clientId: user.client.id 
      },
      jwtSecret,
      { expiresIn: '24h' }
    );

    // Demo credentials configuration
    const credentials = {
      google_calendar: true,
      google_meet: true,
      whatsapp: true,
      evolution_api: true,
      supabase_configured: true,
      n8n_configured: true
    };

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      client: user.client,
      credentials
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Token validation endpoint
router.get('/validate', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'No token provided'
    });
  }

  try {
    const jwtSecret = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' 
      ? (() => { throw new Error('JWT_SECRET is required in production'); })()
      : 'demo-secret-key-for-development-only');
    
    const decoded = jwt.verify(token, jwtSecret) as any;
    const user = demoUsers.find(u => u.id === decoded.userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      client: user.client
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Invalid token'
    });
  }
});

export { router as authRoutes };