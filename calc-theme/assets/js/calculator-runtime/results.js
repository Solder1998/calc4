// Calculator runtime: result formatting, tables, and scrolling
if (typeof window.chCalculatorRuntimeResultsInitDone === 'undefined') {
    window.chCalculatorRuntimeResultsInitDone = true;

    window.chStyleSingleRangeTrack = window.chStyleSingleRangeTrack || function(range) {
        if (!range) return;

        var min = parseFloat(range.min);
        var max = parseFloat(range.max);
        var value = parseFloat(range.value);

        if (!isFinite(min)) min = 0;
        if (!isFinite(max)) max = 100;
        if (!isFinite(value)) value = min;

        if (max <= min) {
            range.style.background = 'var(--border)';
            return;
        }

        var percent = ((value - min) / (max - min)) * 100;
        percent = Math.max(0, Math.min(100, percent));
        range.style.background = 'linear-gradient(to right, var(--primary) 0%, var(--primary) ' + percent + '%, var(--border) ' + percent + '%, var(--border) 100%)';
    };

    window.chRefreshRangeTracks = window.chRefreshRangeTracks || function(root) {
        var scope = root || document;
        var ranges = [];

        if (scope.classList && scope.classList.contains('calc-range')) {
            ranges = [scope];
        } else if (scope.querySelectorAll) {
            ranges = Array.from(scope.querySelectorAll('.calc-range'));
        } else {
            ranges = Array.from(document.querySelectorAll('.calc-range'));
        }

        ranges.forEach(function(range) {
            window.chStyleSingleRangeTrack(range);
        });
    };

    document.addEventListener('input', function(e) {
        if (!e.target || !e.target.classList.contains('calc-range')) return;
        window.chStyleSingleRangeTrack(e.target);
    });


    window.chGetCalcRoundingDigits = window.chGetCalcRoundingDigits || function(scope) {
        var base = scope && scope.closest ? scope.closest('.custom-calculator-holder') : null;
        var holder = base || (scope && scope.querySelector ? scope : document);
        var select = holder && holder.querySelector ? holder.querySelector('#chGlobalRounding') : null;
        if (!select) return null;

        var raw = String(select.value || 'auto').toLowerCase().trim();
        if (raw === '' || raw === 'auto') return null;

        var digits = parseInt(raw, 10);
        return isFinite(digits) ? Math.max(0, Math.min(8, digits)) : null;
    };

    window.chFormatCalcNumber = window.chFormatCalcNumber || function(value, digits) {
        var source = String(value === null || value === undefined ? '' : value);
        var raw = source.replace(/[\s\u00A0\u202F]/g, '');
        var groupedSeparatorCount = (raw.match(/[.,]/g) || []).length;

        if (/^-?\d{1,3}(?:[.,]\d{3})+$/.test(raw) && (/[\s\u00A0\u202F]/.test(source) || groupedSeparatorCount > 1)) {
            raw = raw.replace(/[.,]/g, '');
        } else if (/^-?\d{1,3}(?:[.,]\d{3})+[.,]\d{1,8}$/.test(raw)) {
            var lastDot = raw.lastIndexOf('.');
            var lastComma = raw.lastIndexOf(',');
            var lastSepIndex = Math.max(lastDot, lastComma);
            raw = raw.slice(0, lastSepIndex).replace(/[.,]/g, '') + '.' + raw.slice(lastSepIndex + 1);
        } else {
            raw = raw.replace(/,/g, '.');
        }

        var num = parseFloat(raw);
        if (!isFinite(num)) return String(value);

        if (digits === null || digits === undefined) {
            return window.chTrimSvgNumber(num);
        }

        var factor = Math.pow(10, digits);
        var rounded = Math.round((num + Number.EPSILON) * factor) / factor;
        if (digits === 0) return String(Math.round(rounded));

        return rounded.toFixed(digits);
    };

    window.chFormatResultText = window.chFormatResultText || function(value, scope) {
        var digits = (scope === null || typeof scope === 'number') ? scope : window.chGetCalcRoundingDigits(scope || document);
        return String(value === null || value === undefined ? '' : value).replace(/[+-]?\d{1,3}(?:[\s\u00A0\u202F.,]\d{3})+(?:[.,]\d+)?(?:e[+-]?\d+)?(?!\d)|[+-]?\d+(?:[.,]\d+)?(?:e[+-]?\d+)?/gi, function(match) {
            var candidate = String(match || '').trim();
            if (!candidate) return match;

            return window.chFormatCalcNumber(candidate, digits);
        });
    };

    window.chResolveResultDigits = window.chResolveResultDigits || function(rounding, scope) {
        if (rounding === null || rounding === undefined || rounding === '') {
            return window.chGetCalcRoundingDigits(scope || document);
        }

        var raw = String(rounding).toLowerCase().trim();
        if (raw === '' || raw === 'auto') return null;

        var digits = parseInt(raw, 10);
        return isFinite(digits) ? Math.max(0, Math.min(8, digits)) : window.chGetCalcRoundingDigits(scope || document);
    };

    window.chResolveDisplayUnit = window.chResolveDisplayUnit || function(unit, scope) {
        var rawUnit = String(unit === null || unit === undefined ? '' : unit).trim();
        if (!rawUnit) return '';
        if (/[^\x00-\x7F]/.test(rawUnit)) return rawUnit;

        var holder = null;
        if (scope && scope.closest) {
            holder = scope.closest('.custom-calculator-holder');
        } else if (scope && scope.classList && scope.classList.contains('custom-calculator-holder')) {
            holder = scope;
        } else if (scope && scope.querySelector) {
            holder = scope.querySelector('.custom-calculator-holder');
        }
        if (!holder) holder = document.querySelector('.custom-calculator-holder') || document;

        var map = {};
        var addMapping = function(key, text) {
            var normalizedKey = String(key || '').replace(/\s+/g, '').trim();
            var normalizedText = String(text || '').replace(/\s+/g, ' ').trim();
            if (!normalizedKey || !normalizedText) return;
            map[normalizedKey] = normalizedText;
            map[normalizedKey.toLowerCase()] = normalizedText;
        };

        Array.from(holder.querySelectorAll('select')).forEach(function(select) {
            Array.from(select.options || []).forEach(function(option) {
                var value = String(option.value || '').trim();
                var text = String(option.textContent || '').replace(/\s+/g, ' ').trim();
                if (!value || !text) return;

                addMapping(value, text);
                addMapping(text, text);

                if (/[ВІ]$/.test(text)) {
                    addMapping(value + 'ВІ', text);
                    addMapping(value + '^2', text);
                    addMapping(value + '2', text);
                }
                if (/[Ві]$/.test(text)) {
                    addMapping(value + 'Ві', text);
                    addMapping(value + '^3', text);
                    addMapping(value + '3', text);
                }
            });
        });

        var compactUnit = rawUnit.replace(/\s+/g, '');
        if (map[compactUnit]) return map[compactUnit];
        if (map[compactUnit.toLowerCase()]) return map[compactUnit.toLowerCase()];

        var match = compactUnit.match(/^([A-Za-z%]+)(?:\^?([23])|([ВІВі]))$/);
        if (match) {
            var baseUnit = match[1];
            var exponent = match[2] || (match[3] === 'Ві' ? '3' : '2');
            var baseLabel = map[baseUnit] || map[baseUnit.toLowerCase()] || '';
            if (baseLabel) {
                if (/[ВІВі]$/.test(baseLabel)) return baseLabel;
                return baseLabel + (exponent === '3' ? 'Ві' : 'ВІ');
            }
        }

        return rawUnit;
    };

    window.chIsPaymentScheduleTable = window.chIsPaymentScheduleTable || function(table) {
        if (!table) return false;

        var headerText = Array.from(table.querySelectorAll('th')).map(function(node) {
            return (node.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
        }).join(' ');
        if (!headerText) return false;

        var hasDate = /дата|месяц|month|date/.test(headerText);
        var hasPayment = /платеж|взнос|payment|installment/.test(headerText);
        var hasInterest = /процент|interest/.test(headerText);
        var hasDebt = /долг|principal|balance|остаток/.test(headerText);
        return hasDate && hasPayment && hasInterest && hasDebt;
    };

    window.chEnhanceScheduleTables = window.chEnhanceScheduleTables || function(root) {
        var scope = root || document;
        var holders = window.chGetCalcHolders(scope);

        holders.forEach(function(holder) {
            holder.querySelectorAll('.calc-result table, #calcResult table').forEach(function(table) {
                var wrapper = table.closest('.table-responsive');
                var isSchedule = window.chIsPaymentScheduleTable(table);

                table.classList.toggle('ch-schedule-table', isSchedule);
                if (wrapper) wrapper.classList.toggle('ch-schedule-table-wrap', isSchedule);

                Array.from(table.querySelectorAll('tbody tr')).forEach(function(row) {
                    var rowText = (row.textContent || '').replace(/\s+/g, ' ').trim();
                    var cells = Array.from(row.children || []);
                    var isYearRow = /^\d{4}$/.test(rowText) && (cells.length <= 1 || cells.every(function(cell) {
                        var cellText = (cell.textContent || '').replace(/\s+/g, ' ').trim();
                        return cellText === '' || /^\d{4}$/.test(cellText);
                    }));

                    row.classList.toggle('ch-schedule-year-row', isYearRow);
                });
            });
        });
    };

    window.chEscapeHtml = window.chEscapeHtml || function(value) {
        return String(value === null || value === undefined ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    };

    window.chGetOwnTextContent = window.chGetOwnTextContent || function(node) {
        if (!node || !node.childNodes) return '';
        var text = '';
        Array.from(node.childNodes).forEach(function(child) {
            if (child.nodeType === 3) text += child.nodeValue || '';
        });
        return text.replace(/\s+/g, ' ').trim();
    };

    window.chExtractFractionParts = window.chExtractFractionParts || function(source) {
        var parseText = function(text) {
            var cleaned = String(text || '').replace(/[−–—]/g, '-').replace(/\s+/g, ' ').trim();
            if (!cleaned) return null;

            var mixedMatch = cleaned.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
            if (mixedMatch) {
                return { whole: mixedMatch[1], num: mixedMatch[2], den: mixedMatch[3] };
            }

            var simpleMatch = cleaned.match(/^(-?\d+)\s*\/\s*(\d+)$/);
            if (simpleMatch) {
                return { whole: '', num: simpleMatch[1], den: simpleMatch[2] };
            }

            return null;
        };

        if (typeof source === 'string') {
            return parseText(source);
        }
        if (!source) return null;

        var fractionNode = source.classList && source.classList.contains('ch-res-fraction')
            ? source
            : (source.querySelector ? source.querySelector('.ch-res-fraction') : null);

        if (fractionNode) {
            var wholeNode = fractionNode.querySelector('.ch-res-whole');
            var numNode = fractionNode.querySelector('.ch-res-fraction-num');
            var denNode = fractionNode.querySelector('.ch-res-fraction-den');
            var whole = wholeNode ? window.chGetOwnTextContent(wholeNode) : '';
            var num = numNode ? window.chGetOwnTextContent(numNode) : '';
            var den = denNode ? window.chGetOwnTextContent(denNode) : '';

            if (num && den) {
                return { whole: whole, num: num, den: den };
            }

            var fractionText = (fractionNode.textContent || '').replace(/\s+/g, ' ').trim();
            var parsedFraction = parseText(fractionText);
            if (parsedFraction) return parsedFraction;
        }

        return parseText((source.textContent || '').replace(/\s+/g, ' ').trim());
    };

    window.chFormatFractionText = window.chFormatFractionText || function(parts) {
        if (!parts || !parts.den || !parts.num) return '';
        var whole = String(parts.whole || '').trim();
        var num = String(parts.num || '').trim();
        var den = String(parts.den || '').trim();
        return whole ? (whole + ' ' + num + '/' + den) : (num + '/' + den);
    };

    window.chSerializeFractionNode = window.chSerializeFractionNode || function(node) {
        var parts = window.chExtractFractionParts(node);
        return parts ? window.chFormatFractionText(parts) : '';
    };

    window.chBuildFractionResultHtml = window.chBuildFractionResultHtml || function(parts) {
        if (!parts || !parts.num || !parts.den) return '';

        var whole = String(parts.whole || '').trim();
        var num = String(parts.num || '').trim();
        var den = String(parts.den || '').trim();
        if (!num || !den) return '';

        var textValue = window.chFormatFractionText({ whole: whole, num: num, den: den });
        var wholeHtml = whole ? ('<span class="ch-res-whole">' + window.chEscapeHtml(whole) + '</span>') : '';

        return ''
            + '<span class="ch-res-fraction" data-ch-fraction-text="' + window.chEscapeHtml(textValue) + '" aria-label="' + window.chEscapeHtml(textValue) + '">'
            + wholeHtml
            + '<span class="ch-res-fraction-col">'
            + '<span class="ch-res-fraction-num">' + window.chEscapeHtml(num) + '</span>'
            + '<span class="ch-res-fraction-den">' + window.chEscapeHtml(den) + '</span>'
            + '</span>'
            + '</span>';
    };

    window.chNormalizeFractionResultMarkup = window.chNormalizeFractionResultMarkup || function(root) {
        var scope = root || document;
        if (!scope || !scope.querySelectorAll || typeof document.createElement !== 'function') return;

        scope.querySelectorAll('.ch-res-fraction').forEach(function(node) {
            var parts = window.chExtractFractionParts(node);
            if (!parts || !parts.num || !parts.den) return;

            var html = window.chBuildFractionResultHtml(parts);
            if (!html) return;

            var temp = document.createElement('div');
            temp.innerHTML = html;
            var replacement = temp.firstElementChild;
            if (!replacement) return;
            node.replaceWith(replacement);
        });

        scope.querySelectorAll('.calc-res-row strong, .hi-result-val, .hi-result-freeform').forEach(function(node) {
            if (!node || !node.textContent) return;
            if (node.querySelector && node.querySelector('.ch-res-fraction')) return;
            if (node.querySelector && node.querySelector('.inline-copy-btn')) return;

            var parts = window.chExtractFractionParts((node.textContent || '').replace(/\s+/g, ' ').trim());
            if (!parts || !parts.num || !parts.den) return;

            node.innerHTML = window.chBuildFractionResultHtml(parts);
        });
    };

    window.chNormalizeFractionHtmlString = window.chNormalizeFractionHtmlString || function(html) {
        var input = String(html === null || html === undefined ? '' : html).trim();
        if (!input) return '';

        if (input.indexOf('<') === -1 || input.indexOf('>') === -1) {
            var plainParts = window.chExtractFractionParts(input);
            return plainParts ? window.chBuildFractionResultHtml(plainParts) : input;
        }

        if (typeof document.createElement !== 'function') return input;

        var temp = document.createElement('div');
        temp.innerHTML = input;
        window.chNormalizeFractionResultMarkup(temp);
        return temp.innerHTML;
    };

    window.chBuildFormattedResultValue = window.chBuildFormattedResultValue || function(value, unit, scope, rounding) {
        var rawUnit = window.chResolveDisplayUnit(unit, scope || document);
        var digits = window.chResolveResultDigits(rounding, scope || document);
        var valueHtml = '';

        if (typeof value === 'string' && /<[^>]+>/.test(value)) {
            valueHtml = window.chNormalizeFractionHtmlString(value);
        } else if (typeof value === 'string') {
            var fractionParts = window.chExtractFractionParts(value);
            if (fractionParts && fractionParts.num && fractionParts.den) {
                valueHtml = window.chBuildFractionResultHtml(fractionParts);
            }
        }

        if (!valueHtml) {
            if (typeof value === 'string' && /ch-res-fraction/.test(value) && /<[^>]+>/.test(value)) {
                valueHtml = window.chNormalizeFractionHtmlString(value);
            } else {
                var normalizedVal = window.chFormatResultText(value, digits);
                valueHtml = typeof window.chFormatNumSpacing === 'function' ? window.chFormatNumSpacing(normalizedVal) : normalizedVal;
            }
        }

        return rawUnit ? (valueHtml + ' ' + rawUnit) : valueHtml;
    };

    window.chResolveResultTableTitle = window.chResolveResultTableTitle || function(table) {
        if (!table) return 'Таблица результатов';

        var wrapper = table.closest('.table-responsive');
        var resultBox = table.closest('.calc-result, #calcResult');
        if (!resultBox) return 'Таблица результатов';

        var current = wrapper ? wrapper.previousElementSibling : table.previousElementSibling;
        while (current) {
            if (/^H[1-6]$/i.test(current.tagName || '')) {
                var title = (current.textContent || '').replace(/\s+/g, ' ').trim();
                if (title) return title;
            }
            if (current.classList && current.classList.contains('ch-runtime-table-actions')) {
                current = current.previousElementSibling;
                continue;
            }
            current = current.previousElementSibling;
        }

        return 'Таблица результатов';
    };

    window.chEnsureResultTableModal = window.chEnsureResultTableModal || function() {
        var modal = document.getElementById('chResultTableModal');
        if (modal) return modal;

        modal = document.createElement('div');
        modal.id = 'chResultTableModal';
        modal.className = 'ch-table-modal';
        modal.setAttribute('hidden', 'hidden');
        modal.innerHTML = ''
            + '<div class="ch-table-modal-backdrop" data-ch-table-close="true"></div>'
            + '<div class="ch-table-modal-panel" role="dialog" aria-modal="true" aria-labelledby="chResultTableModalTitle">'
            + '<div class="ch-table-modal-header">'
            + '<div class="ch-table-modal-title-wrap">'
            + '<div class="ch-table-modal-kicker">Таблица</div>'
            + '<h3 class="ch-table-modal-title" id="chResultTableModalTitle">Таблица результатов</h3>'
            + '</div>'
            + '<div class="ch-table-modal-actions">'
            + '<button type="button" class="calc-result-copy-btn ch-table-modal-copy">Копировать таблицу</button>'
            + '<button type="button" class="calc-result-copy-btn ch-table-modal-close" aria-label="Закрыть окно">Закрыть</button>'
            + '</div>'
            + '</div>'
            + '<div class="ch-table-modal-body"></div>'
            + '</div>';

        document.body.appendChild(modal);

        modal.addEventListener('click', function(e) {
            if (!e.target) return;
            if (e.target.getAttribute('data-ch-table-close') === 'true' || e.target.classList.contains('ch-table-modal-close')) {
                window.chCloseResultTableModal();
            }
        });

        if (!window.__chTableModalEscBound) {
            window.__chTableModalEscBound = true;
            document.addEventListener('keydown', function(e) {
                if (e.key === 'Escape') {
                    var activeModal = document.getElementById('chResultTableModal');
                    if (activeModal && !activeModal.hasAttribute('hidden')) {
                        window.chCloseResultTableModal();
                    }
                }
            });
        }

        return modal;
    };

    window.chCloseResultTableModal = window.chCloseResultTableModal || function() {
        var modal = document.getElementById('chResultTableModal');
        if (!modal) return;

        modal.classList.remove('open');
        modal.setAttribute('hidden', 'hidden');
        document.documentElement.classList.remove('ch-modal-lock');
        document.body.classList.remove('ch-modal-lock');
    };

    window.chOpenResultTableModal = window.chOpenResultTableModal || function(tableId, title) {
        var table = tableId ? document.getElementById(tableId) : null;
        if (!table) return;

        var modal = window.chEnsureResultTableModal();
        if (!modal) return;

        var modalBody = modal.querySelector('.ch-table-modal-body');
        var modalTitle = modal.querySelector('.ch-table-modal-title');
        var copyBtn = modal.querySelector('.ch-table-modal-copy');
        if (!modalBody || !modalTitle || !copyBtn) return;

        var wrapper = table.closest('.table-responsive');
        var clone = (wrapper ? wrapper.cloneNode(true) : table.cloneNode(true));
        clone.querySelectorAll('[id]').forEach(function(node) {
            node.removeAttribute('id');
        });

        modalBody.innerHTML = '';
        modalBody.appendChild(clone);
        modalTitle.textContent = title || window.chResolveResultTableTitle(table);
        copyBtn.setAttribute('onclick', "window.chCopyCalcTable(this, '" + table.id + "')");

        modal.removeAttribute('hidden');
        document.documentElement.classList.add('ch-modal-lock');
        document.body.classList.add('ch-modal-lock');
        requestAnimationFrame(function() {
            modal.classList.add('open');
        });
    };

    window.chToggleResultTableExpand = window.chToggleResultTableExpand || function(btn, tableId) {
        window.chOpenResultTableModal(tableId);
    };

    window.chEnsureResultTableCopyButtons = window.chEnsureResultTableCopyButtons || function(root) {
        var scope = root || document;
        var holders = window.chGetCalcHolders(scope);

        holders.forEach(function(holder) {
            holder.querySelectorAll('.calc-result, #calcResult').forEach(function(box) {
                var seenIds = {};

                box.querySelectorAll('.table-responsive').forEach(function(wrapper, index) {
                    var table = wrapper.querySelector('table');
                    if (!table) return;

                    var bodyRowCount = 0;
                    if (table.tBodies && table.tBodies.length) {
                        Array.from(table.tBodies).forEach(function(tbody) {
                            bodyRowCount += tbody.rows.length;
                        });
                    } else {
                        bodyRowCount = Math.max(0, table.rows.length - (table.tHead ? table.tHead.rows.length : 0));
                    }

                    if (!table.id) {
                        table.id = 'ch-result-table-' + Math.random().toString(36).slice(2, 10) + '-' + index;
                    }
                    seenIds[table.id] = true;

                    var isLongTable = bodyRowCount >= 5 || table.rows.length >= 6;
                    var actionsSelector = '.ch-runtime-table-actions[data-table-id="' + table.id + '"]';
                    var actions = box.querySelector(actionsSelector);

                    if (!isLongTable) {
                        if (actions) actions.remove();
                        return;
                    }

                    if (!actions) {
                        actions = document.createElement('div');
                        actions.className = 'ch-runtime-table-actions';
                        actions.setAttribute('data-table-id', table.id);
                        wrapper.parentNode.insertBefore(actions, wrapper);
                    }

                    var existingBtn = actions.querySelector('.ch-runtime-table-copy-btn');
                    if (!existingBtn) {
                        existingBtn = document.createElement('button');
                        existingBtn.type = 'button';
                        existingBtn.className = 'calc-result-copy-btn ch-runtime-table-copy-btn';
                        existingBtn.setAttribute('aria-label', 'Копировать таблицу');
                        existingBtn.textContent = 'Копировать таблицу';
                        actions.appendChild(existingBtn);
                    }

                    existingBtn.setAttribute('data-table-id', table.id);
                    existingBtn.setAttribute('onclick', "window.chCopyCalcTable(this, '" + table.id + "')");

                    var shouldCollapse = bodyRowCount >= 8 || table.rows.length >= 9 || wrapper.scrollHeight > (wrapper.clientHeight + 4);
                    var expandBtn = actions.querySelector('.ch-runtime-table-expand-btn');

                    if (shouldCollapse) {
                        if (!expandBtn) {
                            expandBtn = document.createElement('button');
                            expandBtn.type = 'button';
                            expandBtn.className = 'calc-result-copy-btn ch-runtime-table-expand-btn';
                            actions.appendChild(expandBtn);
                        }

                        expandBtn.setAttribute('data-table-id', table.id);
                        expandBtn.setAttribute('onclick', "window.chOpenResultTableModal('" + table.id + "')");
                        expandBtn.textContent = 'Посмотреть целиком';
                        expandBtn.setAttribute('aria-expanded', 'false');
                    } else {
                        if (expandBtn) expandBtn.remove();
                    }
                });

                box.querySelectorAll('.ch-runtime-table-actions').forEach(function(actions) {
                    var tableId = actions.getAttribute('data-table-id') || '';
                    if (!tableId || !seenIds[tableId] || !document.getElementById(tableId)) {
                        actions.remove();
                    }
                });
            });
            try { window.chEnhanceScheduleTables(holder); } catch (e) {}
        });
    };

    window.chNormalizeResultLabelKey = window.chNormalizeResultLabelKey || function(text) {
        return String(text || '')
            .replace(/<[^>]*>/g, ' ')
            .replace(/[:=]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
    };

    window.chIsVisibleElement = window.chIsVisibleElement || function(el) {
        if (!el) return false;
        if (el.hidden) return false;
        if (typeof el.getClientRects === 'function' && el.getClientRects().length === 0) return false;
        if (typeof window.getComputedStyle === 'function') {
            var style = window.getComputedStyle(el);
            if (!style || style.display === 'none' || style.visibility === 'hidden') return false;
        }
        return true;
    };

    window.chCollectVisibleResultInputKeys = window.chCollectVisibleResultInputKeys || function(holder) {
        var scope = holder && holder.querySelectorAll ? holder : document;
        var keys = {};
        var addKey = function(value) {
            var key = window.chNormalizeResultLabelKey(value);
            if (key) keys[key] = true;
        };

        scope.querySelectorAll('.calc-group').forEach(function(group) {
            if (!window.chIsVisibleElement(group)) return;
            if (group.querySelector('#chGlobalResultUnit, #chGlobalRounding')) return;

            var label = group.querySelector('label');
            if (!label) return;

            var labelText = (label.textContent || '').replace(/\s+/g, ' ').trim();
            if (!labelText) return;

            addKey(labelText);

            var symbol = typeof window.chExtractSvgParamSymbol === 'function' ? window.chExtractSvgParamSymbol(labelText) : '';
            if (symbol) addKey(symbol);
        });

        return keys;
    };

    window.chShouldHideKnownResultLabel = window.chShouldHideKnownResultLabel || function(labelText, knownKeys) {
        var normalized = window.chNormalizeResultLabelKey(labelText);
        if (!normalized) return false;
        if (knownKeys && knownKeys[normalized]) return true;

        var symbol = typeof window.chExtractSvgParamSymbol === 'function' ? window.chExtractSvgParamSymbol(labelText) : '';
        if (!symbol) return false;

        return !!(knownKeys && knownKeys[window.chNormalizeResultLabelKey(symbol)]);
    };

    window.chCollectPrimaryResultHints = window.chCollectPrimaryResultHints || function(holder, box) {
        var hints = {};

        var addFromText = function(text) {
            var normalized = String(text || '').replace(/\s+/g, ' ').trim().toLowerCase();
            if (!normalized) return;

            if (/площад/.test(normalized)) hints.area = true;
            if (/периметр/.test(normalized)) hints.perimeter = true;
            if (/диагонал/.test(normalized)) hints.diagonal = true;
            if (/объ[её]м|обьем/.test(normalized)) hints.volume = true;
            if (/радиус/.test(normalized)) hints.radius = true;
            if (/диаметр/.test(normalized)) hints.diameter = true;
            if (/высот/.test(normalized)) hints.height = true;
            if (/ширин/.test(normalized)) hints.width = true;
            if (/длин/.test(normalized)) hints.length = true;
            if (/сторон/.test(normalized)) hints.side = true;
            if (/масса|вес/.test(normalized)) hints.weight = true;
            if (/скорост/.test(normalized)) hints.speed = true;
            if (/плат[её]ж|взнос/.test(normalized)) hints.payment = true;
            if (/переплат/.test(normalized)) hints.overpay = true;
            if (/стоимост|цена|к оплате|итого/.test(normalized)) hints.cost = true;
            if (/сумм/.test(normalized)) hints.sum = true;
        };

        var pageTitle = document.querySelector('.entry-title');
        if (pageTitle) addFromText(pageTitle.textContent);

        if (holder && holder.querySelector) {
            var localTitle = holder.querySelector('h1, h2, .entry-title');
            if (localTitle) addFromText(localTitle.textContent);
        }

        if (box && box.querySelector) {
            var firstLabel = box.querySelector('.calc-res-row .lbl');
            if (firstLabel) addFromText(firstLabel.textContent);

        }

        return Object.keys(hints);
    };

    window.chDoesResultTextMatchHint = window.chDoesResultTextMatchHint || function(text, hint) {
        var normalized = String(text || '').replace(/\s+/g, ' ').trim().toLowerCase();
        if (!normalized) return false;

        switch (hint) {
            case 'area': return /площад|(?:^|\W)s(?:\W|$)|area/.test(normalized);
            case 'perimeter': return /периметр|(?:^|\W)p(?:\W|$)|perimeter/.test(normalized);
            case 'diagonal': return /диагонал|diagonal/.test(normalized);
            case 'volume': return /объ[её]м|обьем|(?:^|\W)v(?:\W|$)|volume/.test(normalized);
            case 'radius': return /радиус|(?:^|\W)r(?:\W|$)|radius/.test(normalized);
            case 'diameter': return /диаметр|diameter/.test(normalized);
            case 'height': return /высот|height/.test(normalized);
            case 'width': return /ширин|width/.test(normalized);
            case 'length': return /длин|length/.test(normalized);
            case 'side': return /сторон|side/.test(normalized);
            case 'weight': return /масса|вес|weight/.test(normalized);
            case 'speed': return /скорост|speed/.test(normalized);
            case 'payment': return /плат[её]ж|взнос|payment|installment/.test(normalized);
            case 'overpay': return /переплат|overpay/.test(normalized);
            case 'cost': return /стоимост|цена|итого|к оплате|cost|price|total/.test(normalized);
            case 'sum': return /сумм|итог|sum/.test(normalized);
            default: return false;
        }
    };

    window.chIsGenericKeyValueResultTable = window.chIsGenericKeyValueResultTable || function(table) {
        if (!table || !table.querySelectorAll) return false;

        var rows = Array.from(table.querySelectorAll('tr'));
        if (!rows.length) return false;

        var headerCells = rows[0].querySelectorAll('th, td');
        if (!headerCells.length || headerCells.length > 2) return false;

        var headerTexts = Array.from(headerCells).map(function(cell) {
            return window.chNormalizeResultLabelKey(cell.textContent || '');
        });

        if (headerTexts.length === 2) {
            var firstHeader = headerTexts[0];
            var secondHeader = headerTexts[1];
            if ((/параметр|показатель|метрика|результат|parameter|metric/.test(firstHeader) && /значение|value|результат/.test(secondHeader))) {
                return true;
            }
        }

        var dataRows = rows.filter(function(row) {
            return row.querySelectorAll('td').length > 0;
        });
        if (!dataRows.length) return false;

        var maxCols = Math.max.apply(null, dataRows.map(function(row) {
            return row.querySelectorAll('td').length;
        }));
        if (maxCols > 2) return false;

        var previewText = rows.slice(0, 3).map(function(row) {
            return (row.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
        }).join(' ');

        if (/месяц|month|дата|date|остаток|процент|основной долг|principal|interest/.test(previewText)) {
            return false;
        }

        return true;
    };

    window.chRemoveResultTable = window.chRemoveResultTable || function(table) {
        if (!table || !table.parentNode) return;

        var wrapper = table.closest('.table-responsive');
        if (wrapper && wrapper.parentNode) {
            wrapper.parentNode.removeChild(wrapper);
            return;
        }

        table.parentNode.removeChild(table);
    };

    window.chGenericResultRowMatchesHints = window.chGenericResultRowMatchesHints || function(row, hints) {
        if (!row) return false;
        if (!hints || !hints.length) return true;

        var firstCell = row.querySelector('td, th');
        var labelText = firstCell ? firstCell.textContent : row.textContent;
        return hints.some(function(hint) {
            return window.chDoesResultTextMatchHint(labelText, hint);
        });
    };

    window.chPruneGenericResultTables = window.chPruneGenericResultTables || function(holder, box) {
        if (!box || !box.querySelectorAll) return;

        var primaryHints = window.chCollectPrimaryResultHints(holder, box);
        var standaloneRows = Array.from(box.querySelectorAll('.calc-res-row')).filter(function(row) {
            return !row.closest('table');
        });
        var hasStandalonePrimary = standaloneRows.length > 0;

        box.querySelectorAll('table').forEach(function(table) {
            if (!window.chIsGenericKeyValueResultTable(table)) return;

            var dataRows = Array.from(table.querySelectorAll('tr')).filter(function(row) {
                return row.querySelectorAll('td').length > 0;
            });
            if (!dataRows.length) {
                window.chRemoveResultTable(table);
                return;
            }

            if (primaryHints.length) {
                dataRows.forEach(function(row) {
                    if (!window.chGenericResultRowMatchesHints(row, primaryHints)) {
                        row.parentNode.removeChild(row);
                    }
                });
            }

            var remainingRows = Array.from(table.querySelectorAll('tr')).filter(function(row) {
                return row.querySelectorAll('td').length > 0;
            });

            if (!remainingRows.length || (hasStandalonePrimary && remainingRows.length <= 1)) {
                window.chRemoveResultTable(table);
            }
        });
    };

    window.chNormalizeResultMarkup = window.chNormalizeResultMarkup || function(root) {
        var scope = root || document;
        var holders = window.chGetCalcHolders(scope);

        holders.forEach(function(holder) {
            var knownKeys = window.chCollectVisibleResultInputKeys(holder);

            holder.querySelectorAll('.calc-result, #calcResult').forEach(function(box) {
                box.querySelectorAll('button').forEach(function(btn) {
                    if (btn.classList && btn.classList.contains('ch-runtime-table-copy-btn')) return;
                    var text = (btn.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
                    var onclick = String(btn.getAttribute('onclick') || '');
                    if (onclick.indexOf('chCopyCalcTable') !== -1 || text.indexOf('копировать результат') !== -1 || text.indexOf('копировать таблицу') !== -1) {
                        btn.remove();
                    }
                });

                box.querySelectorAll('.inline-copy-btn').forEach(function(btn) {
                    var tableCell = btn.closest('td, th');
                    if (tableCell) btn.remove();
                });

                box.querySelectorAll('table td, table th').forEach(function(cell) {
                    var nestedRow = cell.querySelector('.calc-res-row');
                    if (!nestedRow) return;

                    var strong = nestedRow.querySelector('strong');
                    if (strong) {
                        var cloneStrong = strong.cloneNode(true);
                        cloneStrong.querySelectorAll('.inline-copy-btn, svg').forEach(function(node) {
                            node.remove();
                        });
                        cell.innerHTML = cloneStrong.innerHTML || cloneStrong.textContent || '';
                        return;
                    }

                    var fraction = nestedRow.querySelector('.ch-res-fraction');
                    if (fraction) {
                        cell.innerHTML = fraction.outerHTML;
                        return;
                    }

                    cell.textContent = nestedRow.textContent.replace(/\s+/g, ' ').trim();
                });

                box.querySelectorAll('.calc-res-row').forEach(function(row) {
                    var labelNode = row.querySelector('.lbl');
                    var labelText = labelNode ? labelNode.textContent : '';
                    if (window.chShouldHideKnownResultLabel(labelText, knownKeys)) {
                        row.remove();
                    }
                });

                box.querySelectorAll('table tr').forEach(function(row) {
                    var firstCell = row.querySelector('th, td');
                    if (!firstCell) return;
                    var labelText = (firstCell.textContent || '').replace(/\s+/g, ' ').trim();
                    if (window.chShouldHideKnownResultLabel(labelText, knownKeys)) {
                        row.remove();
                    }
                });

                try { window.chPruneGenericResultTables(holder, box); } catch (e) {}
            });
        });
    };

    window.chNormalizeRenderedResults = window.chNormalizeRenderedResults || function(root) {
        var scope = root || document;
        var holders = window.chGetCalcHolders(scope);

        holders.forEach(function(holder) {
            var digits = window.chGetCalcRoundingDigits(holder);
            try { window.chNormalizeFractionResultMarkup(holder); } catch (e) {}
            holder.querySelectorAll('.calc-result strong, .calc-result-table td').forEach(function(node) {
                if (node.querySelector && node.querySelector('.ch-res-fraction')) return;
                var sourceText = node.textContent || '';
                if (!/\d/.test(sourceText)) return;
                var normalized = window.chFormatResultText(sourceText, digits);
                if (normalized === sourceText) return;

                if (node.tagName === 'STRONG') {
                    node.innerHTML = typeof window.chFormatNumSpacing === 'function' ? window.chFormatNumSpacing(normalized) : normalized;
                } else {
                    node.textContent = normalized;
                }
            });
        });
    };

    window.chResultBoxHasContent = window.chResultBoxHasContent || function(box) {
        if (!box) return false;

        var hasStructuredContent = !!box.querySelector('.calc-res-row, .ch-res-fraction, .calc-result-table, .table-responsive');
        var text = (box.textContent || '').replace(/\s+/g, ' ').trim();
        if (!text) return hasStructuredContent;
        if (/NaN|undefined|Infinity/i.test(text)) return false;

        return true;
    };

    window.chGetViewportTopInset = window.chGetViewportTopInset || function() {
        var inset = 0;

        ['#wpadminbar', '.site-header'].forEach(function(selector) {
            var node = document.querySelector(selector);
            if (!node || !node.getBoundingClientRect) return;

            var styles = window.getComputedStyle(node);
            if (!styles || styles.display === 'none' || styles.visibility === 'hidden') return;

            var rect = node.getBoundingClientRect();
            if (!rect.height) return;

            var isPinnedTop = (styles.position === 'fixed' || styles.position === 'sticky') && rect.bottom > 0 && rect.top <= inset + 1;
            if (isPinnedTop) {
                inset = Math.max(inset, rect.bottom);
            }
        });

        return inset;
    };

    window.chScrollResultIntoView = window.chScrollResultIntoView || function(target) {
        if (!target || !target.getBoundingClientRect) return;

        var rect = target.getBoundingClientRect();
        var pageTop = window.pageYOffset || document.documentElement.scrollTop || 0;
        var topInset = 0;

        try {
            topInset = window.chGetViewportTopInset();
        } catch (e) {}

        var top = rect.top + pageTop - topInset - 8;
        if (!isFinite(top)) return;

        top = Math.max(0, top);

        try {
            window.scrollTo({ top: top, behavior: 'smooth' });
        } catch (e) {
            window.scrollTo(0, top);
        }
    };

    window.chRememberResultTrigger = window.chRememberResultTrigger || function(target, eventType) {
        if (!target || target.nodeType !== 1) return;

        var closest = function(selector) {
            return typeof target.closest === 'function' ? target.closest(selector) : null;
        };
        var holder = closest('.custom-calculator-holder');

        if (holder && typeof window.chSetActiveCalculatorHolder === 'function') {
            window.chSetActiveCalculatorHolder(holder);
        }

        window.__chLastResultTrigger = {
            time: Date.now(),
            eventType: String(eventType || '').trim(),
            holder: holder || null,
            isCalcButton: !!(closest('.calc-btn') || closest('.calc-btn-primary') || closest('.calc-btn-group button')),
            isField: /^(SELECT|INPUT|TEXTAREA)$/.test(String(target.tagName || '').toUpperCase()) || !!closest('select, input, textarea'),
            isHistoryAction: !!(closest('.calc-history-item') || closest('.ch-history-list') || closest('.ch-clear-btn'))
        };
    };

    window.chShouldScrollRenderedResults = window.chShouldScrollRenderedResults || function() {
        var meta = window.__chLastResultTrigger;
        if (!meta || !meta.time) return false;
        if ((Date.now() - meta.time) > 1800) return false;
        if (meta.isHistoryAction) return false;
        if (meta.isCalcButton) return true;
        if (meta.isField) return false;
        return false;
    };

    if (!window.__chResultTriggerTrackingBound) {
        window.__chResultTriggerTrackingBound = true;
        document.addEventListener('click', function(e) {
            if (!e.target) return;
            window.chRememberResultTrigger(e.target, 'click');
        }, true);
        document.addEventListener('change', function(e) {
            if (!e.target) return;
            window.chRememberResultTrigger(e.target, 'change');
        }, true);
        document.addEventListener('input', function(e) {
            if (!e.target) return;
            window.chRememberResultTrigger(e.target, 'input');
        }, true);
        document.addEventListener('submit', function(e) {
            if (!e.target) return;
            window.chRememberResultTrigger(e.target, 'submit');
        }, true);
    }

    window.chRevealRenderedResults = window.chRevealRenderedResults || function(root, shouldScroll) {
        var scope = root || document;
        var holders = window.chGetCalcHolders(scope);

        holders.forEach(function(holder) {

            holder.querySelectorAll('.calc-result, #calcResult').forEach(function(box) {
                if (!window.chResultBoxHasContent(box)) return;

                box.style.display = 'block';
                box.style.visibility = 'visible';
                box.classList.add('show-result');

                if (shouldScroll) {
                    clearTimeout(box.__chRevealTimer);
                    box.__chRevealTimer = setTimeout(function() {
                        try {
                            window.chScrollResultIntoView(box);
                        } catch (e) {}
                    }, 20);
                }
            });
        });
    };

    window.chPostProcessResults = window.chPostProcessResults || function(root, shouldScroll) {
        var scope = root || document;
        window.chRunTasks(['chNormalizeResultMarkup', 'chNormalizeRenderedResults'], scope);
        if (typeof window.chRevealRenderedResults === 'function') {
            try {
                window.chRevealRenderedResults(scope, !!shouldScroll);
            } catch (e) {}
        }
        window.chRunTasks(['chEnsureResultTableCopyButtons'], scope);
    };

    window.chWrapResultFormatting = window.chWrapResultFormatting || function() {
        window.chWrapFunctionOnce('calculateResult', '__chResultFormattingWrapped', function(original) {
            return function() {
                var activeHolder = typeof window.chResolveCurrentCalculatorHolder === 'function'
                    ? window.chResolveCurrentCalculatorHolder(document)
                    : null;
                if (typeof window.chResetPendingFormattedResult === 'function') {
                    window.chResetPendingFormattedResult(activeHolder);
                }

                var result;
                try {
                    result = original.apply(this, arguments);
                } finally {
                    if (typeof window.chFlushPendingFormattedResult === 'function') {
                        try {
                            window.chFlushPendingFormattedResult(activeHolder);
                        } catch (e) {}
                    }

                    var finalize = function() {
                        var shouldScroll = false;
                        try {
                            shouldScroll = window.chShouldScrollRenderedResults();
                        } catch (e) {}
                        window.chPostProcessResults(document, shouldScroll);
                    };
                    finalize();
                    setTimeout(finalize, 0);
                }
                return result;
            };
        });
    };
}
