import jsPDF from 'jspdf'

export const generateCertificate = (userData, progressData) => {
  const doc = new jsPDF('landscape', 'mm', 'a4')
  
  // Set background
  doc.setFillColor(59, 130, 246) // Blue background
  doc.rect(0, 0, 297, 210, 'F')
  
  // Add border
  doc.setDrawColor(255, 255, 255)
  doc.setLineWidth(3)
  doc.rect(10, 10, 277, 190)
  
  // Title
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(36)
  doc.setFont('helvetica', 'bold')
  doc.text('Certificate of Completion', 148.5, 60, { align: 'center' })
  
  // Subtitle
  doc.setFontSize(18)
  doc.setFont('helvetica', 'normal')
  doc.text('C Programming Fundamentals', 148.5, 80, { align: 'center' })
  
  // Student name
  doc.setFontSize(24)
  doc.setFont('helvetica', 'bold')
  doc.text(`This is to certify that ${userData.name}`, 148.5, 110, { align: 'center' })
  
  // Achievement text
  doc.setFontSize(16)
  doc.setFont('helvetica', 'normal')
  doc.text('has successfully completed all lessons and quizzes', 148.5, 130, { align: 'center' })
  doc.text('in the C Programming Simulator course.', 148.5, 145, { align: 'center' })
  
  // Stats
  doc.setFontSize(14)
  doc.text(`Lessons Completed: ${progressData.lessonsCompleted.length}`, 50, 170)
  doc.text(`Quizzes Passed: ${progressData.quizzesPassed.length}`, 50, 180)
  doc.text(`Total Time Spent: ${Math.round(progressData.timeSpent / 60)} hours`, 50, 190)
  
  // Date
  const today = new Date()
  const dateStr = today.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })
  doc.text(`Date: ${dateStr}`, 200, 190)
  
  // Signature line
  doc.setDrawColor(255, 255, 255)
  doc.line(50, 200, 120, 200)
  doc.text('Instructor Signature', 85, 210, { align: 'center' })
  
  // Course info
  doc.setFontSize(12)
  doc.text('Course: C Programming Simulator for B.Com Students', 148.5, 200, { align: 'center' })
  
  return doc
}

export const downloadCertificate = (userData, progressData) => {
  const doc = generateCertificate(userData, progressData)
  const fileName = `C_Programming_Certificate_${userData.name.replace(/\s+/g, '_')}.pdf`
  doc.save(fileName)
}

