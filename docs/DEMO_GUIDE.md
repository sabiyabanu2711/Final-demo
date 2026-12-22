# Week 8 Final Demo — Submission & Walkthrough Guide

## 1. One-Sentence Hand-In Summary

> I must present the TaskFlow full-stack project in a recorded 5-minute walkthrough video to my mentor, submit the video link with mentor feedback notes, and share a project update with a screenshot on LinkedIn tagging SDM Technology.

---

## 2. 5-Minute Walkthrough Video Script

Keep the recording under 5 minutes, speak clearly, and show the main user flow plus a quick look at the architecture.

### 0:00 – 0:40 | Introduction & Goal
- Greet your mentor and introduce the project:
  *"Hi, I'm presenting my Week 8 Final Demo: **TaskFlow**, a full-stack Task & Project Tracker built using React, Vite, Node.js, and Express."*
- Briefly explain what problem it solves: teams and interns need a clean way to track deliverables, priorities, and completion progress in real time.

### 0:40 – 2:45 | Live Main Flow Demo (Browser)
1. **Point out the Dashboard**: Show the **API Connected** badge, the 4 live KPI cards (`Total`, `To Do`, `In Progress`, `Completed`), and the completion progress bar.
2. **Create a Task**: Click **New Task**, fill in a title (e.g., *"Record Week 8 Final Demo"*), select Priority (`High`), Category (`Frontend`), and Due Date, then click **Create Task**. Point out the toast notification and updated KPI count.
3. **Update Status**: Change a task status directly using the status dropdown or status icon, and show the completion bar updating immediately.
4. **Edit & Filter**: Click the **Edit** icon on a task, update its description, save it, then demonstrate filtering by **Status tab**, **Priority**, and **Search**.
5. **Persistence Proof**: Refresh the browser page (`F5`) to show that all changes are saved persistently in the Node.js backend (`server/data/tasks.json`).
6. **Delete Flow**: Delete the demo task using the inline confirmation (`Delete -> Yes`).

### 2:45 – 4:10 | Code & Architecture Overview (VS Code / Editor)
- Show the clean separation into `client/` (React) and `server/` (Node.js + Express):
  - `server/src/app.js`: REST API endpoints (`GET`, `POST`, `PATCH`, `DELETE`), validation, and error handling.
  - `server/src/store.js`: File-backed JSON persistence with serialized writes.
  - `client/src/App.jsx` & `client/src/api.js`: Modular components (`Header`, `StatsBar`, `FilterBar`, `TaskCard`, `TaskFormModal`) communicating via `/api`.

### 4:10 – 4:50 | Testing & Wrap-Up
- Run `npm test` in the terminal to show all API integration tests passing.
- Summarize key learnings: REST API design, client-server state synchronization, input validation, and clean documentation.
- Thank the mentor and ask for feedback.

---

## 3. Mentor Feedback Notes Template

Copy and fill this out after your mentor review:

- **Project Name:** TaskFlow — Full-Stack Task & Project Tracker
- **Demo Video Link:** `<paste-your-video-link-here>`
- **Mentor Name:** `<mentor-name>`
- **Review Date:** `<YYYY-MM-DD>`
- **What Worked Well:**
  - Clean, intuitive React dashboard UI with live completion tracking
  - End-to-end CRUD operations persisted in the Node.js/Express backend
  - Automated backend API tests and clear README documentation
- **Mentor Suggestions / Improvements Noted:**
  - `<note 1 from mentor>`
  - `<note 2 from mentor>`
- **Next Steps:**
  - `<action item based on mentor feedback>`

---

## 4. LinkedIn Post Draft (After Submission)

Attach `./docs/screenshot.png` to your LinkedIn post and tag the **SDM Technology** page.

```text
Excited to share my Week 8 Final Demo project from my Full-Stack Internship with @SDM Technology!

I built TaskFlow — a full-stack Task & Project Tracker designed to keep project milestones organized and measurable.

What I built:
- Responsive React + Vite frontend with live KPI summary cards, search, and multi-facet filtering
- Node.js + Express REST API with payload validation, proper HTTP status codes, and JSON persistence
- Automated backend integration tests using Node's built-in test runner

What I learned:
- Structuring clean client-server API contracts and handling errors gracefully
- Managing React component state and syncing updates with backend persistence
- Writing developer-friendly documentation and presenting a focused 5-minute product demo

Thank you to the mentors at @SDM Technology for the guidance throughout this internship!

#FullStackDevelopment #React #NodeJS #Express #WebDevelopment #Internship #SDMTechnology
```
