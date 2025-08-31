import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  BookOpen, 
  Play, 
  Target, 
  CheckCircle, 
  Clock,
  ArrowLeft,
  ArrowRight,
  X,
  Trophy
} from 'lucide-react'
import { useProgress } from '../contexts/ProgressContext'
import { useTheme } from '../contexts/ThemeContext'
import Navbar from '../components/Navbar'
import LessonList from '../components/LessonList'
import { cn } from '../utils/cn'

const Lessons = () => {
  const [lessons, setLessons] = useState([])
  const [selectedLesson, setSelectedLesson] = useState(null)
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0)
  const [quizAnswers, setQuizAnswers] = useState({})
  const [showQuiz, setShowQuiz] = useState(false)
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [quizScore, setQuizScore] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  const { progress, markLessonCompleted, markQuizPassed, updateTimeSpent } = useProgress()
  const { isDark } = useTheme()
  const navigate = useNavigate()

  useEffect(() => {
    fetchLessons()
  }, [])

  const fetchLessons = async () => {
    try {
      setLoading(true)
      // In a real app, this would be an API call
      const mockLessons = [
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
        },
        {
          id: 2,
          title: "Control Structures - If-Else",
          description: "Learn decision making with if-else statements using business logic examples.",
          code: `#include <stdio.h>
int main() {
   int sales = 10000;
   int target = 8000;
   
   if (sales >= target) {
       printf("Target achieved! Bonus: $500\\n");
   } else {
       printf("Target not met. Need: $%d more\\n", target - sales);
   }
   return 0;
}`,
          explanation: [
            "if (sales >= target) → checks if sales meet or exceed target",
            "printf(\"Target achieved! Bonus: $500\\n\"); → executed if condition is true",
            "else → executed if condition is false",
            "printf(\"Target not met...\") → shows how much more is needed"
          ],
          quiz: [
            {
              question: "What happens when sales = 9000 and target = 8000?",
              options: ["Target achieved message", "Target not met message", "Error"],
              answer: "Target achieved message"
            }
          ],
          assignment: "Add nested if-else to give different bonus amounts based on sales levels."
        },
        {
          id: 3,
          title: "Loops - For Loop",
          description: "Master for loops with business calculation examples.",
          code: `#include <stdio.h>
int main() {
   int monthlySales[12] = {5000, 6000, 7000, 8000, 9000, 10000, 11000, 12000, 13000, 14000, 15000, 16000};
   int totalSales = 0;
   
   for (int i = 0; i < 12; i++) {
       totalSales += monthlySales[i];
   }
   
   printf("Total annual sales: $%d\\n", totalSales);
   printf("Average monthly sales: $%d\\n", totalSales / 12);
   return 0;
}`,
          explanation: [
            "int monthlySales[12] = {...} → array of monthly sales data",
            "for (int i = 0; i < 12; i++) → loop from 0 to 11 (12 months)",
            "totalSales += monthlySales[i] → accumulate total sales",
            "totalSales / 12 → calculate average monthly sales"
          ],
          quiz: [
            {
              question: "How many times does the loop execute?",
              options: ["10", "11", "12"],
              answer: "12"
            }
          ],
          assignment: "Modify to find the month with highest and lowest sales."
        }
      ]
      
      setLessons(mockLessons)
      setLoading(false)
    } catch (err) {
      setError('Failed to load lessons')
      setLoading(false)
    }
  }

  const handleLessonSelect = (lesson) => {
    setSelectedLesson(lesson)
    setShowQuiz(false)
    setCurrentQuizIndex(0)
    setQuizAnswers({})
    setQuizCompleted(false)
    setQuizScore(0)
  }

  const handleOpenSimulator = (lesson) => {
    navigate('/simulator', { state: { lesson } })
  }

  const handleStartQuiz = () => {
    if (selectedLesson && selectedLesson.quiz) {
      setShowQuiz(true)
    }
  }

  const handleQuizAnswer = (questionIndex, answer) => {
    setQuizAnswers(prev => ({
      ...prev,
      [questionIndex]: answer
    }))
  }

  const handleNextQuestion = () => {
    if (currentQuizIndex < selectedLesson.quiz.length - 1) {
      setCurrentQuizIndex(prev => prev + 1)
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuizIndex > 0) {
      setCurrentQuizIndex(prev => prev - 1)
    }
  }

  const handleSubmitQuiz = async () => {
    if (!selectedLesson || !selectedLesson.quiz) return

    let correctAnswers = 0
    const totalQuestions = selectedLesson.quiz.length

    selectedLesson.quiz.forEach((question, index) => {
      if (quizAnswers[index] === question.answer) {
        correctAnswers++
      }
    })

    const score = Math.round((correctAnswers / totalQuestions) * 100)
    setQuizScore(score)
    setQuizCompleted(true)

    // Mark lesson as completed and quiz as passed
    try {
      await markLessonCompleted(selectedLesson.id)
      await markQuizPassed(selectedLesson.id, score)
      await updateTimeSpent(15) // 15 minutes for lesson + quiz
    } catch (err) {
      console.error('Failed to update progress:', err)
    }
  }

  const handleCloseQuiz = () => {
    setShowQuiz(false)
    setCurrentQuizIndex(0)
    setQuizAnswers({})
    setQuizCompleted(false)
    setQuizScore(0)
  }

  const getCurrentQuestion = () => {
    if (!selectedLesson || !selectedLesson.quiz) return null
    return selectedLesson.quiz[currentQuizIndex]
  }

  const isAnswerSelected = (questionIndex, option) => {
    return quizAnswers[questionIndex] === option
  }

  const isAnswerCorrect = (questionIndex, option) => {
    if (!quizCompleted) return false
    const question = selectedLesson.quiz[questionIndex]
    return option === question.answer
  }

  const isAnswerIncorrect = (questionIndex, option) => {
    if (!quizCompleted) return false
    const question = selectedLesson.quiz[questionIndex]
    return quizAnswers[questionIndex] === option && option !== question.answer
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading lessons...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-red-500 text-xl mb-2">Error</div>
            <p className="text-gray-600 dark:text-gray-400">{error}</p>
          </div>
        </div>
      </div>
    )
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
                C Programming Lessons
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Master C programming fundamentals with interactive lessons and quizzes
              </p>
            </div>
            
            {selectedLesson && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={handleStartQuiz}
                className="btn-primary flex items-center space-x-2 px-6 py-3"
              >
                <Target className="w-5 h-5" />
                <span>Start Quiz</span>
              </motion.button>
            )}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Lessons List */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Course Content
              </h2>
              <LessonList
                lessons={lessons}
                onLessonSelect={handleLessonSelect}
                onOpenSimulator={handleOpenSimulator}
              />
            </div>
          </motion.div>

          {/* Lesson Content */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            {selectedLesson ? (
              <div className="card p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {selectedLesson.title}
                  </h2>
                  <div className="flex items-center space-x-2">
                    <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium">
                      Lesson {selectedLesson.id}
                    </span>
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {selectedLesson.description}
                </p>

                {/* Code Section */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    Code Example
                  </h3>
                  <div className="code-block">
                    <pre>{selectedLesson.code}</pre>
                  </div>
                </div>

                {/* Line-by-line Explanation */}
                {selectedLesson.explanation && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                      Code Explanation
                    </h3>
                    <div className="space-y-2">
                      {selectedLesson.explanation.map((explanation, idx) => (
                        <div key={idx} className="explanation-item">
                          <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                            {idx + 1}
                          </span>
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {explanation}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Assignment */}
                {selectedLesson.assignment && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                      Assignment
                    </h3>
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <p className="text-blue-800 dark:text-blue-200">
                        {selectedLesson.assignment}
                      </p>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => handleOpenSimulator(selectedLesson)}
                    className="btn-primary flex items-center space-x-2"
                  >
                    <Play className="w-4 h-4" />
                    <span>Open in Simulator</span>
                  </button>
                  
                  {selectedLesson.quiz && selectedLesson.quiz.length > 0 && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                      <Target className="w-4 h-4" />
                      <span>{selectedLesson.quiz.length} questions</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="card p-12 text-center">
                <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  Select a Lesson
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Choose a lesson from the left to start learning
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Quiz Modal */}
      <AnimatePresence>
        {showQuiz && selectedLesson && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Quiz Header */}
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Quiz: {selectedLesson.title}
                  </h2>
                  <button
                    onClick={handleCloseQuiz}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
                
                {!quizCompleted && (
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Question {currentQuizIndex + 1} of {selectedLesson.quiz.length}
                    </span>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Take your time
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Quiz Content */}
              <div className="p-6">
                {!quizCompleted ? (
                  <div>
                    <div className="mb-6">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                        {getCurrentQuestion()?.question}
                      </h3>
                      
                      <div className="space-y-3">
                        {getCurrentQuestion()?.options.map((option, optIndex) => (
                          <button
                            key={optIndex}
                            onClick={() => handleQuizAnswer(currentQuizIndex, option)}
                            className={cn(
                              "w-full p-4 text-left rounded-lg border transition-all duration-200",
                              isAnswerSelected(currentQuizIndex, option)
                                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                                : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
                            )}
                          >
                            <span className="font-medium text-gray-900 dark:text-white">
                              {String.fromCharCode(65 + optIndex)}. {option}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Navigation */}
                    <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
                      <button
                        onClick={handlePreviousQuestion}
                        disabled={currentQuizIndex === 0}
                        className={cn(
                          "flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors",
                          currentQuizIndex === 0
                            ? "text-gray-400 cursor-not-allowed"
                            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                        )}
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Previous</span>
                      </button>

                      {currentQuizIndex === selectedLesson.quiz.length - 1 ? (
                        <button
                          onClick={handleSubmitQuiz}
                          disabled={Object.keys(quizAnswers).length < selectedLesson.quiz.length}
                          className={cn(
                            "btn-success px-6 py-2",
                            Object.keys(quizAnswers).length < selectedLesson.quiz.length &&
                            "opacity-50 cursor-not-allowed"
                          )}
                        >
                          Submit Quiz
                        </button>
                      ) : (
                        <button
                          onClick={handleNextQuestion}
                          disabled={!quizAnswers[currentQuizIndex]}
                          className={cn(
                            "btn-primary px-6 py-2",
                            !quizAnswers[currentQuizIndex] && "opacity-50 cursor-not-allowed"
                          )}
                        >
                          Next
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  /* Quiz Results */
                  <div className="text-center py-8">
                    <div className="mb-6">
                      {quizScore >= 70 ? (
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full mb-4">
                          <Trophy className="w-10 h-10 text-green-600 dark:text-green-400" />
                        </div>
                      ) : (
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-100 dark:bg-yellow-900/20 rounded-full mb-4">
                          <Target className="w-10 h-10 text-yellow-600 dark:text-yellow-400" />
                        </div>
                      )}
                      
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        {quizScore >= 70 ? 'Congratulations!' : 'Good Try!'}
                      </h3>
                      
                      <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
                        You scored {quizScore}% on this quiz
                      </p>
                      
                      {quizScore >= 70 ? (
                        <p className="text-green-600 dark:text-green-400 font-medium">
                          You've passed this lesson! 🎉
                        </p>
                      ) : (
                        <p className="text-yellow-600 dark:text-yellow-400 font-medium">
                          Review the material and try again
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-center space-x-4">
                      <button
                        onClick={handleCloseQuiz}
                        className="btn-secondary"
                      >
                        Close
                      </button>
                      
                      {quizScore < 70 && (
                        <button
                          onClick={() => {
                            setQuizCompleted(false)
                            setCurrentQuizIndex(0)
                            setQuizAnswers({})
                          }}
                          className="btn-primary"
                        >
                          Retry Quiz
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Lessons

