// Calculator runtime: DOM initialization, history, and clipboard
if (typeof window.chCalculatorRuntimeDomInitDone === 'undefined') {
    window.chCalculatorRuntimeDomInitDone = true;

    var originalInputDescriptor = window.chGetOriginalInputDescriptor();
    var initOnceTasks = ['chWrapSvgLabelPostProcess', 'chWrapResultFormatting'];
    var scopeTasks = ['chBindGraphDisclosures', 'chNormalizeSvgBoxLayout', 'chRefreshRangeTracks', 'chNormalizeGeneratedCalcMarkup', 'chApplyInputMarkerPalette'];

    function postProcessCalcScope(scope, shouldScroll) {
        window.chRunTasks(scopeTasks, scope);
        if (typeof window.chPostProcessResults === 'function') {
            window.chPostProcessResults(scope, shouldScroll);
            return;
        }

        window.chRunTasks(['chNormalizeResultMarkup', 'chNormalizeRenderedResults'], scope);
        if (typeof window.chRevealRenderedResults === 'function') {
            try {
                window.chRevealRenderedResults(scope, !!shouldScroll);
            } catch (e) {}
        }
        window.chRunTasks(['chEnsureResultTableCopyButtons'], scope);
    }

    function initCalcHubScripts() {
        window.chRunTasks(initOnceTasks);
        postProcessCalcScope(document, false);


        const calcHolders = window.chGetCalcHolders(document);
        calcHolders.forEach((calcHolder, index) => {
            if (calcHolder.dataset.chInit === 'true') return;
            calcHolder.dataset.chInit = 'true';
            postProcessCalcScope(calcHolder, false);
            const historyKey = 'calcHistory_' + window.location.pathname + '_' + index;

            let historyWrapper = calcHolder.querySelector('.calc-history-wrapper');
            if (!historyWrapper) {
                const historyHTML = `
                    <div class="calc-history-wrapper" style="display: none; margin-top: 50px; padding-top: 35px; border-top: 1px solid var(--border); clear: both;">
                        <div class="calc-history-title" style="font-size: 18px; font-weight: 800; color: var(--dark); margin-bottom: 24px; display: flex; align-items: center;">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color: var(--primary); margin-right: 8px;"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                            История расчетов
                        </div>
                        <ul class="calc-history-list ch-history-list" style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 15px;"></ul>
                        <button type="button" class="clear-history-btn ch-clear-btn" aria-label="Очистить историю расчетов"
                            onclick="chClearHistory(event, '${historyKey}')" 
                            style="margin-top: 20px; font-size: 16px; padding: 14px 20px; border-radius: 12px; border: 1px solid #ef4444; color: #ef4444; width: 100%; background: transparent; cursor: pointer;">
                            Очистить историю
                        </button>
                    </div>
                `;
                let tabsContainer = calcHolder.querySelector('.ch-tabs-container');
                if (tabsContainer) {
                    tabsContainer.insertAdjacentHTML('afterend', historyHTML);
                } else {
                    calcHolder.insertAdjacentHTML('beforeend', historyHTML);
                }
                historyWrapper = calcHolder.querySelector('.calc-history-wrapper');
            }

            const historyList = historyWrapper.querySelector('.ch-history-list');
            const resBoxes = calcHolder.querySelectorAll('.calc-result, #calcResult');

            function getHistory() {
                try { return JSON.parse(localStorage.getItem(historyKey)) || []; } 
                catch(e) { return []; }
            }

            function formatHistoryNumber(str) {
                return typeof window.chFormatNumSpacing === 'function' ? window.chFormatNumSpacing(str) : str;
            }

            function formatHistoryResult(rawResult) {
                rawResult = rawResult || '';
                if (/ch-res-fraction|hi-result-row|hi-result-freeform/.test(rawResult)) {
                    return window.chNormalizeFractionHtmlString(rawResult);
                }

                var fractionParts = window.chExtractFractionParts(rawResult);
                if (fractionParts && fractionParts.num && fractionParts.den) {
                    return window.chBuildFractionResultHtml(fractionParts);
                }
                return formatHistoryNumber(rawResult);
            }

            function collectHistoryResult(activeRes) {
                let resRows = activeRes.querySelectorAll('.calc-res-row');
                let rows = [];

                if (resRows.length > 0) {
                    resRows.forEach(row => {
                        let lbl = row.querySelector('.lbl') ? row.querySelector('.lbl').textContent.replace(':', '').trim() : '';
                        let strongEl = row.querySelector('strong');
                        let valHtml = '';

                        if (strongEl) {
                            let cloneStrong = strongEl.cloneNode(true);
                            cloneStrong.querySelectorAll('.inline-copy-btn, svg').forEach(node => node.remove());
                            if (cloneStrong.querySelector('.ch-res-fraction')) {
                                valHtml = window.chNormalizeFractionHtmlString(cloneStrong.innerHTML.trim());
                            } else {
                                let fractionParts = window.chExtractFractionParts(cloneStrong.textContent.trim());
                                valHtml = fractionParts && fractionParts.num && fractionParts.den
                                    ? window.chBuildFractionResultHtml(fractionParts)
                                    : formatHistoryNumber(cloneStrong.textContent.trim());
                            }
                        }

                        if (lbl || valHtml) {
                            rows.push(`<div class="hi-result-row"><span class="hi-result-lbl">${lbl}</span><div class="hi-result-val">${valHtml}</div></div>`);
                        }
                    });
                } else {
                    let clone = activeRes.cloneNode(true);
                    clone.querySelectorAll('.inline-copy-btn, svg').forEach(node => node.remove());
                    if (clone.querySelector('.ch-res-fraction')) {
                        rows.push(`<div class="hi-result-freeform">${window.chNormalizeFractionHtmlString(clone.innerHTML.trim())}</div>`);
                    } else {
                        let freeformText = clone.textContent.replace(/\s+/g, ' ').trim();
                        let fractionParts = window.chExtractFractionParts(freeformText);
                        rows.push(`<div class="hi-result-freeform">${fractionParts && fractionParts.num && fractionParts.den ? window.chBuildFractionResultHtml(fractionParts) : formatHistoryNumber(freeformText)}</div>`);
                    }
                }

                return rows.join('');
            }

            resBoxes.forEach(box => { 
                box.style.display = 'none'; 
                box.classList.remove('show-result'); 
            });

            calcHolder.querySelectorAll('input, select').forEach(el => {
                if (el.dataset.inputBound === 'true') return;
                el.dataset.inputBound = 'true';

                if (el.classList.contains('calc-input') && (el.type === 'number' || el.type === 'text')) {
                    let isFractionInput = el.classList.contains('ch-whole-input') || el.classList.contains('ch-frac-input') || !!el.closest('.ch-fraction-item');
                    if (isFractionInput) {
                        if (el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('ch-input-wrapper')) {
                            let wrapper = el.parentNode;
                            wrapper.parentNode.insertBefore(el, wrapper);
                            wrapper.remove();
                        }
                        el.type = 'number';
                        el.inputMode = 'numeric';
                        el.dataset.formatNum = 'false';
                    } else {
                    if (typeof window.chShouldEnableFlexibleCalcInput === 'function' && window.chShouldEnableFlexibleCalcInput(el)) {
                        el.dataset.chFlexibleInput = 'true';
                    }
                    let isNativeNumber = (el.type === 'number' || el.dataset.wasNumber === 'true');
                    el.dataset.wasNumber = 'true';
                    el.type = 'text'; 
                    el.inputMode = el.dataset.chFlexibleInput === 'true' ? 'text' : 'decimal';
                    el.dataset.formatNum = 'true';

                    if (isNativeNumber && !el.parentNode.classList.contains('ch-input-wrapper')) {
                        let wrapper = document.createElement('div');
                        wrapper.className = 'ch-input-wrapper';
                        el.parentNode.insertBefore(wrapper, el);
                        wrapper.appendChild(el);
                        
                        let spinner = document.createElement('div');
                        spinner.className = 'ch-spinner';
                        spinner.innerHTML = `
                            <button type="button" class="ch-spin-up" tabindex="-1" aria-label="Увеличить"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg></button>
                            <button type="button" class="ch-spin-down" tabindex="-1" aria-label="Уменьшить"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg></button>
                        `;
                        wrapper.appendChild(spinner);

                        let getStep = () => {
                            let row = el.closest('.calc-row') || el.closest('.calc-group') || el.parentElement;
                            let text = row ? row.textContent.toLowerCase() : '';
                            
                            if (text.includes('%') || text.includes('процент') || text.includes('ставк')) return 1;
                            if (text.includes('₽') || text.includes('руб')) {
                                let val = Math.abs(parseFloat(originalInputDescriptor.get.call(el).replace(/,/g, '.').replace(/\s/g, '')) || 0);
                                if (val > 0 && val <= 1000) return 50;
                                if (val > 1000 && val <= 50000) return 1000;
                                return 100000; 
                            }
                            
                            let s = el.getAttribute('step');
                            if (s && s.toLowerCase() !== 'any') return parseFloat(s) || 1;
                            return 1;
                        };

                        let readCurrentNumericValue = () => {
                            let rawValue = originalInputDescriptor.get.call(el);
                            if (el.dataset.chFlexibleInput === 'true' && typeof window.chParseFlexibleNumericInput === 'function') {
                                let parsed = window.chParseFlexibleNumericInput(rawValue, { allowNegative: true, allowZero: true });
                                return parsed && parsed.isValid ? parsed.value : 0;
                            }
                            return parseFloat(String(rawValue).replace(/,/g, '.').replace(/\s/g, '')) || 0;
                        };

                        let changeVal = (isUp) => {
                            let val = readCurrentNumericValue();
                            let step = getStep();
                            let newVal = isUp ? val + step : val - step;
                            
                            let row = el.closest('.calc-row') || el.closest('.calc-group') || el.parentElement;
                            let text = row ? row.textContent.toLowerCase() : '';
                            let isFinancial = text.includes('₽') || text.includes('руб') || text.includes('%') || text.includes('ставк') || text.includes('процент');

                            let minAttr = el.getAttribute('min');
                            if (minAttr !== null) {
                                if (newVal < parseFloat(minAttr)) newVal = parseFloat(minAttr);
                            } else if (isFinancial && newVal < 0) {
                                newVal = 0; 
                            }

                            newVal = Math.round(newVal * 1000000) / 1000000;
                            el.value = newVal;
                            el.dispatchEvent(new Event('input'));
                        };

                        spinner.querySelector('.ch-spin-up').addEventListener('click', (e) => {
                            e.preventDefault(); changeVal(true);
                        });
                        spinner.querySelector('.ch-spin-down').addEventListener('click', (e) => {
                            e.preventDefault(); changeVal(false);
                        });

                        el.addEventListener('keydown', function(e) {
                            if (e.key === 'ArrowUp') {
                                e.preventDefault(); changeVal(true);
                            } else if (e.key === 'ArrowDown') {
                                e.preventDefault(); changeVal(false);
                            }
                        });
                    }

                    // Глобальная синхронизация ползунков: от input к range
                    el.addEventListener('input', function(e) {
                        let currentDisplayValue = originalInputDescriptor.get.call(this);
                        let rangeEl = document.getElementById(this.id + '_range');
                        if (this.dataset.chFlexibleInput === 'true') {
                            let parsed = typeof window.chParseFlexibleNumericInput === 'function'
                                ? window.chParseFlexibleNumericInput(currentDisplayValue, { allowNegative: true, allowZero: true })
                                : null;
                            if (rangeEl) rangeEl.value = parsed && parsed.isValid ? parsed.value : 0;
                            return;
                        }
                        let cursor = this.selectionStart || 0;
                        let oldLen = currentDisplayValue.length;
                        
                        let raw = currentDisplayValue.replace(/,/g, '.').replace(/[^\d.\-]/g, '');
                        let parts = raw.split('.');
                        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
                        let newVal = parts.join('.');
                        
                        originalInputDescriptor.set.call(this, newVal);
                        
                        // Синхронизируем range
                        if (rangeEl) rangeEl.value = parseFloat(raw) || 0;

                        let newLen = newVal.length;
                        let newCursor = cursor + (newLen - oldLen);
                        try { this.setSelectionRange(newCursor, newCursor); } catch(err) {}
                    });

                    if (el.value && el.dataset.chFlexibleInput !== 'true') {
                        let raw = originalInputDescriptor.get.call(el).replace(/,/g, '.').replace(/[^\d.\-]/g, '');
                        let parts = raw.split('.');
                        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
                        originalInputDescriptor.set.call(el, parts.join('.'));
                    }
                    }
                }

                el.addEventListener('input', () => {
                    resBoxes.forEach(box => {
                        box.classList.remove('show-result');
                        setTimeout(() => { if(!box.classList.contains('show-result')) box.style.display = 'none'; }, 300);
                    });
                    if (typeof window.updateDrawing === 'function') {
                        try { window.updateDrawing(); } catch(e) {}
                    }
                });
            });

            function renderHistory() {
                try {
                    let history = getHistory();
                    if (history.length > 0) {
                        historyWrapper.style.display = 'block';
                        historyList.innerHTML = '';
                        history.forEach((item, i) => {
                            let rawInputs = item.inputs || '';
                            let formattedInputs = rawInputs;
                            
                            if (rawInputs.includes(': <b>') || rawInputs.includes('; ')) {
                                formattedInputs = rawInputs.split('; ').map(part => {
                                    let match = part.match(/(.*?):\s*(?:<b>)?(.*?)(?:<\/b>)?$/);
                                    if (match) {
                                        return `<div class="hi-param"><span class="hi-param-lbl">${match[1]}</span><span class="hi-param-val">${match[2]}</span></div>`;
                                    }
                                    return part;
                                }).join('');
                            }

                            let dispInputs = typeof window.chFormatNumSpacing === 'function' ? window.chFormatNumSpacing(formattedInputs) : formattedInputs;
                            let dispResult = formatHistoryResult(item.result);
                            
                            historyList.insertAdjacentHTML('beforeend', `
                                <li class="history-item">
                                    <span class="history-time">${item.time}</span>
                                    <div class="history-item-inputs">${dispInputs}</div>
                                    <div class="history-item-result">${dispResult}</div>
                                    <button type="button" aria-label="Загрузить расчет из истории" title="Загрузить данные" 
                                        onclick="chRestoreHistory(event, '${historyKey}', ${i}, ${index})">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v6h6"></path><path d="M3 13a9 9 0 1 0 3-7.7L3 8"></path></svg>
                                    </button>
                                </li>
                            `);
                        });
                    } else { 
                        historyWrapper.style.display = 'none'; 
                        historyList.innerHTML = '';
                    }
                } catch(e) {}
            }
            renderHistory();

            calcHolder.querySelectorAll('.calc-select').forEach(function(sel) {
                if (sel.dataset.chSingleOption === 'true') return;
                if (sel.options && sel.options.length === 1) {
                    sel.dataset.chSingleOption = 'true';
                    sel.style.display = 'none';
                    var span = document.createElement('span');
                    span.className = 'ch-unit-text';
                    span.setAttribute('aria-hidden', 'true');
                    span.textContent = sel.options[0].text.trim();
                    sel.parentNode.appendChild(span);
                }
            });

            let calcBtn = calcHolder.querySelector('button.calc-btn-primary');
            if (!calcBtn) {
                const allBtns = Array.from(calcHolder.querySelectorAll('button'));
                calcBtn = allBtns.find(b => (b.textContent || b.innerText || '').toLowerCase().includes('рассчитать'));
            }

            if (calcBtn && calcBtn.dataset.saveBound !== 'true') {
                calcBtn.dataset.saveBound = 'true'; 
                
                calcBtn.addEventListener('click', function() {
                    setTimeout(() => {
                        try {
                            let activeRes = null;
                            resBoxes.forEach(resBox => {
                                let text = resBox.textContent || '';
                                if (text.trim() !== '' && !/NaN|undefined|Infinity/i.test(text)) {
                                    activeRes = resBox;
                                }
                            });

                            if (activeRes) {
                                let inputsArr = [];
                                calcHolder.querySelectorAll('.calc-group').forEach(group => {
                                    let parentGrid = group.closest('.ch-mode-grid');
                                    if (parentGrid && parentGrid.style.display === 'none') return;

                                    let label = group.querySelector('label');
                                    if (label) {
                                        let cloneLabel = label.cloneNode(true);
                                        cloneLabel.querySelectorAll('*').forEach(n => n.remove());
                                        let labelText = cloneLabel.textContent.replace(/:/g, '').trim();
                                        let groupData = [];
                                        group.querySelectorAll('input:not(.calc-range), select').forEach(el => {
                                            if (el.tagName === 'SELECT') {
                                                if (el.options[el.selectedIndex]) groupData.push(el.options[el.selectedIndex].text);
                                            } else if (el.type === 'checkbox' || el.type === 'radio') {
                                                if (el.checked) groupData.push(el.value || 'Да');
                                            } else {
                                                if (el.value) groupData.push(originalInputDescriptor.get.call(el) || el.value);
                                            }
                                        });
                                        
                                        for (let i = 1; i < groupData.length; i++) {
                                            let prevVal = String(groupData[i-1]).replace(/[\s,]/g, '');
                                            if (!isNaN(parseFloat(prevVal)) && isFinite(prevVal) && String(groupData[i-1]).trim() !== '') {
                                                let num = parseFloat(prevVal);
                                                groupData[i] = typeof window.chPluralizeWord === 'function' ? window.chPluralizeWord(num, groupData[i]) : groupData[i];
                                            }
                                        }

                                        if (groupData.length > 0) {
                                            inputsArr.push(`<div class="hi-param"><span class="hi-param-lbl">${labelText}</span><span class="hi-param-val">${groupData.join(' ')}</span></div>`);
                                        }
                                    }
                                });

                                let rawData = [];
                                calcHolder.querySelectorAll('input:not(.calc-range), select').forEach(el => {
                                    rawData.push({ val: el.value, checked: el.checked || false });
                                });

                                let resText = collectHistoryResult(activeRes);
                                let history = getHistory();
                                let timeStr = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                                
                                let currentRawStr = JSON.stringify(rawData);
                                let isDuplicate = history.length > 0 && JSON.stringify(history[0].rawData) === currentRawStr;
                                
                                if (!isDuplicate) {
                                    history.unshift({ time: timeStr, inputs: inputsArr.join(''), result: resText, rawData: rawData });
                                    if (history.length > 10) history.pop();
                                    localStorage.setItem(historyKey, JSON.stringify(history));
                                    renderHistory();
                                }
                            }
                        } catch(err) { console.error(err); }
                    }, 150);
                });
            }
        });

        // Инициализация ползунков при загрузке
        window.chRunTasks(['chRefreshRangeTracks'], document);
        document.querySelectorAll('.calc-range').forEach(range => {
            let baseId = range.id.replace('_range', '');
            let inputEl = document.getElementById(baseId);
            if (inputEl) {
                let raw = inputEl.value.replace(/[^\d.-]/g, '');
                range.value = parseFloat(raw) || 0;
            }
        });

        setTimeout(() => {
            window.chRunTasks(['chInitFractionUi']);
            if (typeof window.chSwitchMode === 'function') {
                try { window.chSwitchMode(); } catch(e) {}
            }
            if (typeof window.updateDrawing === 'function') {
                try { window.updateDrawing(); } catch(e) {}
            }
            window.chRunTasks(['chRefreshRangeTracks', 'chNormalizeSvgBoxLayout'], document);
            if (typeof window.chThemeOpenTab === 'function') window.chOpenTab = window.chThemeOpenTab;
        }, 500);
    }

    if (!window.__chSvgResizeBound) {
        window.__chSvgResizeBound = true;
        window.addEventListener('resize', function() {
            clearTimeout(window.__chSvgResizeTimer);
            window.__chSvgResizeTimer = setTimeout(function() {
                window.chRunTasks(['chNormalizeSvgBoxLayout'], document);
                try {
                    if (document.getElementById('fractionsList') && typeof window.chRenderFractionDrawing === 'function') {
                        window.chRenderFractionDrawing();
                        if (typeof window.chPostProcessSvg === 'function') window.chPostProcessSvg(document);
                    }
                } catch (e) {}
            }, 80);
        });
    }

    document.addEventListener('DOMContentLoaded', initCalcHubScripts);
    if (document.readyState === "complete" || document.readyState === "interactive") setTimeout(initCalcHubScripts, 10);

    document.addEventListener('change', function(e) {
        if (e.target && e.target.id === 'chGlobalRounding') {
            var holder = e.target.closest('.custom-calculator-holder') || document;
            if (typeof window.calculateResult === 'function') {
                try {
                    window.calculateResult();
                    return;
                } catch (err) {}
            }
            postProcessCalcScope(holder, false);
        }
    });

    window.chResolveCurrentCalculatorHolder = window.chResolveCurrentCalculatorHolder || function(root) {
        var contains = typeof document.contains === 'function'
            ? function(node) { return !!node && document.contains(node); }
            : function(node) { return !!node; };

        var metaHolder = window.__chLastResultTrigger && window.__chLastResultTrigger.holder;
        if (contains(metaHolder)) return metaHolder;

        if (typeof window.chGetPendingCalculatorAlertHolder === 'function') {
            var pendingHolder = window.chGetPendingCalculatorAlertHolder();
            if (pendingHolder) return pendingHolder;
        }

        if (typeof window.chGetActiveCalculatorHolder === 'function') {
            var activeHolder = window.chGetActiveCalculatorHolder(root || document);
            if (activeHolder) return activeHolder;
        }

        var focusedHolder = document.activeElement && document.activeElement.closest
            ? document.activeElement.closest('.custom-calculator-holder')
            : null;
        if (focusedHolder) return focusedHolder;

        var holders = typeof window.chGetCalcHolders === 'function' ? window.chGetCalcHolders(root || document) : [];
        return holders[0] || null;
    };

    window.chResetPendingFormattedResult = window.chResetPendingFormattedResult || function(holder) {
        var targetHolder = holder && holder.querySelector ? holder : window.chResolveCurrentCalculatorHolder(document);
        if (!targetHolder) return;
        targetHolder.__chPendingFormatResItems = [];
        targetHolder.__chPendingFormatResAt = 0;
    };

    window.chQueuePendingFormattedResult = window.chQueuePendingFormattedResult || function(item, holder) {
        var targetHolder = holder && holder.querySelector ? holder : window.chResolveCurrentCalculatorHolder(document);
        if (!targetHolder || !item || !item.html) return item;
        if (!Array.isArray(targetHolder.__chPendingFormatResItems)) {
            targetHolder.__chPendingFormatResItems = [];
        }
        targetHolder.__chPendingFormatResItems.push(item);
        targetHolder.__chPendingFormatResAt = Date.now();
        return item;
    };

    window.chFlushPendingFormattedResult = window.chFlushPendingFormattedResult || function(holder) {
        var targetHolder = holder && holder.querySelector ? holder : window.chResolveCurrentCalculatorHolder(document);
        if (!targetHolder) return '';

        var items = Array.isArray(targetHolder.__chPendingFormatResItems) ? targetHolder.__chPendingFormatResItems.slice() : [];
        targetHolder.__chPendingFormatResItems = [];
        targetHolder.__chPendingFormatResAt = 0;
        if (!items.length) return '';

        var resultBox = targetHolder.querySelector ? targetHolder.querySelector('#calcResult') : null;
        var html = items.map(function(item) { return item.html; }).join('');
        if (!resultBox) return html;

        var missingHtml = items.filter(function(item) {
            if (!item || !item.key) return false;
            return !resultBox.querySelector('[data-ch-format-res-key="' + item.key + '"]');
        }).map(function(item) {
            return item.html;
        }).join('');

        if (!missingHtml) return html;

        if (typeof window.chResultBoxHasContent === 'function' && window.chResultBoxHasContent(resultBox)) {
            resultBox.insertAdjacentHTML('afterbegin', missingHtml);
        } else {
            resultBox.innerHTML = missingHtml;
        }

        return html;
    };

    window.chFormatRes = function(label, value, unit, rounding) {
        let cleanLabel = String(label === null || label === undefined ? '' : label).replace(/\s+/g, ' ').trim();
        let displayVal = window.chBuildFormattedResultValue(value, unit, document, rounding);
        let key = 'chfr-' + String((window.__chFormatResCounter = (window.__chFormatResCounter || 0) + 1));
        let html = '';

        if (!cleanLabel) {
            html = `<strong data-ch-format-res-key="${key}">${displayVal}</strong>`;
            window.chQueuePendingFormattedResult({ key: key, html: html });
            return html;
        }

        html = `
        <div class='calc-res-row' data-ch-format-res-key='${key}'>
            <span class='lbl'>${cleanLabel}:</span>
            <div class='val-wrapper'>
                <strong>${displayVal}</strong>
                <button type='button' class='inline-copy-btn' aria-label="Скопировать результат" onclick='chCopyText(this)' title='Скопировать'>
                    <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='9' y='9' width='13' height='13' rx='2' ry='2'></rect><path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'></path></svg>
                </button>
            </div>
        </div>`;
        window.chQueuePendingFormattedResult({ key: key, html: html });
        return html;
    };

    window.chClearHistory = function(e, historyKey) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        localStorage.removeItem(historyKey);
        document.querySelectorAll('.ch-clear-btn').forEach(btn => {
            let onclickAttr = btn.getAttribute('onclick') || '';
            if (onclickAttr.includes(historyKey)) {
                let wrapper = btn.closest('.calc-history-wrapper');
                if (wrapper) { wrapper.style.display = 'none'; let list = wrapper.querySelector('.ch-history-list'); if (list) list.innerHTML = ''; }
            }
        });
    };

    window.chRestoreHistory = function(e, historyKey, itemIndex, holderIndex) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        try {
            let history = JSON.parse(localStorage.getItem(historyKey)) || [];
            let item = history[itemIndex];
            if (item && item.rawData) {
                let calcHolder = window.chGetCalcHolders(document)[holderIndex];
                if(!calcHolder) return;
                let inputs = calcHolder.querySelectorAll('input:not(.calc-range), select');
                item.rawData.forEach((data, i) => {
                    if (inputs[i]) {
                        if(inputs[i].type === 'checkbox' || inputs[i].type === 'radio') inputs[i].checked = data.checked;
                        else inputs[i].value = data.val;
                        inputs[i].dispatchEvent(new Event('input'));
                    }
                });
                let primaryBtn = calcHolder.querySelector('.calc-btn-primary') || calcHolder.querySelector('button.calc-btn');
                if(primaryBtn) primaryBtn.click();
                calcHolder.scrollIntoView({behavior: 'smooth', block: 'start'});
            }
        } catch(err) {}
    };

    window.chCopyText = function(btnElement) {
        if (!navigator.clipboard) return alert('Ваш браузер не поддерживает копирование');
        try {
            let container = btnElement.closest('.calc-result') || document.getElementById('calcResult');
            if (!container) return;
            let textToCopy = '';
            let rows = container.querySelectorAll('.calc-res-row');
            if (rows.length > 0) {
                let resArr = [];
                rows.forEach(r => {
                    let lbl = r.querySelector('.lbl') ? r.querySelector('.lbl').textContent.replace(':', '').trim() : '';
                    let strongNode = r.querySelector('strong');
                    let fractionNode = strongNode ? strongNode.querySelector('.ch-res-fraction') : null;
                    let val = fractionNode ? window.chSerializeFractionNode(fractionNode) : (strongNode ? strongNode.textContent.trim() : '');
                    if (lbl && val) resArr.push(lbl + ': ' + val);
                    else if (val) resArr.push(val);
                });
                textToCopy = resArr.join('\n');
            } else {
                let clone = container.cloneNode(true);
                clone.querySelectorAll('.inline-copy-btn, svg').forEach(b => b.remove());
                let fractionNode = clone.querySelector('.ch-res-fraction');
                textToCopy = fractionNode ? window.chSerializeFractionNode(fractionNode) : clone.textContent.replace(/\s+/g, ' ').trim();
            }
            navigator.clipboard.writeText(textToCopy).then(() => {
                let allBtns = container.querySelectorAll('.inline-copy-btn');
                let originals = [];
                allBtns.forEach((b, i) => {
                    originals[i] = b.innerHTML;
                    b.classList.add('copied');
                    b.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
                });
                setTimeout(() => { 
                    allBtns.forEach((b, i) => { b.classList.remove('copied'); b.innerHTML = originals[i]; });
                }, 2000);
            });
        } catch(e) {}
    };
}
