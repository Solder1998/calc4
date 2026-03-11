document.addEventListener('DOMContentLoaded', function() {
    const input = document.getElementById('hcInput');
    const history = document.getElementById('hcHistory');
    const extraGrid = document.getElementById('hcExtra');
    const toggleSci = document.getElementById('hcToggleSci');
    const btns = document.querySelectorAll('.hc-btn');
    const copyBtn = document.getElementById('hcCopyBtn');
    const copyText = document.getElementById('copyText');
    const copyIcon = document.getElementById('copyIcon');
    let currentExp = '';
    
    toggleSci.addEventListener('click', () => {
        extraGrid.classList.toggle('active');
        toggleSci.innerText = extraGrid.classList.contains('active') ? 'Обычный' : 'Расширенный';
    });

    function adjustFontSize() {
        const textLength = input.innerText.replace(/\s/g, '').length;
        const isMobile = window.innerWidth <= 768;
        let baseSize = isMobile ? 32 : 36;
        let minSize = 20; 
        
        if (textLength > 8) {
            let newSize = baseSize - (textLength - 8) * 1.8;
            input.style.fontSize = Math.max(newSize, minSize) + "px";
        } else {
            input.style.fontSize = baseSize + "px";
        }
        input.scrollTop = input.scrollHeight;
    }

    function formatNumber(val) {
        if (!val) return val;
        let cleanVal = val.toString().replace(/[^0-9.]/g, '');
        if (isNaN(parseFloat(cleanVal))) return val;
        let parts = cleanVal.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, "<b></b>");
        return parts.join('.');
    }

    function formatExp(expr) {
        if(!expr) return '0';
        const opStyle = 'style="margin: 0 0.35em; color: var(--primary);"';
        return expr.split(/([+\-*/%^()])/).map(part => {
            if(/[+\-*/%^()]/.test(part)) {
                let s = part === '*' ? '×' : part === '/' ? '÷' : part === '-' ? '−' : part;
                return `<span ${opStyle}>${s}</span>`;
            }
            return formatNumber(part);
        }).join('').replace(/Math\.PI/g, 'π').replace(/Math\.sqrt\(/g, '√(').replace(/Math\.sin\(/g, 'sin(').replace(/Math\.cos\(/g, 'cos(');
    }

    copyBtn.addEventListener('click', function() {
        let text = input.innerText.replace(/[\s\n\u2009]/g, '').trim();
        if(text === 'Ошибка') return;
        navigator.clipboard.writeText(text).then(() => {
            const originalText = copyText.innerText;
            const originalIcon = copyIcon.innerHTML;
            copyBtn.classList.add('copied');
            copyText.innerText = 'Скопировано!';
            copyIcon.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
            setTimeout(() => {
                copyBtn.classList.remove('copied');
                copyText.innerText = originalText;
                copyIcon.innerHTML = originalIcon;
            }, 1500);
        });
    });

    btns.forEach(btn => {
        btn.addEventListener('click', function() {
            const val = this.dataset.val;
            if(val === 'C') { 
                currentExp = ''; history.innerHTML = ''; input.innerHTML = '0'; 
                input.style.fontSize = ""; 
            } 
            else if(val === 'BACK') { 
                currentExp = currentExp.toString().slice(0, -1); 
                input.innerHTML = formatExp(currentExp) || '0'; 
                adjustFontSize();
            } 
            else if(val === '=') {
                try {
                    if(!currentExp) return;
                    let toEval = currentExp.replace(/%/g, '/100');
                    let res = new Function('return ' + toEval)();
                    res = Math.round(res * 100000000) / 100000000;
                    history.innerHTML += (history.innerHTML ? "<br>" : "") + formatExp(currentExp) + ' =';
                    currentExp = res.toString();
                    input.innerHTML = formatNumber(currentExp);
                    adjustFontSize();
                    setTimeout(() => { history.scrollTop = history.scrollHeight; }, 10);
                } catch(e) { input.innerHTML = 'Ошибка'; currentExp = ''; }
            } else {
                if(input.innerText === '0' && !isNaN(val)) currentExp = '';
                let lastChar = currentExp.slice(-1);
                let ops = ['+', '-', '*', '/', '.', '%'];
                if (ops.includes(val) && ops.includes(lastChar)) {
                    currentExp = currentExp.slice(0, -1) + val;
                } else {
                    currentExp += val;
                }
                input.innerHTML = formatExp(currentExp);
                adjustFontSize();
            }
        });
    });
});