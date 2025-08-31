// Import required modules
const express = require('express'); // Main web framework
const cors = require('cors'); // Cross-origin resource sharing
const helmet = require('helmet'); // Security headers
const rateLimit = require('express-rate-limit'); // Rate limiting
const jwt = require('jsonwebtoken'); // JSON Web Token authentication
const bcrypt = require('bcryptjs'); // Password hashing
const multer = require('multer'); // File upload handling
const { v4: uuidv4 } = require('uuid'); // Unique ID generation
const fs = require('fs-extra'); // Enhanced file system operations
const path = require('path'); // Path utilities
const { exec } = require('child_process'); // Child process execution for GCC

// Create Express application instance
const app = express();

// Define server configuration constants
const PORT = process.env.PORT || 5000; // Server port (default: 5000)
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production'; // JWT secret key
const MAX_FILE_SIZE = 1024 * 1024; // Maximum file size: 1MB
const EXECUTION_TIMEOUT = 15000; // Code execution timeout: 15 seconds
const TEMP_DIR = path.join(__dirname, 'temp'); // Temporary directory for code files

// Configure rate limiting for security
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Apply rate limiting to all routes
app.use(limiter);

// Apply security middleware
app.use(helmet()); // Add security headers

// Configure CORS for frontend communication
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000', // Frontend URL
  credentials: true, // Allow credentials (cookies, authorization headers)
  methods: ['GET', 'POST', 'PUT', 'DELETE'], // Allowed HTTP methods
  allowedHeaders: ['Content-Type', 'Authorization'], // Allowed headers
}));

// Parse JSON request bodies
app.use(express.json({ limit: '10mb' })); // Limit JSON payload size

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from public directory
app.use('/public', express.static(path.join(__dirname, 'public')));

// Ensure temporary directory exists
fs.ensureDirSync(TEMP_DIR);

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  // Get authorization header from request
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Extract token from "Bearer <token>"

  // Check if token exists
  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    // Verify and decode JWT token
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // Attach user info to request object
    next(); // Continue to next middleware/route
  } catch (error) {
    // Token verification failed
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

// Load data from JSON files
let users = []; // Array to store user data
let lessons = []; // Array to store lesson data
let progress = {}; // Object to store user progress

// Function to load data from JSON files
const loadData = async () => {
  try {
    // Load users data
    const usersData = await fs.readFile(path.join(__dirname, 'users.json'), 'utf8');
    users = JSON.parse(usersData);
    
    // Load lessons data
    const lessonsData = await fs.readFile(path.join(__dirname, 'lessons.json'), 'utf8');
    lessons = JSON.parse(lessonsData);
    
    // Load progress data (create if doesn't exist)
    try {
      const progressData = await fs.readFile(path.join(__dirname, 'progress.json'), 'utf8');
      progress = JSON.parse(progressData);
    } catch (error) {
      // Progress file doesn't exist, create empty progress object
      progress = {};
      await fs.writeFile(path.join(__dirname, 'progress.json'), JSON.stringify(progress, null, 2));
    }
    
    console.log('Data loaded successfully');
  } catch (error) {
    console.error('Error loading data:', error);
    // Create default data if files don't exist
    await createDefaultData();
  }
};

// Function to create default data
const createDefaultData = async () => {
  try {
    // Create default users if users.json doesn't exist
    if (!users.length) {
      const defaultPassword = await bcrypt.hash('password123', 10); // Hash default password
      users = [
        {
          id: 1,
          name: 'Demo Student',
          email: 'demo@example.com',
          password: defaultPassword,
          role: 'student',
          createdAt: new Date().toISOString()
        }
      ];
      await fs.writeFile(path.join(__dirname, 'users.json'), JSON.stringify(users, null, 2));
    }

    // Create default lessons if lessons.json doesn't exist
    if (!lessons.length) {
      lessons = [
        {
          id: 1,
          title: "Variables and Data Types",
          description: "Introduction to variables using B.Com accounting examples.",
          code: `#include <stdio.h>
int main() {
   int revenue = 5000;
   int expenses = 3000;
   int profit = revenue - expenses;
   printf("Profit = %d", profit);
   return 0;
}`,
          explanation: [
            "#include <stdio.h> → standard I/O header",
            "int main() { → starting point of program",
            "int revenue = 5000; → declaring integer variable revenue",
            "int expenses = 3000; → declaring expenses",
            "int profit = revenue - expenses; → simple calculation",
            "printf(...) → prints output"
          ],
          quiz: [
            {
              question: "What is the correct data type for revenue?",
              options: ["int", "char", "float"],
              answer: "int"
            },
            {
              question: "Which header is needed for printf function?",
              options: ["<stdio.h>", "<stdlib.h>", "<math.h>"],
              answer: "<stdio.h>"
            }
          ],
          assignment: "Modify the program to take user input for revenue and expenses using scanf."
        }
      ];
      await fs.writeFile(path.join(__dirname, 'lessons.json'), JSON.stringify(lessons, null, 2));
    }

    console.log('Default data created successfully');
  } catch (error) {
    console.error('Error creating default data:', error);
  }
};

// Function to save data to JSON files
const saveData = async (dataType) => {
  try {
    switch (dataType) {
      case 'users':
        await fs.writeFile(path.join(__dirname, 'users.json'), JSON.stringify(users, null, 2));
        break;
      case 'lessons':
        await fs.writeFile(path.join(__dirname, 'lessons.json'), JSON.stringify(lessons, null, 2));
        break;
      case 'progress':
        await fs.writeFile(path.join(__dirname, 'progress.json'), JSON.stringify(progress, null, 2));
        break;
      default:
        console.error('Unknown data type:', dataType);
    }
  } catch (error) {
    console.error(`Error saving ${dataType}:`, error);
  }
};

// Function to clean up temporary files
const cleanupTempFiles = async () => {
  try {
    // Remove all files in temp directory
    const files = await fs.readdir(TEMP_DIR);
    for (const file of files) {
      await fs.remove(path.join(TEMP_DIR, file));
    }
    console.log('Temporary files cleaned up');
  } catch (error) {
    console.error('Error cleaning up temp files:', error);
  }
};

// Clean up temp files every hour
setInterval(cleanupTempFiles, 60 * 60 * 1000);

// Authentication Routes

// POST /api/auth/register - User registration
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body; // Extract user data from request body

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if user already exists
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash password for security
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user object
    const newUser = {
      id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
      name,
      email,
      password: hashedPassword,
      role: 'student',
      createdAt: new Date().toISOString()
    };

    // Add user to users array
    users.push(newUser);

    // Save updated users data
    await saveData('users');

    // Create JWT token for new user
    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Initialize progress for new user
    progress[newUser.id] = {
      lessonsCompleted: [],
      quizzesPassed: [],
      timeSpent: 0,
      totalLessons: lessons.length,
      totalQuizzes: lessons.reduce((total, lesson) => total + (lesson.quiz ? lesson.quiz.length : 0), 0)
    };
    await saveData('progress');

    // Return success response with user data and token
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/auth/login - User login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body; // Extract login credentials from request body

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user by email
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Create JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Return success response with user data and token
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/auth/verify - Verify JWT token
app.get('/api/auth/verify', authenticateToken, (req, res) => {
  try {
    // Find user by ID from token
    const user = users.find(u => u.id === req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Return user data (without password)
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Token verification error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Lesson Routes

// GET /api/lessons - Get all lessons
app.get('/api/lessons', authenticateToken, (req, res) => {
  try {
    // Return all lessons
    res.json(lessons);
  } catch (error) {
    console.error('Error fetching lessons:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /api/lessons/:id - Get specific lesson by ID
app.get('/api/lessons/:id', authenticateToken, (req, res) => {
  try {
    const lessonId = parseInt(req.params.id); // Parse lesson ID from URL parameter
    const lesson = lessons.find(l => l.id === lessonId); // Find lesson by ID

    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Return lesson data
    res.json(lesson);

  } catch (error) {
    console.error('Error fetching lesson:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Progress Routes

// GET /api/progress - Get user progress
app.get('/api/progress', authenticateToken, (req, res) => {
  try {
    const userId = req.user.userId; // Get user ID from authenticated token
    const userProgress = progress[userId] || { // Get user progress or create default
      lessonsCompleted: [],
      quizzesPassed: [],
      timeSpent: 0,
      totalLessons: lessons.length,
      totalQuizzes: lessons.reduce((total, lesson) => total + (lesson.quiz ? lesson.quiz.length : 0), 0)
    };

    // Return user progress
    res.json(userProgress);

  } catch (error) {
    console.error('Error fetching progress:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/progress/lesson - Mark lesson as completed
app.post('/api/progress/lesson', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId; // Get user ID from authenticated token
    const { lessonId } = req.body; // Extract lesson ID from request body

    // Validate lesson ID
    if (!lessonId) {
      return res.status(400).json({ message: 'Lesson ID is required' });
    }

    // Initialize progress for user if it doesn't exist
    if (!progress[userId]) {
      progress[userId] = {
        lessonsCompleted: [],
        quizzesPassed: [],
        timeSpent: 0,
        totalLessons: lessons.length,
        totalQuizzes: lessons.reduce((total, lesson) => total + (lesson.quiz ? lesson.quiz.length : 0), 0)
      };
    }

    // Add lesson to completed list if not already there
    if (!progress[userId].lessonsCompleted.includes(lessonId)) {
      progress[userId].lessonsCompleted.push(lessonId);
      await saveData('progress'); // Save updated progress
    }

    // Return success response
    res.json({ message: 'Lesson marked as completed', progress: progress[userId] });

  } catch (error) {
    console.error('Error marking lesson complete:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/progress/quiz - Mark quiz as passed
app.post('/api/progress/quiz', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId; // Get user ID from authenticated token
    const { quizId, score } = req.body; // Extract quiz ID and score from request body

    // Validate required fields
    if (!quizId || score === undefined) {
      return res.status(400).json({ message: 'Quiz ID and score are required' });
    }

    // Initialize progress for user if it doesn't exist
    if (!progress[userId]) {
      progress[userId] = {
        lessonsCompleted: [],
        quizzesPassed: [],
        timeSpent: 0,
        totalLessons: lessons.length,
        totalQuizzes: lessons.reduce((total, lesson) => total + (lesson.quiz ? lesson.quiz.length : 0), 0)
      };
    }

    // Add quiz to passed list if not already there
    if (!progress[userId].quizzesPassed.includes(quizId)) {
      progress[userId].quizzesPassed.push(quizId);
      await saveData('progress'); // Save updated progress
    }

    // Return success response
    res.json({ message: 'Quiz marked as passed', progress: progress[userId] });

  } catch (error) {
    console.error('Error marking quiz passed:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /api/progress/time - Update time spent
app.post('/api/progress/time', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId; // Get user ID from authenticated token
    const { minutes } = req.body; // Extract time spent from request body

    // Validate time value
    if (!minutes || minutes < 0) {
      return res.status(400).json({ message: 'Valid time in minutes is required' });
    }

    // Initialize progress for user if it doesn't exist
    if (!progress[userId]) {
      progress[userId] = {
        lessonsCompleted: [],
        quizzesPassed: [],
        timeSpent: 0,
        totalLessons: lessons.length,
        totalQuizzes: lessons.reduce((total, lesson) => total + (lesson.quiz ? lesson.quiz.length : 0), 0)
      };
    }

    // Update time spent
    progress[userId].timeSpent += minutes;
    await saveData('progress'); // Save updated progress

    // Return success response
    res.json({ message: 'Time spent updated', progress: progress[userId] });

  } catch (error) {
    console.error('Error updating time spent:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE /api/progress/reset - Reset user progress
app.delete('/api/progress/reset', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId; // Get user ID from authenticated token

    // Reset user progress
    progress[userId] = {
      lessonsCompleted: [],
      quizzesPassed: [],
      timeSpent: 0,
      totalLessons: lessons.length,
      totalQuizzes: lessons.reduce((total, lesson) => total + (lesson.quiz ? lesson.quiz.length : 0), 0)
    };

    await saveData('progress'); // Save reset progress

    // Return success response
    res.json({ message: 'Progress reset successfully', progress: progress[userId] });

  } catch (error) {
    console.error('Error resetting progress:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Code Execution Routes

// POST /api/run-code - Execute C code
app.post('/api/run-code', authenticateToken, async (req, res) => {
  try {
    const { code, inputs } = req.body; // Extract code and inputs from request body

    // Validate code
    if (!code || typeof code !== 'string') {
      return res.status(400).json({ message: 'Valid C code is required' });
    }

    // Generate unique filename for this execution
    const filename = `code_${uuidv4()}`;
    const filePath = path.join(TEMP_DIR, `${filename}.c`);
    const outputPath = path.join(TEMP_DIR, `${filename}_output.txt`);
    const errorPath = path.join(TEMP_DIR, `${filename}_error.txt`);

    try {
      // Write code to temporary file
      await fs.writeFile(filePath, code);

      // Prepare GCC compilation command
      const compileCommand = `gcc -o "${path.join(TEMP_DIR, filename)}" "${filePath}" 2> "${errorPath}"`;

      // Execute compilation
      exec(compileCommand, { timeout: 10000 }, async (compileError, compileStdout, compileStderr) => {
        try {
          // Check for compilation errors
          const errorOutput = await fs.readFile(errorPath, 'utf8');
          
          if (errorOutput.trim()) {
            // Compilation failed
            await cleanupExecutionFiles(filename);
            return res.json({
              success: false,
              error: `Compilation Error:\n${errorOutput}`,
              type: 'compilation'
            });
          }

          // Compilation successful, now run the program
          const runCommand = `"${path.join(TEMP_DIR, filename)}"`;
          
          exec(runCommand, { 
            timeout: EXECUTION_TIMEOUT, // 15 second timeout
            maxBuffer: 1024 * 1024 // 1MB buffer limit
          }, async (runError, runStdout, runStderr) => {
            try {
              // Clean up execution files
              await cleanupExecutionFiles(filename);

              if (runError) {
                // Runtime error occurred
                return res.json({
                  success: false,
                  error: `Runtime Error: ${runError.message}`,
                  type: 'runtime'
                });
              }

              // Program executed successfully
              res.json({
                success: true,
                output: runStdout || 'Program executed successfully with no output.',
                type: 'success'
              });

            } catch (cleanupError) {
              console.error('Error during cleanup:', cleanupError);
              res.json({
                success: true,
                output: runStdout || 'Program executed successfully with no output.',
                type: 'success'
              });
            }
          });

        } catch (error) {
          console.error('Error during execution:', error);
          await cleanupExecutionFiles(filename);
          res.status(500).json({ message: 'Error during code execution' });
        }
      });

    } catch (error) {
      console.error('Error writing code file:', error);
      await cleanupExecutionFiles(filename);
      res.status(500).json({ message: 'Error preparing code execution' });
    }

  } catch (error) {
    console.error('Code execution error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Function to clean up execution files
const cleanupExecutionFiles = async (filename) => {
  try {
    const files = [
      path.join(TEMP_DIR, `${filename}.c`),
      path.join(TEMP_DIR, filename),
      path.join(TEMP_DIR, `${filename}_output.txt`),
      path.join(TEMP_DIR, `${filename}_error.txt`)
    ];

    for (const file of files) {
      try {
        await fs.remove(file);
      } catch (error) {
        // Ignore errors for files that don't exist
      }
    }
  } catch (error) {
    console.error('Error cleaning up execution files:', error);
  }
};

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

// 404 handler for undefined routes
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server function
const startServer = async () => {
  try {
    // Load initial data
    await loadData();
    
    // Start listening on specified port
    app.listen(PORT, () => {
      console.log(`🚀 C Simulator Backend Server running on port ${PORT}`);
      console.log(`📚 Loaded ${lessons.length} lessons`);
      console.log(`👥 Loaded ${users.length} users`);
      console.log(`🔒 JWT Secret: ${JWT_SECRET.substring(0, 10)}...`);
      console.log(`⏱️  Execution timeout: ${EXECUTION_TIMEOUT}ms`);
      console.log(`🗂️  Temp directory: ${TEMP_DIR}`);
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown handling
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  await cleanupTempFiles();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  await cleanupTempFiles();
  process.exit(0);
});

// Start the server
startServer();

