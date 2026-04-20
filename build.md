# AI Agent Project Prompt — BUILD

IMPORTANT:
- Only focus on building the application
- Assume a clean, working implementation is expected
- Include a README with clear instructions on how to run the app

---

## Goal
Create a browser-based baking game that allows users to manage a bakery by both baking and serving customers in a timely manner.

---

## Technical Requirements
- Use HTML, CSS, and vanilla JavaScript only
- Must run by opening index.html in a browser
- No frameworks or external dependencies
- Keep the implementation simple and functional

---

## Features
The application must include:

- A clear user interface
- Instructions visible to the user
- At least 2 interactive features

Custom Features:
- Feature 1: Each customer should be served in under one minute, and a small timer should be displayed over each customers head so that the player knows how much time is remaining. 
- Feature 2: Customers should have a sad face and bakery item above their head before they get their dessert, and a happy face and removed bakery item after they are served their dessert. If dessert is not served before the timer runs out, customer keeps a sad face.

---

## Behavior & Logic
- User action: Build parts of cookie or cupcake that customer asks for, and serve dessert before timer runs out. 
- System response: Run timer and keep track of if orders are completed.  
- Success condition: Confetti falls from screen when dessert is served before timer runs out.  

---

## File Structure
Generate exactly these files:

- index.html
- styles.css
- script.js
- README.md

Ensure:
- All files are properly linked
- Code runs without console errors

---

## README Requirements
Create a README.md that includes:

- Project title
- Description of what the app does
- Features list
- Step-by-step instructions to run the app
- Requirements (browser, any dependencies if used)
- File structure overview

---

## Output Format
Provide:

1. Code for each file in separate sections
2. README.md
3. A short explanation of how the app works
