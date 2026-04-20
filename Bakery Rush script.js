const DESSERTS = [
  {
    id: "cookie",
    name: "Cookie",
    icon: "🍪",
    points: 10,
    baseParts: ["Dough", "Shape", "Bake"],
    toppingOptions: ["Chocolate Chips", "Caramel Drizzle", "Strawberries", "Nuts"]
  },
  {
    id: "cupcake",
    name: "Cupcake",
    icon: "🧁",
    points: 15,
    baseParts: ["Batter", "Bake", "Frosting"],
    toppingOptions: ["Sprinkles", "Cherry", "Blueberries", "Cream Swirl"]
  }
];

const CUSTOMER_NAMES = ["Mia", "Leo", "Ava", "Noah", "Ruby", "Owen", "Ella", "Luca"];
const GAME_DURATION = 120;
const CUSTOMER_TIME_SLOTS = [70, 55, 40];
const MAX_ACTIVE_CUSTOMERS = 3;
const EXTRA_PART_OPTIONS = ["Glaze", "Powdered Sugar", "Banana Slices", "Jam"];
const PART_BUTTON_POOL = [
  ...new Set([
    ...DESSERTS.flatMap((dessert) => [...dessert.baseParts, ...dessert.toppingOptions]),
    ...EXTRA_PART_OPTIONS
  ])
];

const state = {
  score: 0,
  served: 0,
  missed: 0,
  gameTimeLeft: GAME_DURATION,
  nextCustomerId: 1,
  customers: [],
  selectedCustomerId: null,
  currentBuild: null,
  gameOver: false,
  isPaused: false,
  tickId: null,
  spawnCounter: 0
};

const scoreEl = document.getElementById("score");
const servedEl = document.getElementById("served-count");
const missedEl = document.getElementById("missed-count");
const gameTimerEl = document.getElementById("game-timer");
const customerListEl = document.getElementById("customer-list");
const selectedOrderEl = document.getElementById("selected-order");
const builderNameEl = document.getElementById("builder-name");
const builderPartsEl = document.getElementById("builder-parts");
const partButtonsEl = document.getElementById("part-buttons");
const messageBoxEl = document.getElementById("message-box");
const serveButtonEl = document.getElementById("serve-button");
const clearButtonEl = document.getElementById("clear-button");
const restartButtonEl = document.getElementById("restart-button");
const pauseButtonEl = document.getElementById("pause-button");
const celebrationLayerEl = document.getElementById("celebration-layer");

function initGame() {
  clearInterval(state.tickId);
  Object.assign(state, {
    score: 0,
    served: 0,
    missed: 0,
    gameTimeLeft: GAME_DURATION,
    nextCustomerId: 1,
    customers: [],
    selectedCustomerId: null,
    currentBuild: null,
    gameOver: false,
    isPaused: false,
    tickId: null,
    spawnCounter: 0
  });

  while (state.customers.length < 2) {
    addCustomer();
  }

  setMessage("Select a customer and build the dessert they want.");
  renderAll();
  state.tickId = setInterval(runTick, 1000);
}

function runTick() {
  if (state.gameOver || state.isPaused) {
    return;
  }

  state.gameTimeLeft -= 1;
  state.spawnCounter += 1;

  const missedCustomer = updateCustomerTimers();
  if (missedCustomer) {
    handleMissedCustomer(missedCustomer);
    renderAll();
    return;
  }

  removeFinishedCustomers();

  if (state.spawnCounter >= 6) {
    state.spawnCounter = 0;
    if (countOpenCustomers() < MAX_ACTIVE_CUSTOMERS) {
      addCustomer();
    }
  }

  if (state.gameTimeLeft <= 0) {
    finishGame();
  }

  renderAll();
}

function finishGame() {
  state.gameOver = true;
  state.isPaused = false;
  clearInterval(state.tickId);
  state.selectedCustomerId = null;
  state.currentBuild = null;
  setMessage(`Game over. Final score ${state.score}. Served ${state.served}, missed ${state.missed}.`);
  renderAll();
}

function togglePause() {
  if (state.gameOver) {
    return;
  }

  state.isPaused = !state.isPaused;
  setMessage(state.isPaused ? "Game paused. Click Play to continue the round." : "Game resumed.");
  renderAll();
}

function countOpenCustomers() {
  return state.customers.filter((customer) => customer.status === "waiting").length;
}

function updateCustomerTimers() {
  for (const customer of state.customers) {
    if (customer.status === "waiting") {
      customer.timeLeft -= 1;

      if (customer.timeLeft <= 0) {
        customer.timeLeft = 0;
        return customer;
      }
    } else if (customer.status === "served" && customer.exitTimer > 0) {
      customer.exitTimer -= 1;
    }
  }

  return null;
}

function handleMissedCustomer(customer) {
  customer.status = "missed";
  customer.exitTimer = 3;
  state.missed += 1;

  if (state.selectedCustomerId === customer.id) {
    state.selectedCustomerId = null;
    state.currentBuild = null;
  }

  setMessage(`${customer.name} was missed. The bakery day ends immediately.`);
  finishGame();
}

function removeFinishedCustomers() {
  state.customers = state.customers.filter((customer) => customer.status !== "served" || customer.exitTimer > 0);
}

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
  if (state.gameOver || state.isPaused) {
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

function addPart(part) {
  const customer = getSelectedCustomer();
  if (!customer || !state.currentBuild || state.gameOver || state.isPaused) {
    setMessage("Select a waiting customer before adding dessert parts.");
    return;
  }

  const nextExpectedPart = state.currentBuild.requiredParts[state.currentBuild.addedParts.length];
  if (part !== nextExpectedPart) {
    setMessage(`Wrong part. ${customer.name} needs ${nextExpectedPart} next.`);
    return;
  }

  state.currentBuild.addedParts.push(part);
  setMessage(`${part} added to ${customer.name}'s ${state.currentBuild.dessertName}.`);
  renderAll();
}

function clearBuild() {
  if (!state.currentBuild || state.gameOver || state.isPaused) {
    return;
  }

  state.currentBuild.addedParts = [];
  setMessage("Dessert cleared. Build it again from the first part.");
  renderAll();
}

function serveDessert() {
  if (state.gameOver || state.isPaused) {
    return;
  }

  const customer = getSelectedCustomer();
  if (!customer || !state.currentBuild) {
    setMessage("Choose a customer and build their dessert first.");
    return;
  }

  const builtParts = state.currentBuild.addedParts;
  const requiredParts = state.currentBuild.requiredParts;
  const isComplete =
    builtParts.length === requiredParts.length &&
    builtParts.every((part, index) => part === requiredParts[index]);

  if (!isComplete) {
    setMessage("The dessert is not complete yet.");
    return;
  }

  customer.status = "served";
  customer.exitTimer = 3;
  state.score += getDessertById(customer.dessertId).points;
  state.served += 1;
  launchCelebration(customer.dessertIcon);
  setMessage(`${customer.name} is happy and served on time.`);

  state.selectedCustomerId = null;
  state.currentBuild = null;

  if (countOpenCustomers() < MAX_ACTIVE_CUSTOMERS) {
    addCustomer();
  }

  renderAll();
}

function getCustomerById(customerId) {
  return state.customers.find((customer) => customer.id === customerId);
}

function getSelectedCustomer() {
  return getCustomerById(state.selectedCustomerId);
}

function getDessertById(dessertId) {
  return DESSERTS.find((dessert) => dessert.id === dessertId);
}

function buildRequiredParts(dessert) {
  const toppings = pickRandomItems(dessert.toppingOptions, 2);
  return [...dessert.baseParts, ...toppings];
}

function pickRandomItems(items, count) {
  return shuffleList(items).slice(0, count);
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

function getBuilderPartsLabel() {
  if (!state.currentBuild || !state.currentBuild.addedParts.length) {
    return "Parts: none";
  }

  return `Parts: ${state.currentBuild.addedParts.join(" -> ")}`;
}

function launchCelebration(dessertIcon) {
  const colors = ["#f25f5c", "#ffe066", "#70c1b3", "#247ba0", "#b388eb", "#ff8fab"];

  for (let index = 0; index < 42; index += 1) {
    const confetti = document.createElement("div");
    confetti.className = "celebration-piece confetti";
    confetti.style.left = `${Math.random() * 100}%`;
    confetti.style.background = colors[index % colors.length];
    confetti.style.animationDuration = `${2.4 + Math.random() * 1.8}s`;
    confetti.style.transform = `translateY(0) rotate(${Math.random() * 180}deg)`;
    celebrationLayerEl.appendChild(confetti);
    removeCelebrationPiece(confetti, 5000);
  }

  for (let index = 0; index < 18; index += 1) {
    const emojiPiece = document.createElement("div");
    emojiPiece.className = "celebration-piece emoji";
    emojiPiece.style.left = `${Math.random() * 100}%`;
    emojiPiece.style.animationDuration = `${2.8 + Math.random() * 1.6}s`;
    emojiPiece.style.transform = `translateY(0) rotate(${Math.random() * 180}deg)`;
    emojiPiece.textContent = dessertIcon;
    celebrationLayerEl.appendChild(emojiPiece);
    removeCelebrationPiece(emojiPiece, 5200);
  }
}

function removeCelebrationPiece(piece, delay) {
  window.setTimeout(() => {
    piece.remove();
  }, delay);
}

function getPartButtons() {
  if (!getSelectedCustomer() || !state.currentBuild) {
    return [];
  }

  return state.currentBuild.availableParts;
}

function setMessage(message) {
  messageBoxEl.textContent = message;
}

function renderAll() {
  renderStats();
  renderCustomers();
  renderSelectedOrder();
  renderBuilder();
  renderPartButtons();
  renderActions();
  renderPauseButton();
}

function renderStats() {
  scoreEl.textContent = state.score;
  servedEl.textContent = state.served;
  missedEl.textContent = state.missed;
  gameTimerEl.textContent = state.isPaused ? "Paused" : `${Math.max(0, state.gameTimeLeft)}s`;
}

function renderCustomers() {
  customerListEl.innerHTML = "";

  if (!state.customers.length) {
    customerListEl.innerHTML = '<div class="empty-card">No customers are in line right now.</div>';
    return;
  }

  state.customers.forEach((customer) => {
    const card = document.createElement("article");
    const patiencePercent = (customer.timeLeft / customer.maxTime) * 100;
    const fillClass = patiencePercent > 60 ? "good" : patiencePercent > 30 ? "warn" : "bad";
    const isSelected = state.selectedCustomerId === customer.id;
    const servedClass = customer.status === "served" ? " served-card" : "";
    const missedClass = customer.status === "missed" ? " missed-card" : "";

    card.className = `customer-card${isSelected ? " selected-highlight" : ""}${servedClass}${missedClass}`;

    const face = customer.status === "served" ? "😊" : "☹️";
    const orderIcon = customer.status === "served" ? "" : customer.dessertIcon;
    const timerText = customer.status === "waiting" ? `${customer.timeLeft}s` : customer.status.toUpperCase();

    card.innerHTML = `
      <div class="customer-visual">
        <span class="timer-bubble">${timerText}</span>
        <span class="face-bubble">${face}</span>
        ${orderIcon ? `<span class="order-bubble">${orderIcon}</span>` : ""}
      </div>
      <div class="customer-top">
        <div>
          <strong>${customer.name}</strong>
          <div>${customer.status === "served" ? "Dessert received" : `Wants a ${customer.dessertName}`}</div>
        </div>
      </div>
      <div class="patience-track">
        <div class="patience-fill ${fillClass}" style="width: ${Math.max(0, patiencePercent)}%"></div>
      </div>
    `;

    const actions = document.createElement("div");
    actions.className = "customer-actions";

    const selectButton = document.createElement("button");
    selectButton.type = "button";
    selectButton.className = "secondary-button";
    selectButton.textContent = customer.status === "waiting" ? "Prepare Order" : "Finished";
    selectButton.disabled = customer.status !== "waiting" || state.gameOver || state.isPaused;
    selectButton.addEventListener("click", () => selectCustomer(customer.id));
    actions.appendChild(selectButton);

    card.appendChild(actions);
    customerListEl.appendChild(card);
  });
}

function renderSelectedOrder() {
  const customer = getSelectedCustomer();

  if (!customer || !state.currentBuild) {
    selectedOrderEl.className = "selected-order empty-card";
    selectedOrderEl.textContent = "Choose a customer to begin.";
    return;
  }

  const dessert = getDessertById(customer.dessertId);
  selectedOrderEl.className = "selected-order";
  selectedOrderEl.innerHTML = `
    <strong>${customer.name}</strong>
    <div>Order: ${customer.dessertName} ${customer.dessertIcon}</div>
    <div>Required parts: ${customer.requiredParts.join(" -> ")}</div>
    <div>Worth: ${dessert.points} points</div>
  `;
}

function renderBuilder() {
  if (!state.currentBuild) {
    builderNameEl.textContent = "No dessert started";
    builderPartsEl.textContent = "Parts: none";
    return;
  }

  builderNameEl.textContent = state.currentBuild.dessertName;
  builderPartsEl.textContent = getBuilderPartsLabel();
}

function renderPartButtons() {
  partButtonsEl.innerHTML = "";

  const buttons = getPartButtons();
  if (!buttons.length) {
    partButtonsEl.innerHTML = '<div class="empty-card">Part buttons appear after you select a customer.</div>';
    return;
  }

  buttons.forEach((part) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "part-button";
    button.textContent = part;
    button.disabled = state.gameOver || state.isPaused;
    button.addEventListener("click", () => addPart(part));
    partButtonsEl.appendChild(button);
  });
}

function renderActions() {
  const customer = getSelectedCustomer();
  const canInteract = Boolean(customer && state.currentBuild && !state.gameOver && !state.isPaused);
  const canServe =
    canInteract &&
    state.currentBuild.addedParts.length === state.currentBuild.requiredParts.length;

  clearButtonEl.disabled = !canInteract;
  serveButtonEl.disabled = !canServe;
}

function renderPauseButton() {
  pauseButtonEl.textContent = state.isPaused ? "Play" : "Pause";
  pauseButtonEl.disabled = state.gameOver;
}

restartButtonEl.addEventListener("click", initGame);
pauseButtonEl.addEventListener("click", togglePause);
clearButtonEl.addEventListener("click", clearBuild);
serveButtonEl.addEventListener("click", serveDessert);

initGame();
