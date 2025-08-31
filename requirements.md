You are my expert AI pair programmer. 
I need a **complete, end-to-end full stack project** for a C learning simulator targeted at B.Com students.

Do **not hallucinate**. If something is unclear, pause and ask me.

---

## TECH STACK
- Frontend: React + Vite + TailwindCSS + shadcn/ui + Framer Motion + lucide-react icons
- Backend: Node.js (Express)
- Authentication: JWT (with users.json for now)
- Analytics: Track lessons completed, quizzes passed, time spent
- Certificates: Generate downloadable PDF only when all modules & quizzes are completed
- PWA Support: Offline-friendly
- Secure compilation: GCC sandbox, timeout, cleanup

---

## FEATURES
1. **Lessons**
   - Presented in a **list layout** (not cards) with icons + hover animation
   - Topics covered (all must be included):
     - Variables, Data Types, Operators
     - If-Else, Switch
     - Loops: for, while, do-while, break, continue
     - Functions
     - Arrays, Strings
     - Pointers
     - File Handling
     - Structures & Unions
     - Error Handling
     - All standard headers with examples
   - Each lesson:
     - Title
     - Explanation
     - Line-by-line code explanation
     - B.Com related practice tasks
     - Quiz at the end
     - "Open in Simulator" button → auto-loads code in editor

2. **Simulator**
   - Online C editor with run button
   - Auto-loads lesson code
   - Students can edit & re-run
   - Handles input (scanf) with prompts
   - Timeout (15s), prevent infinite loops
   - Cleanup temp files
   - Optimized to not overload student devices

3. **Dashboard**
   - Shows progress: lessons done, quizzes passed, time spent
   - Analytics visualized with charts (Recharts)
   - Dark/Light theme toggle

4. **Gamification**
   - Quizzes after each lesson
   - Assignments with B.Com case studies
   - Certificate unlocked only after 100% completion

---

## SECURITY
- CORS enabled
- Rate limiting
- JWT authentication
- Sandboxing with timeout + cleanup
- Scalable for Docker/Firejail later
- Lightweight, optimized for student devices

---

## FILE STRUCTURE

project-root/
backend/
server.js
users.json
lessons.json
frontend/
index.html
vite.config.js
src/
pages/
Login.jsx
Dashboard.jsx
Lessons.jsx
Simulator.jsx
components/
Navbar.jsx
LessonList.jsx
CodeEditor.jsx
ProgressChart.jsx
styles/
utils/


-----------------------------------------------------------

## SAMPLE LESSON SEED (lessons.json)
```json
[
  {
    "id": 1,
    "title": "Variables and Data Types",
    "description": "Introduction to variables using B.Com accounting examples.",
    "code": "#include <stdio.h>\nint main() {\n   int revenue = 5000;\n   int expenses = 3000;\n   int profit = revenue - expenses;\n   printf(\"Profit = %d\", profit);\n   return 0;\n}",
    "explanation": [
      "#include <stdio.h> → standard I/O header",
      "int main() { → starting point of program",
      "int revenue = 5000; → declaring integer variable revenue",
      "int expenses = 3000; → declaring expenses",
      "int profit = revenue - expenses; → simple calculation",
      "printf(...) → prints output"
    ],
    "quiz": [
      {
        "question": "What is the correct data type for revenue?",
        "options": ["int", "char", "float"],
        "answer": "int"
      }
    ],
    "assignment": "Modify the program to take user input for revenue and expenses using scanf."
  }
]

--------------------------------------------------------------
TASKS FOR CURSOR

Scaffold full project with above file structure.

Implement backend (server.js):

Authentication (JWT)

Load users.json and lessons.json

Endpoints: /login, /progress, /run-code, /lessons

CORS, rate limiting, secure execution

Implement frontend:

Login page (techy, unique, modern, with dark/light toggle)

Dashboard with analytics & certificate unlock

Lessons list (interactive, B.Com examples, quizzes)

Simulator with editor + run output

Progress tracking UI

Integrate frontend with backend APIs.

Add analytics & certificate generator.

Make it a PWA.

Test everything works smoothly.

----------------------------------------------------------

IMPORTANT

Comment every line of backend code

Ensure frontend is professional, techy, unique, modern

Optimized & lightweight (no device overload)

No leaderboards

Do not miss any lessons or topics listed

Do not timeout code execution too early

When uncertain → ask before proceeding

--------------------------------------------------------------


---

✅ With this prompt:
- Cursor knows **exactly what to do**  
- It won’t skip lessons/topics  
- Lessons.json ensures content seed is ready  
- It builds frontend + backend + analytics + certificate in one go  
- You won’t get confused with scattered tasks  

---

👉 Do you want me to also prepare the **step-by-step review checklist** (so after Cursor builds, you can quickly verify nothing is missing before tomorrow)?

--------------------------------------------------------

Read requirements.md fully. Scaffold the entire frontend + backend + lessons + analytics + certificate system as described. Do not hallucinate. Do not skip any section.