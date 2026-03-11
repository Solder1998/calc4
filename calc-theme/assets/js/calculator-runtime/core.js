// Calculator runtime: core helpers and shared UI
if (typeof window.chCalculatorRuntimeCoreInitDone === 'undefined') {
    window.chCalculatorRuntimeCoreInitDone = true;
    var hasOwn = Object.prototype.hasOwnProperty;

    window.chGetCalcHolders = window.chGetCalcHolders || function(root) {
        var scope = root || document;
        if (scope.classList && scope.classList.contains('custom-calculator-holder')) {
            return [scope];
        }
        if (scope.querySelectorAll) {
            return Array.from(scope.querySelectorAll('.custom-calculator-holder'));
        }
        return Array.from(document.querySelectorAll('.custom-calculator-holder'));
    };

    window.chRunTasks = window.chRunTasks || function(tasks) {
        var args = Array.prototype.slice.call(arguments, 1);
        (tasks || []).forEach(function(task) {
            var fn = typeof task === 'function' ? task : window[task];
            if (typeof fn !== 'function') return;
            try {
                fn.apply(window, args);
            } catch (e) {}
        });
    };

    window.chWrapFunctionOnce = window.chWrapFunctionOnce || function(name, flag, factory) {
        var current = window[name];
        if (typeof current !== 'function') return false;
        if (current[flag]) return true;

        var wrapped = factory(current);
        if (typeof wrapped !== 'function') return false;

        for (var key in current) {
            if (hasOwn.call(current, key) && typeof wrapped[key] === 'undefined') {
                wrapped[key] = current[key];
            }
        }

        wrapped[flag] = true;
        window[name] = wrapped;
        return true;
    };

    window.chGetOriginalInputDescriptor = window.chGetOriginalInputDescriptor || function() {
        if (!window.chOriginalInputDescriptor) {
            window.chOriginalInputDescriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        }
        return window.chOriginalInputDescriptor;
    };

    window.chParseFlexibleNumericInput = window.chParseFlexibleNumericInput || function(rawValue, options) {
        var opts = options || {};
        var raw = String(rawValue === null || rawValue === undefined ? '' : rawValue)
            .replace(/[\u00A0\u202F]/g, ' ')
            .replace(/[−–—]/g, '-')
            .replace(/\s+/g, ' ')
            .trim();

        if (!raw) return { isValid: false, error: 'empty', value: 0, raw: '' };

        var fractionParts = typeof window.chExtractFractionParts === 'function' ? window.chExtractFractionParts(raw) : null;
        if (fractionParts && fractionParts.den !== undefined) {
            var den = parseInt(fractionParts.den, 10);
            var whole = fractionParts.whole === '' ? 0 : parseInt(fractionParts.whole, 10);
            var num = parseInt(fractionParts.num, 10);

            if (!isFinite(num) || !isFinite(den) || (fractionParts.whole !== '' && !isFinite(whole))) {
                return { isValid: false, error: 'invalid', value: 0, raw: raw };
            }
            if (den === 0) return { isValid: false, error: 'denominator_zero', value: 0, raw: raw };

            var fractionValue = 0;
            if (fractionParts.whole !== '') {
                var sign = whole < 0 ? -1 : 1;
                fractionValue = sign * (Math.abs(whole) + (Math.abs(num) / Math.abs(den)));
            } else {
                fractionValue = num / den;
            }

            if (!isFinite(fractionValue)) return { isValid: false, error: 'invalid', value: 0, raw: raw };
            if (!opts.allowNegative && fractionValue < 0) return { isValid: false, error: 'negative', value: 0, raw: raw };
            if (!opts.allowZero && fractionValue === 0) return { isValid: false, error: 'zero', value: 0, raw: raw };
            if (opts.integerOnly && Math.floor(fractionValue) !== fractionValue) return { isValid: false, error: 'integer_required', value: 0, raw: raw };

            return { isValid: true, error: '', value: fractionValue, raw: raw };
        }

        var normalized = raw.replace(/\s+/g, '').replace(/,/g, '.');
        if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) {
            return { isValid: false, error: 'invalid', value: 0, raw: raw };
        }

        var parsedNumber = parseFloat(normalized);
        if (!isFinite(parsedNumber)) return { isValid: false, error: 'invalid', value: 0, raw: raw };
        if (!opts.allowNegative && parsedNumber < 0) return { isValid: false, error: 'negative', value: 0, raw: raw };
        if (!opts.allowZero && parsedNumber === 0) return { isValid: false, error: 'zero', value: 0, raw: raw };
        if (opts.integerOnly && Math.floor(parsedNumber) !== parsedNumber) return { isValid: false, error: 'integer_required', value: 0, raw: raw };

        return { isValid: true, error: '', value: parsedNumber, raw: raw };
    };

    window.chShouldEnableFlexibleCalcInput = window.chShouldEnableFlexibleCalcInput || function(input) {
        if (!input || !input.classList || !input.classList.contains('calc-input')) return false;
        if (input.classList.contains('ch-whole-input') || input.classList.contains('ch-frac-input')) return false;
        if (input.closest && input.closest('.ch-fraction-item')) return false;
        if (input.dataset && input.dataset.chFlexibleInput === 'true') return true;

        var stepValue = String(input.getAttribute('step') || '').trim().toLowerCase();
        if (!stepValue || stepValue === 'any') return true;

        var parsedStep = parseFloat(stepValue.replace(',', '.'));
        if (!isFinite(parsedStep)) return true;
        if (Math.floor(parsedStep) !== parsedStep || parsedStep < 1) return true;

        var fieldScope = input.closest('.calc-group') || input.closest('.calc-row') || input.parentElement;
        var scopeText = fieldScope ? String(fieldScope.textContent || '').toLowerCase() : '';
        return /(радиус|диаметр|длина|ширина|высота|масса|вес|площад|объем|периметр|диагонал|угол|процент|ставк|коэффициент|скорост|время|температур|расстояни|частот|давлен|плотност|ток|напряж|сопротивлен|энерг|мощност|стоимост|цена|сумма|доход|расход|обхват|окружност|сторона|height|width|length|radius|diameter|perimeter|area|volume|mass|weight|angle|speed|distance|rate|pressure|density|temperature|side|diag)/.test(scopeText);
    };

    // Умное форматирование чисел с тонкими неразрывными разделителями тысяч.
    window.chFormatNumericToken = window.chFormatNumericToken || function(token) {
        var raw = String(token === null || token === undefined ? '' : token);
        if (!/\d/.test(raw)) return raw;

        var sign = '';
        if (/^[+-]/.test(raw)) {
            sign = raw.charAt(0);
            raw = raw.slice(1);
        }

        var hadVisualGroupSpace = /[\s\u00A0\u202F]/.test(raw);
        var compact = raw.replace(/[\s\u00A0\u202F]/g, '');
        if (!/^\d[\d.,]*$/.test(compact)) return sign + raw;

        var integerPart = compact;
        var fractionPart = '';
        var decimalSep = '';
        var groupedIntegerPattern = /^\d{1,3}(?:[.,]\d{3})+$/;
        var groupedDecimalPattern = /^(\d{1,3}(?:[.,]\d{3})+)([.,]\d{1,8})$/;
        var groupedSeparatorCount = (compact.match(/[.,]/g) || []).length;

        if (groupedIntegerPattern.test(compact) && (hadVisualGroupSpace || groupedSeparatorCount > 1)) {
            integerPart = compact.replace(/[.,]/g, '');
        } else {
            var groupedDecimalMatch = compact.match(groupedDecimalPattern);
            if (groupedDecimalMatch) {
                integerPart = groupedDecimalMatch[1].replace(/[.,]/g, '');
                fractionPart = groupedDecimalMatch[2].slice(1);
                decimalSep = groupedDecimalMatch[2].charAt(0);
            } else {
                var lastDot = compact.lastIndexOf('.');
                var lastComma = compact.lastIndexOf(',');
                var lastSepIndex = Math.max(lastDot, lastComma);

                if (lastSepIndex > 0) {
                    var candidateSep = compact.charAt(lastSepIndex);
                    var tail = compact.slice(lastSepIndex + 1);
                    var sameSepCount = compact.split(candidateSep).length - 1;
                    var treatAsDecimal = tail.length > 0 && tail.length <= 8;

                    if (sameSepCount > 1 && tail.length === 3) {
                        treatAsDecimal = false;
                    }
                    if (candidateSep === ',' && sameSepCount === 1 && tail.length === 3 && compact.indexOf('.') === -1) {
                        treatAsDecimal = false;
                    }

                    if (treatAsDecimal) {
                        integerPart = compact.slice(0, lastSepIndex).replace(/[.,]/g, '');
                        fractionPart = tail;
                        decimalSep = candidateSep;
                    } else {
                        integerPart = compact.replace(/[.,]/g, '');
                    }
                }
            }
        }

        if (!/^\d+$/.test(integerPart)) return sign + raw;

        var spacedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
        return sign + spacedInteger + (fractionPart ? (decimalSep || '.') + fractionPart : '');
    };

    window.chFormatNumericText = window.chFormatNumericText || function(text) {
        return String(text === null || text === undefined ? '' : text).replace(/[+-]?\d{1,3}(?:[\s\u00A0\u202F.,]\d{3})+(?:[.,]\d+)?(?!\d)|[+-]?\d+(?:[.,]\d+)?/g, function(match, offset, source) {
            var prev = offset > 0 ? source.charAt(offset - 1) : '';
            var next = source.charAt(offset + match.length) || '';
            if (/[A-Za-z]/.test(prev) || /[A-Za-z]/.test(next)) return match;
            return window.chFormatNumericToken(match);
        });
    };

    window.chFormatNumSpacing = function(str) {
        if (str === null || str === undefined) return '';

        var input = String(str);
        if (input.indexOf('<') === -1 || input.indexOf('>') === -1 || typeof document.createElement !== 'function') {
            return window.chFormatNumericText(input);
        }

        var container = document.createElement('div');
        container.innerHTML = input;

        if (typeof document.createTreeWalker !== 'function' || typeof NodeFilter === 'undefined') {
            return window.chFormatNumericText(input);
        }

        var walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
        var textNodes = [];
        var currentNode = walker.nextNode();
        while (currentNode) {
            textNodes.push(currentNode);
            currentNode = walker.nextNode();
        }

        textNodes.forEach(function(textNode) {
            textNode.nodeValue = window.chFormatNumericText(textNode.nodeValue || '');
        });

        return container.innerHTML;
    };

    window.chGetSvgLengthUnitFactor = window.chGetSvgLengthUnitFactor || function(input) {
        if (!input || !input.closest) return 1;

        var unitFactors = window.chLengthUnitFactors || {
            mm: 0.001,
            cm: 0.01,
            dm: 0.1,
            m: 1,
            km: 1000,
            in: 0.0254,
            ft: 0.3048,
            yd: 0.9144,
            mi: 1609.344
        };
        var isLengthUnit = function(select) {
            if (!select) return false;
            var value = String(select.value || '').trim();
            return !!unitFactors[value];
        };

        var row = input.closest('.calc-row');
        var rowSelect = row ? Array.from(row.querySelectorAll('select')).find(isLengthUnit) : null;
        if (rowSelect) return unitFactors[String(rowSelect.value || '').trim()] || 1;

        var group = input.closest('.calc-group');
        var groupSelect = group ? Array.from(group.querySelectorAll('select')).find(isLengthUnit) : null;
        if (groupSelect) return unitFactors[String(groupSelect.value || '').trim()] || 1;

        return 1;
    };

    window.chGetCalcValue = window.chGetCalcValue || function(id) {
        var el = document.getElementById(id);
        var parsedValue = 0;
        var hasParsedValue = false;
        if (!el || el.value === null || el.value === undefined || el.value === '') return 0;
        if (typeof window.chParseFlexibleNumericInput === 'function') {
            var parsedFlexibleValue = window.chParseFlexibleNumericInput(el.value, { allowNegative: true, allowZero: true });
            if (parsedFlexibleValue && parsedFlexibleValue.isValid) {
                parsedValue = parsedFlexibleValue.value;
                hasParsedValue = true;
            }
        }
        if (!hasParsedValue) {
            parsedValue = parseFloat(String(el.value).replace(/[\s\u00A0\u202F]/g, '').replace(/,/g, '.')) || 0;
        }

        if (window.__chSvgUnitNormalizeActive === true) {
            return parsedValue * window.chGetSvgLengthUnitFactor(el);
        }

        return parsedValue;
    };

    window.chCopyCalcTable = window.chCopyCalcTable || function(btn, tableId) {
        var table = tableId ? document.getElementById(tableId) : null;
        if (!table && btn) {
            var wrapper = btn.closest('.table-responsive');
            if (wrapper) table = wrapper.querySelector('table');
        }
        if (!table) return;

        var finish = function() {
            if (!btn) return;
            var oldHtml = btn.innerHTML;
            btn.classList.add('copied');
            btn.innerHTML = 'Скопировано!';
            setTimeout(function() {
                btn.classList.remove('copied');
                btn.innerHTML = oldHtml;
            }, 2000);
        };

        var copyViaSelection = function() {
            var range = document.createRange();
            range.selectNode(table);
            window.getSelection().removeAllRanges();
            window.getSelection().addRange(range);
            try {
                document.execCommand('copy');
                finish();
            } catch (err) {}
            window.getSelection().removeAllRanges();
        };

        if (navigator.clipboard && window.ClipboardItem) {
            var html = table.outerHTML;
            var text = table.innerText || table.textContent || '';
            navigator.clipboard.write([
                new ClipboardItem({
                    'text/html': new Blob([html], { type: 'text/html' }),
                    'text/plain': new Blob([text], { type: 'text/plain' })
                })
            ]).then(finish).catch(copyViaSelection);
            return;
        }

        copyViaSelection();
    };

    // Умный склонятор единиц измерения
    window.chPluralizeWord = function(num, word) {
        if (!word) return word;
        var abbrMatch = word.match(/(\s*\(.*?\)\s*)$/);
        var abbr = abbrMatch ? abbrMatch[1] : '';
        var baseWord = abbr ? word.slice(0, -abbr.length).trim() : word.trim();
        let w = baseWord.toLowerCase();
        
        let dict = {
            'рубли': ['рубль', 'рубля', 'рублей'],
            'рублей': ['рубль', 'рубля', 'рублей'],
            'копейки': ['копейка', 'копейки', 'копеек'],
            'лет': ['год', 'года', 'лет'],
            'года': ['год', 'года', 'лет'],
            'год': ['год', 'года', 'лет'],
            'месяцы': ['месяц', 'месяца', 'месяцев'],
            'месяцев': ['месяц', 'месяца', 'месяцев'],
            'недели': ['неделя', 'недели', 'недель'],
            'дни': ['день', 'дня', 'дней'],
            'дня': ['день', 'дня', 'дней'],
            'часы': ['час', 'часа', 'часов'],
            'минуты': ['минута', 'минуты', 'минут'],
            'секунды': ['секунда', 'секунды', 'секунд'],
            'штуки': ['штука', 'штуки', 'штук'],
            'штук': ['штука', 'штуки', 'штук'],
            'разы': ['раз', 'раза', 'раз'],
            'проценты': ['процент', 'процента', 'процентов'],
            'ватты': ['ватт', 'ватта', 'ватт'],
            'киловатты': ['киловатт', 'киловатта', 'киловатт'],
            'амперы': ['ампер', 'ампера', 'ампер'],
            'вольты': ['вольт', 'вольта', 'вольт'],
            '% годовых': ['% годовых', '% годовых', '% годовых']
        };

        let forms = dict[w];
        if (!forms) {
            if (w.endsWith('метры')) forms = [baseWord.slice(0, -1), baseWord.slice(0, -1) + 'а', baseWord.slice(0, -1) + 'ов'];
            else if (w.endsWith('граммы')) forms = [baseWord.slice(0, -1), baseWord.slice(0, -1) + 'а', baseWord.slice(0, -1) + 'ов'];
            else if (w.endsWith('тонны')) forms = [baseWord.slice(0, -1) + 'а', baseWord.slice(0, -1) + 'ы', baseWord.slice(0, -2) + 'н'];
            else if (w.endsWith('литры')) forms = [baseWord.slice(0, -1), baseWord.slice(0, -1) + 'а', baseWord.slice(0, -1) + 'ов'];
            else return word; 
        }

        let n = Math.abs(num);
        let resWord = forms[2];
        
        if (n % 1 !== 0) {
            resWord = forms[1]; 
        } else {
            n = n % 100;
            let n1 = n % 10;
            if (n > 10 && n < 20) resWord = forms[2];
            else if (n1 === 1) resWord = forms[0];
            else if (n1 >= 2 && n1 <= 4) resWord = forms[1];
            else resWord = forms[2];
        }
        
        let isCap = baseWord.charAt(0) === baseWord.charAt(0).toUpperCase();
        if (isCap && resWord) {
            resWord = resWord.charAt(0).toUpperCase() + resWord.slice(1);
        }
        return resWord + abbr;
    };

    var originalInputDescriptor = window.chGetOriginalInputDescriptor();
    Object.defineProperty(HTMLInputElement.prototype, 'value', {
        get: function() {
            let val = originalInputDescriptor.get.call(this);
            if (typeof val === 'string' && this.classList && this.classList.contains('calc-input') && this.dataset.formatNum === 'true') {
                return val.replace(/\s/g, ''); 
            }
            return val;
        },
        set: function(val) {
            if (this.classList && this.classList.contains('calc-input') && this.dataset.formatNum === 'true') {
                if (val !== '' && val !== null && val !== undefined) {
                    let strVal = String(val).replace(/\s/g, '');
                    let parts = strVal.split('.');
                    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
                    originalInputDescriptor.set.call(this, parts.join('.'));
                } else {
                    originalInputDescriptor.set.call(this, val);
                }
            } else {
                originalInputDescriptor.set.call(this, val);
            }
        }
    });

    function chThemeOpenTab(evt, tabId) {
        if (evt) evt.preventDefault();
        var container = evt.currentTarget.closest('.custom-calculator-holder');
        if (!container) return;
        var contents = container.querySelectorAll('.ch-tab-content');
        for (var i = 0; i < contents.length; i++) {
            contents[i].style.display = 'none';
            contents[i].setAttribute('hidden', 'hidden');
        }
        var btns = container.querySelectorAll('.ch-tab-btn');
        for (var i = 0; i < btns.length; i++) {
            btns[i].classList.remove('active');
            btns[i].setAttribute('aria-selected', 'false');
            btns[i].setAttribute('tabindex', '-1');
        }
        var target = container.querySelector('#' + tabId);
        if (target) {
            target.style.display = 'block';
            target.removeAttribute('hidden');
        }
        evt.currentTarget.classList.add('active');
        evt.currentTarget.setAttribute('aria-selected', 'true');
        evt.currentTarget.setAttribute('tabindex', '0');
        window.setTimeout(function() {
            if (target && target.querySelector('#svgContainer') && typeof window.updateDrawing === 'function') {
                try {
                    window.updateDrawing();
                } catch (e) {}
            }
            window.chRunTasks(['chNormalizeSvgBoxLayout'], container);
        }, 0);
    }
    window.chOpenTab = chThemeOpenTab;
    window.chThemeOpenTab = chThemeOpenTab;

    window.chBindGraphDisclosures = window.chBindGraphDisclosures || function(root) {
        var scope = root || document;
        var holders = window.chGetCalcHolders(scope);

        holders.forEach(function(holder) {
            holder.querySelectorAll('.ch-calc-graph-disclosure').forEach(function(details) {
                if (details.dataset.chBound === 'true') return;
                details.dataset.chBound = 'true';

                details.addEventListener('toggle', function() {
                    if (!details.open) return;
                    window.setTimeout(function() {
                        if (holder.querySelector('#svgContainer') && typeof window.updateDrawing === 'function') {
                            try {
                                window.updateDrawing();
                            } catch (e) {}
                        }
                        if (typeof window.chPostProcessSvg === 'function') {
                            window.chPostProcessSvg(holder);
                        } else {
                            window.chRunTasks([
                                'chNormalizeSvgLabels',
                                'chFitSvgTextToViewBox',
                                'chAvoidSvgTextOverlap',
                                'chNormalizeSvgBoxLayout'
                            ], holder);
                        }
                    }, 0);
                });
            });
        });
    };

    window.chMarkerPalette = ['ch-marker-blue', 'ch-marker-rose', 'ch-marker-teal', 'ch-marker-amber'];

    window.chNormalizeGeneratedCalcMarkup = window.chNormalizeGeneratedCalcMarkup || function(root) {
        var holders = window.chGetCalcHolders(root || document);

        holders.forEach(function(holder) {
            holder.querySelectorAll('[id^="grid_method"]').forEach(function(grid) {
                if (grid.classList && !grid.classList.contains('ch-mode-grid')) {
                    grid.classList.add('ch-mode-grid');
                }
            });

            holder.querySelectorAll('.calc-row').forEach(function(row) {
                row.classList.remove('ch-has-unit-select-group');
            });

            holder.querySelectorAll('.calc-group').forEach(function(group) {
                group.classList.remove('ch-unit-select-group');
            });

            holder.querySelectorAll('.calc-wrapper .calc-group > label').forEach(function(label) {
                var dots = label.querySelectorAll('.dot');
                if (!dots.length) return;

                dots.forEach(function(dot) {
                    dot.remove();
                });

                if (label.firstChild && label.firstChild.nodeType === 3) {
                    label.firstChild.nodeValue = label.firstChild.nodeValue.replace(/^\s+/, '');
                }
            });

            holder.querySelectorAll('.calc-group').forEach(function(group) {
                if (window.chGetUnitSelectGroupRole && window.chGetUnitSelectGroupRole(group) === 'field-unit') {
                    group.classList.add('ch-unit-select-group', 'ch-marker-none');
                    var row = group.closest('.calc-row');
                    if (row) row.classList.add('ch-has-unit-select-group');
                }
            });
        });
    };

    window.chGetMarkerColorValue = function(markerClass) {
        var normalized = String(markerClass || '').toLowerCase();
        if (normalized.indexOf('rose') !== -1) return 'var(--rose)';
        if (normalized.indexOf('teal') !== -1) return 'var(--teal)';
        if (normalized.indexOf('amber') !== -1) return 'var(--amber)';
        return 'var(--primary)';
    };

    window.chReadSelectText = function(select) {
        if (!select || !select.options || select.selectedIndex < 0) return '';
        return String(select.options[select.selectedIndex].textContent || '').replace(/\s+/g, ' ').trim();
    };

    window.chIsLengthUnitSelect = window.chIsLengthUnitSelect || function(select) {
        if (!select || !select.options) return false;
        var value = String(select.value || '').trim();
        var factors = window.chLengthUnitFactors || { mm: 0.001, cm: 0.01, dm: 0.1, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 };
        return !!factors[value];
    };

    window.chGetUnitSelectGroupRole = window.chGetUnitSelectGroupRole || function(group) {
        if (!group || !group.querySelector) return '';

        var label = group.querySelector('label');
        var labelText = String(label ? label.textContent || '' : '').replace(/\s+/g, ' ').trim().toLowerCase();
        var select = Array.from(group.querySelectorAll('select')).find(function(node) {
            return window.chIsLengthUnitSelect(node);
        });

        if (!select) return '';
        if (group.querySelector('input:not(.calc-range):not([type="hidden"]), textarea')) return '';
        if (/ед\.?\s*изм\.?|единиц[аы]?\s+измерения|unit|units?/.test(labelText)) return 'field-unit';
        return '';
    };

    window.chFindSiblingUnitSelectForFieldGroup = window.chFindSiblingUnitSelectForFieldGroup || function(group) {
        if (!group || !group.closest) return null;
        var row = group.closest('.calc-row');
        if (!row) return null;

        var siblingGroups = Array.from(row.children || []).filter(function(node) {
            return node !== group && node.classList && node.classList.contains('calc-group');
        });

        for (var i = 0; i < siblingGroups.length; i++) {
            var sibling = siblingGroups[i];
            if (window.chGetUnitSelectGroupRole && window.chGetUnitSelectGroupRole(sibling) !== 'field-unit') continue;
            var select = Array.from(sibling.querySelectorAll('select')).find(function(node) {
                return window.chIsLengthUnitSelect(node);
            });
            if (select) return select;
        }

        var directSelect = Array.from(row.children || []).find(function(node) {
            return node !== group && node.tagName === 'SELECT' && window.chIsLengthUnitSelect(node);
        });
        if (directSelect) return directSelect;

        return null;
    };

    window.chApplyInputMarkerPalette = function(root) {
        var scope = root || document;
        var markerClasses = window.chMarkerPalette || ['ch-marker-blue', 'ch-marker-rose', 'ch-marker-teal', 'ch-marker-amber'];
        var isVisible = function(el) {
            if (!el) return false;
            if (el.hidden) return false;
            if (typeof window.getComputedStyle === 'function') {
                var style = window.getComputedStyle(el);
                if (!style || style.display === 'none' || style.visibility === 'hidden') return false;
            }
            if (typeof el.getClientRects === 'function' && el.getClientRects().length === 0) return false;
            return true;
        };
        var holders = window.chGetCalcHolders(scope);

        holders.forEach(function(holder) {
            holder.querySelectorAll('.calc-group').forEach(function(group) {
                markerClasses.forEach(function(markerClass) {
                    group.classList.remove(markerClass);
                });
                group.classList.add('ch-marker-none');
                delete group.dataset.chMarkerClass;
            });

            var modeElem = holder.querySelector('#calcMethod');
            var activeScope = modeElem ? window.chResolveModeGrid(holder, modeElem.value) : null;
            if (!activeScope) activeScope = holder.querySelector('.calc-wrapper');
            if (!activeScope) return;

            var colorIndex = 0;
            activeScope.querySelectorAll('.calc-group').forEach(function(group) {
                if (!isVisible(group)) return;

                var label = group.querySelector('label');
                if (!label) return;

                if ((window.chGetUnitSelectGroupRole && window.chGetUnitSelectGroupRole(group) === 'field-unit') || group.classList.contains('ch-unit-select-group')) {
                    group.classList.add('ch-marker-none');
                    return;
                }

                if (group.querySelector('#calcMethod, #chGlobalResultUnit, #chGlobalRounding, #chPiPrecision, #fracType')) {
                    group.classList.add('ch-marker-none');
                    return;
                }

                var hasValueControl = !!group.querySelector('input:not(.calc-range):not([type="hidden"]), textarea, select:not(#chGlobalResultUnit):not(#chGlobalRounding):not(#chPiPrecision)');
                if (!hasValueControl) {
                    group.classList.add('ch-marker-none');
                    return;
                }

                var markerClass = markerClasses[colorIndex % markerClasses.length];
                colorIndex += 1;
                group.classList.remove('ch-marker-none');
                group.classList.add(markerClass);
                group.dataset.chMarkerClass = markerClass;
            });
        });
    };

    window.chResolveModeGrid = function(container, mode) {
        var scope = container && container.querySelectorAll ? container : document;
        var rawMode = String(mode || '').trim();
        if (!rawMode) return null;
        return scope.querySelector('#grid_' + rawMode);
    };

    window.chSwitchMode = function(modeOverride) {
        try {
            var modeElem = null;
            var mode = '';

            if (modeOverride && modeOverride.nodeType === 1) {
                modeElem = modeOverride;
                mode = String(modeElem.value || '').trim();
            }

            if (!modeElem && document.activeElement && document.activeElement.id === 'calcMethod') {
                modeElem = document.activeElement;
            }

            if (!modeElem && typeof window.chGetActiveCalculatorHolder === 'function') {
                var activeHolder = window.chGetActiveCalculatorHolder(document);
                modeElem = activeHolder ? activeHolder.querySelector('#calcMethod') : null;
            }

            if (!modeElem) modeElem = document.getElementById('calcMethod');
            if (!modeElem) return;
            var container = modeElem.closest('.custom-calculator-holder') || document;
            if (typeof window.chSetActiveCalculatorHolder === 'function' && container !== document) {
                window.chSetActiveCalculatorHolder(container);
            }
            if (typeof window.chNormalizeGeneratedCalcMarkup === 'function') {
                window.chNormalizeGeneratedCalcMarkup(container);
            }

            if (!mode && typeof modeOverride === 'string' && modeOverride) {
                mode = String(modeOverride).trim();
            }
            if (!mode) mode = String(modeElem.value || '').trim();

            var grids = container.querySelectorAll('.ch-mode-grid[id], [id^="grid_method"]');
            for(var i=0; i<grids.length; i++) grids[i].style.display = 'none';
            var activeGrid = window.chResolveModeGrid(container, mode);
            if (activeGrid) {
                activeGrid.style.display = activeGrid.classList.contains('calc-grid') ? 'grid' : 'block';
            }

            window.chRunTasks(['chApplyInputMarkerPalette'], container);
            container.querySelectorAll('.calc-result, #calcResult').forEach(function(b){ b.style.display='none'; b.classList.remove('show-result'); });
            if(typeof window.updateDrawing === 'function') window.updateDrawing();
        } catch(e) { console.error(e); }
    };

    document.addEventListener('change', function(e) {
        if (e.target && e.target.id === 'calcMethod') {
            try { window.chSwitchMode(e.target); } catch (err) {}
        }
    });

    document.addEventListener('click', function(e) {
        var target = e.target && e.target.closest ? e.target.closest('.ch-tab-btn') : null;
        var tabId = target ? target.getAttribute('data-tab') : '';
        if (!target || target.hasAttribute('onclick') || !tabId || typeof window.chThemeOpenTab !== 'function') return;
        window.chThemeOpenTab({
            preventDefault: function() { e.preventDefault(); },
            currentTarget: target
        }, tabId);
    });

    // Глобальная синхронизация ползунков: от range к input
    document.addEventListener('input', function(e) {
        if (e.target.classList.contains('calc-range')) {
            let baseId = e.target.id.replace('_range', '');
            let inputEl = document.getElementById(baseId);
            if (inputEl) {
                inputEl.value = e.target.value; 
                inputEl.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }
    });
}
