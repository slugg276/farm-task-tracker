# Farm Task Tracker

A Node.js app for tracking farm tasks and dates — for both crops and animals.

It answers one question every morning: **what is overdue, what is due today, and what is coming up this week?**

This is my second GitHub project. The first, [Budget Tracker](https://github.com/slugg276/budget-tracker), was JavaScript in the browser. This one adds Node.js on the server: it serves the page, provides a small API, and saves tasks to a data file.

## Features

- Add tasks for 🌱 crops or 🐐 animals
- Due dates with daily, weekly or monthly repeats
- Completing a repeating task automatically schedules the next one
- Overdue, due today, next 7 days and later sections
- Filter by crops or animals
- Notes on each task (plot name, animal group, and so on)
- Example tasks on first run so you can see how it works
- Automated tests for the core date and task logic
- No external packages — only Node.js built-ins

## How to run it

You need [Node.js](https://nodejs.org/) 18 or newer.

```bash
git clone https://github.com/slugg276/farm-task-tracker.git
cd farm-task-tracker
npm start
```

Then open <http://localhost:3000>.

**On Windows, the easy way:** after downloading the project, just double-click
`start.bat` in the project folder. It checks Node.js is installed, starts the
app, and opens it in your browser. Keep that window open while you use the
app, and press `Ctrl+C` in it to stop.

Your tasks are saved in `data/tasks.json`, which is created on first run and kept out of Git.

## Run the tests

```bash
npm test
```

## API

| Method | Route | What it does |
| --- | --- | --- |
| `GET` | `/api/tasks` | List tasks, grouped into overdue / today / upcoming / later |
| `POST` | `/api/tasks` | Add a task |
| `POST` | `/api/tasks/:id/complete` | Complete a task (repeating tasks move to their next date) |
| `DELETE` | `/api/tasks/:id` | Delete a task |

Example:

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Water the tomatoes","category":"crops","dueDate":"2026-12-24","repeat":"daily"}'
```

## Project structure

```text
farm-task-tracker/
├── start.bat          # Windows: double-click to start the app
├── server.js          # Node.js server and API routes
├── src/
│   └── tasks.js       # Task logic: validation, repeats, date buckets
├── public/
│   ├── index.html     # Page structure
│   ├── styles.css     # Layout and colours
│   └── app.js         # Browser code that talks to the API
├── test/
│   └── tasks.test.js  # Automated tests
└── package.json
```

## What I learned

- How Node.js runs JavaScript outside the browser
- How a server answers requests and serves files
- How an API works: routes, HTTP methods and JSON
- How to save data to a file from the server
- How to test date logic, including repeating tasks

## Ideas for later

- Weather and watering advice for my area
- Harvest and yield records per crop
- Animal health and feeding records
- Feed and seed stock with low-stock warnings
- Costs per crop, linked to my Budget Tracker
