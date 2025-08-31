import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  BookOpen, 
  Target, 
  Clock, 
  Trophy, 
  TrendingUp, 
  Play,
  Award,
  CheckCircle,
  ArrowRight,
  Calendar,
  Star
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useProgress } from '../contexts/ProgressContext'
import { useTheme } from '../contexts/ThemeContext'
import Navbar from '../components/Navbar'
import ProgressChart from '../components/ProgressChart'
import { downloadCertificate } from '../utils/certificate'
import { cn } from '../utils/cn'

const Dashboard = () => {
  const { user } = useAuth()
  const { progress, loading: progressLoading } = useProgress()
  const { isDark } = useTheme()
  const [recentActivity, setRecentActivity] = useState([])
  const [showCertificateModal, setShowCertificateModal] = useState(false)

  useEffect(() => {
    // Simulate recent activity
    const activities = [
      { type: 'lesson', title: 'Variables and Data Types', time: '2 hours ago', completed: true },
      { type: 'quiz', title: 'Basic Operators Quiz', time: '1 hour ago', completed: true },
      { type: 'lesson', title: 'Control Structures', time: '30 minutes ago', completed: false }
    ]
    setRecentActivity(activities)
  }, [])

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

  const handleDownloadCertificate = () => {
    if (isCertificateEligible()) {
      downloadCertificate(user, progress)
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const getMotivationalMessage = () => {
    const percentage = getProgressPercentage()
    if (percentage === 0) return "Ready to start your C programming journey? Let's begin with the basics!"
    if (percentage < 25) return "Great start! Keep going and you'll master C programming in no time."
    if (percentage < 50) return "You're making excellent progress! Halfway there!"
    if (percentage < 75) return "Almost there! You're doing fantastic work."
    if (percentage < 100) return "So close to completion! You're almost a C programming expert!"
    return "Congratulations! You've mastered C programming fundamentals!"
  }

  const stats = [
    {
      title: 'Lessons Completed',
      value: progress.lessonsCompleted.length,
      total: progress.totalLessons || 0,
      icon: BookOpen,
      color: 'blue',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20',
      textColor: 'text-blue-600 dark:text-blue-400'
    },
    {
      title: 'Quizzes Passed',
      value: progress.quizzesPassed.length,
      total: progress.totalQuizzes || 0,
      icon: Target,
      color: 'green',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
      textColor: 'text-green-600 dark:text-green-400'
    },
    {
      title: 'Time Spent',
      value: Math.round((progress.timeSpent || 0) / 60),
      unit: 'hours',
      icon: Clock,
      color: 'purple',
      bgColor: 'bg-purple-100 dark:bg-purple-900/20',
      textColor: 'text-purple-600 dark:text-purple-400'
    },
    {
      title: 'Current Streak',
      value: 5, // Mock data
      unit: 'days',
      icon: TrendingUp,
      color: 'orange',
      bgColor: 'bg-orange-100 dark:bg-orange-900/20',
      textColor: 'text-orange-600 dark:text-orange-400'
    }
  ]

  const quickActions = [
    {
      title: 'Continue Learning',
      description: 'Pick up where you left off',
      icon: Play,
      color: 'blue',
      link: '/lessons',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20',
      textColor: 'text-blue-600 dark:text-blue-400'
    },
    {
      title: 'Practice Coding',
      description: 'Try the simulator',
      icon: BookOpen,
      color: 'green',
      link: '/simulator',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
      textColor: 'text-green-600 dark:text-green-400'
    },
    {
      title: 'Take Quiz',
      description: 'Test your knowledge',
      icon: Target,
      color: 'purple',
      link: '/lessons',
      bgColor: 'bg-purple-100 dark:bg-purple-900/20',
      textColor: 'text-purple-600 dark:text-purple-400'
    }
  ]

  if (progressLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading your progress...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {getGreeting()}, {user?.name || 'Student'}! 👋
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                {getMotivationalMessage()}
              </p>
            </div>
            
            {/* Certificate Button */}
            {isCertificateEligible() && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDownloadCertificate}
                className="btn-success flex items-center space-x-2 px-6 py-3"
              >
                <Award className="w-5 h-5" />
                <span>Download Certificate</span>
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Progress Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.1 }}
                className="card p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={cn("p-3 rounded-lg", stat.bgColor)}>
                    <Icon className={cn("w-6 h-6", stat.textColor)} />
                  </div>
                  {stat.total > 0 && (
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {stat.value}/{stat.total}
                    </span>
                  )}
                </div>
                
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {stat.value}
                  {stat.unit && <span className="text-lg text-gray-500 dark:text-gray-400"> {stat.unit}</span>}
                </h3>
                
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {stat.title}
                </p>

                {/* Progress bar for lessons and quizzes */}
                {stat.total > 0 && (
                  <div className="mt-3">
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className={cn(
                          "h-2 rounded-full transition-all duration-500",
                          stat.color === 'blue' && "bg-blue-500",
                          stat.color === 'green' && "bg-green-500",
                          stat.color === 'purple' && "bg-purple-500",
                          stat.color === 'orange' && "bg-orange-500"
                        )}
                        style={{ width: `${(stat.value / stat.total) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </motion.div>
            )
          })}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Progress Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <ProgressChart progress={progress} />
          </motion.div>

          {/* Quick Actions & Recent Activity */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Quick Actions */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Quick Actions
              </h3>
              <div className="space-y-3">
                {quickActions.map((action, index) => {
                  const Icon = action.icon
                  return (
                    <Link
                      key={action.title}
                      to={action.link}
                      className="flex items-center p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      <div className={cn("p-2 rounded-lg mr-3", action.bgColor)}>
                        <Icon className={cn("w-5 h-5", action.textColor)} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          {action.title}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {action.description}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400" />
                    </Link>
                  )
                })}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Recent Activity
              </h3>
              <div className="space-y-3">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      activity.completed ? "bg-green-500" : "bg-yellow-500"
                    )}></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {activity.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {activity.time}
                      </p>
                    </div>
                    {activity.completed && (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Achievement Badge */}
            {getProgressPercentage() > 50 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card p-6 bg-gradient-to-br from-yellow-400 to-orange-500 text-white"
              >
                <div className="text-center">
                  <Trophy className="w-12 h-12 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold mb-2">
                    Halfway There! 🎉
                  </h3>
                  <p className="text-sm opacity-90">
                    You've completed {getProgressPercentage()}% of the course. Keep up the great work!
                  </p>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
