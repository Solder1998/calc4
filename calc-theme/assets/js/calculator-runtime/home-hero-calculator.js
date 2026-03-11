document.addEventListener('DOMContentLoaded', function() {
    var input = document.getElementById('hcInput');
    var history = document.getElementById('hcHistory');
    var extraGrid = document.getElementById('hcExtra');
    var toggleSci = document.getElementById('hcToggleSci');
    var copyBtn = document.getElementById('hcCopyBtn');
    var copyText = document.getElementById('copyText');
    var copyIcon = document.getElementById('copyIcon');
    var buttons = document.querySelectorAll('.hc-btn');
    var currentExpression = '';

    if (!input || !history || !extraGrid || !toggleSci || !copyBtn || !copyText || !copyIcon || !buttons.length) {
        return;
    }

    function adjustFontSize() {
        var textLength = (input.innerText || '').replace(/\s/g, '').length;
        var baseSize = window.innerWidth <= 768 ? 32 : 36;
        var nextSize = textLength > 8 ? Math.max(baseSize - ((textLength - 8) * 1.8), 20) : baseSize;
        input.style.fontSize = nextSize + 'px';
        input.scrollTop = input.scrollHeight;
    }

    function formatNumber(value) {
        var raw = String(value || '');
        var cleaned = raw.replace(/[^0-9.]/g, '');
        if (!cleaned || isNaN(parseFloat(cleaned))) return raw;

        var parts = cleaned.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '<b></b>');
        return parts.join('.');
    }

    function formatExpression(expression) {
        if (!expression) return '0';

        return expression
            .split(/([+\-*/%^()])/)
            .map(function(part) {
                if (!/[+\-*/%^()]/.test(part)) {
                    return formatNumber(part);
                }

                var symbol = part;
                if (part === '*') symbol = '×';
                if (part === '/') symbol = '÷';
                if (part === '-') symbol = '−';
                return '<span style="margin: 0 0.35em; color: var(--primary);">' + symbol + '</span>';
            })
            .join('')
            .replace(/Math\.PI/g, 'π')
            .replace(/Math\.sqrt\(/g, '√(')
            .replace(/Math\.sin\(/g, 'sin(')
            .replace(/Math\.cos\(/g, 'cos(');
    }

    function renderExpression() {
        input.innerHTML = formatExpression(currentExpression) || '0';
        adjustFontSize();
    }

    function resetCalculator() {
        currentExpression = '';
        history.innerHTML = '';
        input.innerHTML = '0';
        input.style.fontSize = '';
    }

    toggleSci.addEventListener('click', function() {
        var isExpanded = extraGrid.classList.toggle('active');
        toggleSci.innerText = isExpanded ? 'Обычный' : 'Расширенный';
    });

    copyBtn.addEventListener('click', function() {
        var text = (input.innerText || '').replace(/[\s\n\u2009]/g, '').trim();
        if (!text || text === 'Ошибка' || !navigator.clipboard) return;

        navigator.clipboard.writeText(text).then(function() {
            var originalText = copyText.innerText;
            var originalIcon = copyIcon.innerHTML;

            copyBtn.classList.add('copied');
            copyText.innerText = 'Скопировано!';
            copyIcon.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

            setTimeout(function() {
                copyBtn.classList.remove('copied');
                copyText.innerText = originalText;
                copyIcon.innerHTML = originalIcon;
            }, 1500);
        });
    });

    buttons.forEach(function(button) {
        button.addEventListener('click', function() {
            var value = this.dataset.val;
            var lastChar = currentExpression.slice(-1);
            var operators = ['+', '-', '*', '/', '.', '%'];

            if (value === 'C') {
                resetCalculator();
                return;
            }

            if (value === 'BACK') {
                currentExpression = currentExpression.slice(0, -1);
                renderExpression();
                return;
            }

            if (value === '=') {
                if (!currentExpression) return;

                try {
                    var result = new Function('return ' + currentExpression.replace(/%/g, '/100'))();
                    result = Math.round(result * 100000000) / 100000000;
                    history.innerHTML += (history.innerHTML ? '<br>' : '') + formatExpression(currentExpression) + ' =';
                    currentExpression = String(result);
                    input.innerHTML = formatNumber(currentExpression);
                    adjustFontSize();
                    setTimeout(function() {
                        history.scrollTop = history.scrollHeight;
                    }, 10);
                } catch (e) {
                    input.innerHTML = 'Ошибка';
                    currentExpression = '';
                }
                return;
            }

            if (input.innerText === '0' && !isNaN(value)) {
                currentExpression = '';
            }

            if (operators.indexOf(value) !== -1 && operators.indexOf(lastChar) !== -1) {
                currentExpression = currentExpression.slice(0, -1) + value;
            } else {
                currentExpression += value;
            }

            renderExpression();
        });
    });
});
