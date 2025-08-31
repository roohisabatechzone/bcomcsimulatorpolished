import { useState } from 'react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts'
import { motion } from 'framer-motion'
import { BarChart3, PieChart as PieChartIcon, TrendingUp } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'
import { cn } from '../utils/cn'

const ProgressChart = ({ progress, lessons }) => {
  const { isDark } = useTheme()
  const [chartType, setChartType] = useState('bar')

  // Prepare data for different chart types
  const lessonProgressData = lessons?.map(lesson => ({
    name: lesson.title,
    completed: progress.lessonsCompleted.includes(lesson.id) ? 1 : 0,
    total: 1
  })) || []

  const pieData = [
    { name: 'Completed', value: progress.lessonsCompleted.length, color: '#22c55e' },
    { name: 'Remaining', value: (progress.totalLessons || 0) - progress.lessonsCompleted.length, color: '#6b7280' }
  ]

  const timeData = [
    { name: 'Week 1', time: Math.min(progress.timeSpent || 0, 120) },
    { name: 'Week 2', time: Math.max(0, Math.min((progress.timeSpent || 0) - 120, 120)) },
    { name: 'Week 3', time: Math.max(0, Math.min((progress.timeSpent || 0) - 240, 120)) },
    { name: 'Week 4', time: Math.max(0, (progress.timeSpent || 0) - 360) }
  ]

  const chartTypes = [
    { id: 'bar', label: 'Bar Chart', icon: BarChart3 },
    { id: 'pie', label: 'Pie Chart', icon: PieChartIcon },
    { id: 'line', label: 'Time Trend', icon: TrendingUp }
  ]

  const renderChart = () => {
    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={lessonProgressData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
              <XAxis 
                dataKey="name" 
                stroke={isDark ? '#9ca3af' : '#6b7280'}
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                stroke={isDark ? '#9ca3af' : '#6b7280'}
                fontSize={12}
                domain={[0, 1]}
                ticks={[0, 1]}
                tickFormatter={(value) => value === 1 ? '✓' : '✗'}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: isDark ? '#1f2937' : '#ffffff',
                  border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
                  borderRadius: '8px',
                  color: isDark ? '#f9fafb' : '#111827'
                }}
              />
              <Bar 
                dataKey="completed" 
                fill="#3b82f6"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: isDark ? '#1f2937' : '#ffffff',
                  border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
                  borderRadius: '8px',
                  color: isDark ? '#f9fafb' : '#111827'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        )

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
              <XAxis 
                dataKey="name" 
                stroke={isDark ? '#9ca3af' : '#6b7280'}
                fontSize={12}
              />
              <YAxis 
                stroke={isDark ? '#9ca3af' : '#6b7280'}
                fontSize={12}
                label={{ value: 'Minutes', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: isDark ? '#1f2937' : '#ffffff',
                  border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
                  borderRadius: '8px',
                  color: isDark ? '#f9fafb' : '#111827'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="time" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 6 }}
                activeDot={{ r: 8, stroke: '#3b82f6', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )

      default:
        return null
    }
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Progress Analytics
        </h3>
        
        {/* Chart type selector */}
        <div className="flex space-x-2">
          {chartTypes.map((type) => {
            const Icon = type.icon
            return (
              <motion.button
                key={type.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setChartType(type.id)}
                className={cn(
                  "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200",
                  chartType === type.id
                    ? "bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:block">{type.label}</span>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Chart */}
      <div className="w-full">
        {renderChart()}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {progress.lessonsCompleted.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Lessons Completed
          </div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {progress.quizzesPassed.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Quizzes Passed
          </div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {Math.round((progress.timeSpent || 0) / 60)}h
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Time Spent
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProgressChart

