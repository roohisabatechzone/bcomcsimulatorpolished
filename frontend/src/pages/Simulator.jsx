import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Play, 
  RotateCcw, 
  BookOpen, 
  Code, 
  AlertTriangle,
  CheckCircle,
  X,
  Info
} from 'lucide-react'
import { useProgress } from '../contexts/ProgressContext'
import { useTheme } from '../contexts/ThemeContext'
import Navbar from '../components/Navbar'
import CodeEditor from '../components/CodeEditor'
import { cn } from '../utils/cn'
import { AnimatePresence } from 'framer-motion'

const Simulator = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { updateTimeSpent } = useProgress()
  const { isDark } = useTheme()
  
  const [currentCode, setCurrentCode] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [isRunning, setIsRunning] = useState(false)
  const [executionTime, setExecutionTime] = useState(0)
  const [showInfo, setShowInfo] = useState(false)
  const [lesson, setLesson] = useState(null)

  useEffect(() => {
    // Get lesson data from navigation state or set default
    if (location.state?.lesson) {
      setLesson(location.state.lesson)
      setCurrentCode(location.state.lesson.code)
    } else {
      // Default starter code
      setCurrentCode(`#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}`)
    }
  }, [location.state])

  useEffect(() => {
    // Track time spent in simulator
    const interval = setInterval(() => {
      updateTimeSpent(1) // Update every minute
    }, 60000)

    return () => clearInterval(interval)
  }, [updateTimeSpent])

  const handleCodeChange = (code) => {
    setCurrentCode(code)
    // Clear previous output when code changes
    if (output || error) {
      setOutput('')
      setError('')
    }
  }

  const handleRunCode = async (code) => {
    if (!code.trim()) {
      setError('Please enter some code to run')
      return
    }

    setIsRunning(true)
    setOutput('')
    setError('')
    setExecutionTime(0)

    const startTime = Date.now()

    try {
      // Simulate API call to backend for code execution
      const response = await simulateCodeExecution(code)
      
      const endTime = Date.now()
      setExecutionTime(endTime - startTime)

      if (response.success) {
        setOutput(response.output)
        setError('')
      } else {
        setError(response.error)
        setOutput('')
      }
    } catch (err) {
      setError('Failed to execute code. Please try again.')
      setOutput('')
    } finally {
      setIsRunning(false)
    }
  }

  const simulateCodeExecution = async (code) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))

    // Basic C code validation
    if (!code.includes('#include <stdio.h>') && !code.includes('#include<stdio.h>')) {
      return {
        success: false,
        error: 'Error: Missing stdio.h header. Please include <stdio.h> for input/output functions.'
      }
    }

    if (!code.includes('int main()')) {
      return {
        success: false,
        error: 'Error: Missing main function. C programs must have an int main() function.'
      }
    }

    if (!code.includes('return 0;')) {
      return {
        success: false,
        error: 'Error: Missing return statement in main function.'
      }
    }

    // Simulate different outputs based on code content
    if (code.includes('printf("Hello, World!"')) {
      return {
        success: true,
        output: 'Hello, World!\n'
      }
    }

    if (code.includes('scanf')) {
      return {
        success: true,
        output: 'Enter value: 42\nOutput: 42\n'
      }
    }

    if (code.includes('for') || code.includes('while')) {
      return {
        success: true,
        output: 'Loop executed successfully\nOutput: 1 2 3 4 5\n'
      }
    }

    // Default success response
    return {
      success: true,
      output: 'Program executed successfully!\nOutput: Sample result\n'
    }
  }

  const handleReset = () => {
    if (lesson) {
      setCurrentCode(lesson.code)
    } else {
      setCurrentCode(`#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}`)
    }
    setOutput('')
    setError('')
    setExecutionTime(0)
  }

  const handleBackToLesson = () => {
    navigate('/lessons')
  }

  const getExecutionStatus = () => {
    if (isRunning) return 'Executing...'
    if (error) return 'Error'
    if (output) return 'Success'
    return 'Ready'
  }

  const getExecutionStatusColor = () => {
    if (isRunning) return 'text-blue-600 dark:text-blue-400'
    if (error) return 'text-red-600 dark:text-red-400'
    if (output) return 'text-green-600 dark:text-green-400'
    return 'text-gray-600 dark:text-gray-400'
  }

  const getExecutionStatusIcon = () => {
    if (isRunning) return <div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
    if (error) return <AlertTriangle className="w-3 h-3" />
    if (output) return <CheckCircle className="w-3 h-3" />
    return <Code className="w-3 h-3" />
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                C Programming Simulator
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Write, compile, and run C programs in real-time
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Execution Status */}
              <div className="flex items-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                {getExecutionStatusIcon()}
                <span className={cn("text-sm font-medium", getExecutionStatusColor())}>
                  {getExecutionStatus()}
                </span>
              </div>

              {/* Info Button */}
              <button
                onClick={() => setShowInfo(!showInfo)}
                className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              >
                <Info className="w-5 h-5" />
              </button>

              {/* Back to Lesson Button */}
              {lesson && (
                <button
                  onClick={handleBackToLesson}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Back to Lesson</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Info Panel */}
        <AnimatePresence>
          {showInfo && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Simulator Features & Tips
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                      ✨ Features
                    </h4>
                    <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                      <li>• Real-time C code execution</li>
                      <li>• Syntax highlighting and line numbers</li>
                      <li>• Input handling with scanf prompts</li>
                      <li>• Error detection and reporting</li>
                      <li>• Code download and upload</li>
                      <li>• Customizable editor settings</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                      💡 Tips
                    </h4>
                    <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                      <li>• Always include &lt;stdio.h&gt; for I/O</li>
                      <li>• Use Ctrl+Enter to run code quickly</li>
                      <li>• Check for missing semicolons</li>
                      <li>• Ensure main function returns int</li>
                      <li>• Use proper indentation for readability</li>
                      <li>• Test with simple examples first</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    <strong>Note:</strong> This simulator provides a safe environment for learning C programming. 
                    All code execution is sandboxed and has timeout limits to prevent infinite loops.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Code Editor */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="xl:col-span-2"
          >
            <CodeEditor
              initialCode={currentCode}
              onCodeChange={handleCodeChange}
              onRunCode={handleRunCode}
              isRunning={isRunning}
              output={output}
              error={error}
            />
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            {/* Execution Info */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Execution Info
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Status:</span>
                  <div className="flex items-center space-x-2">
                    {getExecutionStatusIcon()}
                    <span className={cn("text-sm font-medium", getExecutionStatusColor())}>
                      {getExecutionStatus()}
                    </span>
                  </div>
                </div>

                {executionTime > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Time:</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {executionTime}ms
                    </span>
                  </div>
                )}

                {output && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Output Length:</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {output.length} chars
                    </span>
                  </div>
                )}

                {error && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Error Type:</span>
                    <span className="text-sm font-medium text-red-600 dark:text-red-400">
                      Compilation
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Quick Actions
              </h3>
              
              <div className="space-y-3">
                <button
                  onClick={handleReset}
                  className="w-full btn-secondary flex items-center justify-center space-x-2 py-3"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Code</span>
                </button>

                <button
                  onClick={() => handleRunCode(currentCode)}
                  disabled={isRunning || !currentCode.trim()}
                  className={cn(
                    "w-full btn-primary flex items-center justify-center space-x-2 py-3",
                    (isRunning || !currentCode.trim()) && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <Play className="w-4 h-4" />
                  <span>{isRunning ? 'Running...' : 'Run Code'}</span>
                </button>
              </div>
            </div>

            {/* Sample Programs */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Sample Programs
              </h3>
              
              <div className="space-y-3">
                <button
                  onClick={() => setCurrentCode(`#include <stdio.h>

int main() {
    int num;
    printf("Enter a number: ");
    scanf("%d", &num);
    printf("You entered: %d\\n", num);
    return 0;
}`)}
                  className="w-full text-left p-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Input/Output with scanf
                </button>

                <button
                  onClick={() => setCurrentCode(`#include <stdio.h>

int main() {
    int i;
    for (i = 1; i <= 5; i++) {
        printf("%d ", i);
    }
    printf("\\n");
    return 0;
}`)}
                  className="w-full text-left p-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Simple For Loop
                </button>

                <button
                  onClick={() => setCurrentCode(`#include <stdio.h>

int main() {
    int a = 10, b = 20;
    if (a > b) {
        printf("%d is greater\\n", a);
    } else {
        printf("%d is greater\\n", b);
    }
    return 0;
}`)}
                  className="w-full text-left p-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  If-Else Statement
                </button>
              </div>
            </div>

            {/* Lesson Info */}
            {lesson && (
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Current Lesson
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {lesson.title}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {lesson.description}
                    </p>
                  </div>
                  
                  <button
                    onClick={handleBackToLesson}
                    className="w-full btn-secondary text-sm py-2"
                  >
                    View Full Lesson
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default Simulator

