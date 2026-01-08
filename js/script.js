(function () {
    const displayEl = document.getElementById('display');
    const subEl = document.getElementById('sub');
    let expr = '';

    function render() {
        displayEl.textContent = expr || '0';
        subEl.textContent = expr ? prettyForSub(expr) : '';
    }

    function prettyForSub(s) {
        return s.replace(/\*/g, '×').replace(/\//g, '÷');
    }

    function press(val) {
        // prevent invalid starting operators (except minus for negative)
        if (!expr && ['+', '*', '/', '%', '.'].includes(val)) return;
        // avoid duplicated operators
        if (/[+\-*/%]/.test(lastChar()) && /[+\-*/%]/.test(val)) {
            // replace last operator with new
            expr = expr.slice(0, -1) + val;
        } else {
            expr += val;
        }
        render();
    }

    function lastChar() { return expr.slice(-1) }

    function clearAll() { expr = ''; render() }

    function backspace() { expr = expr.slice(0, -1); render() }

    function safeEvaluate(e) {
        // allow digits, operators, parentheses, whitespace, dot, percent
        if (!/^[0-9+\-*/().%\s]+$/.test(e)) throw new Error('Invalid characters');
        // handle percent: convert "number%" -> "(number/100)"
        // simple replacement: replace occurrences of (\d+(\.\d+)?)% with (number/100)
        e = e.replace(/(\d+(\.\d+)?)%/g, function (_, n) { return '(' + n + '/100)'; });
        // avoid consecutive dots in a number like "1..2"
        if (/[0-9]*\.\.[0-9]*/.test(e)) throw new Error('Invalid number format');
        // evaluate using Function (safer than raw eval in this context)
        // still keep within try/catch
        // limit length to avoid abuse
        if (e.length > 200) throw new Error('Expression too long');
        // evaluate
        // eslint-disable-next-line no-new-func
        return Function('"use strict"; return (' + e + ')')();
    }

    function calculate() {
        if (!expr) return;
        try {
            const result = safeEvaluate(expr);
            expr = String(result);
            render();
        } catch (err) {
            // show error briefly
            subEl.textContent = err.message || 'Error';
            setTimeout(() => render(), 1200);
        }
    }

    // wire buttons
    document.querySelectorAll('button.key').forEach(btn => {
        btn.addEventListener('click', () => {
            const v = btn.dataset.value;
            const action = btn.dataset.action;
            if (action === 'clear') clearAll();
            else if (action === 'back') backspace();
            else if (action === 'equals') calculate();
            else if (v) press(v);
        });
    });

    // keyboard support
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); calculate(); return; }
        if (e.key === 'Escape') { clearAll(); return; }
        if (e.key === 'Backspace') { backspace(); return; }
        // map keyboard to buttons
        const key = e.key;
        if (/^[0-9]$/.test(key)) { press(key); return; }
        if (key === '.') { press('.'); return; }
        if (key === '+') { press('+'); return; }
        if (key === '-') { press('-'); return; }
        if (key === '*' || key === 'x' || key === 'X') { press('*'); return; }
        if (key === '/') { press('/'); return; }
        if (key === '%') { press('%'); return; }
    });

    // initial render
    render();

    // expose small API for inline onclick compatibility if needed
    window.press = function (v) { press(String(v)) };
    window.calculate = calculate;
    window.clearDisplay = clearAll;
})();