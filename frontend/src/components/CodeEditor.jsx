import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Play, RotateCcw, Download, Upload, Settings } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'
import { cn } from '../utils/cn'

const CodeEditor = ({ 
  initialCode = '', 
  onCodeChange, 
  onRunCode, 
  isRunning = false,
  output = '',
  error = ''
}) => {
  const { isDark } = useTheme()
  const [code, setCode] = useState(initialCode)
  const [showSettings, setShowSettings] = useState(false)
  const [fontSize, setFontSize] = useState(14)
  const [tabSize, setTabSize] = useState(4)
  const textareaRef = useRef(null)

  useEffect(() => {
    setCode(initialCode)
  }, [initialCode])

  useEffect(() => {
    if (onCodeChange) {
      onCodeChange(code)
    }
  }, [code, onCodeChange])

  const handleCodeChange = (e) => {
    setCode(e.target.value)
  }

  const handleTabKey = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const start = e.target.selectionStart
      const end = e.target.selectionEnd
      
      const newCode = code.substring(0, start) + ' '.repeat(tabSize) + code.substring(end)
      setCode(newCode)
      
      // Set cursor position after tab
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + tabSize
      }, 0)
    }
  }

  const handleKeyDown = (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault()
      handleRunCode()
    }
    handleTabKey(e)
  }

  const handleRunCode = () => {
    if (onRunCode) {
      onRunCode(code)
    }
  }

  const handleReset = () => {
    setCode(initialCode)
  }

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'c_program.c'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setCode(e.target.result)
      }
      reader.readAsText(file)
    }
  }

  const getLineNumbers = () => {
    const lines = code.split('\n')
    return lines.map((_, index) => index + 1).join('\n')
  }

  return (
    <div className="card">
      {/* Editor Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span className="ml-3 text-sm font-medium text-gray-600 dark:text-gray-400">
            C Program
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
          
          <input
            type="file"
            accept=".c,.txt"
            onChange={handleFileUpload}
            className="hidden"
            id="file-upload"
          />
          <label
            htmlFor="file-upload"
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
          </label>
          
          <button
            onClick={handleDownload}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
          >
            <Download className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleReset}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRunCode}
            disabled={isRunning}
            className={cn(
              "flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200",
              isRunning
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-green-600 hover:bg-green-700 text-white"
            )}
          >
            <Play className="w-4 h-4" />
            <span>{isRunning ? 'Running...' : 'Run Code'}</span>
          </motion.button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="p-4 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600"
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Font Size
              </label>
              <input
                type="range"
                min="10"
                max="20"
                value={fontSize}
                onChange={(e) => setFontSize(parseInt(e.target.value))}
                className="w-full"
              />
              <span className="text-sm text-gray-500">{fontSize}px</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tab Size
              </label>
              <select
                value={tabSize}
                onChange={(e) => setTabSize(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value={2}>2 spaces</option>
                <option value={4}>4 spaces</option>
                <option value={8}>8 spaces</option>
              </select>
            </div>
          </div>
        </motion.div>
      )}

      {/* Code Editor */}
      <div className="relative">
        {/* Line Numbers */}
        <div 
          className="absolute left-0 top-0 w-12 h-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs font-mono p-2 select-none overflow-hidden"
          style={{ fontSize: `${fontSize}px` }}
        >
          <pre>{getLineNumbers()}</pre>
        </div>
        
        {/* Code Textarea */}
        <textarea
          ref={textareaRef}
          value={code}
          onChange={handleCodeChange}
          onKeyDown={handleKeyDown}
          className={cn(
            "w-full h-96 p-4 pl-16 font-mono text-sm border-0 resize-none focus:outline-none focus:ring-0",
            isDark ? "bg-gray-900 text-gray-100" : "bg-white text-gray-900"
          )}
          style={{ 
            fontSize: `${fontSize}px`,
            lineHeight: '1.5',
            tabSize: tabSize
          }}
          placeholder="// Write your C program here...
#include <stdio.h>

int main() {
    printf(\"Hello, World!\\n\");
    return 0;
}"
          spellCheck={false}
        />
      </div>

      {/* Output Panel */}
      {(output || error) && (
        <div className="border-t border-gray-200 dark:border-gray-700">
          <div className="p-4">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Output
            </h4>
            
            {error && (
              <div className="mb-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="text-sm text-red-800 dark:text-red-200 font-mono">
                  {error}
                </div>
              </div>
            )}
            
            {output && (
              <div className="p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg">
                <div className="text-sm text-gray-800 dark:text-gray-200 font-mono whitespace-pre-wrap">
                  {output}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Info */}
      <div className="p-3 bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600 text-xs text-gray-500 dark:text-gray-400">
        <span className="font-medium">Shortcuts:</span> Ctrl+Enter to run • Tab for indentation
      </div>
    </div>
  )
}

export default CodeEditor

