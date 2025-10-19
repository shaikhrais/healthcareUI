/**
 * Simple API Server for Healthcare User Management
 * Provides authentication endpoints for the healthcare application
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// In-memory storage for users (in production, use a real database)
const users = {};

// Healthcare role-based users data
const HEALTHCARE_USERS = {
  'owner@healthcare.demo': {
    id: 'user_owner_001',
    email: 'owner@healthcare.demo',
    password: 'Owner123!',
    firstName: 'Sarah',
    lastName: 'Williams',
    role: 'owner',
    jobTitle: 'Practice Owner',
    department: 'Administration',
    phone: '(555) 001-0001',
    isActive: true,
    permissions: { canAccessEverything: true, isSystemAdmin: true },
    createdAt: new Date().toISOString(),
    lastLogin: null,
  },
  'fulladmin@healthcare.demo': {
    id: 'user_full_access_001',
    email: 'fulladmin@healthcare.demo',
    password: 'Admin123!',
    firstName: 'Michael',
    lastName: 'Johnson',
    role: 'full_access',
    jobTitle: 'System Administrator',
    department: 'IT & Administration',
    phone: '(555) 002-0002',
    isActive: true,
    permissions: { canAccessEverything: true, canManageUsers: true },
    createdAt: new Date().toISOString(),
    lastLogin: null,
  },
  'billing@healthcare.demo': {
    id: 'user_admin_billing_001',
    email: 'billing@healthcare.demo',
    password: 'Billing123!',
    firstName: 'Jennifer',
    lastName: 'Davis',
    role: 'admin_billing',
    jobTitle: 'Billing Administrator',
    department: 'Financial Services',
    phone: '(555) 003-0003',
    isActive: true,
    permissions: { canAccessBilling: true, canProcessPayments: true },
    createdAt: new Date().toISOString(),
    lastLogin: null,
  },
  'scheduling@healthcare.demo': {
    id: 'user_admin_scheduling_001',
    email: 'scheduling@healthcare.demo',
    password: 'Schedule123!',
    firstName: 'Robert',
    lastName: 'Miller',
    role: 'admin_scheduling',
    jobTitle: 'Scheduling Administrator',
    department: 'Operations',
    phone: '(555) 004-0004',
    isActive: true,
    permissions: { canViewAllSchedules: true, canEditSchedule: true },
    createdAt: new Date().toISOString(),
    lastLogin: null,
  },
  'reports@healthcare.demo': {
    id: 'user_admin_reports_001',
    email: 'reports@healthcare.demo',
    password: 'Reports123!',
    firstName: 'Amanda',
    lastName: 'Wilson',
    role: 'admin_reports',
    jobTitle: 'Reports Administrator',
    department: 'Analytics',
    phone: '(555) 005-0005',
    isActive: true,
    permissions: { canAccessReports: true, canAccessAnalytics: true },
    createdAt: new Date().toISOString(),
    lastLogin: null,
  },
  'drfrontdesk@healthcare.demo': {
    id: 'user_practitioner_frontdesk_001',
    email: 'drfrontdesk@healthcare.demo',
    password: 'Doctor123!',
    firstName: 'Dr. Emily',
    lastName: 'Brown',
    role: 'practitioner_frontdesk',
    jobTitle: 'Primary Care Physician',
    department: 'Clinical',
    phone: '(555) 006-0006',
    isActive: true,
    permissions: { canViewAllPatients: true, canCreateClinicalNotes: true },
    createdAt: new Date().toISOString(),
    lastLogin: null,
  },
  'drlimited@healthcare.demo': {
    id: 'user_practitioner_limited_001',
    email: 'drlimited@healthcare.demo',
    password: 'Limited123!',
    firstName: 'Dr. David',
    lastName: 'Garcia',
    role: 'practitioner_limited',
    jobTitle: 'Specialist Physician',
    department: 'Clinical',
    phone: '(555) 007-0007',
    isActive: true,
    permissions: { canViewOwnPatients: true, canCreateClinicalNotes: true },
    createdAt: new Date().toISOString(),
    lastLogin: null,
  },
  'frontdesk@healthcare.demo': {
    id: 'user_frontdesk_only_001',
    email: 'frontdesk@healthcare.demo',
    password: 'FrontDesk123!',
    firstName: 'Lisa',
    lastName: 'Anderson',
    role: 'frontdesk_only',
    jobTitle: 'Front Desk Coordinator',
    department: 'Reception',
    phone: '(555) 008-0008',
    isActive: true,
    permissions: { canCheckInPatients: true, canViewAllPatients: true },
    createdAt: new Date().toISOString(),
    lastLogin: null,
  },
  'billingclerk@healthcare.demo': {
    id: 'user_billing_only_001',
    email: 'billingclerk@healthcare.demo',
    password: 'BillClerk123!',
    firstName: 'Maria',
    lastName: 'Rodriguez',
    role: 'billing_only',
    jobTitle: 'Billing Clerk',
    department: 'Financial Services',
    phone: '(555) 009-0009',
    isActive: true,
    permissions: { canAccessBilling: true, canProcessPayments: true },
    createdAt: new Date().toISOString(),
    lastLogin: null,
  },
  'scheduler@healthcare.demo': {
    id: 'user_scheduler_only_001',
    email: 'scheduler@healthcare.demo',
    password: 'Scheduler123!',
    firstName: 'James',
    lastName: 'Taylor',
    role: 'scheduler_only',
    jobTitle: 'Appointment Scheduler',
    department: 'Operations',
    phone: '(555) 010-0010',
    isActive: true,
    permissions: { canViewAllSchedules: true, canEditSchedule: true },
    createdAt: new Date().toISOString(),
    lastLogin: null,
  },
  'support@healthcare.demo': {
    id: 'user_support_staff_001',
    email: 'support@healthcare.demo',
    password: 'Support123!',
    firstName: 'Karen',
    lastName: 'White',
    role: 'support_staff',
    jobTitle: 'Medical Assistant',
    department: 'Clinical Support',
    phone: '(555) 011-0011',
    isActive: true,
    permissions: { canManageTasks: true, canAccessMessaging: true },
    createdAt: new Date().toISOString(),
    lastLogin: null,
  },
  'patient@healthcare.demo': {
    id: 'user_patient_001',
    email: 'patient@healthcare.demo',
    password: 'Patient123!',
    firstName: 'John',
    lastName: 'Smith',
    role: 'patient',
    jobTitle: 'Software Engineer',
    department: 'Technology',
    phone: '(555) 012-0012',
    isActive: true,
    permissions: { canViewOwnPatients: true, canAccessMessaging: true },
    createdAt: new Date().toISOString(),
    lastLogin: null,
  }
};

// Initialize users storage with healthcare users
Object.assign(users, HEALTHCARE_USERS);

// Utility functions
const removePassword = (user) => {
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

const generateToken = (user) => {
  // Simple token generation (in production, use JWT)
  return `token_${user.id}_${Date.now()}`;
};

// API Routes

// Health check
app.get('/', (req, res) => {
  res.json({
    message: 'Healthcare User Management API',
    version: '1.0.0',
    status: 'running',
    endpoints: [
      'POST /api/auth/login',
      'POST /api/auth/register',
      'GET /api/users',
      'GET /api/users/:id',
      'GET /api/users/email/:email',
      'POST /api/users/seed',
    ]
  });
});

// Authentication endpoints
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
        errors: ['Email and password are required']
      });
    }

    const user = users[email.toLowerCase()];

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
        errors: ['User not found']
      });
    }

    // For demo purposes, accept any password or the correct one
    if (password !== user.password && password !== 'demo123') {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
        errors: ['Invalid password']
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated',
        errors: ['Account is deactivated']
      });
    }

    // Update last login
    user.lastLogin = new Date().toISOString();
    user.loginCount = (user.loginCount || 0) + 1;

    const token = generateToken(user);
    const safeUser = removePassword(user);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: safeUser,
        token: token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      errors: ['Login failed']
    });
  }
});

app.post('/api/auth/register', (req, res) => {
  try {
    const { email, password, firstName, lastName, role = 'patient' } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
        errors: ['Email, password, first name, and last name are required']
      });
    }

    if (users[email.toLowerCase()]) {
      return res.status(409).json({
        success: false,
        message: 'User already exists',
        errors: ['User with this email already exists']
      });
    }

    const newUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      email: email.toLowerCase(),
      password: password,
      firstName: firstName,
      lastName: lastName,
      role: role,
      jobTitle: '',
      department: '',
      phone: '',
      isActive: true,
      permissions: {},
      createdAt: new Date().toISOString(),
      lastLogin: null,
      loginCount: 0,
    };

    users[email.toLowerCase()] = newUser;

    const token = generateToken(newUser);
    const safeUser = removePassword(newUser);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: safeUser,
        token: token
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      errors: ['Registration failed']
    });
  }
});

// User management endpoints
app.get('/api/users', (req, res) => {
  try {
    const allUsers = Object.values(users).map(removePassword);
    res.json({
      success: true,
      message: 'Users retrieved successfully',
      data: allUsers,
      count: allUsers.length
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      errors: ['Failed to retrieve users']
    });
  }
});

app.get('/api/users/:id', (req, res) => {
  try {
    const { id } = req.params;
    const user = Object.values(users).find(u => u.id === id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        errors: ['User not found']
      });
    }

    res.json({
      success: true,
      message: 'User retrieved successfully',
      data: removePassword(user)
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      errors: ['Failed to retrieve user']
    });
  }
});

app.get('/api/users/email/:email', (req, res) => {
  try {
    const { email } = req.params;
    const user = users[email.toLowerCase()];

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        errors: ['User not found']
      });
    }

    res.json({
      success: true,
      message: 'User retrieved successfully',
      data: removePassword(user)
    });
  } catch (error) {
    console.error('Get user by email error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      errors: ['Failed to retrieve user']
    });
  }
});

// Seed database with all healthcare users
app.post('/api/users/seed', (req, res) => {
  try {
    Object.assign(users, HEALTHCARE_USERS);
    
    const userCount = Object.keys(HEALTHCARE_USERS).length;
    
    res.json({
      success: true,
      message: `Seeded ${userCount} healthcare users successfully`,
      data: {
        seededUsers: userCount,
        roles: Object.values(HEALTHCARE_USERS).map(u => u.role)
      }
    });
  } catch (error) {
    console.error('Seed users error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      errors: ['Failed to seed users']
    });
  }
});

// Get all roles
app.get('/api/roles', (req, res) => {
  try {
    const roles = [...new Set(Object.values(users).map(u => u.role))];
    const roleDetails = roles.map(role => {
      const user = Object.values(users).find(u => u.role === role);
      return {
        role: role,
        name: user.jobTitle,
        department: user.department,
        permissions: Object.keys(user.permissions || {}),
        userCount: Object.values(users).filter(u => u.role === role).length
      };
    });

    res.json({
      success: true,
      message: 'Roles retrieved successfully',
      data: roleDetails,
      count: roles.length
    });
  } catch (error) {
    console.error('Get roles error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      errors: ['Failed to retrieve roles']
    });
  }
});

// ============================================
// THEME MANAGEMENT ENDPOINTS
// ============================================

// In-memory storage for theme preferences (in production, use a real database)
const themePreferences = {};

/**
 * GET /api/themes/:userId - Get user's theme preferences
 */
app.get('/api/themes/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
        errors: ['userId parameter is missing']
      });
    }

    const preferences = themePreferences[userId] || {
      userId,
      themeId: 'light',
      customizations: {
        fontSize: 'md',
        compactMode: false,
        animationsEnabled: true,
        highContrast: false,
      },
      metadata: {
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        appliedAt: null,
      }
    };

    res.json({
      success: true,
      message: 'Theme preferences retrieved successfully',
      data: preferences
    });

  } catch (error) {
    console.error('Error retrieving theme preferences:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve theme preferences',
      errors: ['Internal server error']
    });
  }
});

/**
 * POST /api/themes/:userId - Save user's theme preferences
 */
app.post('/api/themes/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const { themeId, customizations } = req.body;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
        errors: ['userId parameter is missing']
      });
    }

    if (!themeId) {
      return res.status(400).json({
        success: false,
        message: 'Theme ID is required',
        errors: ['themeId is missing from request body']
      });
    }

    // Valid theme IDs
    const validThemeIds = ['light', 'dark', 'highContrast', 'medical', 'calm'];
    if (!validThemeIds.includes(themeId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid theme ID',
        errors: [`themeId must be one of: ${validThemeIds.join(', ')}`]
      });
    }

    // Create or update theme preferences
    const preferences = {
      id: `theme_${userId}_${Date.now()}`,
      userId,
      themeId,
      customizations: customizations || {
        fontSize: 'md',
        compactMode: false,
        animationsEnabled: true,
        highContrast: false,
      },
      metadata: {
        createdAt: themePreferences[userId]?.metadata?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        appliedAt: new Date().toISOString(),
      }
    };

    themePreferences[userId] = preferences;

    console.log(`✅ Theme preferences saved for user: ${userId}`, { themeId, customizations });

    res.json({
      success: true,
      message: 'Theme preferences saved successfully',
      data: preferences
    });

  } catch (error) {
    console.error('Error saving theme preferences:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save theme preferences',
      errors: ['Internal server error']
    });
  }
});

/**
 * PUT /api/themes/:userId - Update user's theme preferences
 */
app.put('/api/themes/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const { themeId, customizations } = req.body;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
        errors: ['userId parameter is missing']
      });
    }

    const existingPreferences = themePreferences[userId];
    if (!existingPreferences) {
      return res.status(404).json({
        success: false,
        message: 'Theme preferences not found',
        errors: ['No theme preferences exist for this user']
      });
    }

    // Update preferences
    const updatedPreferences = {
      ...existingPreferences,
      themeId: themeId || existingPreferences.themeId,
      customizations: {
        ...existingPreferences.customizations,
        ...customizations
      },
      metadata: {
        ...existingPreferences.metadata,
        updatedAt: new Date().toISOString(),
        appliedAt: new Date().toISOString(),
      }
    };

    themePreferences[userId] = updatedPreferences;

    console.log(`🔄 Theme preferences updated for user: ${userId}`, { themeId, customizations });

    res.json({
      success: true,
      message: 'Theme preferences updated successfully',
      data: updatedPreferences
    });

  } catch (error) {
    console.error('Error updating theme preferences:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update theme preferences',
      errors: ['Internal server error']
    });
  }
});

/**
 * DELETE /api/themes/:userId - Reset user's theme preferences to default
 */
app.delete('/api/themes/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
        errors: ['userId parameter is missing']
      });
    }

    // Reset to default preferences
    const defaultPreferences = {
      id: `theme_${userId}_${Date.now()}`,
      userId,
      themeId: 'light',
      customizations: {
        fontSize: 'md',
        compactMode: false,
        animationsEnabled: true,
        highContrast: false,
      },
      metadata: {
        createdAt: themePreferences[userId]?.metadata?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        appliedAt: new Date().toISOString(),
      }
    };

    themePreferences[userId] = defaultPreferences;

    console.log(`🔄 Theme preferences reset to default for user: ${userId}`);

    res.json({
      success: true,
      message: 'Theme preferences reset to default successfully',
      data: defaultPreferences
    });

  } catch (error) {
    console.error('Error resetting theme preferences:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset theme preferences',
      errors: ['Internal server error']
    });
  }
});

/**
 * GET /api/themes - Get all available themes
 */
app.get('/api/themes', (req, res) => {
  try {
    const availableThemes = [
      {
        id: 'light',
        name: 'Light',
        description: 'Clean and bright interface for daily use',
        preview: {
          primaryColor: '#2E7D9A',
          backgroundColor: '#FFFFFF',
          surfaceColor: '#FFFFFF',
          textColor: '#212121',
          secondaryColor: '#4CAF50',
        }
      },
      {
        id: 'dark',
        name: 'Dark',
        description: 'Easy on the eyes for low-light environments',
        preview: {
          primaryColor: '#4FC3F7',
          backgroundColor: '#121212',
          surfaceColor: '#1E1E1E',
          textColor: '#FFFFFF',
          secondaryColor: '#66BB6A',
        }
      },
      {
        id: 'highContrast',
        name: 'High Contrast',
        description: 'Maximum contrast for accessibility',
        preview: {
          primaryColor: '#000000',
          backgroundColor: '#FFFFFF',
          surfaceColor: '#FFFFFF',
          textColor: '#000000',
          secondaryColor: '#FFFFFF',
        }
      },
      {
        id: 'medical',
        name: 'Medical Professional',
        description: 'Professional medical interface design',
        preview: {
          primaryColor: '#1B5E20',
          backgroundColor: '#F8F9FA',
          surfaceColor: '#FFFFFF',
          textColor: '#1B2D3A',
          secondaryColor: '#0277BD',
        }
      },
      {
        id: 'calm',
        name: 'Calm',
        description: 'Soothing colors for reduced stress',
        preview: {
          primaryColor: '#5E72E4',
          backgroundColor: '#F7F9FC',
          surfaceColor: '#FFFFFF',
          textColor: '#32325D',
          secondaryColor: '#11CAB5',
        }
      }
    ];

    res.json({
      success: true,
      message: 'Available themes retrieved successfully',
      data: {
        themes: availableThemes,
        count: availableThemes.length
      }
    });

  } catch (error) {
    console.error('Error retrieving available themes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve available themes',
      errors: ['Internal server error']
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    errors: ['An unexpected error occurred']
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    errors: [`${req.method} ${req.path} not found`]
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Healthcare API Server running on http://localhost:${PORT}`);
  console.log(`📊 Loaded ${Object.keys(users).length} healthcare users`);
  console.log(`🔐 Available roles: ${[...new Set(Object.values(users).map(u => u.role))].join(', ')}`);
  console.log('\n📋 Quick Login Credentials:');
  Object.values(users).forEach(user => {
    console.log(`   ${user.role}: ${user.email} / ${user.password} (or demo123)`);
  });
});

module.exports = app;