# BrainByte – Online Quiz Application

A multiple-choice quiz on **C programming** and **AIML basics**, built with plain HTML, CSS and JavaScript.

# Live Demo - https://rashityagi2448-pixel.github.io/BrainByte/

## Features
- 10 multiple-choice questions, including code-snippet questions
- Instant correct/incorrect feedback with a short explanation
- Next / Previous navigation and a progress bar
- Live score and a final result screen with answer review
- Restart button
- Streak counter, best score saved in the browser (localStorage)
- Sound effects using the Web Audio API, with a mute button
- Animations: screen transitions, shake/pop feedback, animated progress ring, confetti
- SVG icons, light theme, responsive layout, keyboard-accessible buttons and reduced-motion support

## Tech used
HTML5, CSS3, JavaScript (ES6). Hosting: Amazon S3 static website / GitHub Pages.

## Project structure
BrainByte-
├── index.html   # page structure (start, quiz, result screens)
├── style.css    # styling and responsive layout
├── script.js    # questions array, quiz logic, scoring
└── README.md

## How to run
1. Download or clone the repository.
2. Open `index.html` in any browser. No installation needed.

## How it works
- Questions are stored as an array of objects in `script.js`.
- `render()` draws the current question; `choose()` locks the answer and updates the score; `finish()` shows the review.
- To add a question, add a new object to the `questions` array.

## What I learned
Arrays and objects, functions, conditions, DOM manipulation, event handling, and static website deployment.

## Future improvements
Timer per question, shuffled questions, topic selection, saving high scores with an EC2 backend and RDS database.


