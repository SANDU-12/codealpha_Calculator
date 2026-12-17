const display = document.getElementById("display");
const expression = document.getElementById("expression");
const historyList = document.getElementById("historyList");
const themeToggle = document.getElementById("themeToggle");

let currentInput = "0";
let previousInput = null;
let operator = null;
let shouldResetDisplay = false;
let history = [];

function updateDisplay() {
  display.textContent = formatNumber(currentInput);
}

function formatNumber(value) {
  if (value === "Error") return value;
  const number = Number(value);
  if (!Number.isFinite(number)) return value;
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 10
  }).format(number);
}

function inputNumber(number) {
  if (currentInput === "Error" || shouldResetDisplay) {
    currentInput = number;
    shouldResetDisplay = false;
  } else {
    currentInput = currentInput === "0" ? number : currentInput + number;
  }
  updateDisplay();
}

function inputDecimal() {
  if (currentInput === "Error" || shouldResetDisplay) {
    currentInput = "0.";
    shouldResetDisplay = false;
  } else if (!currentInput.includes(".")) {
    currentInput += ".";
  }
  updateDisplay();
}

function chooseOperator(nextOperator) {
  if (currentInput === "Error") return;
  const inputValue = Number(currentInput);

  if (operator && !shouldResetDisplay) {
    calculate();
  } else {
    previousInput = inputValue;
  }

  operator = nextOperator;
  previousInput = Number(currentInput);
  expression.textContent = `${formatNumber(String(previousInput))} ${operator}`;
  shouldResetDisplay = true;
}

function calculate() {
  if (operator === null || previousInput === null || currentInput === "Error") return;

  const first = previousInput;
  const second = Number(currentInput);
  let result;

  switch (operator) {
    case "+": result = first + second; break;
    case "−": result = first - second; break;
    case "×": result = first * second; break;
    case "÷":
      if (second === 0) {
        currentInput = "Error";
        expression.textContent = "Cannot divide by zero";
        operator = null;
        previousInput = null;
        shouldResetDisplay = true;
        updateDisplay();
        return;
      }
      result = first / second;
      break;
    default: return;
  }

  result = Number.parseFloat(result.toPrecision(12));
  const calculation = `${formatNumber(String(first))} ${operator} ${formatNumber(String(second))}`;
  currentInput = String(result);
  expression.textContent = calculation;
  addToHistory(calculation, currentInput);
  operator = null;
  previousInput = null;
  shouldResetDisplay = true;
  updateDisplay();
}

function clearAll() {
  currentInput = "0";
  previousInput = null;
  operator = null;
  shouldResetDisplay = false;
  expression.textContent = "Ready when you are";
  updateDisplay();
}

function deleteLast() {
  if (currentInput === "Error" || shouldResetDisplay) {
    currentInput = "0";
    shouldResetDisplay = false;
  } else {
    currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : "0";
    if (currentInput === "-") currentInput = "0";
  }
  updateDisplay();
}

function changeSign() {
  if (currentInput === "0" || currentInput === "Error") return;
  currentInput = String(Number(currentInput) * -1);
  updateDisplay();
}

function percentage() {
  if (currentInput === "Error") return;
  currentInput = String(Number(currentInput) / 100);
  updateDisplay();
}

function addToHistory(calculation, result) {
  history.unshift({ calculation, result });
  history = history.slice(0, 8);
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = "";
  if (history.length === 0) {
    historyList.innerHTML = `
      <div class="empty-history">
        <span class="empty-icon">↗</span>
        <p>Your calculations will appear here.</p>
      </div>`;
    return;
  }

  history.forEach((item) => {
    const button = document.createElement("button");
    button.className = "history-item";
    button.type = "button";
    button.innerHTML = `
      <span class="history-expression"></span>
      <span class="history-result"></span>`;
    button.querySelector(".history-expression").textContent = item.calculation;
    button.querySelector(".history-result").textContent = `= ${formatNumber(item.result)}`;
    button.addEventListener("click", () => {
      currentInput = item.result;
      operator = null;
      previousInput = null;
      shouldResetDisplay = true;
      expression.textContent = `Loaded: ${item.calculation}`;
      updateDisplay();
    });
    historyList.appendChild(button);
  });
}

document.querySelector(".keypad").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number !== undefined) inputNumber(button.dataset.number);
  if (button.dataset.operator) chooseOperator(button.dataset.operator);

  switch (button.dataset.action) {
    case "clear": clearAll(); break;
    case "delete": deleteLast(); break;
    case "decimal": inputDecimal(); break;
    case "equals": calculate(); break;
    case "percent": percentage(); break;
    case "sign": changeSign(); break;
  }
});

document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/^[0-9]$/.test(key)) inputNumber(key);
  else if (key === ".") inputDecimal();
  else if (key === "+") chooseOperator("+");
  else if (key === "-") chooseOperator("−");
  else if (key === "*") chooseOperator("×");
  else if (key === "/") {
    event.preventDefault();
    chooseOperator("÷");
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
  } else if (key === "Backspace") deleteLast();
  else if (key === "Escape") clearAll();
  else if (key === "%") percentage();
});

document.getElementById("clearHistory").addEventListener("click", () => {
  history = [];
  renderHistory();
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  const isLight = document.body.classList.contains("light");
  themeToggle.textContent = isLight ? "☾" : "☼";
  themeToggle.setAttribute("aria-label", isLight ? "Toggle dark theme" : "Toggle light theme");
});

document.getElementById("year").textContent = new Date().getFullYear();
updateDisplay();
