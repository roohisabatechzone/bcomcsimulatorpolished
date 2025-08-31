import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  BookOpen, 
  CheckCircle, 
  Circle, 
  Play, 
  Clock, 
  Target,
  ChevronDown,
  ChevronRight
} from 'lucide-react'
import { useProgress } from '../contexts/ProgressContext'
import { cn } from '../utils/cn'

const LessonList = ({ lessons = [], onLessonSelect, onOpenSimulator }) => {
  const { progress, markLessonCompleted } = useProgress()
  const [expandedLesson, setExpandedLesson] = useState(null)
  const [selectedLesson, setSelectedLesson] = useState(null)

  const handleLessonClick = (lesson) => {
    setSelectedLesson(lesson)
    if (onLessonSelect) {
      onLessonSelect(lesson)
    }
  }

  const handleExpandLesson = (lessonId) => {
    setExpandedLesson(expandedLesson === lessonId ? null : lessonId)
  }

  const handleOpenSimulator = (lesson) => {
    if (onOpenSimulator) {
      onOpenSimulator(lesson)
    }
  }

  const isLessonCompleted = (lessonId) => {
    return progress.lessonsCompleted.includes(lessonId)
  }

  const getLessonIcon = (lesson) => {
    if (isLessonCompleted(lesson.id)) {
      return <CheckCircle className="w-6 h-6 text-green-500" />
    }
    return <Circle className="w-6 h-6 text-gray-400" />
  }

  const getLessonStatus = (lesson) => {
    if (isLessonCompleted(lesson.id)) {
      return 'Completed'
    }
    return 'Not Started'
  }

  const getLessonStatusColor = (lesson) => {
    if (isLessonCompleted(lesson.id)) {
      return 'text-green-600 dark:text-green-400'
    }
    return 'text-gray-500 dark:text-gray-400'
  }

  const getLessonStatusBg = (lesson) => {
    if (isLessonCompleted(lesson.id)) {
      return 'bg-green-100 dark:bg-green-900/20'
    }
    return 'bg-gray-100 dark:bg-gray-700'
  }

  const getEstimatedTime = (lesson) => {
    // Estimate based on content length
    const contentLength = lesson.explanation?.length || 0
    const codeLength = lesson.code?.length || 0
    const quizLength = lesson.quiz?.length || 0
    
    const totalLength = contentLength + codeLength + (quizLength * 50)
    return Math.max(5, Math.ceil(totalLength / 100)) // Minimum 5 minutes
  }

  const getDifficultyLevel = (lesson) => {
    // Simple difficulty calculation based on lesson ID
    if (lesson.id <= 3) return { level: 'Beginner', color: 'text-green-600 dark:text-green-400', bg: 'bg-green-100 dark:bg-green-900/20' }
    if (lesson.id <= 7) return { level: 'Intermediate', color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-100 dark:bg-yellow-900/20' }
    return { level: 'Advanced', color: 'text-red-600 dark:text-red-400', bg: 'bg-red-100 dark:bg-red-900/20' }
  }

  return (
    <div className="space-y-4">
      {lessons.map((lesson, index) => {
        const isCompleted = isLessonCompleted(lesson.id)
        const isExpanded = expandedLesson === lesson.id
        const isSelected = selectedLesson?.id === lesson.id
        const difficulty = getDifficultyLevel(lesson)
        const estimatedTime = getEstimatedTime(lesson)

        return (
          <motion.div
            key={lesson.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
              "lesson-item",
              isSelected && "ring-2 ring-blue-500 dark:ring-blue-400"
            )}
            onClick={() => handleLessonClick(lesson)}
          >
            {/* Main Lesson Row */}
            <div className="flex items-center space-x-4 flex-1">
              {/* Status Icon */}
              <div className="flex-shrink-0">
                {getLessonIcon(lesson)}
              </div>

              {/* Lesson Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-3">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                    {lesson.title}
                  </h3>
                  
                  {/* Difficulty Badge */}
                  <span className={cn(
                    "px-2 py-1 text-xs font-medium rounded-full",
                    difficulty.bg,
                    difficulty.color
                  )}>
                    {difficulty.level}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                  {lesson.description}
                </p>
                
                {/* Lesson Meta */}
                <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{estimatedTime} min</span>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <Target className="w-3 h-3" />
                    <span>{lesson.quiz?.length || 0} questions</span>
                  </div>
                  
                  <div className={cn(
                    "px-2 py-1 rounded-full text-xs font-medium",
                    getLessonStatusBg(lesson),
                    getLessonStatusColor(lesson)
                  )}>
                    {getLessonStatus(lesson)}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 flex-shrink-0">
                {/* Expand Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleExpandLesson(lesson.id)
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5" />
                  ) : (
                    <ChevronRight className="w-5 h-5" />
                  )}
                </button>

                {/* Open in Simulator Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleOpenSimulator(lesson)
                  }}
                  className="btn-primary text-sm px-3 py-2"
                >
                  <Play className="w-4 h-4 mr-1" />
                  Simulator
                </motion.button>
              </div>
            </div>

            {/* Expanded Content */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
                >
                  {/* Code Preview */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Code Preview
                    </h4>
                    <div className="code-block max-h-32 overflow-y-auto">
                      <pre className="text-xs">{lesson.code}</pre>
                    </div>
                  </div>

                  {/* Line-by-line Explanation */}
                  {lesson.explanation && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Code Explanation
                      </h4>
                      <div className="space-y-2">
                        {lesson.explanation.map((explanation, idx) => (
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
                  {lesson.assignment && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Assignment
                      </h4>
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                        <p className="text-sm text-blue-800 dark:text-blue-200">
                          {lesson.assignment}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Quiz Preview */}
                  {lesson.quiz && lesson.quiz.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Quiz ({lesson.quiz.length} questions)
                      </h4>
                      <div className="space-y-2">
                        {lesson.quiz.slice(0, 2).map((question, idx) => (
                          <div key={idx} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                              {question.question}
                            </p>
                            <div className="space-y-1">
                              {question.options.map((option, optIdx) => (
                                <div key={optIdx} className="text-xs text-gray-600 dark:text-gray-400">
                                  {String.fromCharCode(65 + optIdx)}. {option}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                        {lesson.quiz.length > 2 && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                            +{lesson.quiz.length - 2} more questions
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )
      })}
    </div>
  )
}

export default LessonList

