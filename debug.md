# AI Agent Prompt — DEBUG

I ran the generated application and encountered these issues:

- The initial customers timers are too close together, where if the player takes really long on one order they will not be able to complete the next one. Please make the timer for each customer at least 10 seconds apart, with each one being a minimum of 30 seconds.
- Also, each of the orders for cookies and cupcakes are the same for each customer, which is too repetive. Please make each customers order unique by chnaging the required toppings.
- Also, the choices in the "add parts" section are the same every time, which is too repetitive. Please reorder the choices after each customer to make the game more difficult. 

---

## What I Need

1. Explain the issue in simple terms
2. Identify the exact file and location of the problem
3. Provide a corrected version (only what needs to change)
4. Explain why the fix works

---

## README Update Requirement

If the issue affects how the app is run or used:
- Update the README.md accordingly

---

## Context

Here is my current code:

const DESSERTS = [
  {
    id: "cookie",
    name: "Cookie",
    icon: "🍪",
    baseParts: ["Dough", "Shape", "Bake"],
    toppingOptions: ["Chocolate Chips", "Caramel Drizzle", "Strawberries", "Nuts"]
  },
  {
    id: "cupcake",
    name: "Cupcake",
    icon: "🧁",
    baseParts: ["Batter", "Bake", "Frosting"],
    toppingOptions: ["Sprinkles", "Cherry", "Blueberries", "Cream Swirl"]
  }
];

const CUSTOMER_TIME_SLOTS = [70, 55, 40];
const EXTRA_PART_OPTIONS = ["Glaze", "Powdered Sugar", "Banana Slices", "Jam"];
const PART_BUTTON_POOL = [
  ...new Set([
    ...DESSERTS.flatMap((dessert) => [...dessert.baseParts, ...dessert.toppingOptions]),
    ...EXTRA_PART_OPTIONS
  ])
];

function addCustomer() {
  const dessert = DESSERTS[Math.floor(Math.random() * DESSERTS.length)];
  const requiredParts = buildRequiredParts(dessert);
  const timeLimit = getNextCustomerTime();

  state.customers.push({
    id: state.nextCustomerId++,
    name: CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)],
    dessertId: dessert.id,
    dessertName: dessert.name,
    dessertIcon: dessert.icon,
    requiredParts,
    timeLeft: timeLimit,
    maxTime: timeLimit,
    status: "waiting",
    exitTimer: 0
  });
}

function selectCustomer(customerId) {
  if (state.gameOver) {
    return;
  }

  const customer = getCustomerById(customerId);
  if (!customer || customer.status !== "waiting") {
    return;
  }

  state.selectedCustomerId = customerId;
  state.currentBuild = {
    dessertId: customer.dessertId,
    dessertName: customer.dessertName,
    requiredParts: [...customer.requiredParts],
    addedParts: [],
    availableParts: getShuffledPartButtons(customer.requiredParts)
  };

  setMessage(`Building a ${customer.dessertName} for ${customer.name}. Add each part in order.`);
  renderAll();
}

function buildRequiredParts(dessert) {
  const toppingCount = dessert.id === "cookie" ? 2 : 2;
  const toppings = pickRandomItems(dessert.toppingOptions, toppingCount);
  return [...dessert.baseParts, ...toppings];
}

function pickRandomItems(items, count) {
  const shuffled = shuffleList(items);
  return shuffled.slice(0, count);
}

function getNextCustomerTime() {
  const activeTimes = state.customers
    .filter((customer) => customer.status === "waiting")
    .map((customer) => customer.maxTime);

  for (const timeSlot of CUSTOMER_TIME_SLOTS) {
    const hasConflict = activeTimes.some((time) => Math.abs(time - timeSlot) < 10);
    if (!hasConflict) {
      return timeSlot;
    }
  }

  return CUSTOMER_TIME_SLOTS[CUSTOMER_TIME_SLOTS.length - 1];
}

function getShuffledPartButtons(requiredParts) {
  const uniqueButtons = [...new Set([...requiredParts, ...PART_BUTTON_POOL])];
  return shuffleList(uniqueButtons);
}

function shuffleList(items) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
}

function getPartButtons() {
  if (!getSelectedCustomer() || !state.currentBuild) {
    return [];
  }

  return state.currentBuild.availableParts;
}
