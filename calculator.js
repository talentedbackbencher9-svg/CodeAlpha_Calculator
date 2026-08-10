 const expressionEl = document.getElementById('expression');
  const resultEl     = document.getElementById('result');

  let expression = '';      // The full expression being built
  let justEvaluated = false;

  // ---------- UI helpers ----------
  function updateDisplay() {
    // Show a friendly version of the expression
    expressionEl.textContent = expression
      .replace(/\*/g, '×')
      .replace(/\//g, '÷');

    // Real-time result preview
    const preview = evaluate(expression);
    resultEl.textContent = preview === null ? '0' : formatNumber(preview);
  }

  function formatNumber(n) {
    if (!isFinite(n)) return 'Error';
    // Trim long floats
    return parseFloat(n.toPrecision(12)).toString();
  }

  // ---------- Safe evaluator ----------
  // Only allows digits, decimal point, and the four operators + - * / %
  function evaluate(expr) {
    if (!expr || /[+\-*/%]$/.test(expr)) return null; // trailing operator
    if (!/^[\d+\-*/.%\s()]+$/.test(expr)) return null;
    try {
      // Replace % with a decimal division (e.g. 50% -> 0.5)
      const safe = expr.replace(/(\d+(\.\d+)?)%/g, '($1/100)');
      // eslint-disable-next-line no-new-func
      const value = Function(`"use strict"; return (${safe})`)();
      return typeof value === 'number' ? value : null;
    } catch {
      return null;
    }
  }

  // ---------- Input handling ----------
  function appendValue(val) {
    const lastChar = expression.slice(-1);
    const operators = ['+', '-', '*', '/', '%'];

    // If we just finished an evaluation, start fresh unless user continues
    if (justEvaluated) {
      if (operators.includes(val)) {
        // Continue using the previous result
        expression = resultEl.textContent;
      } else {
        expression = '';
      }
      justEvaluated = false;
    }

    // Prevent two operators in a row
    if (operators.includes(val) && operators.includes(lastChar)) {
      expression = expression.slice(0, -1) + val;
    } else {
      expression += val;
    }
    updateDisplay();
  }

  function clearAll() {
    expression = '';
    justEvaluated = false;
    resultEl.textContent = '0';
    expressionEl.textContent = '';
  }

  function backspace() {
    if (justEvaluated) { clearAll(); return; }
    expression = expression.slice(0, -1);
    updateDisplay();
  }

  function compute() {
    const value = evaluate(expression);
    if (value === null) {
      resultEl.textContent = 'Error';
      return;
    }
    expressionEl.textContent = expression
      .replace(/\*/g, '×')
      .replace(/\//g, '÷') + ' =';
    expression = formatNumber(value);
    resultEl.textContent = expression;
    justEvaluated = true;
  }

  // ---------- Button clicks ----------
  document.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      const val    = btn.dataset.value;
      const action = btn.dataset.action;

      if (action === 'clear')     clearAll();
      else if (action === 'backspace') backspace();
      else if (action === 'equals')    compute();
      else if (val !== undefined)      appendValue(val);
    });
  });

  // ---------- Keyboard support (bonus) ----------
  document.addEventListener('keydown', (e) => {
    const key = e.key;

    if (/^[0-9]$/.test(key))            appendValue(key);
    else if (['+', '-', '*', '/', '%'].includes(key)) appendValue(key);
    else if (key === '.' || key === ',') appendValue('.');
    else if (key === 'Enter' || key === '=') { e.preventDefault(); compute(); }
    else if (key === 'Backspace')        backspace();
    else if (key === 'Escape')           clearAll();
  });

  updateDisplay();