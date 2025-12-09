const mainDisplay = document.getElementById('main-display');
const smallDisplay = document.getElementById('small-display');
const historyList = document.getElementById('history-list');

let current = '0';
let previous = null;
let operator = null;
let waitingForNewNumber = false;
const history = [];

function render() {
  mainDisplay.textContent = current;
  smallDisplay.textContent = previous !== null ? `${previous} ${operator || ''}` : '';
}

function calculate(aStr, bStr, op) {
  const a = parseFloat(aStr);
  const b = parseFloat(bStr);

  if (op === '/' && b === 0) return 'Erro';

  const ops = {
    '+': a + b,
    '-': a - b,
    '*': a * b,
    '/': a / b
  };

  const res = ops[op];
  return parseFloat(res.toPrecision(12));
}

function inputNumber(num) {
  if (waitingForNewNumber) {
    current = '0';
    waitingForNewNumber = false;
  }

  if (num === '.') {
    if (!current.includes('.')) current += '.';
  } else {
    current = current === '0' ? num : current + num;
  }

  render();
}

function handleOperator(op) {
  if (operator && !waitingForNewNumber) {
    const result = calculate(previous, current, operator);
    addToHistory(previous, operator, current, result);
    current = String(result);
    previous = current;
  } else {
    previous = current;
  }

  operator = op;
  waitingForNewNumber = true;
  render();
}

function handleEquals() {
  if (!operator || previous === null) return;

  const result = calculate(previous, current, operator);
  addToHistory(previous, operator, current, result);

  current = String(result);
  previous = null;
  operator = null;
  waitingForNewNumber = true;
  render();
}

function addToHistory(a, op, b, res) {
  history.push({ expression: `${a} ${op} ${b}`, result: res });
  updateHistoryUI();
}

function updateHistoryUI() {
  historyList.innerHTML = "";
  [...history].reverse().forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${item.expression} = ${item.result}`;
    li.onclick = () => {
      current = String(item.result);
      previous = null;
      operator = null;
      waitingForNewNumber = false;
      render();
    };
    historyList.appendChild(li);
  });
}

function clearAll() {
  current = '0';
  previous = null;
  operator = null;
  waitingForNewNumber = false;
  render();
}

function backspace() {
  if (waitingForNewNumber) return;
  current = current.length > 1 ? current.slice(0, -1) : '0';
  render();
}

// Eventos dos botões
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', () => {

    if (btn.hasAttribute('data-number')) {
      return inputNumber(btn.getAttribute('data-number'));
    }

    if (btn.hasAttribute('data-action')) {
      const action = btn.getAttribute('data-action');
      if (action === 'clear') return clearAll();
      if (action === 'back') return backspace();
      if (action === 'equals') return handleEquals();
      if (action === 'operation') {
        return handleOperator(btn.getAttribute('data-op'));
      }
    }
  });
});

render();