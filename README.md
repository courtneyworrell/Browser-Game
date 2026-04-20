# Browser-Game

# Bakery Rush

## Description
Bakery Rush is a simple browser-based baking game built with HTML, CSS, and vanilla JavaScript. The player manages a bakery by selecting waiting customers, building the cookie or cupcake they requested, and serving the dessert before the customer's countdown timer reaches zero. The game ends immediately if even one customer is missed.

## Features
- Clear browser-based interface with visible gameplay instructions
- Pink bakery-themed background and refreshed visual styling
- Pause and play button so the current round can be stopped and resumed without restarting
- Customer line with countdown timers displayed above each customer's head and spaced apart for fairer play
- Dessert-building interaction for cookies and cupcakes using longer step-by-step recipes with varying toppings
- Mixed ingredient button panel with extra incorrect options that reshuffle for each customer
- Fixed scoring values: cookies are worth 10 points and cupcakes are worth 15 points
- Customer mood changes from sad to happy when served on time
- Bakery item icon shown above customers before service and removed after service
- Bigger celebration effect with extra confetti and falling dessert emoji when an order is completed
- Game ends immediately when a customer is missed
- Score tracking for served and missed customers
- Restart button to begin a new game immediately

## How To Run
1. Open the project folder.
2. Double-click `index.html`, or right-click it and open it in any modern web browser.
3. Read the on-screen instructions.
4. Click a customer in the line.
5. Add the correct dessert parts in order while avoiding extra ingredient buttons that do not belong in the recipe, which reshuffle for each new order.
6. Click `Serve Dessert` before the customer's timer runs out.
7. Use `Pause` if you want to stop the current round and `Play` to continue it.
8. Restart the game if any customer is missed, because the round ends immediately.

## Requirements
- A modern web browser such as Chrome, Safari, Edge, or Firefox
- No external dependencies
- No installation steps required

## File Structure
- `index.html` - Main application markup and layout
- `styles.css` - Pink visual styling, responsive layout, and celebration animation styles
- `script.js` - Game logic, timers, dessert building, customer state, pause control, scoring, and interactions
- `README.md` - Project overview and run instructions
