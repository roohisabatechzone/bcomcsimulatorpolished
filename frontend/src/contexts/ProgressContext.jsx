import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const ProgressContext = createContext()

export const useProgress = () => {
  const context = useContext(ProgressContext)
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider')
  }
  return context
}

export const ProgressProvider = ({ children }) => {
  const [progress, setProgress] = useState({
    lessonsCompleted: [],
    quizzesPassed: [],
    timeSpent: 0,
    totalLessons: 0,
    totalQuizzes: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProgress()
  }, [])

  const fetchProgress = async () => {
    try {
      setLoading(true)
      const response = await axios.get('/api/progress')
      setProgress(response.data)
    } catch (error) {
      console.error('Failed to fetch progress:', error)
    } finally {
      setLoading(false)
    }
  }

  const markLessonCompleted = async (lessonId) => {
    try {
      const response = await axios.post('/api/progress/lesson', { lessonId })
      setProgress(prev => ({
        ...prev,
        lessonsCompleted: [...prev.lessonsCompleted, lessonId]
      }))
      return { success: true }
    } catch (error) {
      console.error('Failed to mark lesson complete:', error)
      return { success: false, error: error.message }
    }
  }

  const markQuizPassed = async (quizId, score) => {
    try {
      const response = await axios.post('/api/progress/quiz', { quizId, score })
      setProgress(prev => ({
        ...prev,
        quizzesPassed: [...prev.quizzesPassed, quizId]
      }))
      return { success: true }
    } catch (error) {
      console.error('Failed to mark quiz passed:', error)
      return { success: false, error: error.message }
    }
  }

  const updateTimeSpent = async (minutes) => {
    try {
      const response = await axios.post('/api/progress/time', { minutes })
      setProgress(prev => ({
        ...prev,
        timeSpent: prev.timeSpent + minutes
      }))
      return { success: true }
    } catch (error) {
      console.error('Failed to update time spent:', error)
      return { success: false, error: error.message }
    }
  }

  const getProgressPercentage = () => {
    if (progress.totalLessons === 0) return 0
    return Math.round((progress.lessonsCompleted.length / progress.totalLessons) * 100)
  }

  const getQuizProgressPercentage = () => {
    if (progress.totalQuizzes === 0) return 0
    return Math.round((progress.quizzesPassed.length / progress.totalQuizzes) * 100)
  }

  const isCertificateEligible = () => {
    return progress.lessonsCompleted.length === progress.totalLessons && 
           progress.quizzesPassed.length === progress.totalQuizzes
  }

  const resetProgress = async () => {
    try {
      await axios.delete('/api/progress/reset')
      setProgress({
        lessonsCompleted: [],
        quizzesPassed: [],
        timeSpent: 0,
        totalLessons: progress.totalLessons,
        totalQuizzes: progress.totalQuizzes
      })
      return { success: true }
    } catch (error) {
      console.error('Failed to reset progress:', error)
      return { success: false, error: error.message }
    }
  }

  const value = {
    progress,
    loading,
    markLessonCompleted,
    markQuizPassed,
    updateTimeSpent,
    getProgressPercentage,
    getQuizProgressPercentage,
    isCertificateEligible,
    resetProgress,
    fetchProgress
  }

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  )
}

