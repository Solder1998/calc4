// Calculator runtime: calculator-specific overrides and UX helpers
if (typeof window.chCalculatorRuntimePresetsInitDone === 'undefined') {
    window.chCalculatorRuntimePresetsInitDone = true;

    window.chLengthUnitFactors = window.chLengthUnitFactors || { mm: 0.001, cm: 0.01, dm: 0.1, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 };
    window.chAreaUnitFactors = window.chAreaUnitFactors || { mm2: 0.000001, cm2: 0.0001, dm2: 0.01, m2: 1, km2: 1000000, in2: 0.00064516, ft2: 0.09290304, yd2: 0.83612736, mi2: 2589988.110336 };
    window.chCircleAreaPiOptions = window.chCircleAreaPiOptions || [
        { id: 'full', label: 'Точное значение π', value: Math.PI, shortLabel: 'точное значение π' },
        { id: '2', label: 'Приближенно: 3,14', value: 3.14, shortLabel: 'π = 3,14' },
        { id: '4', label: 'Приближенно: 3,1416', value: 3.1416, shortLabel: 'π = 3,1416' },
        { id: '6', label: 'Приближенно: 3,141593', value: 3.141593, shortLabel: 'π = 3,141593' },
        { id: '8', label: 'Приближенно: 3,14159265', value: 3.14159265, shortLabel: 'π = 3,14159265' }
    ];
    window.chCircleAreaMethodOptions = window.chCircleAreaMethodOptions || [
        { id: 'radius', label: 'Радиус', meta: 'R' },
        { id: 'diameter', label: 'Диаметр', meta: 'D' },
        { id: 'circ', label: 'Длина окружности', meta: 'L' }
    ];
    window.chGetCircleAreaPrefsKey = window.chGetCircleAreaPrefsKey || function() { return 'ch-circle-area-prefs-v2'; };

    window.chHolderHasRenderedResult = window.chHolderHasRenderedResult || function(holder) {
        if (!holder || !holder.querySelectorAll) return false;
        return Array.from(holder.querySelectorAll('.calc-result, #calcResult')).some(function(box) {
            if (typeof window.chResultBoxHasContent === 'function') return window.chResultBoxHasContent(box);
            return !!String(box.textContent || '').replace(/\s+/g, '').trim();
        });
    };

    window.chIsCircleAreaCalculator = window.chIsCircleAreaCalculator || function(holder) {
        if (!holder || !holder.querySelector) return false;
        var requiredIds = ['calcMethod', 'svgContainer', 'radius', 'diameter', 'circ', 'radius_unit', 'diameter_unit', 'circ_unit', 'chGlobalResultUnit', 'chGlobalRounding', 'calcResult'];
        if (!requiredIds.every(function(id) { return !!holder.querySelector('#' + id); })) return false;
        var methodSelect = holder.querySelector('#calcMethod');
        if (!methodSelect) return false;
        return Array.from(methodSelect.options || []).map(function(option) { return String(option.value || '').trim(); }).join('|') === 'radius|diameter|circ';
    };

    window.chIsRectangleAreaCalculator = window.chIsRectangleAreaCalculator || function(holder) {
        if (!holder || !holder.querySelector) return false;
        var requiredIds = ['calcMethod', 'svgContainer', 'sideA_m1', 'sideB_m1', 'sideA_m2', 'diagD_m2', 'sideA_m3', 'perimP_m3', 'chGlobalResultUnit', 'chGlobalRounding', 'calcResult'];
        if (!requiredIds.every(function(id) { return !!holder.querySelector('#' + id); })) return false;
        var methodSelect = holder.querySelector('#calcMethod');
        if (!methodSelect) return false;
        return Array.from(methodSelect.options || []).map(function(option) { return String(option.value || '').trim(); }).join('|') === 'method1|method2|method3';
    };

    window.chGetCircleAreaHolder = window.chGetCircleAreaHolder || function(root) {
        var scope = root || document;
        var holders = typeof window.chGetCalcHolders === 'function'
            ? window.chGetCalcHolders(scope)
            : Array.from((scope.querySelectorAll ? scope : document).querySelectorAll('.custom-calculator-holder'));
        return holders.find(function(holder) { return window.chIsCircleAreaCalculator(holder); }) || null;
    };

    window.chGetRectangleAreaHolder = window.chGetRectangleAreaHolder || function(root) {
        var scope = root || document;
        var holders = typeof window.chGetCalcHolders === 'function'
            ? window.chGetCalcHolders(scope)
            : Array.from((scope.querySelectorAll ? scope : document).querySelectorAll('.custom-calculator-holder'));
        return holders.find(function(holder) { return window.chIsRectangleAreaCalculator(holder); }) || null;
    };

    window.chGetCircleAreaModeConfig = window.chGetCircleAreaModeConfig || function(method) {
        var map = {
            radius: { inputId: 'radius', unitId: 'radius_unit', symbol: 'R', label: 'Радиус', color: 'var(--primary)' },
            diameter: { inputId: 'diameter', unitId: 'diameter_unit', symbol: 'D', label: 'Диаметр', color: 'var(--rose)' },
            circ: { inputId: 'circ', unitId: 'circ_unit', symbol: 'L', label: 'Длина окружности', color: 'var(--teal)' }
        };
        return map[String(method || 'radius').trim()] || map.radius;
    };

    window.chSafeReadCircleAreaPrefs = window.chSafeReadCircleAreaPrefs || function() {
        try {
            var raw = window.localStorage ? window.localStorage.getItem(window.chGetCircleAreaPrefsKey()) : '';
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    };

    window.chSaveCircleAreaPrefs = window.chSaveCircleAreaPrefs || function(holder) {
        if (!holder || !holder.querySelector || !window.localStorage) return;
        var getValue = function(id) {
            var node = holder.querySelector('#' + id);
            return node ? String(node.value || '').trim() : '';
        };
        try {
            window.localStorage.setItem(window.chGetCircleAreaPrefsKey(), JSON.stringify({
                method: getValue('calcMethod'),
                radiusUnit: getValue('radius_unit'),
                diameterUnit: getValue('diameter_unit'),
                circUnit: getValue('circ_unit'),
                resultUnit: getValue('chGlobalResultUnit'),
                rounding: getValue('chGlobalRounding'),
                piPrecision: getValue('chPiPrecision'),
                graphUnitSource: holder.dataset && holder.dataset.chCircleAreaGraphUnitSource === 'result' ? 'result' : 'input'
            }));
        } catch (e) {}
    };

    window.chApplyCircleAreaPrefs = window.chApplyCircleAreaPrefs || function(holder) {
        if (!holder || !holder.querySelector) return null;
        var prefs = window.chSafeReadCircleAreaPrefs();
        if (!prefs) return null;
        var applySelectValue = function(id, value) {
            if (value === null || value === undefined || value === '') return;
            var node = holder.querySelector('#' + id);
            if (!node) return;
            if (node.tagName === 'SELECT') {
                var hasOption = Array.from(node.options || []).some(function(option) { return String(option.value || '').trim() === String(value).trim(); });
                if (!hasOption) return;
            }
            node.value = String(value);
        };
        applySelectValue('calcMethod', prefs.method);
        applySelectValue('radius_unit', prefs.radiusUnit);
        applySelectValue('diameter_unit', prefs.diameterUnit);
        applySelectValue('circ_unit', prefs.circUnit);
        applySelectValue('chGlobalResultUnit', prefs.resultUnit);
        applySelectValue('chGlobalRounding', prefs.rounding);
        applySelectValue('chPiPrecision', prefs.piPrecision);
        if (holder.dataset) holder.dataset.chCircleAreaGraphUnitSource = prefs.graphUnitSource === 'result' ? 'result' : 'input';
        if (typeof window.chSwitchMode === 'function') { try { window.chSwitchMode(); } catch (e) {} }
        return prefs;
    };

    window.chApplyCircleAreaDefaultUnits = window.chApplyCircleAreaDefaultUnits || function(holder) {
        if (!holder || !holder.querySelector) return;
        var defaults = {
            radius_unit: 'm',
            diameter_unit: 'm',
            circ_unit: 'm',
            chGlobalResultUnit: 'm2'
        };

        Object.keys(defaults).forEach(function(id) {
            var node = holder.querySelector('#' + id);
            if (!node || node.tagName !== 'SELECT') return;
            var targetValue = defaults[id];
            var hasOption = Array.from(node.options || []).some(function(option) {
                return String(option.value || '').trim() === targetValue;
            });
            if (hasOption) node.value = targetValue;
        });
    };

    window.chResolveCircleAreaLengthUnit = window.chResolveCircleAreaLengthUnit || function(holder, fallbackUnit) {
        if (!holder || !holder.querySelector) return fallbackUnit || 'm';
        var resultUnitSelect = holder.querySelector('#chGlobalResultUnit');
        var resultUnitValue = resultUnitSelect ? String(resultUnitSelect.value || '').trim() : '';
        var lengthUnitValue = resultUnitValue.replace(/\^?[23]$/, '');
        return window.chLengthUnitFactors[lengthUnitValue] ? lengthUnitValue : (fallbackUnit || 'm');
    };

    window.chReadCircleAreaDisplayUnit = window.chReadCircleAreaDisplayUnit || function(holder, fallbackUnit) {
        var unitValue = window.chResolveCircleAreaLengthUnit(holder, fallbackUnit);
        var unitLabel = typeof window.chResolveDisplayUnit === 'function' ? window.chResolveDisplayUnit(unitValue, holder || document) : unitValue;
        return { value: unitValue, label: unitLabel || unitValue, factor: window.chLengthUnitFactors[unitValue] || 1 };
    };

    window.chGetCircleAreaPiConfig = window.chGetCircleAreaPiConfig || function(holder) {
        var fallback = window.chCircleAreaPiOptions[0];
        if (!holder || !holder.querySelector) return fallback;
        var select = holder.querySelector('#chPiPrecision');
        var rawValue = select ? String(select.value || '').trim() : fallback.id;
        return window.chCircleAreaPiOptions.find(function(option) { return option.id === rawValue; }) || fallback;
    };

    window.chGetCircleAreaPiValue = window.chGetCircleAreaPiValue || function(holder) { return window.chGetCircleAreaPiConfig(holder).value; };
    window.chResolveCircleAreaGraphUnitSource = window.chResolveCircleAreaGraphUnitSource || function(holder) {
        if (!holder || !holder.dataset) return 'input';
        return holder.dataset.chCircleAreaGraphUnitSource === 'result' ? 'result' : 'input';
    };
    window.chMarkCircleAreaTouched = window.chMarkCircleAreaTouched || function(holder) { if (holder && holder.dataset) holder.dataset.chCircleAreaTouched = 'true'; };
    window.chWasCircleAreaTouched = window.chWasCircleAreaTouched || function(holder) { return !!(holder && holder.dataset && holder.dataset.chCircleAreaTouched === 'true'); };

    window.chFormatCircleAreaNumber = window.chFormatCircleAreaNumber || function(value, holder, rounding, useSpacing) {
        var digits = typeof window.chResolveResultDigits === 'function' ? window.chResolveResultDigits(rounding, holder || document) : null;
        var formatted = typeof window.chFormatCalcNumber === 'function' ? window.chFormatCalcNumber(value, digits) : String(value);
        if (useSpacing === false) return formatted;
        return typeof window.chFormatNumSpacing === 'function' ? window.chFormatNumSpacing(formatted) : formatted;
    };
    window.chGetCircleAreaPiToken = window.chGetCircleAreaPiToken || function(piConfig) {
        if (!piConfig || piConfig.id === 'full') return 'π';
        return String(piConfig.value).replace('.', ',');
    };

    window.chEnsureCircleAreaLayout = window.chEnsureCircleAreaLayout || function(holder) {
        if (!window.chIsCircleAreaCalculator(holder) || typeof document.createElement !== 'function') return null;
        var calcWrapper = holder.querySelector('.calc-wrapper');
        var rootGrid = calcWrapper ? calcWrapper.querySelector('.calc-grid') : null;
        if (!calcWrapper || !rootGrid) return null;
        if (rootGrid.getAttribute('data-ch-circle-area-layout') === 'true') return rootGrid;

        var inputSection = document.createElement('section');
        inputSection.className = 'ch-circle-area-section ch-circle-area-section-input';
        var inputTitle = document.createElement('div');
        inputTitle.className = 'ch-circle-area-section-title';
        inputTitle.textContent = 'Ввод данных';
        var inputGrid = document.createElement('div');
        inputGrid.className = 'calc-grid ch-circle-area-panel-grid';
        inputGrid.setAttribute('data-ch-circle-area-input-grid', 'true');

        var settingsSection = document.createElement('section');
        settingsSection.className = 'ch-circle-area-section ch-circle-area-section-settings';
        var settingsTitle = document.createElement('div');
        settingsTitle.className = 'ch-circle-area-section-title';
        settingsTitle.textContent = 'Настройка результата';
        var settingsGrid = document.createElement('div');
        settingsGrid.className = 'calc-grid ch-circle-area-panel-grid';
        settingsGrid.setAttribute('data-ch-circle-area-settings-grid', 'true');

        Array.from(rootGrid.children).forEach(function(child) {
            var targetGrid = inputGrid;
            if (child.classList && child.classList.contains('calc-group')) {
                if (child.querySelector('#chGlobalResultUnit, #chGlobalRounding')) targetGrid = settingsGrid;
            } else if (child.classList && child.classList.contains('ch-mode-grid')) {
                targetGrid = inputGrid;
            } else if (child.querySelector && child.querySelector('#chGlobalResultUnit, #chGlobalRounding')) {
                targetGrid = settingsGrid;
            }
            targetGrid.appendChild(child);
        });

        inputSection.appendChild(inputTitle);
        inputSection.appendChild(inputGrid);
        settingsSection.appendChild(settingsTitle);
        settingsSection.appendChild(settingsGrid);
        rootGrid.setAttribute('data-ch-circle-area-layout', 'true');
        rootGrid.classList.add('ch-circle-area-layout');
        rootGrid.appendChild(inputSection);
        rootGrid.appendChild(settingsSection);
        if (typeof window.chApplyInputMarkerPalette === 'function') { try { window.chApplyInputMarkerPalette(holder); } catch (e) {} }
        return rootGrid;
    };

    window.chEnsureCircleAreaPiControl = window.chEnsureCircleAreaPiControl || function(holder) {
        if (!window.chIsCircleAreaCalculator(holder) || typeof document.createElement !== 'function') return null;
        var existing = holder.querySelector('#chPiPrecision');
        if (existing) {
            existing.classList.remove('ch-circle-area-hidden-control');
            return existing;
        }
        var calcGrid = holder.querySelector('[data-ch-circle-area-input-grid="true"]') || holder.querySelector('.calc-grid');
        if (!calcGrid) return null;
        var group = document.createElement('div');
        group.className = 'calc-group ch-marker-none';
        group.setAttribute('data-ch-circle-pi-control', 'true');

        var label = document.createElement('label');
        label.setAttribute('for', 'chPiPrecision');
        label.textContent = 'Число П';

        var select = document.createElement('select');
        select.id = 'chPiPrecision';
        select.className = 'calc-select';

        window.chCircleAreaPiOptions.forEach(function(option, index) {
            var node = document.createElement('option');
            node.value = option.id;
            node.textContent = option.id === 'full'
                ? 'Точное значение П (по умолчанию)'
                : option.label;
            if (index === 0) node.selected = true;
            select.appendChild(node);
        });

        group.appendChild(label);
        group.appendChild(select);
        calcGrid.appendChild(group);

        if (typeof window.chApplyInputMarkerPalette === 'function') { try { window.chApplyInputMarkerPalette(holder); } catch (e) {} }
        return select;
    };

    window.chRestoreCircleAreaMethodSelect = window.chRestoreCircleAreaMethodSelect || function(holder) {
        if (!holder || !holder.querySelector) return null;
        var select = holder.querySelector('#calcMethod');
        if (!select) return null;
        var group = select.closest('.calc-group');
        if (!group) return select;

        var label = group.querySelector('label');
        if (label) label.textContent = 'Что известно';

        group.querySelectorAll('.ch-circle-area-methods').forEach(function(node) {
            node.remove();
        });

        group.classList.remove('ch-circle-area-method-group');
        select.classList.remove('ch-circle-area-hidden-control');
        select.removeAttribute('aria-hidden');
        select.tabIndex = 0;
        return select;
    };

    window.chGetCircleAreaActiveInput = window.chGetCircleAreaActiveInput || function(holder) {
        if (!holder || !holder.querySelector) return null;
        var methodSelect = holder.querySelector('#calcMethod');
        var config = window.chGetCircleAreaModeConfig(methodSelect ? methodSelect.value : 'radius');
        return holder.querySelector('#' + config.inputId);
    };

    window.chGetCircleAreaActiveGroup = window.chGetCircleAreaActiveGroup || function(holder) {
        var input = window.chGetCircleAreaActiveInput(holder);
        return input && input.closest ? input.closest('.calc-group') : null;
    };

    window.chClearCircleAreaFieldError = window.chClearCircleAreaFieldError || function(holder) {
        if (!holder || !holder.querySelectorAll) return;
        holder.querySelectorAll('.calc-group.ch-circle-area-field-invalid').forEach(function(group) { group.classList.remove('ch-circle-area-field-invalid'); });
        holder.querySelectorAll('[data-ch-circle-area-error="true"]').forEach(function(node) { node.remove(); });
    };

    window.chSetCircleAreaFieldError = window.chSetCircleAreaFieldError || function(holder, message) {
        if (!holder || !holder.querySelector || typeof document.createElement !== 'function') return;
        var group = window.chGetCircleAreaActiveGroup(holder);
        if (!group) return;
        window.chClearCircleAreaFieldError(holder);
        group.classList.add('ch-circle-area-field-invalid');
        var errorNode = document.createElement('div');
        errorNode.className = 'ch-circle-area-field-error';
        errorNode.setAttribute('data-ch-circle-area-error', 'true');
        errorNode.textContent = message || 'Введите значение больше 0';
        group.appendChild(errorNode);
    };

    window.chGetCircleAreaSubmitButton = window.chGetCircleAreaSubmitButton || function(holder) {
        if (!holder || !holder.querySelector) return null;
        return holder.querySelector('.calc-btn-group .calc-btn-primary, .calc-btn-group .calc-btn');
    };

    window.chHideCircleAreaResult = window.chHideCircleAreaResult || function(holder) {
        if (!holder || !holder.querySelector) return;
        var resultBox = holder.querySelector('#calcResult');
        if (!resultBox) return;
        resultBox.innerHTML = '';
        resultBox.classList.remove('show-result');
        resultBox.style.display = 'none';
        resultBox.style.opacity = '0';
        resultBox.style.visibility = 'hidden';
    };

    window.chSetCircleAreaResultSource = window.chSetCircleAreaResultSource || function(holder, source) {
        if (!holder || !holder.dataset) return;
        holder.dataset.chCircleAreaResultSource = source === 'auto' ? 'auto' : 'manual';
    };

    window.chEnableCircleAreaFlexibleInputs = window.chEnableCircleAreaFlexibleInputs || function(holder) {
        if (!holder || !holder.querySelectorAll) return;
        holder.querySelectorAll('#radius, #diameter, #circ').forEach(function(input) {
            if (!input) return;
            input.dataset.chFlexibleInput = 'true';
            input.setAttribute('inputmode', 'text');
            if (!input.getAttribute('placeholder')) input.setAttribute('placeholder', '2.7 | 2,7 | 2/7');
        });
    };

    window.chParseCircleAreaInputValue = window.chParseCircleAreaInputValue || function(rawValue) {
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
            if (fractionValue < 0) return { isValid: false, error: 'negative', value: 0, raw: raw };
            if (fractionValue === 0) return { isValid: false, error: 'zero', value: 0, raw: raw };

            return { isValid: true, error: '', value: fractionValue, raw: raw };
        }

        var normalized = raw.replace(/\s+/g, '').replace(/,/g, '.');
        if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) {
            return { isValid: false, error: 'invalid', value: 0, raw: raw };
        }

        var parsedNumber = parseFloat(normalized);
        if (!isFinite(parsedNumber)) return { isValid: false, error: 'invalid', value: 0, raw: raw };
        if (parsedNumber < 0) return { isValid: false, error: 'negative', value: 0, raw: raw };
        if (parsedNumber === 0) return { isValid: false, error: 'zero', value: 0, raw: raw };

        return { isValid: true, error: '', value: parsedNumber, raw: raw };
    };

    window.chGetCircleAreaFieldErrorMessage = window.chGetCircleAreaFieldErrorMessage || function(label, parsedInput) {
        var fieldLabel = String(label || 'Значение');
        var fieldLabelLower = fieldLabel.charAt(0).toLowerCase() + fieldLabel.slice(1);
        var errorCode = parsedInput && parsedInput.error ? parsedInput.error : 'invalid';

        if (errorCode === 'empty') return 'Укажите ' + fieldLabelLower + '. Поддерживаются 2.7, 2,7 и 2/7.';
        if (errorCode === 'denominator_zero') return 'В дроби для поля «' + fieldLabel + '» знаменатель должен быть больше 0.';
        if (errorCode === 'negative') return fieldLabel + ' не может быть отрицательным.';
        if (errorCode === 'zero') return fieldLabel + ' должен быть больше 0.';
        return 'Введите ' + fieldLabelLower + ' в формате 2.7, 2,7 или 2/7.';
    };

    window.chPluralizeCircleAreaTime = window.chPluralizeCircleAreaTime || function(value, one, few, many) {
        var mod10 = value % 10;
        var mod100 = value % 100;
        if (mod10 === 1 && mod100 !== 11) return one;
        if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
        return many;
    };

    window.chFormatCircleAreaUpdatedText = window.chFormatCircleAreaUpdatedText || function(timestamp) {
        var updatedAt = parseInt(timestamp, 10);
        if (!updatedAt) return 'Обновлено только что';

        var diffMs = Math.max(0, Date.now() - updatedAt);
        var diffMinutes = Math.floor(diffMs / 60000);
        var diffHours = Math.floor(diffMinutes / 60);
        var diffDays = Math.floor(diffHours / 24);

        if (diffMs < 15000) return 'Обновлено только что';
        if (diffMinutes < 1) return 'Обновлено меньше минуты назад';
        if (diffMinutes < 60) return 'Обновлено ' + diffMinutes + ' ' + window.chPluralizeCircleAreaTime(diffMinutes, 'минуту', 'минуты', 'минут') + ' назад';
        if (diffHours < 24) return 'Обновлено ' + diffHours + ' ' + window.chPluralizeCircleAreaTime(diffHours, 'час', 'часа', 'часов') + ' назад';
        return 'Обновлено ' + diffDays + ' ' + window.chPluralizeCircleAreaTime(diffDays, 'день', 'дня', 'дней') + ' назад';
    };

    window.chMarkCircleAreaResultUpdated = window.chMarkCircleAreaResultUpdated || function(holder) {
        if (!holder || !holder.dataset) return;
        holder.dataset.chCircleAreaUpdatedAt = String(Date.now());
    };

    window.chBuildCircleAreaResultMetaHtml = window.chBuildCircleAreaResultMetaHtml || function(holder) {
        if (!holder || !holder.dataset) return '';
        var isAuto = holder.dataset.chCircleAreaResultSource === 'auto';
        var badgeText = isAuto ? 'Авторасчет' : 'Ручной расчет';
        var badgeClass = isAuto ? 'is-auto' : 'is-manual';
        var updatedText = window.chFormatCircleAreaUpdatedText(holder.dataset.chCircleAreaUpdatedAt);
        return ''
            + '<div class="ch-circle-area-result-meta">'
            + '<span class="ch-circle-area-auto-note ' + badgeClass + '">' + badgeText + '</span>'
            + '<span class="ch-circle-area-update-time" data-ch-circle-area-update-time="true">' + updatedText + '</span>'
            + '</div>';
    };

    window.chRefreshCircleAreaResultMeta = window.chRefreshCircleAreaResultMeta || function(holder) {
        if (!holder || !holder.querySelector || !holder.dataset) return;
        var timeNode = holder.querySelector('[data-ch-circle-area-update-time="true"]');
        if (!timeNode) return;
        timeNode.textContent = window.chFormatCircleAreaUpdatedText(holder.dataset.chCircleAreaUpdatedAt);
    };

    window.chEnsureCircleAreaResultMetaTicker = window.chEnsureCircleAreaResultMetaTicker || function(holder) {
        if (!holder || holder.__chCircleAreaMetaTimer) return;
        holder.__chCircleAreaMetaTimer = window.setInterval(function() {
            window.chRefreshCircleAreaResultMeta(holder);
        }, 15000);
    };

    window.chSyncCircleAreaResultVisualState = window.chSyncCircleAreaResultVisualState || function(holder) {
        if (!holder || !holder.querySelector || !holder.dataset) return;
        var resultBox = holder.querySelector('#calcResult');
        if (!resultBox) return;

        var isAuto = holder.dataset.chCircleAreaResultSource === 'auto';
        resultBox.classList.toggle('ch-circle-area-result-auto', isAuto);

        if (isAuto) {
            resultBox.classList.remove('ch-circle-area-result-auto-flash');
            void resultBox.offsetWidth;
            resultBox.classList.add('ch-circle-area-result-auto-flash');
        } else {
            resultBox.classList.remove('ch-circle-area-result-auto-flash');
        }
    };

    window.chAnimateCircleAreaDrawing = window.chAnimateCircleAreaDrawing || function(holder) {
        if (!holder || !holder.querySelector || !holder.dataset) return;
        var container = holder.querySelector('#svgContainer');
        if (!container) return;

        container.classList.add('ch-circle-area-svg-box');
        if (holder.dataset.chCircleAreaDrawingReady === 'true') {
            container.classList.remove('ch-circle-area-svg-updated');
            void container.offsetWidth;
            container.classList.add('ch-circle-area-svg-updated');
            if (container.__chCircleAreaSvgTimer) clearTimeout(container.__chCircleAreaSvgTimer);
            container.__chCircleAreaSvgTimer = setTimeout(function() {
                container.classList.remove('ch-circle-area-svg-updated');
            }, 520);
            return;
        }

        holder.dataset.chCircleAreaDrawingReady = 'true';
    };

    window.chGetCircleAreaState = window.chGetCircleAreaState || function(holder) {
        if (!window.chIsCircleAreaCalculator(holder)) return null;
        window.chEnsureCircleAreaLayout(holder);
        window.chEnsureCircleAreaPiControl(holder);
        window.chRestoreCircleAreaMethodSelect(holder);

        var modeSelect = holder.querySelector('#calcMethod');
        var method = modeSelect ? String(modeSelect.value || 'radius').trim() : 'radius';
        var config = window.chGetCircleAreaModeConfig(method);
        var unitSelect = holder.querySelector('#' + config.unitId);
        var unitValue = unitSelect ? String(unitSelect.value || '').trim() : 'm';
        var unitLabel = unitSelect && typeof window.chReadSelectText === 'function' ? window.chReadSelectText(unitSelect) : unitValue;
        var unitFactor = window.chLengthUnitFactors[unitValue] || 1;
        var inputNode = holder.querySelector('#' + config.inputId);
        var rawInputValue = inputNode ? String(inputNode.value || '').trim() : '';
        var parsedInput = window.chParseCircleAreaInputValue(rawInputValue);
        var inputValue = parsedInput.isValid ? parsedInput.value : 0;
        var lengthInMeters = inputValue * unitFactor;
        var piConfig = window.chGetCircleAreaPiConfig(holder);
        var piValue = piConfig.value;
        var radiusInMeters = method === 'radius' ? lengthInMeters : (method === 'diameter' ? lengthInMeters / 2 : lengthInMeters / (2 * piValue));
        radiusInMeters = isFinite(radiusInMeters) && radiusInMeters > 0 ? radiusInMeters : 0;

        var displayUnit = window.chReadCircleAreaDisplayUnit(holder, unitValue);
        var inputDisplayUnit = { value: unitValue, label: unitLabel || unitValue, factor: unitFactor };
        var graphUnitSource = window.chResolveCircleAreaGraphUnitSource(holder);
        var graphDisplayUnit = graphUnitSource === 'result' ? displayUnit : inputDisplayUnit;
        var graphDisplayValue = graphDisplayUnit.factor ? (lengthInMeters / graphDisplayUnit.factor) : inputValue;
        var graphLabel = config.symbol + ' = ' + (typeof window.chTrimSvgNumber === 'function' ? window.chTrimSvgNumber(graphDisplayValue) : String(graphDisplayValue)) + (graphDisplayUnit.label ? ' ' + graphDisplayUnit.label : '');

        return {
            method: method,
            config: config,
            inputRawValue: rawInputValue,
            inputError: parsedInput.isValid ? '' : parsedInput.error,
            inputErrorMessage: parsedInput.isValid ? '' : window.chGetCircleAreaFieldErrorMessage(config.label, parsedInput),
            inputValue: inputValue,
            inputUnitValue: unitValue,
            inputUnitLabel: unitLabel,
            inputLengthInMeters: lengthInMeters,
            graphLabel: graphLabel,
            graphUnitSource: graphUnitSource,
            graphDisplayUnit: graphDisplayUnit,
            displayLengthUnitValue: displayUnit.value,
            displayLengthUnitLabel: displayUnit.label,
            displayInputValue: displayUnit.factor ? (lengthInMeters / displayUnit.factor) : inputValue,
            piConfig: piConfig,
            piLabel: piConfig.label,
            piShortLabel: piConfig.shortLabel || piConfig.label,
            piValue: piValue,
            radiusInMeters: radiusInMeters,
            diameterInMeters: radiusInMeters * 2,
            circumferenceInMeters: 2 * piValue * radiusInMeters
        };
    };

    window.chSyncCircleAreaSubmitState = window.chSyncCircleAreaSubmitState || function(holder, showError) {
        if (!holder || !holder.querySelector) return false;
        var state = window.chGetCircleAreaState(holder);
        var btn = window.chGetCircleAreaSubmitButton(holder);
        var isValid = !!(state && !state.inputError && state.inputValue > 0 && state.radiusInMeters > 0);

        if (btn) {
            btn.disabled = !isValid;
            btn.classList.toggle('is-disabled', !isValid);
            btn.setAttribute('aria-disabled', isValid ? 'false' : 'true');
        }

        if (isValid) {
            window.chClearCircleAreaFieldError(holder);
        } else if (showError || window.chWasCircleAreaTouched(holder)) {
            window.chSetCircleAreaFieldError(holder, (state && state.inputErrorMessage) ? state.inputErrorMessage : 'Введите значение больше 0');
        } else {
            window.chClearCircleAreaFieldError(holder);
        }

        return isValid;
    };

    window.chScheduleCircleAreaAutoCalculate = window.chScheduleCircleAreaAutoCalculate || function(holder, immediate) {
        var targetHolder = holder || window.chGetCircleAreaHolder(document);
        if (!targetHolder) return;
        if (targetHolder.__chCircleAreaAutoTimer) clearTimeout(targetHolder.__chCircleAreaAutoTimer);

        if (!window.chSyncCircleAreaSubmitState(targetHolder, true)) {
            window.chHideCircleAreaResult(targetHolder);
            return;
        }

        targetHolder.__chCircleAreaAutoTimer = setTimeout(function() {
            targetHolder.__chCircleAreaAutoTimer = null;
            if (!window.chSyncCircleAreaSubmitState(targetHolder, true)) {
                window.chHideCircleAreaResult(targetHolder);
                return;
            }
            window.chSetCircleAreaResultSource(targetHolder, 'auto');
            if (typeof window.calculateResult === 'function') {
                try { window.calculateResult(); } catch (e) {}
            }
        }, immediate ? 0 : 260);
    };

    window.chBuildCircleAreaFormulaHtml = window.chBuildCircleAreaFormulaHtml || function(holder, state, finalArea, targetUnit, rounding) {
        if (!holder || !state) return '';
        var displayUnit = window.chReadCircleAreaDisplayUnit(holder, state.inputUnitValue);
        var formulaInputValue = displayUnit.factor ? (state.inputLengthInMeters / displayUnit.factor) : state.inputValue;
        var formulaInputText = window.chFormatCircleAreaNumber(formulaInputValue, holder, rounding);
        var finalAreaText = window.chFormatCircleAreaNumber(finalArea, holder, rounding);
        var targetUnitLabel = typeof window.chResolveDisplayUnit === 'function' ? window.chResolveDisplayUnit(targetUnit, holder) : targetUnit;
        var piToken = window.chGetCircleAreaPiToken(state.piConfig);
        var formulaLabel = displayUnit.label ? ('Подстановка в ' + displayUnit.label) : 'Подстановка';
        var expression = '';
        var noteParts = [];

        if (state.method === 'radius') {
            expression = 'S = ' + piToken + ' × ' + formulaInputText + '<sup>2</sup> = ' + finalAreaText + ' ' + targetUnitLabel;
        } else if (state.method === 'diameter') {
            expression = 'S = (' + piToken + ' × ' + formulaInputText + '<sup>2</sup>) / 4 = ' + finalAreaText + ' ' + targetUnitLabel;
        } else {
            expression = 'S = ' + formulaInputText + '<sup>2</sup> / (4 × ' + piToken + ') = ' + finalAreaText + ' ' + targetUnitLabel;
        }

        if (displayUnit.value && displayUnit.value !== state.inputUnitValue) {
            noteParts.push('Исходное значение переведено в ' + displayUnit.label + '.');
        }
        if (state.piConfig && state.piConfig.id !== 'full') {
            noteParts.push('Для расчета использовано приближение ' + state.piShortLabel + '.');
        }

        return ''
            + '<div class="ch-circle-area-formula">'
            + '<div class="ch-circle-area-formula-label">' + formulaLabel + '</div>'
            + '<div class="ch-circle-area-formula-text">' + expression + '</div>'
            + (noteParts.length ? '<div class="ch-circle-area-formula-note">' + noteParts.join(' ') + '</div>' : '')
            + '</div>';
    };

    window.chBuildCircleAreaDetailsHtml = window.chBuildCircleAreaDetailsHtml || function(holder, state, rounding) {
        if (!holder || !state) return '';
        var displayUnit = window.chReadCircleAreaDisplayUnit(holder, state.inputUnitValue);
        var formatValue = function(value) { return window.chFormatCircleAreaNumber(value, holder, rounding); };
        var rows = [
            { label: 'Радиус', value: state.radiusInMeters / displayUnit.factor },
            { label: 'Диаметр', value: state.diameterInMeters / displayUnit.factor },
            { label: 'Длина окружности', value: state.circumferenceInMeters / displayUnit.factor }
        ];

        return ''
            + '<details class="ch-circle-area-details">'
            + '<summary>Показать подробности</summary>'
            + '<div class="ch-circle-area-details-body">'
            + '<div class="ch-circle-area-details-caption">Все длины показаны в ' + displayUnit.label + '.</div>'
            + rows.map(function(row) {
                return '<div class="ch-circle-area-details-row"><span>' + row.label + '</span><strong>' + formatValue(row.value) + ' ' + displayUnit.label + '</strong></div>';
            }).join('')
            + '</div>'
            + '</details>';
    };

    window.chRenderCircleAreaDrawing = window.chRenderCircleAreaDrawing || function(holder) {
        var targetHolder = holder || window.chGetCircleAreaHolder(document);
        if (!window.chIsCircleAreaCalculator(targetHolder)) return;
        var state = window.chGetCircleAreaState(targetHolder);
        var container = targetHolder.querySelector('#svgContainer');
        if (!state || !container) return;

        var escapeHtml = typeof window.chEscapeHtml === 'function'
            ? window.chEscapeHtml
            : function(value) {
                return String(value === null || value === undefined ? '' : value)
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#039;');
            };

        var cx = 210;
        var cy = 108;
        var magnitude = state.radiusInMeters > 0 ? Math.log10((state.radiusInMeters * 1000) + 1) : 0;
        var radiusPx = Math.max(48, Math.min(88, 42 + (magnitude * 12)));
        var labelY = Math.max(26, cy - radiusPx - 16);
        var hintText = state.radiusInMeters > 0 ? '' : 'Введите значение больше 0, чтобы получить схему.';
        var hintMarkup = hintText ? '<text x="' + cx + '" y="226" text-anchor="middle" fill="var(--dark)" font-size="15" font-weight="700">' + escapeHtml(hintText) + '</text>' : '';
        var overlayMarkup = '';

        if (state.radiusInMeters > 0) {
            if (state.method === 'radius') {
                overlayMarkup = '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + radiusPx) + '" y2="' + cy + '" stroke="' + state.config.color + '" stroke-width="3" stroke-linecap="round"></line>'
                    + '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="' + state.config.color + '"></circle>'
                    + '<circle cx="' + (cx + radiusPx) + '" cy="' + cy + '" r="4" fill="' + state.config.color + '"></circle>'
                    + '<text x="' + (cx + (radiusPx / 2)) + '" y="' + (cy - 12) + '" text-anchor="middle" fill="' + state.config.color + '" font-size="16" font-weight="800">' + escapeHtml(state.graphLabel) + '</text>';
            } else if (state.method === 'diameter') {
                overlayMarkup = '<line x1="' + (cx - radiusPx) + '" y1="' + cy + '" x2="' + (cx + radiusPx) + '" y2="' + cy + '" stroke="' + state.config.color + '" stroke-width="3" stroke-linecap="round"></line>'
                    + '<circle cx="' + (cx - radiusPx) + '" cy="' + cy + '" r="4" fill="' + state.config.color + '"></circle>'
                    + '<circle cx="' + (cx + radiusPx) + '" cy="' + cy + '" r="4" fill="' + state.config.color + '"></circle>'
                    + '<text x="' + cx + '" y="' + labelY + '" text-anchor="middle" fill="' + state.config.color + '" font-size="16" font-weight="800">' + escapeHtml(state.graphLabel) + '</text>';
            } else {
                overlayMarkup = '<circle cx="' + cx + '" cy="' + cy + '" r="' + radiusPx + '" fill="none" stroke="' + state.config.color + '" stroke-width="3" stroke-dasharray="7 6"></circle>'
                    + '<text x="' + cx + '" y="' + labelY + '" text-anchor="middle" fill="' + state.config.color + '" font-size="16" font-weight="800">' + escapeHtml(state.graphLabel) + '</text>';
            }
        }

        container.innerHTML = '<svg viewBox="0 0 420 250" xmlns="http://www.w3.org/2000/svg" style="width:100%; max-width:440px;" aria-label="Схема круга">'
            + '<circle cx="' + cx + '" cy="' + cy + '" r="' + radiusPx + '" fill="rgba(14, 165, 233, 0.06)" stroke="var(--border)" stroke-width="2"></circle>'
            + overlayMarkup
            + '<circle cx="' + cx + '" cy="' + cy + '" r="2.5" fill="var(--dark)"></circle>'
            + hintMarkup
            + '</svg>';

        window.chAnimateCircleAreaDrawing(targetHolder);
        if (typeof window.chPostProcessSvg === 'function') { try { window.chPostProcessSvg(targetHolder); } catch (e) {} }
    };

    window.chFinalizeCircleAreaResultRender = window.chFinalizeCircleAreaResultRender || function(holder) {
        var targetHolder = holder || window.chGetCircleAreaHolder(document);
        if (!targetHolder) return;
        var shouldScroll = false;
        if (typeof window.chShouldScrollRenderedResults === 'function') { try { shouldScroll = !!window.chShouldScrollRenderedResults(); } catch (e) {} }
        if (typeof window.chPostProcessResults === 'function') {
            try {
                window.chPostProcessResults(targetHolder, shouldScroll);
                return;
            } catch (e) {}
        }
        targetHolder.querySelectorAll('.calc-result, #calcResult').forEach(function(box) {
            if (!box) return;
            box.style.display = 'block';
            box.style.visibility = 'visible';
            box.classList.add('show-result');
        });
    };

    window.chRenderCircleAreaResult = window.chRenderCircleAreaResult || function(holder) {
        var targetHolder = holder || window.chGetCircleAreaHolder(document);
        if (!window.chIsCircleAreaCalculator(targetHolder)) return null;
        window.chMarkCircleAreaTouched(targetHolder);

        var state = window.chGetCircleAreaState(targetHolder);
        var resultBox = targetHolder.querySelector('#calcResult');
        var resultUnitSelect = targetHolder.querySelector('#chGlobalResultUnit');
        var roundingSelect = targetHolder.querySelector('#chGlobalRounding');
        if (!state || !resultBox || !resultUnitSelect) return null;

        if (!(state.inputValue > 0) || !(state.radiusInMeters > 0)) {
            window.chSetCircleAreaFieldError(targetHolder, state.inputErrorMessage || 'Введите значение больше 0');
            window.chHideCircleAreaResult(targetHolder);
            return null;
        }

        window.chClearCircleAreaFieldError(targetHolder);

        var targetUnit = String(resultUnitSelect.value || 'm2').trim() || 'm2';
        var targetFactor = window.chAreaUnitFactors[targetUnit] || 1;
        var rounding = roundingSelect ? String(roundingSelect.value || 'auto').trim() : 'auto';
        var areaInSquareMeters = state.piValue * Math.pow(state.radiusInMeters, 2);
        var finalArea = areaInSquareMeters / targetFactor;
        window.chMarkCircleAreaResultUpdated(targetHolder);

        resultBox.innerHTML = ''
            + window.chBuildCircleAreaResultMetaHtml(targetHolder)
            + window.chFormatRes('Площадь круга', finalArea, targetUnit, rounding)
            + window.chBuildCircleAreaFormulaHtml(targetHolder, state, finalArea, targetUnit, rounding)
            + window.chBuildCircleAreaDetailsHtml(targetHolder, state, rounding);

        window.chRefreshCircleAreaResultMeta(targetHolder);
        window.chSyncCircleAreaResultVisualState(targetHolder);
        window.chFinalizeCircleAreaResultRender(targetHolder);
        return finalArea;
    };

    window.chNormalizeCircleAreaCopy = window.chNormalizeCircleAreaCopy || function(holder) {
        if (!holder || !holder.closest) return;
        var scope = holder.closest('.entry-content') || holder;
        if (!scope || (scope.dataset && scope.dataset.chCircleAreaCopyNormalized === 'true')) return;
        scope.querySelectorAll('.faq-content, .ch-calc-graph-hint, .feature-list li, .formula-note, .step-text p').forEach(function(node) {
            if (!node || !node.innerHTML || node.innerHTML.indexOf('Math.PI') === -1) return;
            node.innerHTML = node.innerHTML
                .replace(/встроенное значение Math\.PI/gi, 'точное значение π')
                .replace(/Math\.PI/gi, 'точное значение π');
        });
        if (scope.dataset) scope.dataset.chCircleAreaCopyNormalized = 'true';
    };

    window.chNormalizeCircleAreaExamples = window.chNormalizeCircleAreaExamples || function(holder) {
        if (!holder || !holder.closest) return;
        var scope = holder.closest('.entry-content') || holder;
        if (!scope || (scope.dataset && scope.dataset.chCircleAreaExamplesNormalized === 'true')) return;

        var escapeHtml = typeof window.chEscapeHtml === 'function'
            ? window.chEscapeHtml
            : function(value) {
                return String(value === null || value === undefined ? '' : value)
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#039;');
            };

        var splitRowText = function(text, prefixes) {
            var cleaned = String(text || '').replace(/\s+/g, ' ').trim();
            if (!cleaned) return null;
            var knownPrefixes = (prefixes || []).concat([
                '\u0418\u0441\u0445\u043e\u0434\u043d\u043e\u0435 \u0447\u0438\u0441\u043b\u043e',
                '\u0418\u0441\u0445\u043e\u0434\u043d\u043e\u0435 \u0447\u0438\u0441\u043b\u043e:',
                '\u0418\u0437 \u0441\u0438\u0441\u0442\u0435\u043c\u044b',
                '\u0418\u0437 \u0441\u0438\u0441\u0442\u0435\u043c\u044b:',
                '\u0418\u0437',
                '\u0418\u0437:',
                '\u0412 \u0441\u0438\u0441\u0442\u0435\u043c\u0443',
                '\u0412 \u0441\u0438\u0441\u0442\u0435\u043c\u0443:',
                '\u0412',
                '\u0412:',
                '\u041f\u0435\u0440\u0432\u043e\u0435 \u0447\u0438\u0441\u043b\u043e',
                '\u041f\u0435\u0440\u0432\u043e\u0435 \u0447\u0438\u0441\u043b\u043e:',
                '\u041e\u043f\u0435\u0440\u0430\u0446\u0438\u044f',
                '\u041e\u043f\u0435\u0440\u0430\u0446\u0438\u044f:',
                '\u0412\u0442\u043e\u0440\u043e\u0435 \u0447\u0438\u0441\u043b\u043e',
                '\u0412\u0442\u043e\u0440\u043e\u0435 \u0447\u0438\u0441\u043b\u043e:',
                '\u0420\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442',
                '\u0420\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442:'
            ]);

            var matchedPrefix = knownPrefixes.find(function(prefix) {
                return cleaned.indexOf(prefix) === 0 && cleaned.length > prefix.length;
            });
            if (matchedPrefix) {
                return {
                    label: matchedPrefix,
                    value: cleaned.slice(matchedPrefix.length).trim()
                };
            }

            var fallbackMatch = cleaned.match(/^(.+?)(?=(?:\d|[A-ZА-ЯЁ]))(.+)$/);
            if (!fallbackMatch) return null;
            return {
                label: fallbackMatch[1].trim(),
                value: fallbackMatch[2].trim()
            };
        };

        scope.querySelectorAll('.example-row, .example-total').forEach(function(node) {
            if (!node || node.children.length) return;
            var parts = splitRowText(node.textContent, node.classList.contains('example-total')
                ? ['Площадь сечения', 'Площадь']
                : ['Параметр', 'Значение']);
            if (!parts || !parts.label || !parts.value) return;

            node.innerHTML = '<span>' + escapeHtml(parts.label) + '</span><span>' + escapeHtml(parts.value) + '</span>';
        });

        if (scope.dataset) scope.dataset.chCircleAreaExamplesNormalized = 'true';
    };

    window.chInstallCircleAreaPreset = window.chInstallCircleAreaPreset || function(root) {
        var holder = window.chGetCircleAreaHolder(root || document);
        if (!holder) return false;

        window.chEnableCircleAreaFlexibleInputs(holder);
        window.chEnsureCircleAreaLayout(holder);
        window.chEnsureCircleAreaPiControl(holder);
        window.chApplyCircleAreaDefaultUnits(holder);
        window.chApplyCircleAreaPrefs(holder);
        window.chRestoreCircleAreaMethodSelect(holder);
        window.chNormalizeCircleAreaCopy(holder);
        window.chNormalizeCircleAreaExamples(holder);
        window.chEnsureCircleAreaResultMetaTicker(holder);

        var resultBox = holder.querySelector('#calcResult');
        if (resultBox) {
            resultBox.setAttribute('role', 'status');
            resultBox.setAttribute('aria-live', 'polite');
            resultBox.setAttribute('aria-atomic', 'true');
        }

        var btnGroup = holder.querySelector('.calc-btn-group');
        if (btnGroup) btnGroup.classList.add('ch-circle-area-sticky-actions');
        var submitBtn = window.chGetCircleAreaSubmitButton(holder);
        if (submitBtn && !submitBtn.__chCircleAreaSourceBound) {
            submitBtn.__chCircleAreaSourceBound = true;
            submitBtn.addEventListener('click', function() {
                window.chSetCircleAreaResultSource(holder, 'manual');
            });
        }
        if (holder.dataset && !holder.dataset.chCircleAreaGraphUnitSource) holder.dataset.chCircleAreaGraphUnitSource = 'input';
        window.chSetCircleAreaResultSource(holder, 'manual');
        window.chSyncCircleAreaResultVisualState(holder);
        if (typeof window.chSwitchMode === 'function') { try { window.chSwitchMode(); } catch (e) {} }
        if (typeof window.chApplyInputMarkerPalette === 'function') { try { window.chApplyInputMarkerPalette(holder); } catch (e) {} }
        window.chSyncCircleAreaSubmitState(holder, false);

        window.chWrapFunctionOnce('updateDrawing', '__chCircleAreaPresetWrapped', function(original) {
            return function() {
                var circleHolder = window.chGetCircleAreaHolder(document);
                if (!circleHolder) return original.apply(this, arguments);
                return window.chRenderCircleAreaDrawing(circleHolder);
            };
        });

        window.chWrapFunctionOnce('calculateResult', '__chCircleAreaPresetWrapped', function(original) {
            return function() {
                var circleHolder = window.chGetCircleAreaHolder(document);
                if (!circleHolder) return original.apply(this, arguments);
                return window.chRenderCircleAreaResult(circleHolder);
            };
        });

        return true;
    };

    window.chIsPolygonAreaCalculator = window.chIsPolygonAreaCalculator || function(holder) {
        if (!holder || !holder.querySelector) return false;
        var requiredIds = [
            'calcMethod',
            'svgContainer',
            'sidesN_m1',
            'sideA_m1',
            'sidesN_m2',
            'radiusR_m2',
            'sidesN_m3',
            'radiusR_m3',
            'angle_m4',
            'sideA_m4',
            'sidesN_m5',
            'areaS_m5',
            'coords_m6',
            'unitC_m6',
            'chGlobalResultUnit',
            'chGlobalRounding',
            'calcResult'
        ];
        if (!requiredIds.every(function(id) { return !!holder.querySelector('#' + id); })) return false;
        var methodSelect = holder.querySelector('#calcMethod');
        if (!methodSelect) return false;
        return Array.from(methodSelect.options || []).map(function(option) {
            return String(option.value || '').trim();
        }).join('|') === 'method1|method2|method3|method4|method5|method6';
    };

    window.chGetPolygonAreaHolder = window.chGetPolygonAreaHolder || function(root) {
        var scope = root || document;
        var holders = typeof window.chGetCalcHolders === 'function'
            ? window.chGetCalcHolders(scope)
            : Array.from((scope.querySelectorAll ? scope : document).querySelectorAll('.custom-calculator-holder'));
        return holders.find(function(holder) { return window.chIsPolygonAreaCalculator(holder); }) || null;
    };

    window.chParsePolygonAreaCoords = window.chParsePolygonAreaCoords || function(rawValue, factor) {
        return String(rawValue || '')
            .split(';')
            .map(function(chunk) {
                var parts = chunk.split(',').map(function(item) {
                    return parseFloat(String(item || '').trim().replace(',', '.'));
                });
                if (parts.length !== 2 || !isFinite(parts[0]) || !isFinite(parts[1])) return null;
                return [parts[0] * factor, parts[1] * factor];
            })
            .filter(Boolean);
    };

    window.chBuildRegularPolygonSvgPoints = window.chBuildRegularPolygonSvgPoints || function(sidesCount, radiusValue) {
        var n = Math.max(3, parseInt(sidesCount, 10) || 3);
        var radius = Math.max(0.000001, parseFloat(radiusValue) || 0.000001);
        var points = [];
        for (var i = 0; i < n; i += 1) {
            var angle = -Math.PI / 2 + (i * 2 * Math.PI / n);
            points.push([radius * Math.cos(angle), radius * Math.sin(angle)]);
        }
        return points;
    };

    window.chProjectPolygonSvgPoints = window.chProjectPolygonSvgPoints || function(points, width, height, padding) {
        var safePoints = Array.isArray(points) ? points : [];
        var viewportWidth = parseFloat(width) || 300;
        var viewportHeight = parseFloat(height) || 200;
        var gap = parseFloat(padding) || 24;
        if (!safePoints.length) {
            return {
                points: [],
                mapPoint: function(point) { return point || [0, 0]; }
            };
        }

        var minX = Math.min.apply(null, safePoints.map(function(point) { return point[0]; }));
        var maxX = Math.max.apply(null, safePoints.map(function(point) { return point[0]; }));
        var minY = Math.min.apply(null, safePoints.map(function(point) { return point[1]; }));
        var maxY = Math.max.apply(null, safePoints.map(function(point) { return point[1]; }));
        var spanX = Math.max(0.000001, maxX - minX);
        var spanY = Math.max(0.000001, maxY - minY);
        var scale = Math.min((viewportWidth - (gap * 2)) / spanX, (viewportHeight - (gap * 2)) / spanY);
        if (!isFinite(scale) || scale <= 0) scale = 1;

        var offsetX = ((viewportWidth - (spanX * scale)) / 2) - (minX * scale);
        var offsetY = ((viewportHeight - (spanY * scale)) / 2) - (minY * scale);
        var mapPoint = function(point) {
            return [
                (point[0] * scale) + offsetX,
                (point[1] * scale) + offsetY
            ];
        };

        return {
            points: safePoints.map(mapPoint),
            mapPoint: mapPoint
        };
    };

    window.chBuildPolygonAreaHintSvg = window.chBuildPolygonAreaHintSvg || function(message) {
        var escapeHtml = typeof window.chEscapeHtml === 'function'
            ? window.chEscapeHtml
            : function(value) {
                return String(value === null || value === undefined ? '' : value)
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#039;');
            };

        return '<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" aria-label="Схема многоугольника">'
            + '<rect x="18" y="18" width="264" height="164" rx="18" ry="18" fill="rgba(14, 165, 233, 0.05)" stroke="var(--border)" stroke-dasharray="6 6"></rect>'
            + '<text x="150" y="104" text-anchor="middle" fill="var(--dark)" font-size="14" font-weight="700">' + escapeHtml(message || 'Введите данные для построения схемы.') + '</text>'
            + '</svg>';
    };

    window.chGetPolygonAreaState = window.chGetPolygonAreaState || function(holder) {
        if (!window.chIsPolygonAreaCalculator(holder)) return null;

        var methodSelect = holder.querySelector('#calcMethod');
        var method = methodSelect ? String(methodSelect.value || 'method1').trim() : 'method1';
        var lengthFactors = window.chLengthUnitFactors || {};
        var areaFactors = window.chAreaUnitFactors || {};
        var readSelectValue = function(id, fallbackValue) {
            var node = holder.querySelector('#' + id);
            return node ? String(node.value || '').trim() : (fallbackValue || '');
        };
        var readSelectText = function(id, fallbackValue) {
            var node = holder.querySelector('#' + id);
            if (!node) return fallbackValue || '';
            if (typeof window.chReadSelectText === 'function') return window.chReadSelectText(node);
            var option = node.options && node.options[node.selectedIndex];
            return option ? String(option.text || '').trim() : (fallbackValue || '');
        };
        var readNumber = function(id) {
            return typeof window.chGetCalcValue === 'function'
                ? window.chGetCalcValue(id)
                : (parseFloat((holder.querySelector('#' + id) || {}).value || '0') || 0);
        };
        var readInt = function(id, fallbackValue) {
            var value = parseInt(String(readNumber(id) || ''), 10);
            return isFinite(value) && value > 0 ? value : (fallbackValue || 3);
        };
        var readLength = function(inputId, unitId) {
            var unitValue = readSelectValue(unitId, 'm');
            var unitLabel = readSelectText(unitId, unitValue);
            var inputValue = readNumber(inputId);
            var factor = lengthFactors[unitValue] || 1;
            return {
                value: inputValue,
                meters: inputValue * factor,
                unitValue: unitValue,
                unitLabel: unitLabel || unitValue
            };
        };
        var readArea = function(inputId, unitId) {
            var unitValue = readSelectValue(unitId, 'm2');
            var unitLabel = readSelectText(unitId, unitValue);
            var inputValue = readNumber(inputId);
            var factor = areaFactors[unitValue];
            if (!factor) {
                var lengthUnit = unitValue.replace(/\^?[23]$/, '').replace(/2$/, '');
                factor = Math.pow(lengthFactors[lengthUnit] || 1, 2);
            }
            return {
                value: inputValue,
                squareMeters: inputValue * (factor || 1),
                unitValue: unitValue,
                unitLabel: unitLabel || unitValue
            };
        };
        var buildLabel = function(symbol, value, unitLabel) {
            var formattedValue = typeof window.chTrimSvgNumber === 'function'
                ? window.chTrimSvgNumber(value)
                : String(value);
            return symbol + ' = ' + formattedValue + (unitLabel ? ' ' + unitLabel : '');
        };
        var buildAngleLabel = function(angleValue) {
            var formattedValue = typeof window.chTrimSvgNumber === 'function'
                ? window.chTrimSvgNumber(angleValue)
                : String(angleValue);
            return 'α = ' + formattedValue + '°';
        };

        var state = {
            method: method,
            color: 'var(--primary)',
            points: [],
            primaryLabel: '',
            secondaryLabel: '',
            overlay: { type: '' },
            hint: '',
            center: [0, 0],
            showCenter: true
        };

        if (method === 'method6') {
            var coordFactor = lengthFactors[readSelectValue('unitC_m6', 'm')] || 1;
            var coordPoints = window.chParsePolygonAreaCoords((holder.querySelector('#coords_m6') || {}).value || '', coordFactor);
            if (coordPoints.length < 3) {
                state.hint = 'Введите минимум 3 вершины в формате x,y; x,y.';
                return state;
            }
            state.points = coordPoints;
            state.color = 'var(--primary)';
            state.primaryLabel = 'N = ' + coordPoints.length;
            state.showCenter = false;
            return state;
        }

        if (method === 'method4') {
            var angleValue = readNumber('angle_m4');
            var sideByAngle = readLength('sideA_m4', 'unitA_m4');
            var derivedSides = Math.round(360 / Math.max(0.0001, 180 - angleValue));
            var method4Sides = Math.max(3, Math.min(120, derivedSides || 3));
            if (!(sideByAngle.meters > 0) || !(angleValue > 0 && angleValue < 180)) {
                state.hint = 'Укажите угол меньше 180° и сторону больше 0.';
                return state;
            }
            var method4Radius = sideByAngle.meters / (2 * Math.sin(Math.PI / method4Sides));
            state.points = window.chBuildRegularPolygonSvgPoints(method4Sides, method4Radius);
            state.color = 'var(--rose)';
            state.primaryLabel = buildLabel('a', sideByAngle.value, sideByAngle.unitLabel);
            state.secondaryLabel = buildAngleLabel(angleValue);
            state.overlay = { type: 'side' };
            return state;
        }

        if (method === 'method5') {
            var sidesFromArea = Math.max(3, Math.min(120, readInt('sidesN_m5', 6)));
            var areaState = readArea('areaS_m5', 'unitS_m5');
            if (!(areaState.squareMeters > 0)) {
                state.hint = 'Укажите площадь больше 0.';
                return state;
            }
            var derivedSide = Math.sqrt((4 * areaState.squareMeters * Math.tan(Math.PI / sidesFromArea)) / sidesFromArea);
            var derivedRadius = derivedSide / (2 * Math.sin(Math.PI / sidesFromArea));
            state.points = window.chBuildRegularPolygonSvgPoints(sidesFromArea, derivedRadius);
            state.color = 'var(--primary)';
            state.primaryLabel = buildLabel('S', areaState.value, areaState.unitLabel);
            state.secondaryLabel = 'n = ' + sidesFromArea;
            return state;
        }

        if (method === 'method1') {
            var sidesBySide = Math.max(3, Math.min(120, readInt('sidesN_m1', 6)));
            var sideState = readLength('sideA_m1', 'unitA_m1');
            if (!(sideState.meters > 0)) {
                state.hint = 'Укажите сторону больше 0.';
                return state;
            }
            var circumradiusFromSide = sideState.meters / (2 * Math.sin(Math.PI / sidesBySide));
            state.points = window.chBuildRegularPolygonSvgPoints(sidesBySide, circumradiusFromSide);
            state.color = 'var(--rose)';
            state.primaryLabel = buildLabel('a', sideState.value, sideState.unitLabel);
            state.secondaryLabel = 'n = ' + sidesBySide;
            state.overlay = { type: 'side' };
            return state;
        }

        if (method === 'method2') {
            var sidesByInradius = Math.max(3, Math.min(120, readInt('sidesN_m2', 5)));
            var inradiusState = readLength('radiusR_m2', 'unitR_m2');
            if (!(inradiusState.meters > 0)) {
                state.hint = 'Укажите радиус больше 0.';
                return state;
            }
            var circumradiusFromInradius = inradiusState.meters / Math.cos(Math.PI / sidesByInradius);
            state.points = window.chBuildRegularPolygonSvgPoints(sidesByInradius, circumradiusFromInradius);
            state.color = 'var(--teal)';
            state.primaryLabel = buildLabel('r', inradiusState.value, inradiusState.unitLabel);
            state.secondaryLabel = 'n = ' + sidesByInradius;
            state.overlay = { type: 'apothem' };
            return state;
        }

        if (method === 'method3') {
            var sidesByRadius = Math.max(3, Math.min(120, readInt('sidesN_m3', 8)));
            var circumradiusState = readLength('radiusR_m3', 'unitR_m3');
            if (!(circumradiusState.meters > 0)) {
                state.hint = 'Укажите радиус больше 0.';
                return state;
            }
            state.points = window.chBuildRegularPolygonSvgPoints(sidesByRadius, circumradiusState.meters);
            state.color = 'var(--amber)';
            state.primaryLabel = buildLabel('R', circumradiusState.value, circumradiusState.unitLabel);
            state.secondaryLabel = 'n = ' + sidesByRadius;
            state.overlay = { type: 'circumradius' };
            return state;
        }

        state.hint = 'Выберите способ расчета.';
        return state;
    };

    window.chRenderPolygonAreaDrawing = window.chRenderPolygonAreaDrawing || function(holder) {
        var targetHolder = holder || window.chGetPolygonAreaHolder(document);
        if (!window.chIsPolygonAreaCalculator(targetHolder)) return;

        var container = targetHolder.querySelector('#svgContainer');
        var state = window.chGetPolygonAreaState(targetHolder);
        if (!container || !state) return;

        if (!state.points.length) {
            container.innerHTML = window.chBuildPolygonAreaHintSvg(state.hint || 'Введите данные для построения схемы.');
            if (typeof window.chPostProcessSvg === 'function') { try { window.chPostProcessSvg(targetHolder); } catch (e) {} }
            return;
        }

        var projected = window.chProjectPolygonSvgPoints(state.points, 300, 164, 24);
        var mapped = projected.points;
        var centerPoint = projected.mapPoint(state.center || [0, 0]);
        var escapeHtml = typeof window.chEscapeHtml === 'function'
            ? window.chEscapeHtml
            : function(value) {
                return String(value === null || value === undefined ? '' : value)
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#039;');
            };

        var overlayMarkup = '';
        if (state.overlay && state.overlay.type === 'side' && mapped.length >= 2) {
            overlayMarkup = '<line x1="' + mapped[0][0] + '" y1="' + mapped[0][1] + '" x2="' + mapped[1][0] + '" y2="' + mapped[1][1] + '" stroke="' + state.color + '" stroke-width="3.5" stroke-linecap="round"></line>';
        } else if (state.overlay && state.overlay.type === 'apothem' && mapped.length >= 2) {
            var rawMidpoint = [
                (state.points[0][0] + state.points[1][0]) / 2,
                (state.points[0][1] + state.points[1][1]) / 2
            ];
            var midpoint = projected.mapPoint(rawMidpoint);
            overlayMarkup = '<line x1="' + centerPoint[0] + '" y1="' + centerPoint[1] + '" x2="' + midpoint[0] + '" y2="' + midpoint[1] + '" stroke="' + state.color + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 5"></line>'
                + '<circle cx="' + midpoint[0] + '" cy="' + midpoint[1] + '" r="3.5" fill="' + state.color + '"></circle>';
        } else if (state.overlay && state.overlay.type === 'circumradius' && mapped.length >= 1) {
            overlayMarkup = '<line x1="' + centerPoint[0] + '" y1="' + centerPoint[1] + '" x2="' + mapped[0][0] + '" y2="' + mapped[0][1] + '" stroke="' + state.color + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 5"></line>';
        }

        var labelMarkup = '';
        if (state.primaryLabel) {
            labelMarkup += '<text x="150" y="178" text-anchor="middle" fill="' + state.color + '" font-size="15" font-weight="800" data-ch-no-overlap="true">' + escapeHtml(state.primaryLabel) + '</text>';
        }
        if (state.secondaryLabel) {
            labelMarkup += '<text x="150" y="194" text-anchor="middle" fill="var(--dark)" font-size="12.5" font-weight="700" data-ch-no-overlap="true">' + escapeHtml(state.secondaryLabel) + '</text>';
        }

        var vertexDots = mapped.map(function(point) {
            return '<circle cx="' + point[0] + '" cy="' + point[1] + '" r="2.6" fill="var(--dark)"></circle>';
        }).join('');

        container.innerHTML = '<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" aria-label="Схема многоугольника">'
            + '<polygon points="' + mapped.map(function(point) { return point[0] + ',' + point[1]; }).join(' ') + '" fill="var(--primary-light)" stroke="var(--primary)" stroke-width="2.25"></polygon>'
            + overlayMarkup
            + vertexDots
            + (state.showCenter === false ? '' : '<circle cx="' + centerPoint[0] + '" cy="' + centerPoint[1] + '" r="2.2" fill="var(--dark)"></circle>')
            + labelMarkup
            + '</svg>';

        if (typeof window.chPostProcessSvg === 'function') { try { window.chPostProcessSvg(targetHolder); } catch (e) {} }
    };

    window.chInstallPolygonAreaPreset = window.chInstallPolygonAreaPreset || function(root) {
        var holder = window.chGetPolygonAreaHolder(root || document);
        if (!holder) return false;

        window.chWrapFunctionOnce('updateDrawing', '__chPolygonAreaPresetWrapped', function(original) {
            return function() {
                var polygonHolder = window.chGetPolygonAreaHolder(document);
                if (!polygonHolder) return original.apply(this, arguments);
                return window.chRenderPolygonAreaDrawing(polygonHolder);
            };
        });

        window.chRenderPolygonAreaDrawing(holder);
        return true;
    };

    window.chGetRectangleAreaState = window.chGetRectangleAreaState || function(holder) {
        if (!window.chIsRectangleAreaCalculator(holder)) return null;
        var methodSelect = holder.querySelector('#calcMethod');
        var method = methodSelect ? String(methodSelect.value || 'method1').trim() : 'method1';
        var readValue = function(id) {
            return typeof window.chGetCalcValue === 'function' ? window.chGetCalcValue(id) : parseFloat((holder.querySelector('#' + id) || {}).value || '0') || 0;
        };
        var readUnitFactor = function(id) {
            var node = holder.querySelector('#' + id);
            var unit = node ? String(node.value || '').trim() : 'm';
            return window.chLengthUnitFactors[unit] || 1;
        };

        if (method === 'method1') {
            var a1 = readValue('sideA_m1') * readUnitFactor('unitA_m1');
            var b1 = readValue('sideB_m1') * readUnitFactor('unitB_m1');
            return { method: method, isValid: a1 > 0 && b1 > 0 };
        }

        if (method === 'method2') {
            var a2 = readValue('sideA_m2') * readUnitFactor('unitA_m2');
            var d2 = readValue('diagD_m2') * readUnitFactor('unitD_m2');
            return { method: method, isValid: a2 > 0 && d2 > 0 && d2 > a2 };
        }

        var a3 = readValue('sideA_m3') * readUnitFactor('unitA_m3');
        var p3 = readValue('perimP_m3') * readUnitFactor('unitP_m3');
        return { method: method, isValid: a3 > 0 && p3 > 0 && p3 > (2 * a3) };
    };

    window.chGetRectangleAreaValidation = window.chGetRectangleAreaValidation || function(holder) {
        if (!window.chIsRectangleAreaCalculator(holder)) return { isValid: true };

        var methodSelect = holder.querySelector('#calcMethod');
        var method = methodSelect ? String(methodSelect.value || 'method1').trim() : 'method1';
        var readValue = function(id) {
            return typeof window.chGetCalcValue === 'function' ? window.chGetCalcValue(id) : parseFloat((holder.querySelector('#' + id) || {}).value || '0') || 0;
        };
        var readUnitFactor = function(id) {
            var node = holder.querySelector('#' + id);
            var unit = node ? String(node.value || '').trim() : 'm';
            return window.chLengthUnitFactors[unit] || 1;
        };

        if (method === 'method1') {
            var sideA1 = readValue('sideA_m1') * readUnitFactor('unitA_m1');
            var sideB1 = readValue('sideB_m1') * readUnitFactor('unitB_m1');
            if (!(sideA1 > 0)) return { isValid: false, inputId: 'sideA_m1', message: 'Сторона a должна быть больше 0.' };
            if (!(sideB1 > 0)) return { isValid: false, inputId: 'sideB_m1', message: 'Сторона b должна быть больше 0.' };
            return { isValid: true };
        }

        if (method === 'method2') {
            var sideA2 = readValue('sideA_m2') * readUnitFactor('unitA_m2');
            var diag2 = readValue('diagD_m2') * readUnitFactor('unitD_m2');
            if (!(sideA2 > 0)) return { isValid: false, inputId: 'sideA_m2', message: 'Сторона a должна быть больше 0.' };
            if (!(diag2 > 0)) return { isValid: false, inputId: 'diagD_m2', message: 'Диагональ должна быть больше 0.' };
            if (diag2 <= sideA2) {
                return {
                    isValid: false,
                    inputId: 'diagD_m2',
                    message: 'Диагональ должна быть больше стороны. Иначе прямоугольник с такими размерами невозможен: по теореме Пифагора диагональ всегда длиннее любой стороны.'
                };
            }
            return { isValid: true };
        }

        var sideA3 = readValue('sideA_m3') * readUnitFactor('unitA_m3');
        var perim3 = readValue('perimP_m3') * readUnitFactor('unitP_m3');
        if (!(sideA3 > 0)) return { isValid: false, inputId: 'sideA_m3', message: 'Сторона a должна быть больше 0.' };
        if (!(perim3 > 0)) return { isValid: false, inputId: 'perimP_m3', message: 'Периметр должен быть больше 0.' };
        if (perim3 <= (2 * sideA3)) {
            return {
                isValid: false,
                inputId: 'perimP_m3',
                message: 'Периметр должен быть больше удвоенной стороны. Иначе вторая сторона получится нулевой или отрицательной, а такой прямоугольник не существует.'
            };
        }
        return { isValid: true };
    };

    window.chSyncRectangleAreaSubmitState = window.chSyncRectangleAreaSubmitState || function(holder) {
        if (!holder || !holder.querySelector) return false;
        var btn = holder.querySelector('.calc-btn-group .calc-btn-primary, .calc-btn-group .calc-btn');
        var resultBox = holder.querySelector('#calcResult');
        var validation = window.chGetRectangleAreaValidation(holder);
        var isValid = !!(validation && validation.isValid);
        if (btn) {
            btn.disabled = !isValid;
            btn.classList.toggle('is-disabled', !isValid);
            btn.setAttribute('aria-disabled', isValid ? 'false' : 'true');
        }

        if (isValid) {
            window.chClearUniversalFieldErrors(holder);
        } else if (validation && validation.inputId) {
            var input = holder.querySelector('#' + validation.inputId);
            if (resultBox) {
                resultBox.innerHTML = '';
                resultBox.classList.remove('show-result');
                resultBox.style.display = 'none';
                resultBox.style.opacity = '0';
                resultBox.style.visibility = 'hidden';
            }
            if (input) {
                window.chSetUniversalFieldError(holder, input, validation.message || 'Проверьте введенные данные.');
            }
        }
        return isValid;
    };

    window.chScheduleRectangleAreaAutoCalculate = window.chScheduleRectangleAreaAutoCalculate || function(holder, immediate) {
        var targetHolder = holder || window.chGetRectangleAreaHolder(document);
        if (!targetHolder) return;
        if (targetHolder.__chRectangleAreaAutoTimer) clearTimeout(targetHolder.__chRectangleAreaAutoTimer);

        if (!window.chSyncRectangleAreaSubmitState(targetHolder)) return;

        targetHolder.__chRectangleAreaAutoTimer = setTimeout(function() {
            targetHolder.__chRectangleAreaAutoTimer = null;
            if (!window.chSyncRectangleAreaSubmitState(targetHolder)) return;
            if (typeof window.chSetActiveCalculatorHolder === 'function') window.chSetActiveCalculatorHolder(targetHolder);
            if (typeof window.chSetPendingCalculatorAlertHolder === 'function') window.chSetPendingCalculatorAlertHolder(targetHolder);
            if (typeof window.chSetUniversalResultSource === 'function') window.chSetUniversalResultSource(targetHolder, 'auto');
            if (typeof window.calculateResult === 'function') {
                try { window.calculateResult(); } catch (e) {}
            }
        }, immediate ? 0 : 220);
    };

    window.chInstallRectangleAreaPreset = window.chInstallRectangleAreaPreset || function(root) {
        var holder = window.chGetRectangleAreaHolder(root || document);
        if (!holder) return false;
        window.chSyncRectangleAreaSubmitState(holder);
        return true;
    };

    window.chIsTriangleAreaCalculator = window.chIsTriangleAreaCalculator || function(holder) {
        if (!holder || !holder.querySelector) return false;
        var requiredIds = [
            'calcMethod',
            'svgContainer',
            'base_a',
            'height_h',
            'side_a',
            'side_b',
            'side_c',
            'ts_side_a',
            'ts_side_b',
            'ts_angle',
            'chGlobalResultUnit',
            'chGlobalRounding',
            'calcResult'
        ];
        if (!requiredIds.every(function(id) { return !!holder.querySelector('#' + id); })) return false;
        var methodSelect = holder.querySelector('#calcMethod');
        if (!methodSelect) return false;
        return Array.from(methodSelect.options || []).map(function(option) {
            return String(option.value || '').trim();
        }).join('|') === 'base_height|three_sides|two_sides_angle';
    };

    window.chGetTriangleAreaHolder = window.chGetTriangleAreaHolder || function(root) {
        var scope = root || document;
        var holders = typeof window.chGetCalcHolders === 'function'
            ? window.chGetCalcHolders(scope)
            : Array.from((scope.querySelectorAll ? scope : document).querySelectorAll('.custom-calculator-holder'));
        return holders.find(function(holder) { return window.chIsTriangleAreaCalculator(holder); }) || null;
    };

    window.chReadTriangleAreaMetricValue = window.chReadTriangleAreaMetricValue || function(holder, inputId, unitId) {
        if (!holder || !holder.querySelector) return 0;
        var input = holder.querySelector('#' + inputId);
        var unit = holder.querySelector('#' + unitId);
        if (!input || !unit) return 0;
        var rawValue = typeof window.chGetCalcValue === 'function' ? window.chGetCalcValue(inputId) : parseFloat(String(input.value || '').replace(',', '.')) || 0;
        var factor = window.chLengthUnitFactors[String(unit.value || '').trim()] || 1;
        return rawValue * factor;
    };

    window.chGetTriangleAreaValidation = window.chGetTriangleAreaValidation || function(holder) {
        if (!window.chIsTriangleAreaCalculator(holder)) return { isValid: true };
        var methodSelect = holder.querySelector('#calcMethod');
        var method = String(methodSelect ? methodSelect.value || 'base_height' : 'base_height').trim();

        if (method === 'base_height') {
            var baseA = window.chReadTriangleAreaMetricValue(holder, 'base_a', 'unit_base_a');
            var heightH = window.chReadTriangleAreaMetricValue(holder, 'height_h', 'unit_height_h');
            if (!(baseA > 0)) return { isValid: false, inputId: 'base_a', message: 'Основание должно быть больше 0.' };
            if (!(heightH > 0)) return { isValid: false, inputId: 'height_h', message: 'Высота должна быть больше 0.' };
            return { isValid: true };
        }

        if (method === 'three_sides') {
            var sideA = window.chReadTriangleAreaMetricValue(holder, 'side_a', 'unit_side_a');
            var sideB = window.chReadTriangleAreaMetricValue(holder, 'side_b', 'unit_side_b');
            var sideC = window.chReadTriangleAreaMetricValue(holder, 'side_c', 'unit_side_c');
            if (!(sideA > 0)) return { isValid: false, inputId: 'side_a', message: 'Сторона a должна быть больше 0.' };
            if (!(sideB > 0)) return { isValid: false, inputId: 'side_b', message: 'Сторона b должна быть больше 0.' };
            if (!(sideC > 0)) return { isValid: false, inputId: 'side_c', message: 'Сторона c должна быть больше 0.' };
            if ((sideA + sideB) <= sideC || (sideA + sideC) <= sideB || (sideB + sideC) <= sideA) {
                return {
                    isValid: false,
                    inputId: 'side_c',
                    message: 'Сумма длин любых двух сторон должна быть больше третьей. Иначе треугольник с такими сторонами не существует.'
                };
            }
            return { isValid: true };
        }

        var sideTA = window.chReadTriangleAreaMetricValue(holder, 'ts_side_a', 'unit_ts_side_a');
        var sideTB = window.chReadTriangleAreaMetricValue(holder, 'ts_side_b', 'unit_ts_side_b');
        var angleInput = holder.querySelector('#ts_angle');
        var angleValue = typeof window.chGetCalcValue === 'function' ? window.chGetCalcValue('ts_angle') : parseFloat(String((angleInput && angleInput.value) || '').replace(',', '.')) || 0;
        if (!(sideTA > 0)) return { isValid: false, inputId: 'ts_side_a', message: 'Сторона a должна быть больше 0.' };
        if (!(sideTB > 0)) return { isValid: false, inputId: 'ts_side_b', message: 'Сторона b должна быть больше 0.' };
        if (!(angleValue > 0)) return { isValid: false, inputId: 'ts_angle', message: 'Угол должен быть больше 0°.' };
        if (!(angleValue < 180)) return { isValid: false, inputId: 'ts_angle', message: 'Угол должен быть меньше 180°.' };
        return { isValid: true };
    };

    window.chSyncTriangleAreaSubmitState = window.chSyncTriangleAreaSubmitState || function(holder) {
        if (!holder || !holder.querySelector) return false;
        var btn = holder.querySelector('.calc-btn-group .calc-btn-primary, .calc-btn-group .calc-btn');
        var resultBox = holder.querySelector('#calcResult');
        var validation = window.chGetTriangleAreaValidation(holder);
        var isValid = !!(validation && validation.isValid);
        if (btn) {
            btn.disabled = !isValid;
            btn.classList.toggle('is-disabled', !isValid);
            btn.setAttribute('aria-disabled', isValid ? 'false' : 'true');
        }

        if (isValid) {
            window.chClearUniversalFieldErrors(holder);
        } else if (validation && validation.inputId) {
            var input = holder.querySelector('#' + validation.inputId);
            if (resultBox) {
                resultBox.innerHTML = '';
                resultBox.classList.remove('show-result');
                resultBox.style.display = 'none';
                resultBox.style.opacity = '0';
                resultBox.style.visibility = 'hidden';
            }
            if (input) {
                window.chSetUniversalFieldError(holder, input, validation.message || 'Проверьте введенные данные.');
            }
        }
        return isValid;
    };

    window.chInstallTriangleAreaPreset = window.chInstallTriangleAreaPreset || function(root) {
        var holder = window.chGetTriangleAreaHolder(root || document);
        if (!holder) return false;
        window.chSyncTriangleAreaSubmitState(holder);
        window.chWrapFunctionOnce('updateDrawing', '__chTriangleAreaPresetWrapped', function(original) {
            return function() {
                var triangleHolder = window.chGetTriangleAreaHolder(document);
                if (!triangleHolder) return original.apply(this, arguments);
                return window.chRenderTriangleAreaDrawing(triangleHolder);
            };
        });
        window.chRenderTriangleAreaDrawing(holder);
        return true;
    };

    window.chReadTriangleAreaLengthState = window.chReadTriangleAreaLengthState || function(holder, inputId, unitId) {
        if (!holder || !holder.querySelector) return null;
        var input = holder.querySelector('#' + inputId);
        var unit = holder.querySelector('#' + unitId);
        if (!input || !unit) return null;
        var rawValue = typeof window.chGetCalcValue === 'function'
            ? window.chGetCalcValue(inputId)
            : (parseFloat(String(input.value || '').replace(',', '.')) || 0);
        var unitValue = String(unit.value || '').trim();
        var unitLabel = typeof window.chReadSelectText === 'function'
            ? window.chReadSelectText(unit)
            : ((unit.options && unit.options[unit.selectedIndex]) ? String(unit.options[unit.selectedIndex].text || '').trim() : unitValue);
        var factor = window.chLengthUnitFactors[unitValue] || 1;
        return {
            value: rawValue,
            meters: rawValue * factor,
            unitValue: unitValue,
            unitLabel: unitLabel || unitValue
        };
    };

    window.chBuildTriangleAreaSvgLabel = window.chBuildTriangleAreaSvgLabel || function(symbol, lengthState, fallbackText) {
        if (!lengthState) return fallbackText || '';
        var formattedValue = typeof window.chTrimSvgNumber === 'function'
            ? window.chTrimSvgNumber(lengthState.value)
            : String(lengthState.value);
        return symbol + ' = ' + formattedValue + (lengthState.unitLabel ? ' ' + lengthState.unitLabel : '');
    };

    window.chBuildTriangleAreaAngleLabel = window.chBuildTriangleAreaAngleLabel || function(value) {
        var formattedValue = typeof window.chTrimSvgNumber === 'function'
            ? window.chTrimSvgNumber(value)
            : String(value);
        return 'γ = ' + formattedValue + '°';
    };

    window.chRenderTriangleAreaDrawing = window.chRenderTriangleAreaDrawing || function(holder) {
        var targetHolder = holder || window.chGetTriangleAreaHolder(document);
        if (!window.chIsTriangleAreaCalculator(targetHolder)) return;

        var container = targetHolder.querySelector('#svgContainer');
        if (!container) return;

        var validation = window.chGetTriangleAreaValidation(targetHolder);
        if (!validation || !validation.isValid) {
            container.innerHTML = window.chBuildPolygonAreaHintSvg(validation && validation.message ? validation.message : 'Введите корректные данные для построения схемы.');
            if (typeof window.chPostProcessSvg === 'function') { try { window.chPostProcessSvg(targetHolder); } catch (e) {} }
            return;
        }

        var methodSelect = targetHolder.querySelector('#calcMethod');
        var method = String(methodSelect ? methodSelect.value || 'base_height' : 'base_height').trim();
        var escapeHtml = typeof window.chEscapeHtml === 'function'
            ? window.chEscapeHtml
            : function(value) {
                return String(value === null || value === undefined ? '' : value)
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#039;');
            };

        var rawPoints = [];
        var overlays = '';
        var labels = [];
        var projected = null;
        var colorPrimary = 'var(--primary)';
        var colorRose = 'var(--rose)';
        var colorTeal = 'var(--teal)';

        if (method === 'base_height') {
            var baseState = window.chReadTriangleAreaLengthState(targetHolder, 'base_a', 'unit_base_a');
            var heightState = window.chReadTriangleAreaLengthState(targetHolder, 'height_h', 'unit_height_h');
            if (!baseState || !heightState || !(baseState.meters > 0) || !(heightState.meters > 0)) {
                container.innerHTML = window.chBuildPolygonAreaHintSvg('Укажите основание и высоту больше 0.');
                if (typeof window.chPostProcessSvg === 'function') { try { window.chPostProcessSvg(targetHolder); } catch (e) {} }
                return;
            }

            rawPoints = [
                [0, 0],
                [baseState.meters, 0],
                [baseState.meters / 2, -heightState.meters]
            ];
            projected = window.chProjectPolygonSvgPoints(rawPoints, 300, 180, 26);

            var apex = projected.mapPoint(rawPoints[2]);
            var foot = projected.mapPoint([baseState.meters / 2, 0]);
            var baseMid = projected.mapPoint([baseState.meters / 2, 0]);

            overlays = '<line x1="' + foot[0] + '" y1="' + foot[1] + '" x2="' + apex[0] + '" y2="' + apex[1] + '" stroke="' + colorRose + '" stroke-width="2.75" stroke-dasharray="6 5" stroke-linecap="round"></line>';
            labels = [
                { x: baseMid[0], y: Math.max(projected.points[0][1], projected.points[1][1]) + 18, anchor: 'middle', color: colorPrimary, text: window.chBuildTriangleAreaSvgLabel('a', baseState) },
                { x: foot[0] + 12, y: (foot[1] + apex[1]) / 2, anchor: 'start', color: colorRose, text: window.chBuildTriangleAreaSvgLabel('h', heightState) }
            ];
        } else if (method === 'three_sides') {
            var sideAState = window.chReadTriangleAreaLengthState(targetHolder, 'side_a', 'unit_side_a');
            var sideBState = window.chReadTriangleAreaLengthState(targetHolder, 'side_b', 'unit_side_b');
            var sideCState = window.chReadTriangleAreaLengthState(targetHolder, 'side_c', 'unit_side_c');
            if (!sideAState || !sideBState || !sideCState) return;

            var sideAValue = sideAState.meters;
            var sideBValue = sideBState.meters;
            var sideCValue = sideCState.meters;
            var projX = ((sideAValue * sideAValue) + (sideCValue * sideCValue) - (sideBValue * sideBValue)) / (2 * sideAValue);
            var projY = Math.sqrt(Math.max(0, (sideCValue * sideCValue) - (projX * projX)));

            rawPoints = [
                [0, 0],
                [sideAValue, 0],
                [projX, -projY]
            ];
            projected = window.chProjectPolygonSvgPoints(rawPoints, 300, 180, 26);

            var aMid = projected.mapPoint([sideAValue / 2, 0]);
            var bMid = projected.mapPoint([(sideAValue + projX) / 2, -projY / 2]);
            var cMid = projected.mapPoint([projX / 2, -projY / 2]);

            labels = [
                { x: aMid[0], y: Math.max(projected.points[0][1], projected.points[1][1]) + 18, anchor: 'middle', color: colorPrimary, text: window.chBuildTriangleAreaSvgLabel('a', sideAState) },
                { x: bMid[0] + 12, y: bMid[1], anchor: 'start', color: colorRose, text: window.chBuildTriangleAreaSvgLabel('b', sideBState) },
                { x: cMid[0] - 12, y: cMid[1], anchor: 'end', color: colorTeal, text: window.chBuildTriangleAreaSvgLabel('c', sideCState) }
            ];
        } else {
            var tsSideAState = window.chReadTriangleAreaLengthState(targetHolder, 'ts_side_a', 'unit_ts_side_a');
            var tsSideBState = window.chReadTriangleAreaLengthState(targetHolder, 'ts_side_b', 'unit_ts_side_b');
            var angleValue = typeof window.chGetCalcValue === 'function'
                ? window.chGetCalcValue('ts_angle')
                : (parseFloat(String((targetHolder.querySelector('#ts_angle') || {}).value || '').replace(',', '.')) || 0);
            if (!tsSideAState || !tsSideBState || !(tsSideAState.meters > 0) || !(tsSideBState.meters > 0) || !(angleValue > 0 && angleValue < 180)) {
                container.innerHTML = window.chBuildPolygonAreaHintSvg('Укажите две стороны больше 0 и угол от 0° до 180°.');
                if (typeof window.chPostProcessSvg === 'function') { try { window.chPostProcessSvg(targetHolder); } catch (e) {} }
                return;
            }

            var angleRad = angleValue * Math.PI / 180;
            rawPoints = [
                [0, 0],
                [tsSideAState.meters, 0],
                [tsSideBState.meters * Math.cos(angleRad), -tsSideBState.meters * Math.sin(angleRad)]
            ];
            projected = window.chProjectPolygonSvgPoints(rawPoints, 300, 180, 26);

            var tsAMid = projected.mapPoint([tsSideAState.meters / 2, 0]);
            var tsBMid = projected.mapPoint([
                (tsSideBState.meters * Math.cos(angleRad)) / 2,
                -(tsSideBState.meters * Math.sin(angleRad)) / 2
            ]);
            var anglePoint = projected.mapPoint([0, 0]);

            labels = [
                { x: tsAMid[0], y: Math.max(projected.points[0][1], projected.points[1][1]) + 18, anchor: 'middle', color: colorPrimary, text: window.chBuildTriangleAreaSvgLabel('a', tsSideAState) },
                { x: tsBMid[0] - 12, y: tsBMid[1], anchor: 'end', color: colorRose, text: window.chBuildTriangleAreaSvgLabel('b', tsSideBState) },
                { x: anglePoint[0] + 16, y: anglePoint[1] - 10, anchor: 'start', color: colorTeal, text: window.chBuildTriangleAreaAngleLabel(angleValue) }
            ];
        }

        if (!projected || !projected.points || projected.points.length < 3) {
            container.innerHTML = window.chBuildPolygonAreaHintSvg('Не удалось построить схему по текущим данным.');
            if (typeof window.chPostProcessSvg === 'function') { try { window.chPostProcessSvg(targetHolder); } catch (e) {} }
            return;
        }

        var polygonMarkup = '<polygon points="' + projected.points.map(function(point) {
            return point[0] + ',' + point[1];
        }).join(' ') + '" fill="var(--primary-light)" stroke="var(--primary)" stroke-width="2.25"></polygon>';

        var vertexDots = projected.points.map(function(point) {
            return '<circle cx="' + point[0] + '" cy="' + point[1] + '" r="2.6" fill="var(--dark)"></circle>';
        }).join('');

        var labelMarkup = labels.map(function(label) {
            return '<text x="' + label.x + '" y="' + label.y + '" text-anchor="' + label.anchor + '" fill="' + label.color + '" font-size="15" font-weight="800">' + escapeHtml(label.text) + '</text>';
        }).join('');

        container.innerHTML = '<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" aria-label="Схема треугольника">'
            + polygonMarkup
            + overlays
            + vertexDots
            + labelMarkup
            + '</svg>';

        if (typeof window.chPostProcessSvg === 'function') { try { window.chPostProcessSvg(targetHolder); } catch (e) {} }
    };

    window.chScheduleGenericAutoCalculate = window.chScheduleGenericAutoCalculate || function(holder, immediate) {
        if (!holder) return;
        if (holder.__chGenericAutoTimer) clearTimeout(holder.__chGenericAutoTimer);

        holder.__chGenericAutoTimer = setTimeout(function() {
            holder.__chGenericAutoTimer = null;
            if (typeof window.calculateResult !== 'function') return;
            try {
                if (typeof window.chSetActiveCalculatorHolder === 'function') window.chSetActiveCalculatorHolder(holder);
                if (typeof window.chSetPendingCalculatorAlertHolder === 'function') window.chSetPendingCalculatorAlertHolder(holder);
                if (typeof window.chSetUniversalResultSource === 'function') window.chSetUniversalResultSource(holder, 'auto');
                window.__chAutoCalculationRunning = true;
                window.calculateResult();
            } catch (e) {
            } finally {
                window.__chAutoCalculationRunning = false;
            }
        }, immediate ? 0 : 220);
    };

    window.chSetActiveCalculatorHolder = window.chSetActiveCalculatorHolder || function(holder) {
        if (!holder || !holder.querySelector) return null;
        window.__chActiveCalculatorHolder = holder;
        return holder;
    };

    window.chGetActiveCalculatorHolder = window.chGetActiveCalculatorHolder || function(root) {
        var activeHolder = window.__chActiveCalculatorHolder;
        if (activeHolder && typeof document.contains === 'function' && document.contains(activeHolder)) return activeHolder;

        var focusedHolder = document.activeElement && document.activeElement.closest
            ? document.activeElement.closest('.custom-calculator-holder')
            : null;
        if (focusedHolder) return focusedHolder;

        var holders = typeof window.chGetCalcHolders === 'function'
            ? window.chGetCalcHolders(root || document)
            : Array.from((root && root.querySelectorAll ? root : document).querySelectorAll('.custom-calculator-holder'));
        return holders[0] || null;
    };

    window.chSetPendingCalculatorAlertHolder = window.chSetPendingCalculatorAlertHolder || function(holder) {
        if (!holder) return null;
        window.__chPendingCalculatorAlertHolder = holder;
        window.__chPendingCalculatorAlertAt = Date.now();
        return holder;
    };

    window.chGetPendingCalculatorAlertHolder = window.chGetPendingCalculatorAlertHolder || function() {
        var holder = window.__chPendingCalculatorAlertHolder;
        var timestamp = parseInt(window.__chPendingCalculatorAlertAt, 10) || 0;
        if (!holder || !timestamp) return null;
        if ((Date.now() - timestamp) > 4000) return null;
        if (typeof document.contains === 'function' && !document.contains(holder)) return null;
        return holder;
    };

    window.chClearPendingCalculatorAlertHolder = window.chClearPendingCalculatorAlertHolder || function(holder) {
        if (holder && window.__chPendingCalculatorAlertHolder && holder !== window.__chPendingCalculatorAlertHolder) return;
        window.__chPendingCalculatorAlertHolder = null;
        window.__chPendingCalculatorAlertAt = 0;
    };

    window.chRememberActiveCalculatorField = window.chRememberActiveCalculatorField || function(field) {
        if (!field || !field.closest) return null;
        var holder = field.closest('.custom-calculator-holder');
        if (!holder) return null;
        holder.__chLastActiveCalculatorField = field;
        window.chSetActiveCalculatorHolder(holder);
        return field;
    };

    window.chGetLastActiveCalculatorField = window.chGetLastActiveCalculatorField || function(holder) {
        var field = holder ? holder.__chLastActiveCalculatorField : null;
        if (!field) return null;
        if (typeof document.contains === 'function' && !document.contains(field)) return null;
        return field;
    };

    window.chIsVisibleCalculatorNode = window.chIsVisibleCalculatorNode || function(node) {
        if (!node) return false;
        if (node.hidden) return false;
        var hiddenGrid = node.closest ? node.closest('.ch-mode-grid') : null;
        if (hiddenGrid && typeof window.getComputedStyle === 'function') {
            var hiddenGridStyle = window.getComputedStyle(hiddenGrid);
            if (hiddenGridStyle && (hiddenGridStyle.display === 'none' || hiddenGridStyle.visibility === 'hidden')) return false;
        }
        if (typeof window.getComputedStyle === 'function') {
            var style = window.getComputedStyle(node);
            if (!style || style.display === 'none' || style.visibility === 'hidden') return false;
        }
        if (typeof node.getClientRects === 'function' && node.getClientRects().length === 0) return false;
        return true;
    };

    window.chClearUniversalFieldErrors = window.chClearUniversalFieldErrors || function(holder) {
        if (!holder || !holder.querySelectorAll) return;
        holder.querySelectorAll('.calc-group[data-ch-universal-field-invalid="true"]').forEach(function(group) {
            group.classList.remove('ch-circle-area-field-invalid');
            group.removeAttribute('data-ch-universal-field-invalid');
        });
        holder.querySelectorAll('[data-ch-universal-field-error="true"]').forEach(function(node) {
            node.remove();
        });
    };

    window.chGetUniversalFieldLabel = window.chGetUniversalFieldLabel || function(input) {
        if (!input || !input.closest) return 'поле';
        var group = input.closest('.calc-group');
        var label = group ? group.querySelector('label') : null;
        return String(label ? label.textContent : 'поле').replace(/\s+/g, ' ').replace(/:$/, '').trim() || 'поле';
    };

    window.chBuildUniversalFieldErrorMessage = window.chBuildUniversalFieldErrorMessage || function(input, validation) {
        var label = window.chGetUniversalFieldLabel(input);
        var errorCode = validation && validation.error ? validation.error : 'invalid';
        var limitValue = validation && validation.limit !== undefined ? validation.limit : null;

        if (errorCode === 'empty') return 'Заполните поле «' + label + '». Можно вводить значения в формате 2.7, 2,7 или 2/7.';
        if (errorCode === 'denominator_zero') return 'В поле «' + label + '» знаменатель дроби не может быть равен 0.';
        if (errorCode === 'negative') return 'Поле «' + label + '» не может быть отрицательным.';
        if (errorCode === 'zero') return 'Поле «' + label + '» должно быть больше 0.';
        if (errorCode === 'min') {
            if (limitValue === 0) return 'Поле «' + label + '» не может быть меньше 0.';
            return 'Поле «' + label + '» должно быть не меньше ' + String(limitValue).replace('.', ',') + '.';
        }
        if (errorCode === 'max') return 'Поле «' + label + '» должно быть не больше ' + String(limitValue).replace('.', ',') + '.';
        return 'В поле «' + label + '» указано некорректное число. Используйте формат 2.7, 2,7 или 2/7.';
    };

    window.chSetUniversalFieldError = window.chSetUniversalFieldError || function(holder, input, message) {
        if (!holder || !input || !input.closest || typeof document.createElement !== 'function') return;
        var group = input.closest('.calc-group');
        if (!group) return;

        window.chClearUniversalFieldErrors(holder);
        group.classList.add('ch-circle-area-field-invalid');
        group.setAttribute('data-ch-universal-field-invalid', 'true');

        var errorNode = document.createElement('div');
        errorNode.className = 'ch-circle-area-field-error';
        errorNode.setAttribute('data-ch-universal-field-error', 'true');
        errorNode.textContent = message || 'Проверьте введенное значение.';
        group.appendChild(errorNode);
    };

    window.chValidateUniversalFlexibleField = window.chValidateUniversalFlexibleField || function(input, showEmpty) {
        if (!input || !input.closest || input.dataset.chFlexibleInput !== 'true') return true;
        var holder = input.closest('.custom-calculator-holder');
        if (!holder || window.chIsCircleAreaCalculator(holder)) return true;

        var rawValue = String(input.value || '').trim();
        if (!rawValue) {
            if (showEmpty) {
                window.chSetUniversalFieldError(holder, input, window.chBuildUniversalFieldErrorMessage(input, { error: 'empty' }));
                return false;
            }
            window.chClearUniversalFieldErrors(holder);
            return true;
        }

        var parsed = typeof window.chParseFlexibleNumericInput === 'function'
            ? window.chParseFlexibleNumericInput(rawValue, { allowNegative: true, allowZero: true })
            : { isValid: true, value: parseFloat(String(rawValue).replace(/,/g, '.')) || 0, error: '' };

        if (!parsed || !parsed.isValid) {
            window.chSetUniversalFieldError(holder, input, window.chBuildUniversalFieldErrorMessage(input, parsed || { error: 'invalid' }));
            return false;
        }

        var minAttr = input.getAttribute('min');
        if (minAttr !== null && minAttr !== '') {
            var minValue = parseFloat(String(minAttr).replace(',', '.'));
            if (isFinite(minValue) && parsed.value < minValue) {
                window.chSetUniversalFieldError(holder, input, window.chBuildUniversalFieldErrorMessage(input, { error: 'min', limit: minValue }));
                return false;
            }
        }

        var maxAttr = input.getAttribute('max');
        if (maxAttr !== null && maxAttr !== '') {
            var maxValue = parseFloat(String(maxAttr).replace(',', '.'));
            if (isFinite(maxValue) && parsed.value > maxValue) {
                window.chSetUniversalFieldError(holder, input, window.chBuildUniversalFieldErrorMessage(input, { error: 'max', limit: maxValue }));
                return false;
            }
        }

        window.chClearUniversalFieldErrors(holder);
        return true;
    };

    window.chValidateUniversalVisibleInputs = window.chValidateUniversalVisibleInputs || function(holder, showEmpty) {
        if (!holder || !holder.querySelectorAll || window.chIsCircleAreaCalculator(holder)) return true;
        if (window.chIsTriangleAreaCalculator(holder)) return window.chSyncTriangleAreaSubmitState(holder);
        var inputs = Array.from(holder.querySelectorAll('.calc-input[data-ch-flexible-input="true"], .calc-input[data-chFlexibleInput="true"]')).filter(function(input) {
            return window.chIsVisibleCalculatorNode(input);
        });

        for (var i = 0; i < inputs.length; i += 1) {
            if (!window.chValidateUniversalFlexibleField(inputs[i], showEmpty)) return false;
        }

        window.chClearUniversalFieldErrors(holder);
        return true;
    };

    window.chFindUniversalFieldByPatterns = window.chFindUniversalFieldByPatterns || function(holder, patterns) {
        if (!holder || !holder.querySelectorAll) return null;
        var normalizedPatterns = (patterns || []).map(function(pattern) { return String(pattern || '').toLowerCase(); });
        var groups = Array.from(holder.querySelectorAll('.calc-group')).filter(function(group) {
            return window.chIsVisibleCalculatorNode(group);
        });
        if (!normalizedPatterns.length || !normalizedPatterns.some(function(pattern) { return !!pattern; })) {
            for (var i = 0; i < groups.length; i += 1) {
                var firstInput = groups[i].querySelector('.calc-input, input, select, textarea');
                if (firstInput) return firstInput;
            }
            return null;
        }

        for (var i = 0; i < groups.length; i += 1) {
            var group = groups[i];
            var input = group.querySelector('.calc-input, input, select, textarea');
            if (!input) continue;
            var label = String((group.querySelector('label') || {}).textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
            var inputId = String(input.id || '').toLowerCase();
            var match = normalizedPatterns.some(function(pattern) {
                return pattern && (label.indexOf(pattern) !== -1 || inputId.indexOf(pattern) !== -1);
            });
            if (match) return input;
        }

        return null;
    };

    window.chNormalizeUniversalCalculationErrorMessage = window.chNormalizeUniversalCalculationErrorMessage || function(message) {
        var text = String(message || '').replace(/\s+/g, ' ').trim();
        var lower = text.toLowerCase();

        if (/диагон/.test(lower) && /сторон/.test(lower)) {
            return 'Диагональ должна быть больше стороны. Иначе прямоугольник с такими размерами невозможен: по теореме Пифагора диагональ всегда длиннее любой стороны.';
        }
        if (/периметр/.test(lower) && /двух длин стороны/.test(lower)) {
            return 'Периметр должен быть больше удвоенной стороны. Иначе вторая сторона получится нулевой или отрицательной, а такой прямоугольник не существует.';
        }
        if (/треугольник/.test(lower) && (/не существует/.test(lower) || /неравенств/.test(lower))) {
            return 'Сумма длин любых двух сторон должна быть больше третьей. Иначе треугольник с такими сторонами не существует.';
        }
        if (/угол/.test(lower) && (/больше 0/.test(lower) || /меньше 180/.test(lower) || /180/.test(lower))) {
            return 'Угол должен быть больше 0° и меньше 180°.';
        }
        return text || 'Проверьте введенные данные.';
    };

    window.chResolveUniversalErrorField = window.chResolveUniversalErrorField || function(holder, message) {
        if (!holder) return null;
        var lower = String(message || '').toLowerCase();
        if (/диагон|diag/.test(lower)) return window.chFindUniversalFieldByPatterns(holder, ['диагон', 'diag']);
        if (/периметр|perim/.test(lower)) return window.chFindUniversalFieldByPatterns(holder, ['периметр', 'perim']);
        if (/радиус|radius/.test(lower)) return window.chFindUniversalFieldByPatterns(holder, ['радиус', 'radius']);
        if (/диаметр|diameter/.test(lower)) return window.chFindUniversalFieldByPatterns(holder, ['диаметр', 'diameter']);
        if (/окружност|circ/.test(lower)) return window.chFindUniversalFieldByPatterns(holder, ['окружност', 'circ']);
        if (/угол|angle/.test(lower)) return window.chFindUniversalFieldByPatterns(holder, ['угол', 'angle']);
        if (/треугольник/.test(lower) && (/не существует/.test(lower) || /неравенств/.test(lower))) {
            var triangleField = window.chGetLastActiveCalculatorField(holder) || window.chFindUniversalFieldByPatterns(holder, ['сторона', 'side']);
            if (triangleField) return triangleField;
        }
        if (/сторон|side|width|height|длина|ширина|высота/.test(lower)) {
            var sideField = window.chFindUniversalFieldByPatterns(holder, ['сторона', 'side', 'ширина', 'длина', 'высота']);
            if (sideField) return sideField;
        }
        return window.chGetLastActiveCalculatorField(holder) || window.chFindUniversalFieldByPatterns(holder, []);
    };

    window.chRenderUniversalCalculationError = window.chRenderUniversalCalculationError || function(holder, message) {
        if (!holder || window.chIsCircleAreaCalculator(holder)) return;
        var targetField = window.chResolveUniversalErrorField(holder, message);
        if (!targetField) return;
        var resultBox = holder.querySelector ? holder.querySelector('#calcResult') : null;
        if (resultBox) {
            resultBox.classList.remove('show-result');
            resultBox.style.display = 'none';
        }
        window.chSetUniversalFieldError(holder, targetField, window.chNormalizeUniversalCalculationErrorMessage(message));
    };

    window.chInstallUniversalAlertInterceptor = window.chInstallUniversalAlertInterceptor || function() {
        if (window.alert && window.alert.__chUniversalCalculatorIntercepted) return true;
        var originalAlert = window.alert;
        if (typeof originalAlert !== 'function') return false;

        var wrappedAlert = function(message) {
            var holder = window.chGetPendingCalculatorAlertHolder() || window.chGetActiveCalculatorHolder(document);
            if (holder && !window.chIsCircleAreaCalculator(holder)) {
                window.chRenderUniversalCalculationError(holder, message);
                return;
            }
            return originalAlert.apply(window, arguments);
        };

        wrappedAlert.__chUniversalCalculatorIntercepted = true;
        wrappedAlert.__chOriginalAlert = originalAlert;
        window.alert = wrappedAlert;
        return true;
    };

    window.chSetUniversalResultSource = window.chSetUniversalResultSource || function(holder, source) {
        if (!holder || !holder.dataset) return;
        holder.dataset.chUniversalResultSource = source === 'auto' ? 'auto' : 'manual';
    };

    window.chGetUniversalResultSource = window.chGetUniversalResultSource || function(holder) {
        if (!holder || !holder.dataset) return 'manual';
        return holder.dataset.chUniversalResultSource === 'auto' ? 'auto' : 'manual';
    };

    window.chMarkUniversalResultUpdated = window.chMarkUniversalResultUpdated || function(holder) {
        if (!holder || !holder.dataset) return;
        holder.dataset.chUniversalResultUpdatedAt = String(Date.now());
    };

    window.chFormatUniversalUpdatedText = window.chFormatUniversalUpdatedText || function(timestamp) {
        if (typeof window.chFormatCircleAreaUpdatedText === 'function') return window.chFormatCircleAreaUpdatedText(timestamp);
        return 'Обновлено только что';
    };

    window.chBuildUniversalResultMetaHtml = window.chBuildUniversalResultMetaHtml || function(holder) {
        if (!holder) return '';
        var isAuto = window.chGetUniversalResultSource(holder) === 'auto';
        var badgeText = isAuto ? 'Авторасчет' : 'Ручной расчет';
        var badgeClass = isAuto ? 'is-auto' : 'is-manual';
        var updatedText = window.chFormatUniversalUpdatedText(holder.dataset ? holder.dataset.chUniversalResultUpdatedAt : '');

        return ''
            + '<div class="ch-circle-area-result-meta" data-ch-universal-result-meta="true">'
            + '<span class="ch-circle-area-auto-note ' + badgeClass + '">' + badgeText + '</span>'
            + '<span class="ch-circle-area-update-time" data-ch-universal-update-time="true">' + updatedText + '</span>'
            + '</div>';
    };

    window.chRefreshUniversalResultMeta = window.chRefreshUniversalResultMeta || function(holder) {
        if (!holder || !holder.querySelector) return;
        var timeNode = holder.querySelector('[data-ch-universal-update-time="true"]');
        if (!timeNode) return;
        timeNode.textContent = window.chFormatUniversalUpdatedText(holder.dataset ? holder.dataset.chUniversalResultUpdatedAt : '');
    };

    window.chEnsureUniversalResultMetaTicker = window.chEnsureUniversalResultMetaTicker || function(holder) {
        if (!holder || holder.__chUniversalMetaTimer) return;
        holder.__chUniversalMetaTimer = window.setInterval(function() {
            window.chRefreshUniversalResultMeta(holder);
        }, 15000);
    };

    window.chSyncUniversalResultVisualState = window.chSyncUniversalResultVisualState || function(holder) {
        if (!holder || !holder.querySelector || window.chIsCircleAreaCalculator(holder)) return;
        var resultBox = holder.querySelector('#calcResult');
        if (!resultBox) return;

        var isAuto = window.chGetUniversalResultSource(holder) === 'auto';
        resultBox.classList.toggle('ch-circle-area-result-auto', isAuto);

        if (isAuto) {
            resultBox.classList.remove('ch-circle-area-result-auto-flash');
            void resultBox.offsetWidth;
            resultBox.classList.add('ch-circle-area-result-auto-flash');
        } else {
            resultBox.classList.remove('ch-circle-area-result-auto-flash');
        }
    };

    window.chInjectUniversalResultMeta = window.chInjectUniversalResultMeta || function(holder) {
        if (!holder || !holder.querySelector || window.chIsCircleAreaCalculator(holder)) return;
        var resultBox = holder.querySelector('#calcResult');
        if (!resultBox || !window.chHolderHasRenderedResult(holder)) return;

        resultBox.querySelectorAll('[data-ch-universal-result-meta="true"]').forEach(function(node) {
            node.remove();
        });
        resultBox.insertAdjacentHTML('afterbegin', window.chBuildUniversalResultMetaHtml(holder));
    };

    window.chGetFormulaColorAlias = window.chGetFormulaColorAlias || function(node) {
        if (!node || !node.classList) return '';
        var classes = Array.from(node.classList).join(' ').toLowerCase();
        if (/(^|\s)(blue|primary|dot-blue|dot-primary|formula-token-blue|formula-token-primary)(\s|$)/.test(classes)) return 'blue';
        if (/(^|\s)(rose|purple|dot-rose|dot-purple|formula-token-rose|formula-token-purple)(\s|$)/.test(classes)) return 'rose';
        if (/(^|\s)(teal|green|dot-teal|dot-green|formula-token-teal|formula-token-green)(\s|$)/.test(classes)) return 'teal';
        if (/(^|\s)(amber|orange|dot-amber|dot-orange|formula-token-amber|formula-token-orange)(\s|$)/.test(classes)) return 'amber';
        return '';
    };

    window.chNormalizeFormulaLegendText = window.chNormalizeFormulaLegendText || function(text) {
        return String(text || '')
            .replace(/\s+/g, ' ')
            .replace(/\s*([,;])\s*/g, '$1 ')
            .replace(/\s*—\s*/g, ' — ')
            .replace(/^[,;\s]+/, '')
            .replace(/[,;\s]+$/, '')
            .trim();
    };

    window.chNormalizeUniversalFormulaMarkup = window.chNormalizeUniversalFormulaMarkup || function(root) {
        var scope = root && root.querySelectorAll ? root : document;
        var legends = Array.from(scope.querySelectorAll('.formula-legend')).filter(function(legend) {
            if (!legend) return false;
            if (legend.dataset && legend.dataset.chFormulaLegendNormalized === 'true') return false;
            if (!legend.querySelector) return false;
            return !legend.querySelector('.legend-item') || Array.from(legend.querySelectorAll('.dot')).some(function(dot) {
                return !!String(dot.textContent || '').replace(/\s+/g, '').trim();
            });
        });

        legends.forEach(function(legend) {
            if (!legend || !legend.childNodes || typeof document.createDocumentFragment !== 'function') return;
            var nodes = Array.from(legend.childNodes);
            var fragment = document.createDocumentFragment();
            var appendLooseText = function(text) {
                var normalized = window.chNormalizeFormulaLegendText(text);
                if (!normalized) return;
                var span = document.createElement('span');
                span.textContent = normalized;
                fragment.appendChild(span);
            };

            for (var i = 0; i < nodes.length; i += 1) {
                var node = nodes[i];
                if (!node) continue;
                if (node.nodeType === 1 && node.classList && node.classList.contains('legend-item')) {
                    fragment.appendChild(node.cloneNode(true));
                    continue;
                }

                var color = node.nodeType === 1 ? window.chGetFormulaColorAlias(node) : '';
                if (!color) {
                    appendLooseText(node.textContent || '');
                    continue;
                }

                var textParts = [];
                var ownText = window.chNormalizeFormulaLegendText(node.textContent || '');
                if (ownText) textParts.push(ownText);

                while ((i + 1) < nodes.length) {
                    var nextNode = nodes[i + 1];
                    if (nextNode && nextNode.nodeType === 1 && nextNode.classList && nextNode.classList.contains('legend-item')) break;
                    if (nextNode && nextNode.nodeType === 1 && window.chGetFormulaColorAlias(nextNode)) break;
                    i += 1;
                    var nextText = window.chNormalizeFormulaLegendText(nextNode && nextNode.textContent ? nextNode.textContent : '');
                    if (nextText) textParts.push(nextText);
                }

                var itemText = window.chNormalizeFormulaLegendText(textParts.join(' '));
                if (!itemText) continue;

                var item = document.createElement('span');
                item.className = 'legend-item';
                var dot = document.createElement('span');
                dot.className = 'dot ' + color;
                dot.setAttribute('aria-hidden', 'true');
                var label = document.createElement('span');
                label.textContent = itemText;
                item.appendChild(dot);
                item.appendChild(label);
                fragment.appendChild(item);
            }

            if (fragment.childNodes.length) {
                legend.innerHTML = '';
                legend.appendChild(fragment);
            }
            if (legend.dataset) legend.dataset.chFormulaLegendNormalized = 'true';
        });
    };

    window.chInstallUniversalAutoCalcPreset = window.chInstallUniversalAutoCalcPreset || function(root) {
        var holders = typeof window.chGetCalcHolders === 'function'
            ? window.chGetCalcHolders(root || document)
            : Array.from((root && root.querySelectorAll ? root : document).querySelectorAll('.custom-calculator-holder'));

        window.chInstallUniversalAlertInterceptor();

        holders.forEach(function(holder) {
            if (!holder || !holder.querySelector) return;
            var resultBox = holder.querySelector('#calcResult');
            if (resultBox) {
                resultBox.setAttribute('role', 'status');
                resultBox.setAttribute('aria-live', 'polite');
                resultBox.setAttribute('aria-atomic', 'true');
            }
            window.chEnsureUniversalResultMetaTicker(holder);
            window.chSyncUniversalResultVisualState(holder);
        });

        window.chWrapFunctionOnce('calculateResult', '__chUniversalAutoMetaWrapped', function(original) {
            return function() {
                var activeHolder = window.chGetActiveCalculatorHolder(document);
                if (activeHolder) window.chSetActiveCalculatorHolder(activeHolder);
                if (activeHolder && !window.chIsCircleAreaCalculator(activeHolder) && !window.chValidateUniversalVisibleInputs(activeHolder, true)) {
                    return null;
                }

                var resultBox = activeHolder && activeHolder.querySelector ? activeHolder.querySelector('#calcResult') : null;
                var beforeHtml = resultBox ? String(resultBox.innerHTML || '') : '';
                var runtimeErrorMessage = '';
                var result = null;

                try {
                    if (activeHolder) window.chSetPendingCalculatorAlertHolder(activeHolder);
                    result = original.apply(this, arguments);
                } catch (err) {
                    runtimeErrorMessage = String((err && err.message) || err || '').replace(/\s+/g, ' ').trim();
                    if (activeHolder) window.chRenderUniversalCalculationError(activeHolder, runtimeErrorMessage);
                } finally {
                    if (activeHolder) window.chClearPendingCalculatorAlertHolder(activeHolder);
                }

                var targetHolder = window.chGetActiveCalculatorHolder(document);
                if (!targetHolder || window.chIsCircleAreaCalculator(targetHolder)) return result;
                if ((targetHolder.querySelector && targetHolder.querySelector('[data-ch-universal-field-error="true"]')) || runtimeErrorMessage) {
                    window.chSyncUniversalResultVisualState(targetHolder);
                    return result;
                }

                var targetResultBox = targetHolder.querySelector ? targetHolder.querySelector('#calcResult') : null;
                if (!targetResultBox) return result;

                var source = window.__chAutoCalculationRunning ? 'auto' : window.chGetUniversalResultSource(targetHolder);
                window.chSetUniversalResultSource(targetHolder, source);

                var afterHtml = String(targetResultBox.innerHTML || '');
                if (!afterHtml && !beforeHtml) {
                    window.chSyncUniversalResultVisualState(targetHolder);
                    return result;
                }
                if (!window.chHolderHasRenderedResult(targetHolder)) {
                    window.chSyncUniversalResultVisualState(targetHolder);
                    return result;
                }

                window.chMarkUniversalResultUpdated(targetHolder);
                window.chInjectUniversalResultMeta(targetHolder);
                window.chRefreshUniversalResultMeta(targetHolder);
                window.chEnsureUniversalResultMetaTicker(targetHolder);
                window.chSyncUniversalResultVisualState(targetHolder);
                return result;
            };
        });

        return holders.length > 0;
    };

    function installPresets(root) {
        window.chInstallUniversalAutoCalcPreset(root || document);
        var installed = false;
        if (window.chInstallCircleAreaPreset(root || document)) installed = true;
        if (window.chInstallPolygonAreaPreset(root || document)) installed = true;
        if (window.chInstallRectangleAreaPreset(root || document)) installed = true;
        if (window.chInstallTriangleAreaPreset(root || document)) installed = true;
        window.chNormalizeUniversalFormulaMarkup(root || document);
        if (typeof window.updateDrawing === 'function') { try { window.updateDrawing(); } catch (e) {} }
    }

    document.addEventListener('click', function(e) {
        if (!e.target || !e.target.closest) return;
        var button = e.target.closest('.calc-btn-group .calc-btn-primary, .calc-btn-group .calc-btn');
        if (!button) return;
        var holder = button.closest('.custom-calculator-holder');
        if (!holder) return;

        window.chSetActiveCalculatorHolder(holder);
        window.chSetPendingCalculatorAlertHolder(holder);
        if (!window.chIsCircleAreaCalculator(holder)) {
            window.chSetUniversalResultSource(holder, 'manual');
            window.chSyncUniversalResultVisualState(holder);
        }
    }, true);

    document.addEventListener('input', function(e) {
        if (!e.target || !e.target.closest) return;
        var holder = e.target.closest('.custom-calculator-holder');
        if (!holder) return;
        window.chRememberActiveCalculatorField(e.target);
        if (e.target.classList && e.target.classList.contains('calc-input') && e.target.dataset.chFlexibleInput === 'true') {
            window.chValidateUniversalFlexibleField(e.target, false);
        }
    }, true);

    document.addEventListener('change', function(e) {
        if (!e.target || !e.target.closest) return;
        var holder = e.target.closest('.custom-calculator-holder');
        if (!holder) return;
        window.chRememberActiveCalculatorField(e.target);
        if (e.target.classList && e.target.classList.contains('calc-input') && e.target.dataset.chFlexibleInput === 'true') {
            window.chValidateUniversalFlexibleField(e.target, false);
        }
    }, true);

    document.addEventListener('input', function(e) {
        if (!e.target || !e.target.closest) return;
        var holder = e.target.closest('.custom-calculator-holder');
        if (!holder || !window.chIsCircleAreaCalculator(holder)) return;
        var id = String(e.target.id || '').trim();
        if (!/^(radius|diameter|circ)$/i.test(id)) return;

        window.chSetActiveCalculatorHolder(holder);
        window.chMarkCircleAreaTouched(holder);
        var isValid = window.chSyncCircleAreaSubmitState(holder, true);
        if (typeof window.updateDrawing === 'function') { try { window.updateDrawing(); } catch (err) {} }
        if (!isValid) {
            window.chHideCircleAreaResult(holder);
            return;
        }
        window.chScheduleCircleAreaAutoCalculate(holder, false);
    }, true);

    document.addEventListener('change', function(e) {
        if (!e.target || !e.target.closest) return;
        var holder = e.target.closest('.custom-calculator-holder');
        if (!holder || !window.chIsCircleAreaCalculator(holder)) return;

        var id = String(e.target.id || '').trim();
        var isLengthUnitSelect = /_unit$/i.test(id);
        var isValueField = /^(radius|diameter|circ)$/i.test(id);
        var isResultUnitSelect = id === 'chGlobalResultUnit';
        var isPiSelect = id === 'chPiPrecision';
        var isMethodSelect = id === 'calcMethod';
        var isRoundingSelect = id === 'chGlobalRounding';
        if (!isLengthUnitSelect && !isValueField && !isResultUnitSelect && !isPiSelect && !isMethodSelect && !isRoundingSelect) return;

        window.chSetActiveCalculatorHolder(holder);
        window.chMarkCircleAreaTouched(holder);
        if (holder.dataset) {
            if (isLengthUnitSelect || isMethodSelect) holder.dataset.chCircleAreaGraphUnitSource = 'input';
            if (isResultUnitSelect) holder.dataset.chCircleAreaGraphUnitSource = 'result';
        }
        window.chSaveCircleAreaPrefs(holder);
        var isValid = window.chSyncCircleAreaSubmitState(holder, true);
        if (typeof window.updateDrawing === 'function') { try { window.updateDrawing(); } catch (err) {} }
        if (!isValid) {
            window.chHideCircleAreaResult(holder);
            return;
        }
        window.chScheduleCircleAreaAutoCalculate(holder, true);
    });

    document.addEventListener('input', function(e) {
        if (!e.target || !e.target.closest) return;
        var holder = e.target.closest('.custom-calculator-holder');
        if (!holder || !window.chIsTriangleAreaCalculator(holder)) return;
        var id = String(e.target.id || '').trim();
        if (!/^(base_a|height_h|side_a|side_b|side_c|ts_side_a|ts_side_b|ts_angle)$/i.test(id)) return;
        window.chSetActiveCalculatorHolder(holder);
        var isValid = window.chSyncTriangleAreaSubmitState(holder);
        if (!isValid) return;
        if (typeof window.updateDrawing === 'function') { try { window.updateDrawing(); } catch (err) {} }
        window.chScheduleGenericAutoCalculate(holder, false);
    }, true);

    document.addEventListener('change', function(e) {
        if (!e.target || !e.target.closest) return;
        var holder = e.target.closest('.custom-calculator-holder');
        if (!holder || !window.chIsTriangleAreaCalculator(holder)) return;
        var id = String(e.target.id || '').trim();
        if (!/^(calcMethod|unit_base_a|unit_height_h|unit_side_a|unit_side_b|unit_side_c|unit_ts_side_a|unit_ts_side_b|chGlobalResultUnit|chGlobalRounding|base_a|height_h|side_a|side_b|side_c|ts_side_a|ts_side_b|ts_angle)$/i.test(id)) return;
        window.chSetActiveCalculatorHolder(holder);
        var isValid = window.chSyncTriangleAreaSubmitState(holder);
        if (!isValid) return;
        if (typeof window.updateDrawing === 'function') { try { window.updateDrawing(); } catch (err) {} }
        window.chScheduleGenericAutoCalculate(holder, true);
    }, true);

    document.addEventListener('input', function(e) {
        if (!e.target || !e.target.closest) return;
        var holder = e.target.closest('.custom-calculator-holder');
        if (!holder || !window.chIsRectangleAreaCalculator(holder)) return;
        var id = String(e.target.id || '').trim();
        if (!/^(sideA_m1|sideB_m1|sideA_m2|diagD_m2|sideA_m3|perimP_m3)$/i.test(id)) return;

        window.chSetActiveCalculatorHolder(holder);
        window.chSyncRectangleAreaSubmitState(holder);
        if (typeof window.updateDrawing === 'function') { try { window.updateDrawing(); } catch (err) {} }
        window.chScheduleRectangleAreaAutoCalculate(holder, false);
    }, true);

    document.addEventListener('change', function(e) {
        if (!e.target || !e.target.closest) return;
        var holder = e.target.closest('.custom-calculator-holder');
        if (!holder || !window.chIsRectangleAreaCalculator(holder)) return;

        var id = String(e.target.id || '').trim();
        if (!/^(calcMethod|unitA_m1|unitB_m1|unitA_m2|unitD_m2|unitA_m3|unitP_m3|chGlobalResultUnit|chGlobalRounding)$/i.test(id)) return;

        window.chSetActiveCalculatorHolder(holder);
        window.chSyncRectangleAreaSubmitState(holder);
        if (typeof window.updateDrawing === 'function') { try { window.updateDrawing(); } catch (err) {} }
        window.chScheduleRectangleAreaAutoCalculate(holder, true);
    });

    document.addEventListener('input', function(e) {
        if (!e.target || !e.target.closest) return;
        var holder = e.target.closest('.custom-calculator-holder');
        if (!holder || window.chIsCircleAreaCalculator(holder) || window.chIsRectangleAreaCalculator(holder) || window.chIsTriangleAreaCalculator(holder)) return;
        if (!/^(input|textarea)$/i.test(String(e.target.tagName || ''))) return;

        window.chSetActiveCalculatorHolder(holder);
        if (typeof window.updateDrawing === 'function') { try { window.updateDrawing(); } catch (err) {} }
        window.chScheduleGenericAutoCalculate(holder, false);
    }, true);

    document.addEventListener('change', function(e) {
        if (!e.target || !e.target.closest) return;
        var holder = e.target.closest('.custom-calculator-holder');
        if (!holder || window.chIsCircleAreaCalculator(holder) || window.chIsRectangleAreaCalculator(holder) || window.chIsTriangleAreaCalculator(holder)) return;
        if (!/^(input|select|textarea)$/i.test(String(e.target.tagName || ''))) return;

        window.chSetActiveCalculatorHolder(holder);
        if (typeof window.updateDrawing === 'function') { try { window.updateDrawing(); } catch (err) {} }
        window.chScheduleGenericAutoCalculate(holder, true);
    });

    document.addEventListener('DOMContentLoaded', function() { installPresets(document); });
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(function() { installPresets(document); }, 0);
    }
}
