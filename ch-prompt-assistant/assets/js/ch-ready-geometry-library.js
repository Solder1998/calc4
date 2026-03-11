(function() {
    if (typeof window === 'undefined') return;

    var skippedNames = {
        '🏛️ Объём — все формулы': true,
        '🏛️ Площадь — все формулы': true,
        '🏛️ Геометрия — все': true
    };

    var lengthUnitOptions = [
        { value: 'mm', label: 'мм' },
        { value: 'cm', label: 'см' },
        { value: 'dm', label: 'дм' },
        { value: 'm', label: 'м' },
        { value: 'km', label: 'км' },
        { value: 'in', label: 'in' },
        { value: 'ft', label: 'ft' },
        { value: 'yd', label: 'yd' },
        { value: 'mi', label: 'mi' }
    ];

    var areaUnitOptions = [
        { value: 'mm2', label: 'мм²' },
        { value: 'cm2', label: 'см²' },
        { value: 'dm2', label: 'дм²' },
        { value: 'm2', label: 'м²' },
        { value: 'km2', label: 'км²' },
        { value: 'in2', label: 'in²' },
        { value: 'ft2', label: 'ft²' },
        { value: 'yd2', label: 'yd²' },
        { value: 'mi2', label: 'mi²' }
    ];

    var volumeUnitOptions = [
        { value: 'mm3', label: 'мм³' },
        { value: 'cm3', label: 'см³' },
        { value: 'dm3', label: 'дм³' },
        { value: 'm3', label: 'м³' },
        { value: 'in3', label: 'in³' },
        { value: 'ft3', label: 'ft³' },
        { value: 'yd3', label: 'yd³' },
        { value: 'l', label: 'л' },
        { value: 'ml', label: 'мл' }
    ];

    var roundingOptions = [
        { value: '0', label: 'До целого' },
        { value: '1', label: '1 знак' },
        { value: '2', label: '2 знака' },
        { value: '3', label: '3 знака' },
        { value: '4', label: '4 знака' }
    ];

    var piPrecisionOptions = [
        { value: 'full', label: 'Точное значение Π (по умолчанию)' },
        { value: '2', label: 'Приближенно: 3,14' },
        { value: '4', label: 'Приближенно: 3,1416' },
        { value: '6', label: 'Приближенно: 3,141593' },
        { value: '8', label: 'Приближенно: 3,14159265' }
    ];

    function getNumeralSystemName(base) {
        return {
            2: 'двоичная',
            3: 'троичная',
            4: 'четверичная',
            8: 'восьмеричная',
            10: 'десятичная',
            16: 'шестнадцатеричная'
        }[base] || '';
    }

    function buildNumeralSystemOptions() {
        var options = [];
        for (var base = 2; base <= 36; base++) {
            var name = getNumeralSystemName(base);
            options.push({
                value: String(base),
                label: name ? (base + ' (' + name + ')') : String(base)
            });
        }
        return options;
    }

    var numeralSystemOptions = buildNumeralSystemOptions();

    var programmerOperationOptions = [
        { value: '+', label: 'Сложение +' },
        { value: '-', label: 'Вычитание -' },
        { value: '*', label: 'Умножение ×' },
        { value: '/', label: 'Деление /' }
    ];

    var programmerLetterCaseOptions = [
        { value: 'upper', label: 'A-Z' },
        { value: 'lower', label: 'a-z' }
    ];

    var programmerQuickSetOptions = [
        { value: 'classic', label: '2 / 8 / 10 / 16' },
        { value: 'extended', label: '2 / 3 / 8 / 10 / 16' }
    ];

    var lengthFactorsMap = {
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

    var areaFactorsMap = {
        mm2: 0.000001,
        cm2: 0.0001,
        dm2: 0.01,
        m2: 1,
        km2: 1000000,
        in2: 0.00064516,
        ft2: 0.09290304,
        yd2: 0.83612736,
        mi2: 2589988.110336
    };

    var volumeFactorsMap = {
        mm3: 0.000000001,
        cm3: 0.000001,
        dm3: 0.001,
        m3: 1,
        in3: 0.000016387064,
        ft3: 0.028316846592,
        yd3: 0.764554857984,
        l: 0.001,
        ml: 0.000001
    };

    function slugify(value) {
        return String(value || '')
            .toLowerCase()
            .replace(/[^a-zа-яё0-9]+/gi, '-')
            .replace(/^-+|-+$/g, '')
            .replace(/-+/g, '-');
    }

    function escapeHtml(value) {
        return String(value === null || value === undefined ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function getOptionLabel(options, value, fallback) {
        var match = (options || []).find(function(option) {
            return String(option.value) === String(value);
        });
        return match ? match.label : (fallback || '');
    }

    function areaCodeFromLengthUnit(unit) {
        return {
            mm: 'mm2',
            cm: 'cm2',
            dm: 'dm2',
            m: 'm2',
            km: 'km2',
            in: 'in2',
            ft: 'ft2',
            yd: 'yd2',
            mi: 'mi2'
        }[unit] || 'm2';
    }

    function replacePiInExpression(expression) {
        return String(expression || '').replace(/Math\.PI/g, 'PI');
    }

    function expressionUsesPi(expression) {
        return /Math\.PI/.test(String(expression || ''));
    }

    function formatNumber(value, digits) {
        var num = Number(value);
        if (!isFinite(num)) return '0';
        var fixed = num.toFixed(typeof digits === 'number' ? digits : 2)
            .replace(/\.0+$/, '')
            .replace(/(\.\d*?[1-9])0+$/, '$1');
        return fixed.replace('.', ',');
    }

    function formatInputNumber(value, digits) {
        var num = Number(value);
        if (!isFinite(num)) return '0';
        return num.toFixed(typeof digits === 'number' ? digits : 2)
            .replace(/\.0+$/, '')
            .replace(/(\.\d*?[1-9])0+$/, '$1');
    }

    function formatMeasure(value, unitLabel, digits) {
        var label = String(unitLabel || '').trim();
        return formatNumber(value, digits) + (label ? ' ' + label : '');
    }

    function triangleHeronArea(a, b, c) {
        var semiPerimeter = (a + b + c) / 2;
        return Math.sqrt(Math.max(semiPerimeter * (semiPerimeter - a) * (semiPerimeter - b) * (semiPerimeter - c), 0));
    }

    function rightTriangleMissingLeg(leg, hypotenuse) {
        return hypotenuse > leg ? Math.sqrt(Math.max((hypotenuse * hypotenuse) - (leg * leg), 0)) : 0;
    }

    function trapezoidHeightBySides(a, b, c, d) {
        var delta = Math.abs(a - b);
        if (!(delta > 0)) return 0;
        var x = ((delta * delta) + (c * c) - (d * d)) / (2 * delta);
        return Math.sqrt(Math.max((c * c) - (x * x), 0));
    }

    function regularPolygonArea(n, a) {
        if (!(n >= 3) || !(a > 0)) return 0;
        return (n * a * a) / (4 * Math.tan(Math.PI / n));
    }

    function buildExample(topic, title, rows, totalLabel, totalValue, desc) {
        return {
            topic: topic,
            title: title,
            rows: rows,
            total_label: totalLabel,
            total_value: totalValue,
            desc: desc
        };
    }

    function buildGenericSeoExamples(item) {
        return [
            buildExample(
                'ДАЧНЫЙ УЧАСТОК',
                item.n + ' для хозяйственной задачи',
                [
                    { label: 'Размер 1', value: '1,8 м' },
                    { label: 'Размер 2', value: '2,4 м' }
                ],
                'Итог',
                'Расчёт по введённым размерам',
                'Гипотетический пример для раскроя материала, проверки площади или подбора объёма перед покупкой.'
            ),
            buildExample(
                'МАСТЕРСКАЯ',
                item.n + ' перед закупкой',
                [
                    { label: 'Размер 1', value: '0,75 м' },
                    { label: 'Размер 2', value: '1,2 м' }
                ],
                'Итог',
                'Готовый ответ в выбранной единице',
                'Такой сценарий подходит для бытовой прикидки: бак, воздуховод, обшивка, раскрой или геометрическая проверка.'
            ),
            buildExample(
                'УЧЕБНАЯ ПРОВЕРКА',
                item.n + ' по условию задачи',
                [
                    { label: 'Размер 1', value: '3 м' },
                    { label: 'Размер 2', value: '1,5 м' }
                ],
                'Итог',
                'Числовой результат по формуле страницы',
                'Подходит как для бытовых расчётов, так и для быстрой проверки ответа без ручных промежуточных вычислений.'
            )
        ];
    }

    function buildOptions(options, selectedValue) {
        return (options || []).map(function(option) {
            var selected = String(option.value) === String(selectedValue) ? ' selected' : '';
            return '<option value="' + escapeHtml(option.value) + '"' + selected + '>' + escapeHtml(option.label) + '</option>';
        }).join('');
    }

    function buildInput(id, placeholder) {
        var value = String(placeholder || '0');
        return '<input type="number" id="' + escapeHtml(id) + '" class="calc-input" inputmode="decimal" min="0" step="any" value="' + escapeHtml(value) + '" placeholder="' + escapeHtml(value) + '">';
    }

    function buildTextInput(id, value, placeholder) {
        return '<input type="text" id="' + escapeHtml(id) + '" class="calc-input" value="' + escapeHtml(value || '') + '" placeholder="' + escapeHtml(placeholder || '') + '" autocomplete="off" autocapitalize="characters" spellcheck="false">';
    }

    function buildTextarea(id, placeholder) {
        return '<textarea id="' + escapeHtml(id) + '" class="calc-input" rows="4" placeholder="' + escapeHtml(placeholder || '') + '"></textarea>';
    }

    function buildSelect(id, options, selectedValue, extraClass) {
        var className = extraClass ? 'calc-select ' + extraClass : 'calc-select';
        return '<select id="' + escapeHtml(id) + '" class="' + escapeHtml(className) + '">' + buildOptions(options, selectedValue) + '</select>';
    }

    function buildGroup(label, innerHtml, extraClass) {
        var className = extraClass ? 'calc-group ' + extraClass : 'calc-group';
        return '<div class="' + escapeHtml(className) + '"><label>' + escapeHtml(label) + '</label>' + innerHtml + '</div>';
    }

    function buildUnitInputGroup(label, inputId, unitId, selectedUnit, placeholder) {
        return buildGroup(label, '<div class="calc-row">' + buildInput(inputId, placeholder) + buildSelect(unitId, lengthUnitOptions, selectedUnit || 'm') + '</div>');
    }

    function buildAreaInputGroup(label, inputId, unitId, selectedUnit, placeholder) {
        return buildGroup(label, '<div class="calc-row">' + buildInput(inputId, placeholder) + buildSelect(unitId, areaUnitOptions, selectedUnit || 'm2') + '</div>');
    }

    function buildVolumeInputGroup(label, inputId, unitId, selectedUnit, placeholder) {
        return buildGroup(label, '<div class="calc-row">' + buildInput(inputId, placeholder) + buildSelect(unitId, volumeUnitOptions, selectedUnit || 'm3') + '</div>');
    }

    function buildSimpleInputGroup(label, inputId, placeholder) {
        return buildGroup(label, buildInput(inputId, placeholder));
    }

    function buildTextInputGroup(label, inputId, value, placeholder) {
        return buildGroup(label, buildTextInput(inputId, value, placeholder));
    }

    function buildMethodSelect(options) {
        return buildGroup('Способ расчёта', buildSelect('calcMethod', options, options[0] && options[0].value));
    }

    function buildMethodGrids(grids) {
        return (grids || []).map(function(grid, index) {
            var display = index === 0 ? 'grid' : 'none';
            return '<div class="calc-grid ch-mode-grid" id="' + escapeHtml(grid.id) + '" style="display:' + display + ';grid-template-columns:minmax(0,1fr);gap:0;">' + grid.html + '</div>';
        }).join('');
    }

    function buildResultUnitGroup(label, options, selectedValue, extraClass) {
        return buildGroup(label, buildSelect('chGlobalResultUnit', options, selectedValue, extraClass || 'ch-unit-select-group'));
    }

    function buildRoundingGroup(selectedValue) {
        return buildGroup('Округление', buildSelect('chGlobalRounding', roundingOptions, selectedValue || '2'));
    }

    function buildPiConstantGroup(selectedValue) {
        return buildGroup('Число П', buildSelect('chPiPrecision', piPrecisionOptions, selectedValue || 'full', 'ch-unit-select-group'));
    }

    function buildLayout(inputHtml, settingsHtml) {
        return ''
            + '<div class="calc-grid ch-circle-area-layout">'
            + '<section class="ch-circle-area-section ch-circle-area-section-input">'
            + '<div class="ch-circle-area-section-title">Ввод данных</div>'
            + '<div class="calc-grid ch-circle-area-panel-grid">' + inputHtml + '</div>'
            + '</section>'
            + '<section class="ch-circle-area-section ch-circle-area-section-settings">'
            + '<div class="ch-circle-area-section-title">Настройка результата</div>'
            + '<div class="calc-grid ch-circle-area-panel-grid">' + settingsHtml + '</div>'
            + '</section>'
            + '</div>';
    }

    function legendItem(dotClass, colorVar, token, description) {
        return '<span class="legend-item"><span class="dot ' + escapeHtml(dotClass) + '"></span><span style="color:' + escapeHtml(colorVar) + '">' + escapeHtml(token) + '</span> — ' + escapeHtml(description) + '</span>';
    }

    function formulaBlock(title, legendHtml, formulaHtml, noteHtml) {
        var header = legendHtml ? '<div class="formula-header"><div class="formula-legend">' + legendHtml + '</div></div>' : '';
        var note = noteHtml ? '<div class="formula-note">' + noteHtml + '</div>' : '';
        return ''
            + '<div class="formula-title">' + escapeHtml(title) + '</div>'
            + '<div class="ch-formula-block">'
            + header
            + '<div class="formula-body">' + formulaHtml + '</div>'
            + note
            + '</div>';
    }

    function buildGuideSteps(steps) {
        return (steps || []).map(function(step) {
            return {
                title: step.title,
                text: step.text
            };
        });
    }

    function hasPlaceholderExamples(examples) {
        if (!Array.isArray(examples) || !examples.length) return true;
        return examples.some(function(example) {
            if (!example) return true;
            var totalValue = String(example.total_value || '').trim().toLowerCase();
            var desc = String(example.desc || '').trim().toLowerCase();
            var rows = Array.isArray(example.rows) ? example.rows : [];
            var hasPlaceholderRow = rows.some(function(row) {
                return String(row && row.value ? row.value : '').trim().toLowerCase() === 'пример';
            });
            return hasPlaceholderRow
                || totalValue === 'пример'
                || /демонстрация типового применения/i.test(desc)
                || /исходные данные/i.test(totalValue)
                || /что получите/i.test(totalValue)
                || /можно выбрать подходящую/i.test(totalValue)
                || /настройте округление/i.test(desc);
        });
    }

    function normalizeSeoPayload(seoPayload, item) {
        var payload = seoPayload || buildPlaceholderSeo(item);
        if (hasPlaceholderExamples(payload.examples)) {
            payload.examples = buildGenericSeoExamples(item);
        }
        return payload;
    }

    function buildPage(item, payload, seoPayload, metaDesc) {
        return {
            id: slugify(item.n),
            name: item.n,
            query: item.q,
            freq: item.freq,
            source_item: item,
            title: 'Калькулятор: ' + item.n + ' онлайн',
            h1: 'Калькулятор: ' + item.n + ' (онлайн)',
            meta_desc: metaDesc,
            calculator_payload: payload,
            seo_payload: normalizeSeoPayload(seoPayload, item)
        };
    }

    function buildPlaceholderSeo(item) {
        return {
            accordion_summary: 'Подробнее о расчёте',
            h2_title: item.n + ': расчёт и пояснения',
            intro_paragraphs: [
                'Калькулятор «' + item.n + '» помогает быстро выполнить расчёт по заданным параметрам.',
                'Введите исходные данные, проверьте единицы измерения и получите результат без ручного пересчёта.'
            ],
            features: {
                left_title: 'Что умеет калькулятор',
                left_items: ['поддержка нескольких сценариев ввода', 'автоматический перевод единиц', 'быстрый вывод готового результата'],
                right_title: 'Преимущества',
                right_items: ['формулы без ручной подстановки', 'понятный вывод результата', 'проверка исходных данных']
            },
            use_cases_title: 'Где это пригодится',
            use_cases: [
                { icon: '📐', title: 'Геометрия', desc: 'Быстрый расчёт по стандартной формуле без ручных промежуточных действий.' },
                { icon: '🏗️', title: 'Практика', desc: 'Проверка размеров и расчётов перед монтажом, раскроем или проектированием.' },
                { icon: '🎓', title: 'Учёба', desc: 'Наглядная подстановка данных в формулу и проверка ответа.' }
            ],
            examples_title: 'Примеры расчётов',
            examples: [
                { topic: 'ПРИМЕР 1', title: item.n, rows: [{ label: 'Данные', value: 'пример' }], total_label: 'Результат', total_value: 'пример', desc: 'Демонстрация типового применения калькулятора.' },
                { topic: 'ПРИМЕР 2', title: item.n, rows: [{ label: 'Данные', value: 'пример' }], total_label: 'Результат', total_value: 'пример', desc: 'Калькулятор одинаково работает с разными единицами измерения.' },
                { topic: 'ПРИМЕР 3', title: item.n, rows: [{ label: 'Данные', value: 'пример' }], total_label: 'Результат', total_value: 'пример', desc: 'Результат можно округлить под нужную точность.' }
            ],
            faq_title: 'Частые вопросы',
            faq: [
                { q: 'Какая формула используется?', a: 'Калькулятор применяет стандартную формулу, показанную на вкладке с формулами.' },
                { q: 'Можно ли вводить разные единицы?', a: 'Да. Калькулятор переводит каждое поле в базовую единицу перед расчётом.' },
                { q: 'Почему появляется ошибка?', a: 'Ошибка означает, что введённые значения меньше либо равны нулю или не подходят под выбранный метод.' },
                { q: 'Как влияет округление?', a: 'Округление меняет только отображение результата, а не саму формулу.' },
                { q: 'Подходит ли расчёт для практики?', a: 'Да, как быстрый инструмент проверки и подстановки формулы.' }
            ],
            conclusion_title: 'Быстрый расчёт без ручных ошибок',
            conclusion_text: 'Используйте калькулятор, чтобы быстро проверить формулу, конвертировать единицы и получить готовый ответ.'
        };
    }

    function buildNotImplementedPage(item) {
        return buildPage(
            item,
            {
                svg_mode: 'hidden',
                button_text: 'Рассчитать',
                calc_body: buildLayout(buildGroup('Параметры', '<div>Готовая страница для этого калькулятора ещё не собрана.</div>'), buildRoundingGroup('2')),
                formula_html: formulaBlock('Формулы', '', 'Страница находится в подготовке.', ''),
                guide_steps: buildGuideSteps([{ title: 'Подготовка', text: 'Эта карточка временно не готова для импорта.' }]),
                calc_js: '(function(){window.calculateResult=function(){var box=document.getElementById("calcResult");if(box){box.innerHTML="Страница ещё не подготовлена.";}};})();'
            },
            buildPlaceholderSeo(item),
            'Страница ещё не подготовлена.'
        );
    }

    function sharedJsPrelude() {
        return `
function getHolder(){
 if(typeof window.chGetActiveCalculatorHolder==="function"){
  var active=window.chGetActiveCalculatorHolder(document);
  if(active&&active.querySelector){return active;}
 }
 return document;
}
function q(id){
 var holder=getHolder();
 return holder.querySelector?holder.querySelector('#'+id):document.getElementById(id);
}
function num(id){
 if(typeof window.chGetCalcValue==="function"){return window.chGetCalcValue(id);}
 var node=q(id);
 return parseFloat(String((node&&node.value)||'').replace(',', '.'))||0;
}
function val(id,fallback){
 var node=q(id);
 return node?String(node.value||fallback||'').trim():String(fallback||'');
}
function txt(id,fallback){
 var node=q(id);
 if(!node){return String(fallback||'');}
 if(typeof window.chReadSelectText==="function"){return window.chReadSelectText(node);}
 var option=node.options&&node.options[node.selectedIndex];
 return option?String(option.text||'').trim():String(fallback||'');
}
function lengthFactors(){return window.chLengthUnitFactors||{mm:0.001,cm:0.01,dm:0.1,m:1,km:1000,in:0.0254,ft:0.3048,yd:0.9144,mi:1609.344};}
function areaFactors(){return window.chAreaUnitFactors||{mm2:0.000001,cm2:0.0001,dm2:0.01,m2:1,km2:1000000,in2:0.00064516,ft2:0.09290304,yd2:0.83612736,mi2:2589988.110336};}
function volumeFactors(){return window.chVolumeUnitFactors||{mm3:0.000000001,cm3:0.000001,dm3:0.001,m3:1,in3:0.000016387064,ft3:0.028316846592,yd3:0.764554857984,l:0.001,ml:0.000001};}
function escapeHtml(value){
 return String(value===null||value===undefined?'':value)
  .replace(/&/g,'&amp;')
  .replace(/</g,'&lt;')
  .replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;')
  .replace(/'/g,'&#39;');
}
function trimNum(value,digits){
 var num=Number(value);
 if(!isFinite(num)){return '0';}
 var fixed=num.toFixed(typeof digits==='number'?digits:2);
 while(fixed.indexOf('.')!==-1&&fixed.charAt(fixed.length-1)==='0'){
  fixed=fixed.slice(0,-1);
 }
 if(fixed.charAt(fixed.length-1)==='.'){
  fixed=fixed.slice(0,-1);
 }
 return fixed;
}
function normalizeSvgLabel(value){
 return String(value===null||value===undefined?'':value).toLowerCase().split(' ').join('');
}
function isLabelForToken(value,token){
 return normalizeSvgLabel(value).indexOf(String(token||'').toLowerCase()+'=')===0;
}
function isContourLabel(value){
 return isLabelForToken(value,'l')||isLabelForToken(value,'p');
}
function setMessage(message){
 var box=q('calcResult');
 if(box){box.innerHTML='<div>'+escapeHtml(message)+'</div>';}
 return null;
}
function buildTable(rows){
 var safeRows=(rows||[]).filter(function(row){
  return row&&row.label&&row.value!==undefined&&row.value!==null&&String(row.value).trim()!=='';
 });
 if(!safeRows.length){return '';} 
 return '<div class="table-responsive"><table class="calc-result-table"><thead><tr><th>Параметр</th><th>Значение</th></tr></thead><tbody>'+safeRows.map(function(row){
  return '<tr><td>'+escapeHtml(row.label)+'</td><td>'+String(row.value)+'</td></tr>';
 }).join('')+'</tbody></table></div>';
}
function setResult(title,value,unit,rounding,rows){
 var box=q('calcResult');
 if(!box){return null;}
 var html=typeof window.chFormatRes==='function'
  ? window.chFormatRes(title,value,unit||'',rounding||'2')
  : ('<div><strong>'+escapeHtml(title)+'</strong>: '+trimNum(value,parseInt(rounding,10)||2)+' '+escapeHtml(unit||'')+'</div>');
 html+=buildTable(rows);
 box.innerHTML=html;
 return value;
}
function areaCodeFromLength(unit){return {mm:'mm2',cm:'cm2',dm:'dm2',m:'m2',km:'km2',in:'in2',ft:'ft2',yd:'yd2',mi:'mi2'}[unit]||'m2';}
function areaLabelFromLength(unit){return {mm:'мм²',cm:'см²',dm:'дм²',m:'м²',km:'км²',in:'in²',ft:'ft²',yd:'yd²',mi:'mi²'}[unit]||'м²';}
function getPiOptions(){
 return [
  {value:'full',numeric:Math.PI,label:'Точное значение Π (по умолчанию)',shortLabel:'точное значение Π'},
  {value:'2',numeric:3.14,label:'Приближенно: 3,14',shortLabel:'Π = 3,14'},
  {value:'4',numeric:3.1416,label:'Приближенно: 3,1416',shortLabel:'Π = 3,1416'},
  {value:'6',numeric:3.141593,label:'Приближенно: 3,141593',shortLabel:'Π = 3,141593'},
  {value:'8',numeric:3.14159265,label:'Приближенно: 3,14159265',shortLabel:'Π = 3,14159265'}
 ];
}
function getPiConfig(){
 var raw=val('chPiPrecision','full');
 var options=getPiOptions();
 var match=options.find(function(option){return String(option.value)===String(raw);});
 return match||options[0];
}
function getPiValue(){return getPiConfig().numeric;}
function clamp(value,min,max){return Math.max(min,Math.min(max,value));}
function svgMetricSize(value,minPx,maxPx,basePx,growth){
 var metric=Math.max(Number(value)||0,0);
 return clamp((basePx||minPx)+Math.log(metric*1000+1)*(growth||10),minPx,maxPx);
}
function fitBox(metricWidth,metricHeight,maxWidth,maxHeight){
 var widthMetric=Math.max(Number(metricWidth)||0,0.0001);
 var heightMetric=Math.max(Number(metricHeight)||0,0.0001);
 var scale=Math.min((maxWidth||widthMetric)/widthMetric,(maxHeight||heightMetric)/heightMetric);
 if(!isFinite(scale)||!(scale>0)){scale=1;}
 return {width:widthMetric*scale,height:heightMetric*scale,scale:scale};
}
function svgText(x,y,text,anchor,size,weight,color){
 var fontSize=Math.max(Number(size)||14.5,13.75);
 var strokeWidth=Math.max(3.8,Math.min(5.4,fontSize*0.32));
 return '<text x="'+x+'" y="'+y+'" text-anchor="'+(anchor||'middle')+'" fill="'+(color||'var(--text-main)')+'" font-size="'+fontSize+'" font-weight="'+(weight||700)+'" style="paint-order:stroke;stroke:var(--surface);stroke-width:'+strokeWidth+'px;stroke-linejoin:round;vector-effect:non-scaling-stroke;">'+escapeHtml(text)+'</text>';
}
function postProcessSvg(){
 if(typeof window.chPostProcessSvg==='function'){
  try{window.chPostProcessSvg(getHolder());}catch(e){}
 }
}
function drawHint(message){
 var box=q('svgContainer');
 if(box){
  box.innerHTML='<svg viewBox="0 0 300 180" xmlns="http://www.w3.org/2000/svg"><rect x="12" y="12" width="276" height="156" rx="18" ry="18" fill="rgba(14,165,233,0.05)" stroke="var(--border)" stroke-dasharray="6 6"></rect>'+svgText(150,96,message,'middle',15.5,700,'var(--text-main)')+'</svg>';
  postProcessSvg();
 }
}
`;
    }
    function wrapJs(body) {
        return '(function(){' + sharedJsPrelude() + body + 'if(typeof window.updateDrawing==="function"){try{window.updateDrawing();}catch(e){}}})();';
    }

    function buildCircleSvgJs(mainLabelExpression, secondaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
if(!(radiusMeters>0)){drawHint('Введите радиус больше 0 для построения схемы.');return;}
var radiusPx=Math.max(42,Math.min(76,42+Math.log((radiusMeters*1000)+1)*8));
var cx=160;
var cy=124;
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var isDiameterLabel=isLabelForToken(mainLabel,'d');
var isCircumferenceLabel=isLabelForToken(mainLabel,'l');
var accentColor=isDiameterLabel?'var(--amber)':(isCircumferenceLabel?'var(--teal)':'var(--teal)');
var titleY=Math.max(24,cy-radiusPx-18);
var overlay='';
if(isDiameterLabel){
 overlay='<line x1="'+(cx-radiusPx)+'" y1="'+cy+'" x2="'+(cx+radiusPx)+'" y2="'+cy+'" stroke="'+accentColor+'" stroke-width="2.5" stroke-linecap="round"></line><circle cx="'+(cx-radiusPx)+'" cy="'+cy+'" r="3" fill="'+accentColor+'"></circle><circle cx="'+(cx+radiusPx)+'" cy="'+cy+'" r="3" fill="'+accentColor+'"></circle>';
}else if(isCircumferenceLabel){
 overlay='<circle cx="'+cx+'" cy="'+cy+'" r="'+(radiusPx+5)+'" fill="none" stroke="'+accentColor+'" stroke-width="3" stroke-dasharray="10 7" stroke-linecap="round"></circle>';
}else{
 overlay='<line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+radiusPx)+'" y2="'+cy+'" stroke="'+accentColor+'" stroke-width="2.5" stroke-linecap="round"></line><circle cx="'+(cx+radiusPx)+'" cy="'+cy+'" r="3" fill="'+accentColor+'"></circle>';
}
svgBox.innerHTML='<svg viewBox="0 0 320 248" xmlns="http://www.w3.org/2000/svg"><circle cx="'+cx+'" cy="'+cy+'" r="'+radiusPx+'" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></circle>'+overlay+'<circle cx="'+cx+'" cy="'+cy+'" r="3" fill="var(--text-main)"></circle>'+svgText(cx,titleY,mainLabel,'middle',15.5,700,accentColor)+svgText(cx,232,secondaryLabel,'middle',14.25,600,'var(--text-main)')+'</svg>';
postProcessSvg();
`;
    }
function buildCylinderSvgJs(mainLabelExpression, secondaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
if(!(radiusMeters>0)&&!(heightMeters>0)){drawHint('Введите радиус и высоту для построения схемы.');return;}
var dims=fitBox(radiusMeters*2,heightMeters,196,124);
var width=dims.width/2;
var bodyHeight=dims.height;
var rimRy=clamp(width*0.18,16,24);
var topY=48;
var bottomY=topY+bodyHeight;
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var isRadiusLabel=isLabelForToken(mainLabel,'r');
var horizontalStart=isRadiusLabel?160:(160-width);
var horizontalEnd=160+width;
var horizontalY=isRadiusLabel?topY:(bottomY+34);
var mainTextX=isRadiusLabel?(160+(width/2)):160;
var mainTextY=isRadiusLabel?(topY-14):(horizontalY+20);
var heightX=160+width+24;
svgBox.innerHTML='<svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg"><ellipse cx="160" cy="'+topY+'" rx="'+width+'" ry="'+rimRy+'" fill="rgba(14,165,233,0.08)" stroke="var(--primary)" stroke-width="2"></ellipse><path d="M'+(160-width)+' '+topY+' L'+(160-width)+' '+bottomY+' M'+(160+width)+' '+topY+' L'+(160+width)+' '+bottomY+'" stroke="var(--primary)" stroke-width="2"></path><ellipse cx="160" cy="'+bottomY+'" rx="'+width+'" ry="'+rimRy+'" fill="rgba(14,165,233,0.04)" stroke="var(--primary)" stroke-width="2"></ellipse><line x1="'+horizontalStart+'" y1="'+horizontalY+'" x2="'+horizontalEnd+'" y2="'+horizontalY+'" stroke="var(--amber)" stroke-width="2.5" stroke-linecap="round"></line><line x1="'+heightX+'" y1="'+topY+'" x2="'+heightX+'" y2="'+bottomY+'" stroke="var(--teal)" stroke-width="2.5" stroke-linecap="round"></line><line x1="'+(heightX-6)+'" y1="'+topY+'" x2="'+(heightX+6)+'" y2="'+topY+'" stroke="var(--teal)" stroke-width="2"></line><line x1="'+(heightX-6)+'" y1="'+bottomY+'" x2="'+(heightX+6)+'" y2="'+bottomY+'" stroke="var(--teal)" stroke-width="2"></line>'+svgText(mainTextX,mainTextY,mainLabel,'middle',12.5,700,'var(--amber)')+svgText(heightX+10,topY+(bodyHeight/2)+4,secondaryLabel,'start',12.5,700,'var(--teal)')+'</svg>';
postProcessSvg();
`;
    }
    function buildRectangleSvgJs(mainLabelExpression, secondaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
if(!(widthMeters>0)&&!(heightMeters>0)){drawHint('Введите размеры прямоугольника для построения схемы.');return;}
var dims=fitBox(widthMeters,heightMeters,196,126);
var w=dims.width;
var h=dims.height;
var x=(300-w)/2;
var y=(176-h)/2+10;
var widthLineY=y+h+24;
var heightLineX=x+w+24;
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var contourColor=isContourLabel(mainLabel)?'var(--amber)':(isContourLabel(secondaryLabel)?'var(--teal)':'');
var contourStroke=contourColor?'<rect x="'+(x-4)+'" y="'+(y-4)+'" width="'+(w+8)+'" height="'+(h+8)+'" rx="12" ry="12" fill="none" stroke="'+contourColor+'" stroke-width="3" stroke-dasharray="10 7" stroke-linecap="round"></rect>':'';
svgBox.innerHTML='<svg viewBox="0 0 300 220" xmlns="http://www.w3.org/2000/svg"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" ry="8" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></rect>'+contourStroke+'<line x1="'+x+'" y1="'+(y+h)+'" x2="'+(x+w)+'" y2="'+y+'" stroke="var(--rose)" stroke-width="2.5" stroke-dasharray="7 5"></line><line x1="'+x+'" y1="'+widthLineY+'" x2="'+(x+w)+'" y2="'+widthLineY+'" stroke="var(--amber)" stroke-width="2.5" stroke-linecap="round"></line><line x1="'+heightLineX+'" y1="'+y+'" x2="'+heightLineX+'" y2="'+(y+h)+'" stroke="var(--teal)" stroke-width="2.5" stroke-linecap="round"></line><line x1="'+(heightLineX-6)+'" y1="'+y+'" x2="'+(heightLineX+6)+'" y2="'+y+'" stroke="var(--teal)" stroke-width="2"></line><line x1="'+(heightLineX-6)+'" y1="'+(y+h)+'" x2="'+(heightLineX+6)+'" y2="'+(y+h)+'" stroke="var(--teal)" stroke-width="2"></line>'+svgText(x+(w/2),widthLineY+20,mainLabel,'middle',12.5,700,'var(--amber)')+svgText(heightLineX+10,y+(h/2)+4,secondaryLabel,'start',12.5,700,'var(--teal)')+'</svg>';
postProcessSvg();
`;
    }

    function buildEllipseSvgJs(mainLabelExpression, secondaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
if(!(widthMeters>0)&&!(heightMeters>0)){drawHint('Введите полуоси эллипса для построения схемы.');return;}
var dims=fitBox(widthMeters*2,heightMeters*2,196,126);
var rx=dims.width/2;
var ry=dims.height/2;
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var contourColor=isContourLabel(mainLabel)?'var(--amber)':(isContourLabel(secondaryLabel)?'var(--teal)':'');
var contourStroke=contourColor?'<ellipse cx="160" cy="108" rx="'+(rx+4)+'" ry="'+(ry+4)+'" fill="none" stroke="'+contourColor+'" stroke-width="3" stroke-dasharray="10 7" stroke-linecap="round"></ellipse>':'';
svgBox.innerHTML='<svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg"><ellipse cx="160" cy="108" rx="'+rx+'" ry="'+ry+'" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></ellipse>'+contourStroke+'<line x1="'+(160-rx)+'" y1="108" x2="'+(160+rx)+'" y2="108" stroke="var(--amber)" stroke-width="2.5" stroke-dasharray="7 5"></line><line x1="160" y1="'+(108-ry)+'" x2="160" y2="'+(108+ry)+'" stroke="var(--teal)" stroke-width="2.5" stroke-dasharray="7 5"></line>'+svgText(160,108+ry+28,mainLabel,'middle',12.5,700,'var(--amber)')+svgText(160+rx+18,112,secondaryLabel,'start',12.5,700,'var(--teal)')+'</svg>';
postProcessSvg();
`;
    }

    function buildConeSvgJs(mainLabelExpression, secondaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
if(!(radiusMeters>0)&&!(heightMeters>0)){drawHint('Введите размеры конуса для построения схемы.');return;}
var dims=fitBox(radiusMeters*2,heightMeters,196,138);
var width=dims.width/2;
var coneHeight=dims.height;
var rimRy=clamp(width*0.16,14,20);
var topY=34;
var bottomY=topY+coneHeight;
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var isRadiusLabel=isLabelForToken(mainLabel,'r');
var horizontalStart=isRadiusLabel?160:(160-width);
var horizontalEnd=160+width;
var horizontalY=bottomY+34;
var heightX=160+width+24;
svgBox.innerHTML='<svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg"><path d="M160 '+topY+' L'+(160-width)+' '+bottomY+' L'+(160+width)+' '+bottomY+' Z" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></path><ellipse cx="160" cy="'+bottomY+'" rx="'+width+'" ry="'+rimRy+'" fill="rgba(14,165,233,0.04)" stroke="var(--primary)" stroke-width="2"></ellipse><line x1="'+heightX+'" y1="'+topY+'" x2="'+heightX+'" y2="'+bottomY+'" stroke="var(--teal)" stroke-width="2.5" stroke-linecap="round"></line><line x1="'+(heightX-6)+'" y1="'+topY+'" x2="'+(heightX+6)+'" y2="'+topY+'" stroke="var(--teal)" stroke-width="2"></line><line x1="'+(heightX-6)+'" y1="'+bottomY+'" x2="'+(heightX+6)+'" y2="'+bottomY+'" stroke="var(--teal)" stroke-width="2"></line><line x1="'+horizontalStart+'" y1="'+horizontalY+'" x2="'+horizontalEnd+'" y2="'+horizontalY+'" stroke="var(--amber)" stroke-width="2.5" stroke-linecap="round"></line>'+svgText(isRadiusLabel?(160+(width/2)):160,horizontalY+20,mainLabel,'middle',12.5,700,'var(--amber)')+svgText(heightX+10,topY+(coneHeight/2)+4,secondaryLabel,'start',12.5,700,'var(--teal)')+'</svg>';
postProcessSvg();
`;
    }

    function buildSphereSvgJs(mainLabelExpression, secondaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
if(!(radiusMeters>0)){drawHint('Введите радиус сферы для построения схемы.');return;}
var radiusPx=Math.max(46,Math.min(82,46+Math.log((radiusMeters*1000)+1)*9));
var cx=160;
var cy=118;
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var isDiameterLabel=isLabelForToken(mainLabel,'d');
var accentColor=isDiameterLabel?'var(--amber)':'var(--teal)';
var titleY=Math.max(24,cy-radiusPx-18);
var measureLine=isDiameterLabel
 ? '<line x1="'+(cx-radiusPx)+'" y1="'+cy+'" x2="'+(cx+radiusPx)+'" y2="'+cy+'" stroke="'+accentColor+'" stroke-width="2.5" stroke-linecap="round"></line><circle cx="'+(cx-radiusPx)+'" cy="'+cy+'" r="3" fill="'+accentColor+'"></circle><circle cx="'+(cx+radiusPx)+'" cy="'+cy+'" r="3" fill="'+accentColor+'"></circle>'
 : '<line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+radiusPx)+'" y2="'+cy+'" stroke="'+accentColor+'" stroke-width="2.5" stroke-linecap="round"></line><circle cx="'+(cx+radiusPx)+'" cy="'+cy+'" r="3" fill="'+accentColor+'"></circle>';
svgBox.innerHTML='<svg viewBox="0 0 320 248" xmlns="http://www.w3.org/2000/svg"><circle cx="'+cx+'" cy="'+cy+'" r="'+radiusPx+'" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></circle><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+(radiusPx*0.9)+'" ry="'+(radiusPx*0.38)+'" fill="none" stroke="var(--rose)" stroke-width="1.8" stroke-dasharray="6 5"></ellipse>'+measureLine+'<circle cx="'+cx+'" cy="'+cy+'" r="3" fill="var(--text-main)"></circle>'+svgText(cx,titleY,mainLabel,'middle',15.5,700,accentColor)+svgText(cx,232,secondaryLabel,'middle',14.25,600,'var(--text-main)')+'</svg>';
postProcessSvg();
`;
    }

    function buildCubeSvgJs(mainLabelExpression, secondaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
if(!(edgeMeters>0)){drawHint('Введите длину ребра для построения схемы.');return;}
var edge=Math.max(58,Math.min(102,58+Math.log((edgeMeters*1000)+1)*9));
var offset=Math.max(18,Math.min(30,edge*0.28));
var x=90;
var y=84;
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
svgBox.innerHTML='<svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg"><rect x="'+x+'" y="'+y+'" width="'+edge+'" height="'+edge+'" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></rect><rect x="'+(x+offset)+'" y="'+(y-offset)+'" width="'+edge+'" height="'+edge+'" fill="rgba(14,165,233,0.03)" stroke="var(--primary)" stroke-width="2"></rect><path d="M'+x+' '+y+' L'+(x+offset)+' '+(y-offset)+' M'+(x+edge)+' '+y+' L'+(x+edge+offset)+' '+(y-offset)+' M'+x+' '+(y+edge)+' L'+(x+offset)+' '+(y+edge-offset)+' M'+(x+edge)+' '+(y+edge)+' L'+(x+edge+offset)+' '+(y+edge-offset)+'" stroke="var(--primary)" stroke-width="2"></path>'+svgText(160,24,mainLabel,'middle',15.5,700,'var(--text-main)')+svgText(160,206,secondaryLabel,'middle',14.25,600,'var(--text-main)')+'</svg>';
postProcessSvg();
`;
    }

    function buildBoxSvgJs(mainLabelExpression, secondaryLabelExpression, tertiaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
if(!(boxLengthMeters>0)&&!(boxWidthMeters>0)&&!(boxHeightMeters>0)){drawHint('Введите размеры ёмкости для построения схемы.');return;}
var projectedWidthMetric=boxLengthMeters+(boxWidthMeters*0.55);
var projectedHeightMetric=boxHeightMeters+(boxWidthMeters*0.55);
var dims=fitBox(projectedWidthMetric,projectedHeightMetric,214,140);
var scale=dims.scale;
var w=boxLengthMeters*scale;
var d=Math.max(boxWidthMeters*scale*0.55,18);
var h=boxHeightMeters*scale;
var x=(340-(w+d))/2-4;
var y=188-h;
var widthLineY=y+h+26;
var heightLineX=x+w+d+18;
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var tertiaryLabel=${tertiaryLabelExpression};
svgBox.innerHTML='<svg viewBox="0 0 340 240" xmlns="http://www.w3.org/2000/svg"><polygon points="'+x+','+y+' '+(x+d)+','+(y-d)+' '+(x+d+w)+','+(y-d)+' '+(x+w)+','+y+'" fill="rgba(14,165,233,0.04)" stroke="var(--primary)" stroke-width="2"></polygon><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></rect><path d="M'+(x+w)+' '+y+' L'+(x+w+d)+' '+(y-d)+' L'+(x+w+d)+' '+(y-d+h)+' L'+(x+w)+' '+(y+h)+' Z" fill="rgba(14,165,233,0.03)" stroke="var(--primary)" stroke-width="2"></path><path d="M'+x+' '+y+' L'+(x+d)+' '+(y-d)+' M'+(x+w)+' '+y+' L'+(x+w+d)+' '+(y-d)+' M'+(x+w)+' '+(y+h)+' L'+(x+w+d)+' '+(y-d+h)+'" stroke="var(--primary)" stroke-width="2"></path><line x1="'+x+'" y1="'+widthLineY+'" x2="'+(x+w)+'" y2="'+widthLineY+'" stroke="var(--primary)" stroke-width="2.5" stroke-linecap="round"></line><line x1="'+heightLineX+'" y1="'+y+'" x2="'+heightLineX+'" y2="'+(y+h)+'" stroke="var(--teal)" stroke-width="2.5" stroke-linecap="round"></line>'+svgText(x+(w/2),widthLineY+20,mainLabel,'middle',12.5,700,'var(--primary)')+svgText(x+w+(d*0.62),y-(d*0.48)-4,secondaryLabel,'start',12.5,700,'var(--amber)')+svgText(heightLineX+10,y+(h/2)+4,tertiaryLabel,'start',12.5,700,'var(--teal)')+'</svg>';
postProcessSvg();
`;
    }

    function buildTriangleSvgJs(mainLabelExpression, secondaryLabelExpression, tertiaryLabelExpression, rightAngleExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var tertiaryLabel=${tertiaryLabelExpression};
var showRightAngle=${rightAngleExpression};
if(showRightAngle){
 if(!(aMeters>0)||!(bMeters>0)){drawHint('Введите размеры треугольника для построения схемы.');return;}
}else if(!(aMeters>0)||!(bMeters>0)||!(cMeters>0)){drawHint('Введите размеры треугольника для построения схемы.');return;}
var leftX=72;
var rightX=248;
var apexX=160;
var apexY=66;
var baseY=170;
if(showRightAngle){
 var dims=fitBox(aMeters,bMeters,188,122);
 var basePx=aMeters*dims.scale;
 var heightPx=bMeters*dims.scale;
 leftX=78;
 rightX=leftX+basePx;
 apexX=leftX;
 apexY=baseY-heightPx;
}else{
 var baseMetric=Math.max(cMeters,0.0001);
 var projection=((aMeters*aMeters)+(baseMetric*baseMetric)-(bMeters*bMeters))/(2*baseMetric);
 if(!isFinite(projection)){projection=baseMetric/2;}
 projection=clamp(projection,0,baseMetric);
 var heightMetric=Math.sqrt(Math.max((aMeters*aMeters)-(projection*projection),0));
 if(!(heightMetric>0)){heightMetric=Math.max(aMeters,bMeters,baseMetric)*0.55;}
 var dims=fitBox(baseMetric,heightMetric,188,122);
 var basePx=baseMetric*dims.scale;
 var heightPx=heightMetric*dims.scale;
 leftX=(320-basePx)/2;
 rightX=leftX+basePx;
 apexX=leftX+(projection/baseMetric)*basePx;
 apexY=baseY-heightPx;
}
var isHeightLabel=isLabelForToken(secondaryLabel,'h');
var isAngleLabel=String(tertiaryLabel).indexOf('γ =')===0;
var secondaryX=showRightAngle?(leftX-10):(isHeightLabel?(apexX+10):(((leftX+apexX)/2)-8));
var secondaryY=showRightAngle?(apexY+(heightPx/2)+4):(isHeightLabel?(apexY+(heightPx/2)+4):(((baseY+apexY)/2)+4));
var secondaryAnchor=showRightAngle?'end':(isHeightLabel?'start':'end');
var tertiaryX=isAngleLabel?(leftX+18):(((rightX+apexX)/2)+8);
var tertiaryY=isAngleLabel?(baseY-8):(((baseY+apexY)/2)-4);
var rightMark=showRightAngle?'<path d="M'+(leftX+18)+' '+baseY+' L'+(leftX+18)+' '+(baseY-18)+' L'+(leftX+36)+' '+(baseY-18)+'" stroke="var(--teal)" stroke-width="2" fill="none"></path>':'';
var accentLine=showRightAngle
 ? '<line x1="'+leftX+'" y1="'+baseY+'" x2="'+rightX+'" y2="'+baseY+'" stroke="var(--amber)" stroke-width="2.5" stroke-linecap="round"></line><line x1="'+leftX+'" y1="'+baseY+'" x2="'+apexX+'" y2="'+apexY+'" stroke="var(--teal)" stroke-width="2.5" stroke-linecap="round"></line>'
 : '<line x1="'+leftX+'" y1="'+baseY+'" x2="'+apexX+'" y2="'+apexY+'" stroke="var(--amber)" stroke-width="2" stroke-dasharray="6 5"></line><line x1="'+apexX+'" y1="'+apexY+'" x2="'+apexX+'" y2="'+baseY+'" stroke="var(--teal)" stroke-width="2" stroke-dasharray="6 5"></line>';
svgBox.innerHTML='<svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg"><polygon points="'+leftX+','+baseY+' '+rightX+','+baseY+' '+apexX+','+apexY+'" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></polygon>'+accentLine+rightMark+svgText((leftX+rightX)/2,baseY+26,mainLabel,'middle',12.5,700,'var(--primary)')+svgText(secondaryX,secondaryY,secondaryLabel,secondaryAnchor,12.5,700,isHeightLabel?'var(--teal)':'var(--amber)')+svgText(tertiaryX,tertiaryY,tertiaryLabel,isAngleLabel?'start':'start',12,600,'var(--rose)')+'</svg>';
postProcessSvg();
`;
    }

    function buildTrapezoidSvgJs(mainLabelExpression, secondaryLabelExpression, tertiaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
if(!(aMeters>0)||!(bMeters>0)||!(hMeters>0)){drawHint('Введите основания и высоту для построения схемы.');return;}
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var tertiaryLabel=${tertiaryLabelExpression};
var bottomMetric=Math.max(aMeters,bMeters);
var topMetric=Math.min(aMeters,bMeters);
var dims=fitBox(bottomMetric,hMeters,214,118);
var scale=dims.scale;
var bottomWidth=bottomMetric*scale;
var topWidth=Math.min(topMetric*scale,bottomWidth-26);
var heightPx=hMeters*scale;
var centerX=160;
var bottomY=170;
var topY=bottomY-heightPx;
var bottomLeft=centerX-(bottomWidth/2);
var bottomRight=centerX+(bottomWidth/2);
var topLeft=centerX-(topWidth/2);
var topRight=centerX+(topWidth/2);
var hasDistinctTopLabel=String(secondaryLabel)!==String(tertiaryLabel);
svgBox.innerHTML='<svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg"><polygon points="'+bottomLeft+','+bottomY+' '+bottomRight+','+bottomY+' '+topRight+','+topY+' '+topLeft+','+topY+'" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></polygon><line x1="'+centerX+'" y1="'+topY+'" x2="'+centerX+'" y2="'+bottomY+'" stroke="var(--teal)" stroke-width="2" stroke-dasharray="6 5"></line>'+svgText(centerX,bottomY+28,mainLabel,'middle',12.5,700,'var(--primary)')+(hasDistinctTopLabel?svgText(centerX,topY-10,secondaryLabel,'middle',12.5,700,'var(--amber)'):'')+svgText(centerX+(bottomWidth/2)+18,topY+(heightPx/2)+4,tertiaryLabel,'start',12.5,700,'var(--teal)')+'</svg>';
postProcessSvg();
`;
    }

    function buildFrustumSvgJs(mainLabelExpression, secondaryLabelExpression, tertiaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
if(!(aMeters>0)||!(bMeters>0)||!(hMeters>0)){drawHint('Введите размеры усечённой пирамиды для построения схемы.');return;}
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var tertiaryLabel=${tertiaryLabelExpression};
var bottomMetric=Math.max(aMeters,bMeters);
var topMetric=Math.min(aMeters,bMeters);
var projectedWidthMetric=bottomMetric+(bottomMetric*0.35);
var projectedHeightMetric=hMeters+(bottomMetric*0.35);
var dims=fitBox(projectedWidthMetric,projectedHeightMetric,194,134);
var scale=dims.scale;
var frontWidth=bottomMetric*scale;
var topFrontWidth=Math.min(topMetric*scale,frontWidth-20);
var heightPx=hMeters*scale;
var depth=clamp(bottomMetric*scale*0.35,18,36);
var centerX=160;
var frontBottomY=176;
var frontTopY=frontBottomY-depth;
var topBottomY=frontTopY-heightPx;
var topTopY=topBottomY-depth;
var frontLeft=centerX-(frontWidth/2);
var frontRight=centerX+(frontWidth/2);
var topFrontLeft=centerX-(topFrontWidth/2);
var topFrontRight=centerX+(topFrontWidth/2);
svgBox.innerHTML='<svg viewBox="0 0 320 230" xmlns="http://www.w3.org/2000/svg"><polygon points="'+frontLeft+','+frontBottomY+' '+frontRight+','+frontBottomY+' '+(frontRight+depth)+','+frontTopY+' '+(frontLeft+depth)+','+frontTopY+'" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></polygon><polygon points="'+topFrontLeft+','+topBottomY+' '+topFrontRight+','+topBottomY+' '+(topFrontRight+depth)+','+topTopY+' '+(topFrontLeft+depth)+','+topTopY+'" fill="rgba(14,165,233,0.03)" stroke="var(--primary)" stroke-width="2"></polygon><path d="M'+frontLeft+' '+frontBottomY+' L'+topFrontLeft+' '+topBottomY+' M'+frontRight+' '+frontBottomY+' L'+topFrontRight+' '+topBottomY+' M'+(frontRight+depth)+' '+frontTopY+' L'+(topFrontRight+depth)+' '+topTopY+'" stroke="var(--primary)" stroke-width="2"></path><line x1="'+(frontRight+depth+18)+'" y1="'+topTopY+'" x2="'+(frontRight+depth+18)+'" y2="'+frontBottomY+'" stroke="var(--teal)" stroke-width="2" stroke-dasharray="6 5"></line>'+svgText(centerX,frontBottomY+28,mainLabel,'middle',12.5,700,'var(--primary)')+svgText(centerX,topBottomY-12,secondaryLabel,'middle',12.5,700,'var(--amber)')+svgText(frontRight+depth+28,topTopY+((frontBottomY-topTopY)/2)+4,tertiaryLabel,'start',12.5,700,'var(--teal)')+'</svg>';
postProcessSvg();
`;
    }

    function buildPipeSvgJs(mainLabelExpression, secondaryLabelExpression, tertiaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
if(!(outerMeters>0)||!(innerMeters>0)||!(lengthMeters>0)){drawHint('Введите размеры трубы для построения схемы.');return;}
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var tertiaryLabel=${tertiaryLabelExpression};
var outerRx=svgMetricSize(outerMeters,30,48,30,10);
var outerRy=clamp(outerRx*1.24,36,58);
var innerRatio=clamp(innerMeters/outerMeters,0.22,0.9);
var innerRx=outerRx*innerRatio;
var innerRy=outerRy*innerRatio;
var startX=86;
var bodyLength=svgMetricSize(lengthMeters,132,198,132,16);
var endX=startX+bodyLength;
svgBox.innerHTML='<svg viewBox="0 0 340 220" xmlns="http://www.w3.org/2000/svg"><ellipse cx="'+startX+'" cy="110" rx="'+outerRx+'" ry="'+outerRy+'" fill="rgba(14,165,233,0.04)" stroke="var(--primary)" stroke-width="2.5"></ellipse><ellipse cx="'+startX+'" cy="110" rx="'+innerRx+'" ry="'+innerRy+'" fill="var(--surface)" stroke="var(--primary)" stroke-width="2"></ellipse><path d="M'+startX+' '+(110-outerRy)+' L'+endX+' '+(110-outerRy)+' C'+(endX+24)+' '+(110-outerRy)+' '+(endX+44)+' '+(110-16)+' '+(endX+44)+' 110 C'+(endX+44)+' '+(110+16)+' '+(endX+24)+' '+(110+outerRy)+' '+endX+' '+(110+outerRy)+' L'+startX+' '+(110+outerRy)+'" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></path><path d="M'+startX+' '+(110-innerRy)+' L'+(endX-8)+' '+(110-innerRy)+' C'+(endX+8)+' '+(110-innerRy)+' '+(endX+22)+' '+(110-10)+' '+(endX+22)+' 110 C'+(endX+22)+' '+(110+10)+' '+(endX+8)+' '+(110+innerRy)+' '+(endX-8)+' '+(110+innerRy)+' L'+startX+' '+(110+innerRy)+'" fill="var(--surface)" stroke="var(--primary)" stroke-width="2"></path>'+svgText(170,24,mainLabel,'middle',15.5,700,'var(--text-main)')+svgText(170,198,secondaryLabel,'middle',14.25,600,'var(--text-main)')+svgText(170,214,tertiaryLabel,'middle',13.75,500,'var(--text-main)')+'</svg>';
postProcessSvg();
`;
    }

    function buildThyroidSvgJs(mainLabelExpression, secondaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
if(!(leftLengthMeters>0)||!(rightLengthMeters>0)){drawHint('Введите размеры долей для построения схемы.');return;}
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var leftWidthMetric=Math.max(typeof leftWidthMeters==="number"&&leftWidthMeters>0?leftWidthMeters:leftLengthMeters*0.42,0.0001);
var rightWidthMetric=Math.max(typeof rightWidthMeters==="number"&&rightWidthMeters>0?rightWidthMeters:rightLengthMeters*0.42,0.0001);
var leftRx=svgMetricSize(leftWidthMetric,28,44,28,10);
var rightRx=svgMetricSize(rightWidthMetric,28,44,28,10);
var leftRy=svgMetricSize(leftLengthMeters,40,62,40,10);
var rightRy=svgMetricSize(rightLengthMeters,40,62,40,10);
var isthmusWidth=clamp((leftRx+rightRx)*0.42,24,36);
svgBox.innerHTML='<svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg"><ellipse cx="'+(160-(isthmusWidth/2)-leftRx+4)+'" cy="112" rx="'+leftRx+'" ry="'+leftRy+'" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></ellipse><ellipse cx="'+(160+(isthmusWidth/2)+rightRx-4)+'" cy="112" rx="'+rightRx+'" ry="'+rightRy+'" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></ellipse><rect x="'+(160-(isthmusWidth/2))+'" y="98" width="'+isthmusWidth+'" height="28" rx="10" ry="10" fill="rgba(14,165,233,0.04)" stroke="var(--primary)" stroke-width="2"></rect>'+svgText(160,24,mainLabel,'middle',15.5,700,'var(--text-main)')+svgText(160,206,secondaryLabel,'middle',14.25,600,'var(--text-main)')+'</svg>';
postProcessSvg();
`;
    }

    function buildPolygonSvgJs(mainLabelExpression, secondaryLabelExpression, tertiaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
if(!(nSides>=3)||!(sideMeters>0)){drawHint('Введите корректное число сторон и длину стороны.');return;}
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var tertiaryLabel=${tertiaryLabelExpression};
var radiusMetric=sideMeters/(2*Math.sin(Math.PI/nSides));
var radius=svgMetricSize(radiusMetric,52,84,52,10);
var centerX=160;
var centerY=106;
var points=[];
for(var i=0;i<nSides;i++){
 var angle=(-Math.PI/2)+(i*2*Math.PI/nSides);
 points.push((centerX+radius*Math.cos(angle)).toFixed(2)+','+(centerY+radius*Math.sin(angle)).toFixed(2));
}
var contourColor=isContourLabel(mainLabel)?'var(--amber)':(isContourLabel(secondaryLabel)?'var(--teal)':(isContourLabel(tertiaryLabel)?'var(--rose)':''));
var contourStroke=contourColor?'<polygon points="'+points.join(' ')+'" fill="none" stroke="'+contourColor+'" stroke-width="3.2" stroke-dasharray="10 7" stroke-linecap="round" stroke-linejoin="round"></polygon>':'';
svgBox.innerHTML='<svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg"><polygon points="'+points.join(' ')+'" fill="rgba(14,165,233,0.06)" stroke="var(--primary)" stroke-width="2.5"></polygon>'+contourStroke+'<circle cx="'+centerX+'" cy="'+centerY+'" r="3" fill="var(--text-main)"></circle><line x1="'+centerX+'" y1="'+centerY+'" x2="'+points[0].split(',')[0]+'" y2="'+points[0].split(',')[1]+'" stroke="var(--teal)" stroke-width="2" stroke-dasharray="6 5"></line>'+svgText(160,24,mainLabel,'middle',15.5,700,'var(--text-main)')+svgText(160,198,secondaryLabel,'middle',14.25,600,'var(--text-main)')+svgText(160,214,tertiaryLabel,'middle',13.75,500,'var(--text-main)')+'</svg>';
postProcessSvg();
`;
    }

    function buildTrigSvgJs(mainLabelExpression, secondaryLabelExpression) {
        return `
var svgBox=q('svgContainer');
if(!svgBox){return;}
var mainLabel=${mainLabelExpression};
var secondaryLabel=${secondaryLabelExpression};
var angleRad=(angleDeg||0)*Math.PI/180;
var px=160+72*Math.cos(angleRad);
var py=110-72*Math.sin(angleRad);
svgBox.innerHTML='<svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg"><circle cx="160" cy="110" r="72" fill="rgba(14,165,233,0.04)" stroke="var(--primary)" stroke-width="2.5"></circle><line x1="160" y1="110" x2="'+px+'" y2="'+py+'" stroke="var(--amber)" stroke-width="2.5" stroke-linecap="round"></line><line x1="160" y1="110" x2="'+px+'" y2="110" stroke="var(--teal)" stroke-width="2" stroke-dasharray="6 5"></line><line x1="'+px+'" y1="110" x2="'+px+'" y2="'+py+'" stroke="var(--rose)" stroke-width="2" stroke-dasharray="6 5"></line><path d="M184 110 A24 24 0 0 0 '+(160+24*Math.cos(angleRad))+' '+(110-24*Math.sin(angleRad))+'" stroke="var(--amber)" stroke-width="2" fill="none"></path>'+svgText(160,24,mainLabel,'middle',15.5,700,'var(--text-main)')+svgText(160,206,secondaryLabel,'middle',14.25,600,'var(--text-main)')+'</svg>';
postProcessSvg();
`;
    }

    function buildCircleMeasurePage(item, kind) {
        var isArea = kind === 'area';
        var isCirc = kind === 'circumference';
        var title = isArea ? 'Площадь круга' : (isCirc ? 'Длина окружности' : 'Диаметр окружности');
        var sampleRadius = 1;
        var sampleDiameter = 3;
        var sampleCircumference = 10;
        var sampleArea = 7.07;
        var calcBody = buildLayout(
            buildMethodSelect([
                { value: 'radius', label: 'По радиусу' },
                { value: 'diameter', label: 'По диаметру' },
                { value: isArea ? 'circumference' : 'area', label: isArea ? 'По длине окружности' : 'По площади круга' }
            ])
                + buildMethodGrids([
                    { id: 'grid_radius', html: buildUnitInputGroup('Радиус r', 'radius_value', 'unit_radius', 'm', formatInputNumber(sampleRadius, 2)) },
                    { id: 'grid_diameter', html: buildUnitInputGroup('Диаметр d', 'diameter_value', 'unit_diameter', 'm', formatInputNumber(sampleDiameter, 2)) },
                    {
                        id: isArea ? 'grid_circumference' : 'grid_area',
                        html: isArea
                            ? buildUnitInputGroup('Длина окружности L', 'circ_value', 'unit_circ', 'm', formatInputNumber(sampleCircumference, 2))
                            : buildAreaInputGroup('Площадь круга S', 'area_value', 'unit_area', 'm2', formatInputNumber(sampleArea, 2))
                    }
                ]),
            (isArea
                ? buildResultUnitGroup('Единица площади', areaUnitOptions, 'm2')
                : buildResultUnitGroup('Единица длины', lengthUnitOptions, 'm'))
                + buildPiConstantGroup('full')
                + buildRoundingGroup('2')
        );

        var formulaHtml = ''
            + formulaBlock(
                'Расчёт по радиусу',
                legendItem('blue', 'var(--primary)', 'r', 'радиус'),
                isArea ? 'S = π · <span style="color:var(--primary)">r</span>²' : (isCirc ? 'L = 2 · π · <span style="color:var(--primary)">r</span>' : 'd = 2 · <span style="color:var(--primary)">r</span>'),
                isArea ? 'Основная формула площади круга через радиус.' : (isCirc ? 'Длина окружности напрямую выражается через радиус.' : 'Диаметр равен удвоенному радиусу.')
            )
            + formulaBlock(
                'Расчёт по диаметру',
                legendItem('orange', 'var(--amber)', 'd', 'диаметр'),
                isArea ? 'S = π · <span style="color:var(--amber)">d</span>² / 4' : (isCirc ? 'L = π · <span style="color:var(--amber)">d</span>' : 'd = <span style="color:var(--amber)">d</span>'),
                'Формула удобна, когда известен полный размер окружности по ширине.'
            )
            + formulaBlock(
                isArea ? 'Расчёт по длине окружности' : 'Расчёт по площади',
                isArea
                    ? legendItem('green', 'var(--teal)', 'L', 'длина окружности')
                    : legendItem('green', 'var(--teal)', 'S', 'площадь круга'),
                isArea
                    ? 'S = <span style="color:var(--teal)">L</span>² / (4 · π)'
                    : 'd = 2 · √(<span style="color:var(--teal)">S</span> / π)',
                isArea ? 'Если длина окружности уже известна, радиус не нужен.' : 'Площадь позволяет восстановить размер круга через обратную формулу.'
            );

        var seoPayload = buildPlaceholderSeo(item);
        seoPayload.intro_paragraphs = [
            'Калькулятор «' + title + '» позволяет быстро посчитать результат по одному из трёх распространённых входных параметров.',
            'Выберите известную величину, задайте её в нужной единице и получите готовый ответ без ручной подстановки в обратные формулы.'
        ];
        seoPayload.features.left_items = isArea
            ? ['по радиусу', 'по диаметру', 'по длине окружности']
            : ['по радиусу', 'по диаметру или площади', 'автоматический перевод единиц'];
        seoPayload.examples = isArea
            ? [
                { topic: 'КРУГЛАЯ КЛУМБА', title: 'r = 1 м', rows: [{ label: 'Радиус', value: '1 м' }], total_label: 'Площадь', total_value: '3,14 м²', desc: 'Гипотетический расчёт для круглой клумбы, зоны мощения или основания под ёмкость.' },
                { topic: 'КРЫШКА КОЛОДЦА', title: 'd = 3 м', rows: [{ label: 'Диаметр', value: '3 м' }], total_label: 'Площадь', total_value: '7,07 м²', desc: 'Если известен полный диаметр круглой детали, площадь находится без ручного перевода к радиусу.' },
                { topic: 'КРУГОВАЯ РАЗМЕТКА', title: 'L = 10 м', rows: [{ label: 'Длина', value: '10 м' }], total_label: 'Площадь', total_value: '7,96 м²', desc: 'Полезно, когда на участке или в проекте уже известна длина окружности будущего круга.' }
            ]
            : [
                { topic: 'КРУГЛЫЙ СТОЛ', title: 'r = 1 м', rows: [{ label: 'Радиус', value: '1 м' }], total_label: title, total_value: isCirc ? '6,28 м' : '2 м', desc: 'Базовый расчёт линейного размера по известному радиусу круглой детали или площадки.' },
                { topic: 'ЛЮК ИЛИ КОЛЬЦО', title: 'd = 3 м', rows: [{ label: 'Диаметр', value: '3 м' }], total_label: title, total_value: isCirc ? '9,42 м' : '3 м', desc: 'Если известен полный размер окружности по чертежу, радиус вручную пересчитывать не нужно.' },
                { topic: 'ГОТОВАЯ ПЛОЩАДЬ', title: 'S = 7,07 м²', rows: [{ label: 'Площадь', value: '7,07 м²' }], total_label: title, total_value: isCirc ? '9,42 м' : '3 м', desc: 'Обратные формулы помогают быстро восстановить линейный размер круга по уже известной площади.' }
            ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var radiusMeters=0;var mode=val("calcMethod","radius");var lf=lengthFactors();var PI=getPiValue();'
                + 'if(mode==="radius"){radiusMeters=num("radius_value")*(lf[val("unit_radius","m")]||1);}'
                + 'else if(mode==="diameter"){radiusMeters=(num("diameter_value")*(lf[val("unit_diameter","m")]||1))/2;}'
                + 'else if(mode==="circumference"){radiusMeters=(num("circ_value")*(lf[val("unit_circ","m")]||1))/(2*PI);}'
                + 'else{var af=areaFactors();radiusMeters=Math.sqrt((num("area_value")*(af[val("unit_area","m2")]||1))/PI);}'
                + buildCircleSvgJs(
                    'mode==="radius"?"r = "+trimNum(num("radius_value"),2)+" "+txt("unit_radius","м"):(mode==="diameter"?"d = "+trimNum(num("diameter_value"),2)+" "+txt("unit_diameter","м"):' + (isArea ? '"L = "+trimNum(num("circ_value"),2)+" "+txt("unit_circ","м")' : '"S = "+trimNum(num("area_value"),2)+" "+txt("unit_area","м²")') + ')',
                    '"' + title + '"'
                )
            + '};'
            + 'window.calculateResult=function(){'
                + 'var mode=val("calcMethod","radius");var lf=lengthFactors();var af=areaFactors();var PI=getPiValue();var radiusMeters=0;'
                + 'if(mode==="radius"){radiusMeters=num("radius_value")*(lf[val("unit_radius","m")]||1);}'
                + 'else if(mode==="diameter"){radiusMeters=(num("diameter_value")*(lf[val("unit_diameter","m")]||1))/2;}'
                + 'else if(mode==="circumference"){radiusMeters=(num("circ_value")*(lf[val("unit_circ","m")]||1))/(2*PI);}'
                + 'else{radiusMeters=Math.sqrt((num("area_value")*(af[val("unit_area","m2")]||1))/PI);}'
                + 'if(!(radiusMeters>0)){return setMessage("Введите значение больше 0.");}'
                + 'var rounding=val("chGlobalRounding","2");'
                + (isArea
                    ? 'var unitCode=val("chGlobalResultUnit","m2");var unitLabel=txt("chGlobalResultUnit","м²");var finalValue=(PI*radiusMeters*radiusMeters)/(af[unitCode]||1);return setResult("' + title + '",finalValue,unitLabel,rounding,[]);'
                    : (isCirc
                        ? 'var unitCode=val("chGlobalResultUnit","m");var unitLabel=txt("chGlobalResultUnit","м");var finalValue=(2*PI*radiusMeters)/(lf[unitCode]||1);return setResult("' + title + '",finalValue,unitLabel,rounding,[{label:"Диаметр",value:trimNum((2*radiusMeters)/(lf[unitCode]||1),2)+" "+unitLabel}]);'
                        : 'var unitCode=val("chGlobalResultUnit","m");var unitLabel=txt("chGlobalResultUnit","м");var finalValue=(2*radiusMeters)/(lf[unitCode]||1);return setResult("' + title + '",finalValue,unitLabel,rounding,[{label:"Длина окружности",value:trimNum((2*PI*radiusMeters)/(lf[unitCode]||1),2)+" "+unitLabel}]);'))
            + '};'
        );

        return buildPage(
            item,
            {
                svg_mode: 'visible',
                svg_title: 'Геометрическая схема',
                svg_hint: 'Схема обновляется при смене метода и вводе данных',
                button_text: 'Рассчитать',
                calc_body: calcBody,
                formula_html: formulaHtml,
                guide_steps: buildGuideSteps([
                    { title: 'Выберите известную величину.', text: 'Можно считать от радиуса, диаметра или от уже известной длины окружности либо площади круга.' },
                    { title: 'Задайте размер и единицы.', text: 'Введите число и при необходимости смените единицу измерения рядом с полем ввода.' },
                    { title: 'Получите итог.', text: 'Калькулятор переведёт данные в базовую единицу, выполнит расчёт и покажет ответ с нужным округлением.' }
                ]),
                calc_js: calcJs
            },
            seoPayload,
            isArea
                ? 'Онлайн калькулятор площади круга по радиусу, диаметру или длине окружности с выбором единиц и наглядной схемой.'
                : (isCirc
                    ? 'Онлайн калькулятор длины окружности по радиусу, диаметру или площади круга.'
                    : 'Онлайн калькулятор диаметра окружности по радиусу, длине окружности или площади круга.')
        );
    }

    function buildSimplePage(item, config) {
        return buildPage(
            item,
            {
                svg_mode: config.svg_mode || 'hidden',
                svg_title: config.svg_title || '',
                svg_hint: config.svg_hint || '',
                button_text: config.button_text || 'Рассчитать',
                calc_body: config.calc_body,
                formula_html: config.formula_html,
                guide_steps: config.guide_steps || [],
                calc_js: config.calc_js
            },
            config.seo_payload || buildPlaceholderSeo(item),
            config.meta_desc || ('Онлайн калькулятор: ' + item.n + '.')
        );
    }

    function buildTwoLengthAreaPage(item, config) {
        var shape = config.shape || 'rectangle';
        var unitCode = config.defaultUnit || 'm';
        var resultUnit = config.resultUnit || 'm2';
        var usesPi = shape === 'ellipse' || expressionUsesPi(config.expression);
        var runtimeExpression = replacePiInExpression(config.expression);
        var unitLabel = getOptionLabel(lengthUnitOptions, unitCode, 'м');
        var resultLabel = getOptionLabel(areaUnitOptions, resultUnit, 'м²');
        var sampleA = parseFloat(config.placeholderA || '5') || 5;
        var sampleB = parseFloat(config.placeholderB || '4') || 4;
        var sampleCalc = new Function('a', 'b', 'PI', 'return ' + runtimeExpression + ';');
        var baseSample = sampleCalc(sampleA * (lengthFactorsMap[unitCode] || 1), sampleB * (lengthFactorsMap[unitCode] || 1), Math.PI);
        var extraFormulaHtml = shape === 'ellipse'
            ? ''
                + formulaBlock(
                    'Через полные оси',
                    legendItem('blue', 'var(--primary)', 'A', 'большая ось')
                        + legendItem('orange', 'var(--amber)', 'B', 'малая ось'),
                    'S = π · <span style="color:var(--primary)">A</span> · <span style="color:var(--amber)">B</span> / 4',
                    'Если известны полные оси, полуоси можно отдельно не вычислять.'
                )
                + formulaBlock(
                    'Приближённый периметр',
                    legendItem('blue', 'var(--primary)', config.tokenA || 'a', config.descA || config.labelA.toLowerCase())
                        + legendItem('orange', 'var(--amber)', config.tokenB || 'b', config.descB || config.labelB.toLowerCase()),
                    'P ≈ 2π · √((<span style="color:var(--primary)">a</span>² + <span style="color:var(--amber)">b</span>²) / 2)',
                    'Эта формула полезна, если кроме площади нужна ориентировочная длина контура эллипса.'
                )
            : ''
                + formulaBlock(
                    'Периметр фигуры',
                    legendItem('blue', 'var(--primary)', config.tokenA || 'a', config.descA || config.labelA.toLowerCase())
                        + legendItem('orange', 'var(--amber)', config.tokenB || 'b', config.descB || config.labelB.toLowerCase()),
                    'P = 2 · (<span style="color:var(--primary)">' + escapeHtml(config.tokenA || 'a') + '</span> + <span style="color:var(--amber)">' + escapeHtml(config.tokenB || 'b') + '</span>)',
                    'Периметр часто считают вместе с площадью для подбора отделки, профиля или рамки.'
                )
                + formulaBlock(
                    'Обратная формула',
                    legendItem('blue', 'var(--primary)', config.tokenA || 'a', config.descA || config.labelA.toLowerCase())
                        + legendItem('orange', 'var(--amber)', config.tokenB || 'b', config.descB || config.labelB.toLowerCase())
                        + legendItem('green', 'var(--teal)', 'S', 'площадь'),
                    '<span style="color:var(--primary)">' + escapeHtml(config.tokenA || 'a') + '</span> = <span style="color:var(--teal)">S</span> / <span style="color:var(--amber)">' + escapeHtml(config.tokenB || 'b') + '</span>',
                    'Формула помогает восстановить недостающий размер по известной площади и второй стороне.'
                );
        var calcBody = buildLayout(
            buildUnitInputGroup(config.labelA, 'input_a', 'unit_a', unitCode, config.placeholderA || '5')
                + buildUnitInputGroup(config.labelB, 'input_b', 'unit_b', unitCode, config.placeholderB || '4'),
            buildResultUnitGroup('Единица площади', areaUnitOptions, resultUnit)
                + (usesPi ? buildPiConstantGroup('full') : '')
                + buildRoundingGroup('2')
        );

        var formulaHtml = formulaBlock(
            config.formulaTitle || 'Формула',
            legendItem('blue', 'var(--primary)', config.tokenA || 'a', config.descA || config.labelA.toLowerCase())
                + legendItem('orange', 'var(--amber)', config.tokenB || 'b', config.descB || config.labelB.toLowerCase()),
            config.formulaBody,
            config.formulaNote || ''
        ) + extraFormulaHtml + (config.extraFormulaHtml || '');

        var seoPayload = config.seo_payload || buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'ПРИМЕР 1',
                config.resultTitle,
                [
                    { label: config.labelA, value: formatMeasure(sampleA, unitLabel, 2) },
                    { label: config.labelB, value: formatMeasure(sampleB, unitLabel, 2) }
                ],
                'Результат',
                formatMeasure(baseSample / (areaFactorsMap[resultUnit] || 1), resultLabel, 2),
                'Прямой расчёт по двум известным размерам без ручного перевода единиц.'
            ),
            buildExample(
                'ПРИМЕР 2',
                config.resultTitle,
                [
                    { label: config.labelA, value: formatMeasure(sampleA * 1.5, unitLabel, 2) },
                    { label: config.labelB, value: formatMeasure(sampleB * 1.25, unitLabel, 2) }
                ],
                'Результат',
                formatMeasure(sampleCalc(sampleA * 1.5 * (lengthFactorsMap[unitCode] || 1), sampleB * 1.25 * (lengthFactorsMap[unitCode] || 1), Math.PI) / (areaFactorsMap[resultUnit] || 1), resultLabel, 2),
                'Второй сценарий показывает, как меняется площадь при увеличении обеих сторон.'
            ),
            buildExample(
                'ПРИМЕР 3',
                config.resultTitle,
                [
                    { label: config.labelA, value: formatMeasure(sampleA * 0.8, unitLabel, 2) },
                    { label: config.labelB, value: formatMeasure(sampleB * 1.8, unitLabel, 2) }
                ],
                'Результат',
                formatMeasure(sampleCalc(sampleA * 0.8 * (lengthFactorsMap[unitCode] || 1), sampleB * 1.8 * (lengthFactorsMap[unitCode] || 1), Math.PI) / (areaFactorsMap[resultUnit] || 1), resultLabel, 2),
                'Подходит для сравнения нескольких вариантов размеров в одной и той же единице площади.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var lf=lengthFactors();var widthMeters=num("input_a")*(lf[val("unit_a","' + unitCode + '")]||1);var heightMeters=num("input_b")*(lf[val("unit_b","' + unitCode + '")]||1);'
                + (shape === 'ellipse'
                    ? buildEllipseSvgJs(
                        '"' + (config.tokenA || 'a') + ' = "+trimNum(num("input_a"),2)+" "+txt("unit_a","' + unitLabel + '")',
                        '"' + (config.tokenB || 'b') + ' = "+trimNum(num("input_b"),2)+" "+txt("unit_b","' + unitLabel + '")'
                    )
                    : buildRectangleSvgJs(
                        '"' + (config.tokenA || 'a') + ' = "+trimNum(num("input_a"),2)+" "+txt("unit_a","' + unitLabel + '")',
                        '"' + (config.tokenB || 'b') + ' = "+trimNum(num("input_b"),2)+" "+txt("unit_b","' + unitLabel + '")'
                    ))
                + '};'
            + 'window.calculateResult=function(){'
                + 'var lf=lengthFactors();var af=areaFactors();var a=num("input_a")*(lf[val("unit_a","' + unitCode + '")]||1);var b=num("input_b")*(lf[val("unit_b","' + unitCode + '")]||1);'
                + 'if(!(a>0)||!(b>0)){return setMessage("Введите оба значения больше 0.");}'
                + 'var unitCode=val("chGlobalResultUnit","' + resultUnit + '");var unitLabel=txt("chGlobalResultUnit","' + resultLabel + '");var rounding=val("chGlobalRounding","2");var PI=getPiValue();'
                + 'var finalValue=(' + runtimeExpression + ')/(af[unitCode]||1);'
                + 'return setResult("' + config.resultTitle + '",finalValue,unitLabel,rounding,[]);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: config.svg_mode || 'visible',
            svg_title: config.svg_title || 'Геометрическая схема',
            svg_hint: config.svg_hint || 'Схема обновляется при вводе размеров',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: config.guide_steps || buildGuideSteps([
                { title: 'Введите обе длины.', text: 'Каждое поле можно задавать в собственной единице измерения.' },
                { title: 'Проверьте метод.', text: 'Формула на вкладке «Формулы» показывает, какие именно размеры участвуют в расчёте.' },
                { title: 'Смотрите площадь в нужной единице.', text: 'Ответ можно сразу вывести в квадратных сантиметрах, метрах, футах и других единицах.' }
            ]),
            calc_js: calcJs,
            meta_desc: config.meta_desc,
            seo_payload: seoPayload
        });
    }

    function buildTwoLengthLengthPage(item, config) {
        var unitCode = config.defaultUnit || 'm';
        var resultUnit = config.resultUnit || 'm';
        var unitLabel = getOptionLabel(lengthUnitOptions, unitCode, 'м');
        var resultLabel = getOptionLabel(lengthUnitOptions, resultUnit, 'м');
        var sampleA = parseFloat(config.placeholderA || '5') || 5;
        var sampleB = parseFloat(config.placeholderB || '4') || 4;
        var sampleCalc = new Function('a', 'b', 'return ' + config.expression + ';');
        var calcBody = buildLayout(
            buildUnitInputGroup(config.labelA, 'input_a', 'unit_a', unitCode, config.placeholderA || '5')
                + buildUnitInputGroup(config.labelB, 'input_b', 'unit_b', unitCode, config.placeholderB || '4'),
            buildResultUnitGroup('Единица длины', lengthUnitOptions, resultUnit) + buildRoundingGroup('2')
        );

        var formulaHtml = formulaBlock(
            config.formulaTitle || 'Формула',
            legendItem('blue', 'var(--primary)', config.tokenA || 'a', config.descA || config.labelA.toLowerCase())
                + legendItem('orange', 'var(--amber)', config.tokenB || 'b', config.descB || config.labelB.toLowerCase()),
            config.formulaBody,
            config.formulaNote || ''
        )
            + formulaBlock(
                'Квадрат диагонали',
                legendItem('blue', 'var(--primary)', config.tokenA || 'a', config.descA || config.labelA.toLowerCase())
                    + legendItem('orange', 'var(--amber)', config.tokenB || 'b', config.descB || config.labelB.toLowerCase())
                    + legendItem('green', 'var(--teal)', 'd', 'диагональ'),
                '<span style="color:var(--teal)">d</span>² = <span style="color:var(--primary)">' + escapeHtml(config.tokenA || 'a') + '</span>² + <span style="color:var(--amber)">' + escapeHtml(config.tokenB || 'b') + '</span>²',
                'Эта запись удобна для быстрой проверки расчёта по теореме Пифагора.'
            )
            + formulaBlock(
                'Обратная формула',
                legendItem('blue', 'var(--primary)', config.tokenA || 'a', config.descA || config.labelA.toLowerCase())
                    + legendItem('orange', 'var(--amber)', config.tokenB || 'b', config.descB || config.labelB.toLowerCase())
                    + legendItem('green', 'var(--teal)', 'd', 'диагональ'),
                '<span style="color:var(--primary)">' + escapeHtml(config.tokenA || 'a') + '</span> = √(<span style="color:var(--teal)">d</span>² - <span style="color:var(--amber)">' + escapeHtml(config.tokenB || 'b') + '</span>²)',
                'Если известна диагональ и одна сторона, вторую сторону можно найти обратным расчётом.'
            )
            + (config.extraFormulaHtml || '');

        var seoPayload = config.seo_payload || buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'ПРИМЕР 1',
                config.resultTitle,
                [
                    { label: config.labelA, value: formatMeasure(sampleA, unitLabel, 2) },
                    { label: config.labelB, value: formatMeasure(sampleB, unitLabel, 2) }
                ],
                'Результат',
                formatMeasure(sampleCalc(sampleA * (lengthFactorsMap[unitCode] || 1), sampleB * (lengthFactorsMap[unitCode] || 1)) / (lengthFactorsMap[resultUnit] || 1), resultLabel, 2),
                'Базовый расчёт длины по двум известным сторонам.'
            ),
            buildExample(
                'ПРИМЕР 2',
                config.resultTitle,
                [
                    { label: config.labelA, value: formatMeasure(sampleA * 2, unitLabel, 2) },
                    { label: config.labelB, value: formatMeasure(sampleB * 1.5, unitLabel, 2) }
                ],
                'Результат',
                formatMeasure(sampleCalc(sampleA * 2 * (lengthFactorsMap[unitCode] || 1), sampleB * 1.5 * (lengthFactorsMap[unitCode] || 1)) / (lengthFactorsMap[resultUnit] || 1), resultLabel, 2),
                'Показывает, как меняется диагональ при росте обеих сторон.'
            ),
            buildExample(
                'ПРИМЕР 3',
                config.resultTitle,
                [
                    { label: config.labelA, value: formatMeasure(sampleA * 0.6, unitLabel, 2) },
                    { label: config.labelB, value: formatMeasure(sampleB * 2.2, unitLabel, 2) }
                ],
                'Результат',
                formatMeasure(sampleCalc(sampleA * 0.6 * (lengthFactorsMap[unitCode] || 1), sampleB * 2.2 * (lengthFactorsMap[unitCode] || 1)) / (lengthFactorsMap[resultUnit] || 1), resultLabel, 2),
                'Полезно для сравнения вытянутых и почти квадратных прямоугольников.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var lf=lengthFactors();var widthMeters=num("input_a")*(lf[val("unit_a","' + unitCode + '")]||1);var heightMeters=num("input_b")*(lf[val("unit_b","' + unitCode + '")]||1);'
                + buildRectangleSvgJs(
                    '"' + (config.tokenA || 'a') + ' = "+trimNum(num("input_a"),2)+" "+txt("unit_a","' + unitLabel + '")',
                    '"' + (config.tokenB || 'b') + ' = "+trimNum(num("input_b"),2)+" "+txt("unit_b","' + unitLabel + '")'
                )
                + '};'
            + 'window.calculateResult=function(){'
                + 'var lf=lengthFactors();var a=num("input_a")*(lf[val("unit_a","' + unitCode + '")]||1);var b=num("input_b")*(lf[val("unit_b","' + unitCode + '")]||1);'
                + 'if(!(a>0)||!(b>0)){return setMessage("Введите оба значения больше 0.");}'
                + 'var unitCode=val("chGlobalResultUnit","' + resultUnit + '");var unitLabel=txt("chGlobalResultUnit","' + resultLabel + '");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=(' + config.expression + ')/(lf[unitCode]||1);'
                + 'return setResult("' + config.resultTitle + '",finalValue,unitLabel,rounding,[]);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: config.svg_mode || 'visible',
            svg_title: config.svg_title || 'Геометрическая схема',
            svg_hint: config.svg_hint || 'Схема прямоугольника обновляется при вводе данных',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: config.guide_steps || buildGuideSteps([
                { title: 'Введите исходные размеры.', text: 'Каждая длина вводится в своей единице измерения, если это удобно для задачи.' },
                { title: 'Проверьте формулу.', text: 'На вкладке с формулами показано, как именно вычисляется итоговая длина.' },
                { title: 'Получите результат.', text: 'Ответ выводится в выбранной единице длины и сразу готов для дальнейшего использования.' }
            ]),
            calc_js: calcJs,
            meta_desc: config.meta_desc,
            seo_payload: seoPayload
        });
    }

    function buildRadiusHeightVolumePage(item, config) {
        var shape = config.shape || 'cylinder';
        var unitCode = config.defaultUnit || 'm';
        var resultUnit = config.resultUnit || 'm3';
        var areaUnit = areaCodeFromLengthUnit(unitCode);
        var usesPi = expressionUsesPi(config.expression);
        var runtimeExpression = replacePiInExpression(config.expression);
        var unitLabel = getOptionLabel(lengthUnitOptions, unitCode, 'м');
        var areaLabel = getOptionLabel(areaUnitOptions, areaUnit, 'м²');
        var resultLabel = getOptionLabel(volumeUnitOptions, resultUnit, 'м³');
        var sampleRadius = parseFloat(config.placeholderRadius || (shape === 'cone' ? '0.6' : '0.4')) || (shape === 'cone' ? 0.6 : 0.4);
        var sampleHeight = parseFloat(config.placeholderHeight || (shape === 'cone' ? '1.1' : '1.2')) || (shape === 'cone' ? 1.1 : 1.2);
        var sampleDiameter = parseFloat(config.placeholderDiameter || (shape === 'cone' ? '1.3' : '1.1')) || (shape === 'cone' ? 1.3 : 1.1);
        var sampleDiameterHeight = parseFloat(config.placeholderDiameterHeight || (shape === 'cone' ? '1.4' : '1.6')) || (shape === 'cone' ? 1.4 : 1.6);
        var sampleBaseArea = parseFloat(config.placeholderBaseArea || (shape === 'cone' ? '1.3' : '0.95')) || (shape === 'cone' ? 1.3 : 0.95);
        var sampleBaseHeight = parseFloat(config.placeholderBaseHeight || (shape === 'cone' ? '1.2' : '1.05')) || (shape === 'cone' ? 1.2 : 1.05);
        var sampleDiameterRadius = sampleDiameter / 2;
        var sampleCalc = new Function('radius', 'height', 'PI', 'return ' + runtimeExpression + ';');
        var sampleBaseAreaMeters = sampleBaseArea * (areaFactorsMap[areaUnit] || 1);
        var sampleBaseHeightMeters = sampleBaseHeight * (lengthFactorsMap[unitCode] || 1);
        var sampleBaseResult = shape === 'cone'
            ? (sampleBaseAreaMeters * sampleBaseHeightMeters) / 3
            : (sampleBaseAreaMeters * sampleBaseHeightMeters);
        var calcBody = buildLayout(
            buildMethodSelect([
                { value: 'method1', label: 'По радиусу и высоте' },
                { value: 'method2', label: 'По диаметру и высоте' },
                { value: 'method3', label: 'По площади основания и высоте' }
            ]) + buildMethodGrids([
                {
                    id: 'grid_method1',
                    html: buildUnitInputGroup(config.labelRadius || 'Радиус r', 'radius_value', 'unit_radius', unitCode, String(sampleRadius))
                        + buildUnitInputGroup(config.labelHeight || 'Высота h', 'height_value', 'unit_height', unitCode, String(sampleHeight))
                },
                {
                    id: 'grid_method2',
                    html: buildUnitInputGroup('Диаметр d', 'diameter_value', 'unit_diameter', unitCode, formatInputNumber(sampleDiameter, 2))
                        + buildUnitInputGroup(config.labelHeight || 'Высота h', 'diameter_height', 'unit_diameter_height', unitCode, formatInputNumber(sampleDiameterHeight, 2))
                },
                {
                    id: 'grid_method3',
                    html: buildAreaInputGroup('Площадь основания Sосн', 'base_area_value', 'unit_base_area', areaUnit, formatInputNumber(sampleBaseArea, 2))
                        + buildUnitInputGroup(config.labelHeight || 'Высота h', 'base_height', 'unit_base_height', unitCode, formatInputNumber(sampleBaseHeight, 2))
                }
            ]),
            buildResultUnitGroup(config.resultLabel || 'Единица объёма', volumeUnitOptions, resultUnit)
                + (usesPi ? buildPiConstantGroup('full') : '')
                + buildRoundingGroup('2')
        );

        var formulaHtml = formulaBlock(
            'По радиусу и высоте',
            legendItem('blue', 'var(--primary)', config.tokenR || 'r', config.descR || 'радиус')
                + legendItem('green', 'var(--teal)', config.tokenH || 'h', config.descH || 'высота'),
            config.formulaBody,
            config.formulaNote || ''
        )
            + formulaBlock(
                'По диаметру и высоте',
                legendItem('orange', 'var(--amber)', 'd', 'диаметр')
                    + legendItem('green', 'var(--teal)', config.tokenH || 'h', config.descH || 'высота'),
                shape === 'cone'
                    ? 'V = π · <span style="color:var(--amber)">d</span>² · <span style="color:var(--teal)">' + escapeHtml(config.tokenH || 'h') + '</span> / 12'
                    : 'V = π · <span style="color:var(--amber)">d</span>² · <span style="color:var(--teal)">' + escapeHtml(config.tokenH || 'h') + '</span> / 4',
                'Этот способ удобен, когда известен полный поперечный размер основания.'
            )
            + formulaBlock(
                'По площади основания и высоте',
                legendItem('orange', 'var(--amber)', 'Sосн', 'площадь основания')
                    + legendItem('green', 'var(--teal)', config.tokenH || 'h', config.descH || 'высота'),
                shape === 'cone'
                    ? 'V = <span style="color:var(--amber)">Sосн</span> · <span style="color:var(--teal)">' + escapeHtml(config.tokenH || 'h') + '</span> / 3'
                    : 'V = <span style="color:var(--amber)">Sосн</span> · <span style="color:var(--teal)">' + escapeHtml(config.tokenH || 'h') + '</span>',
                'Метод полезен, если площадь основания уже получена на предыдущем шаге проекта или расчёта.'
            )
            + (config.extraFormulaHtml || '');

        var seoPayload = config.seo_payload || buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                shape === 'cone' ? 'ЗАГРУЗОЧНЫЙ БУНКЕР' : 'БАК ДЛЯ ВОДЫ',
                config.resultTitle,
                [
                    { label: config.labelRadius || 'Радиус r', value: formatMeasure(sampleRadius, unitLabel, 2) },
                    { label: config.labelHeight || 'Высота h', value: formatMeasure(sampleHeight, unitLabel, 2) }
                ],
                'Объём',
                formatMeasure(sampleCalc(sampleRadius * (lengthFactorsMap[unitCode] || 1), sampleHeight * (lengthFactorsMap[unitCode] || 1), Math.PI) / (volumeFactorsMap[resultUnit] || 1), resultLabel, 2),
                shape === 'cone'
                    ? 'Гипотетический пример для оценки объёма воронки или бункера по радиусу входа и рабочей высоте.'
                    : 'Гипотетический пример для садовой ёмкости или вертикального бака по радиусу основания и высоте.'
            ),
            buildExample(
                shape === 'cone' ? 'МЕТАЛЛИЧЕСКИЙ КОЛПАК' : 'КРУГЛАЯ ЦИСТЕРНА',
                config.resultTitle,
                [
                    { label: 'Диаметр d', value: formatMeasure(sampleDiameter, unitLabel, 2) },
                    { label: config.labelHeight || 'Высота h', value: formatMeasure(sampleDiameterHeight, unitLabel, 2) }
                ],
                'Объём',
                formatMeasure(sampleCalc(sampleDiameterRadius * (lengthFactorsMap[unitCode] || 1), sampleDiameterHeight * (lengthFactorsMap[unitCode] || 1), Math.PI) / (volumeFactorsMap[resultUnit] || 1), resultLabel, 2),
                shape === 'cone'
                    ? 'Удобно, когда на чертеже указан именно диаметр основания, а не радиус.'
                    : 'Такой сценарий подходит для резервуара, где известен полный диаметр корпуса и высота заполнения.'
            ),
            buildExample(
                'ПРОЕКТНЫЙ РАСЧЁТ',
                config.resultTitle,
                [
                    { label: 'Площадь основания Sосн', value: formatMeasure(sampleBaseArea, areaLabel, 2) },
                    { label: config.labelHeight || 'Высота h', value: formatMeasure(sampleBaseHeight, unitLabel, 2) }
                ],
                'Объём',
                formatMeasure(sampleBaseResult / (volumeFactorsMap[resultUnit] || 1), resultLabel, 2),
                'Этот сценарий подходит, когда площадь основания уже посчитана отдельно и нужно быстро получить итоговый объём.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();var af=areaFactors();var PI=getPiValue();var radiusMeters=0;var heightMeters=0;'
                + 'if(mode==="method1"){radiusMeters=num("radius_value")*(lf[val("unit_radius","' + unitCode + '")]||1);heightMeters=num("height_value")*(lf[val("unit_height","' + unitCode + '")]||1);}'
                + 'else if(mode==="method2"){radiusMeters=(num("diameter_value")*(lf[val("unit_diameter","' + unitCode + '")]||1))/2;heightMeters=num("diameter_height")*(lf[val("unit_diameter_height","' + unitCode + '")]||1);}'
                + 'else{var baseAreaMeters=num("base_area_value")*(af[val("unit_base_area","' + areaUnit + '")]||1);radiusMeters=Math.sqrt(Math.max(baseAreaMeters,0)/PI);heightMeters=num("base_height")*(lf[val("unit_base_height","' + unitCode + '")]||1);}'
                + (shape === 'cone'
                    ? buildConeSvgJs(
                        'mode==="method1"?"' + escapeHtml(config.tokenR || 'r') + ' = "+trimNum(num("radius_value"),2)+" "+txt("unit_radius","' + unitLabel + '"):(mode==="method2"?"d = "+trimNum(num("diameter_value"),2)+" "+txt("unit_diameter","' + unitLabel + '"):"Sосн = "+trimNum(num("base_area_value"),2)+" "+txt("unit_base_area","' + areaLabel + '"))',
                        'mode==="method1"?"' + escapeHtml(config.tokenH || 'h') + ' = "+trimNum(num("height_value"),2)+" "+txt("unit_height","' + unitLabel + '"):(mode==="method2"?"' + escapeHtml(config.tokenH || 'h') + ' = "+trimNum(num("diameter_height"),2)+" "+txt("unit_diameter_height","' + unitLabel + '"):"' + escapeHtml(config.tokenH || 'h') + ' = "+trimNum(num("base_height"),2)+" "+txt("unit_base_height","' + unitLabel + '"))'
                    )
                    : buildCylinderSvgJs(
                        'mode==="method1"?"' + escapeHtml(config.tokenR || 'r') + ' = "+trimNum(num("radius_value"),2)+" "+txt("unit_radius","' + unitLabel + '"):(mode==="method2"?"d = "+trimNum(num("diameter_value"),2)+" "+txt("unit_diameter","' + unitLabel + '"):"Sосн = "+trimNum(num("base_area_value"),2)+" "+txt("unit_base_area","' + areaLabel + '"))',
                        'mode==="method1"?"' + escapeHtml(config.tokenH || 'h') + ' = "+trimNum(num("height_value"),2)+" "+txt("unit_height","' + unitLabel + '"):(mode==="method2"?"' + escapeHtml(config.tokenH || 'h') + ' = "+trimNum(num("diameter_height"),2)+" "+txt("unit_diameter_height","' + unitLabel + '"):"' + escapeHtml(config.tokenH || 'h') + ' = "+trimNum(num("base_height"),2)+" "+txt("unit_base_height","' + unitLabel + '"))'
                    ))
                + '};'
            + 'window.calculateResult=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();var af=areaFactors();var vf=volumeFactors();var PI=getPiValue();var radius=0;var height=0;'
                + 'if(mode==="method1"){radius=num("radius_value")*(lf[val("unit_radius","' + unitCode + '")]||1);height=num("height_value")*(lf[val("unit_height","' + unitCode + '")]||1);if(!(radius>0)||!(height>0)){return setMessage("Введите радиус и высоту больше 0.");}}'
                + 'else if(mode==="method2"){radius=(num("diameter_value")*(lf[val("unit_diameter","' + unitCode + '")]||1))/2;height=num("diameter_height")*(lf[val("unit_diameter_height","' + unitCode + '")]||1);if(!(radius>0)||!(height>0)){return setMessage("Введите диаметр и высоту больше 0.");}}'
                + 'else{var baseArea=num("base_area_value")*(af[val("unit_base_area","' + areaUnit + '")]||1);height=num("base_height")*(lf[val("unit_base_height","' + unitCode + '")]||1);if(!(baseArea>0)||!(height>0)){return setMessage("Введите площадь основания и высоту больше 0.");}radius=Math.sqrt(baseArea/PI);}'
                + 'var unitCode=val("chGlobalResultUnit","' + resultUnit + '");var unitLabel=txt("chGlobalResultUnit","' + resultLabel + '");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=(' + runtimeExpression + ')/(vf[unitCode]||1);'
                + 'var baseAreaValue=PI*radius*radius;'
                + 'var baseAreaCode=mode==="method3"?val("unit_base_area","' + areaUnit + '"):areaCodeFromLength(val(mode==="method1"?"unit_radius":"unit_diameter","' + unitCode + '"));'
                + 'var baseAreaLabel=mode==="method3"?txt("unit_base_area","' + areaLabel + '"):areaLabelFromLength(val(mode==="method1"?"unit_radius":"unit_diameter","' + unitCode + '"));'
                + 'var rows=[{label:"Площадь основания",value:trimNum(baseAreaValue/(af[baseAreaCode]||1),2)+" "+baseAreaLabel}];'
                + 'return setResult("' + config.resultTitle + '",finalValue,unitLabel,rounding,rows);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: config.svg_mode || 'visible',
            svg_title: config.svg_title || 'Геометрическая схема',
            svg_hint: config.svg_hint || 'Схема объёмной фигуры обновляется при вводе размеров',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: config.guide_steps || buildGuideSteps([
                { title: 'Выберите известный способ расчёта.', text: 'Калькулятор поддерживает расчёт по радиусу и высоте, по диаметру и высоте, а также по площади основания и высоте.' },
                { title: 'Введите размеры в метрах или переключите единицы.', text: 'Поля уже заполнены тестовыми значениями, поэтому схема строится сразу после открытия страницы.' },
                { title: 'Получите объём.', text: 'Ответ можно вывести в кубических метрах, литрах и других единицах объёма без ручного пересчёта.' }
            ]),
            calc_js: calcJs,
            meta_desc: config.meta_desc,
            seo_payload: seoPayload
        });
    }

    function buildRadiusHeightAreaPage(item, config) {
        var unitCode = config.defaultUnit || 'm';
        var resultUnit = config.resultUnit || 'm2';
        var usesPi = expressionUsesPi(config.expression);
        var runtimeExpression = replacePiInExpression(config.expression);
        var unitLabel = getOptionLabel(lengthUnitOptions, unitCode, 'м');
        var resultLabel = getOptionLabel(areaUnitOptions, resultUnit, 'м²');
        var sampleRadius = parseFloat(config.placeholderRadius || '0.4') || 0.4;
        var sampleHeight = parseFloat(config.placeholderHeight || '1.2') || 1.2;
        var sampleDiameter = parseFloat(config.placeholderDiameter || '1.1') || 1.1;
        var sampleDiameterHeight = parseFloat(config.placeholderDiameterHeight || '1.5') || 1.5;
        var sampleDiameterRadius = sampleDiameter / 2;
        var sampleCalc = new Function('radius', 'height', 'PI', 'return ' + runtimeExpression + ';');
        var calcBody = buildLayout(
            buildMethodSelect([
                { value: 'method1', label: 'По радиусу и высоте' },
                { value: 'method2', label: 'По диаметру и высоте' }
            ]) + buildMethodGrids([
                {
                    id: 'grid_method1',
                    html: buildUnitInputGroup(config.labelRadius || 'Радиус r', 'radius_value', 'unit_radius', unitCode, String(sampleRadius))
                        + buildUnitInputGroup(config.labelHeight || 'Высота h', 'height_value', 'unit_height', unitCode, String(sampleHeight))
                },
                {
                    id: 'grid_method2',
                    html: buildUnitInputGroup('Диаметр d', 'diameter_value', 'unit_diameter', unitCode, formatInputNumber(sampleDiameter, 2))
                        + buildUnitInputGroup(config.labelHeight || 'Высота h', 'diameter_height', 'unit_diameter_height', unitCode, formatInputNumber(sampleDiameterHeight, 2))
                }
            ]),
            buildResultUnitGroup(config.resultLabel || 'Единица площади', areaUnitOptions, resultUnit)
                + (usesPi ? buildPiConstantGroup('full') : '')
                + buildRoundingGroup('2')
        );

        var formulaHtml = formulaBlock(
            'По радиусу и высоте',
            legendItem('blue', 'var(--primary)', config.tokenR || 'r', config.descR || 'радиус')
                + legendItem('green', 'var(--teal)', config.tokenH || 'h', config.descH || 'высота'),
            config.formulaBody,
            config.formulaNote || ''
        )
            + formulaBlock(
                'По диаметру и высоте',
                legendItem('orange', 'var(--amber)', 'd', 'диаметр')
                    + legendItem('green', 'var(--teal)', config.tokenH || 'h', config.descH || 'высота'),
                'S = π · <span style="color:var(--amber)">d</span> · (<span style="color:var(--amber)">d</span> / 2 + <span style="color:var(--teal)">' + escapeHtml(config.tokenH || 'h') + '</span>)',
                'Формула удобна, когда в техническом задании указан диаметр корпуса, а не радиус.'
            )
            + formulaBlock(
                'Боковая поверхность',
                legendItem('blue', 'var(--primary)', config.tokenR || 'r', config.descR || 'радиус')
                    + legendItem('green', 'var(--teal)', config.tokenH || 'h', config.descH || 'высота'),
                'Sбок = 2π · <span style="color:var(--primary)">' + escapeHtml(config.tokenR || 'r') + '</span> · <span style="color:var(--teal)">' + escapeHtml(config.tokenH || 'h') + '</span>',
                'Этот блок полезен, когда нужно отдельно оценить только боковую обшивку без двух оснований.'
            )
            + formulaBlock(
                'Площадь оснований',
                legendItem('blue', 'var(--primary)', config.tokenR || 'r', config.descR || 'радиус')
                    + legendItem('orange', 'var(--amber)', 'Sосн', 'площадь основания'),
                '2Sосн = 2π · <span style="color:var(--primary)">' + escapeHtml(config.tokenR || 'r') + '</span>²',
                'Полная площадь поверхности складывается из боковой части и двух одинаковых оснований.'
            )
            + (config.extraFormulaHtml || '');

        var seoPayload = config.seo_payload || buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'МЕТАЛЛИЧЕСКИЙ БАК',
                config.resultTitle,
                [
                    { label: config.labelRadius || 'Радиус r', value: formatMeasure(sampleRadius, unitLabel, 2) },
                    { label: config.labelHeight || 'Высота h', value: formatMeasure(sampleHeight, unitLabel, 2) }
                ],
                'Площадь',
                formatMeasure(sampleCalc(sampleRadius * (lengthFactorsMap[unitCode] || 1), sampleHeight * (lengthFactorsMap[unitCode] || 1), Math.PI) / (areaFactorsMap[resultUnit] || 1), resultLabel, 2),
                'Гипотетический пример для оценки площади окраски или обшивки вертикального цилиндрического корпуса.'
            ),
            buildExample(
                'ТЕХНИЧЕСКИЙ ЧЕРТЁЖ',
                config.resultTitle,
                [
                    { label: 'Диаметр d', value: formatMeasure(sampleDiameter, unitLabel, 2) },
                    { label: config.labelHeight || 'Высота h', value: formatMeasure(sampleDiameterHeight, unitLabel, 2) }
                ],
                'Площадь',
                formatMeasure(sampleCalc(sampleDiameterRadius * (lengthFactorsMap[unitCode] || 1), sampleDiameterHeight * (lengthFactorsMap[unitCode] || 1), Math.PI) / (areaFactorsMap[resultUnit] || 1), resultLabel, 2),
                'Подходит для ситуации, когда в проекте известен полный диаметр резервуара и рабочая высота.'
            ),
            buildExample(
                'ОБЛИЦОВКА КОРПУСА',
                config.resultTitle,
                [
                    { label: config.labelRadius || 'Радиус r', value: formatMeasure(sampleRadius * 1.25, unitLabel, 2) },
                    { label: config.labelHeight || 'Высота h', value: formatMeasure(sampleHeight * 0.85, unitLabel, 2) }
                ],
                'Площадь',
                formatMeasure(sampleCalc(sampleRadius * 1.25 * (lengthFactorsMap[unitCode] || 1), sampleHeight * 0.85 * (lengthFactorsMap[unitCode] || 1), Math.PI) / (areaFactorsMap[resultUnit] || 1), resultLabel, 2),
                'Удобно для быстрой прикидки листового материала, утеплителя или краски на цилиндрический элемент.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();var radiusMeters=0;var heightMeters=0;'
                + 'if(mode==="method1"){radiusMeters=num("radius_value")*(lf[val("unit_radius","' + unitCode + '")]||1);heightMeters=num("height_value")*(lf[val("unit_height","' + unitCode + '")]||1);}'
                + 'else{radiusMeters=(num("diameter_value")*(lf[val("unit_diameter","' + unitCode + '")]||1))/2;heightMeters=num("diameter_height")*(lf[val("unit_diameter_height","' + unitCode + '")]||1);}'
                + buildCylinderSvgJs(
                    'mode==="method1"?"' + escapeHtml(config.tokenR || 'r') + ' = "+trimNum(num("radius_value"),2)+" "+txt("unit_radius","' + unitLabel + '"):"d = "+trimNum(num("diameter_value"),2)+" "+txt("unit_diameter","' + unitLabel + '")',
                    'mode==="method1"?"' + escapeHtml(config.tokenH || 'h') + ' = "+trimNum(num("height_value"),2)+" "+txt("unit_height","' + unitLabel + '"):"' + escapeHtml(config.tokenH || 'h') + ' = "+trimNum(num("diameter_height"),2)+" "+txt("unit_diameter_height","' + unitLabel + '")'
                )
                + '};'
            + 'window.calculateResult=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();var af=areaFactors();var PI=getPiValue();var radius=0;var height=0;'
                + 'if(mode==="method1"){radius=num("radius_value")*(lf[val("unit_radius","' + unitCode + '")]||1);height=num("height_value")*(lf[val("unit_height","' + unitCode + '")]||1);if(!(radius>0)||!(height>0)){return setMessage("Введите радиус и высоту больше 0.");}}'
                + 'else{radius=(num("diameter_value")*(lf[val("unit_diameter","' + unitCode + '")]||1))/2;height=num("diameter_height")*(lf[val("unit_diameter_height","' + unitCode + '")]||1);if(!(radius>0)||!(height>0)){return setMessage("Введите диаметр и высоту больше 0.");}}'
                + 'var unitCode=val("chGlobalResultUnit","' + resultUnit + '");var unitLabel=txt("chGlobalResultUnit","' + resultLabel + '");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=(' + runtimeExpression + ')/(af[unitCode]||1);'
                + 'var lateral=2*PI*radius*height;var bases=2*PI*radius*radius;'
                + 'var rows=['
                    + '{label:"Боковая поверхность",value:trimNum(lateral/(af[unitCode]||1),2)+" "+unitLabel},'
                    + '{label:"Два основания",value:trimNum(bases/(af[unitCode]||1),2)+" "+unitLabel}'
                + '];'
                + 'return setResult("' + config.resultTitle + '",finalValue,unitLabel,rounding,rows);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: config.svg_mode || 'visible',
            svg_title: config.svg_title || 'Геометрическая схема',
            svg_hint: config.svg_hint || 'Схема поверхности обновляется при вводе радиуса и высоты',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: config.guide_steps || buildGuideSteps([
                { title: 'Выберите известный способ ввода.', text: 'Калькулятор считает площадь поверхности цилиндра как по радиусу и высоте, так и по диаметру и высоте.' },
                { title: 'Используйте готовые тестовые значения.', text: 'Поля уже заполнены, поэтому схема строится сразу и её можно сразу проверять или заменять своими размерами.' },
                { title: 'Получите площадь поверхности.', text: 'В ответе отдельно показываются боковая поверхность и вклад двух оснований, что удобно для оценки покрытия и материала.' }
            ]),
            calc_js: calcJs,
            meta_desc: config.meta_desc,
            seo_payload: seoPayload
        });
    }

    function buildSingleLengthVolumePage(item, config) {
        var shape = config.shape || 'cube';
        var unitCode = config.defaultUnit || 'm';
        var resultUnit = config.resultUnit || 'm3';
        var usesPi = shape === 'sphere' || expressionUsesPi(config.expression);
        var runtimeExpression = replacePiInExpression(config.expression);
        var unitLabel = getOptionLabel(lengthUnitOptions, unitCode, 'м');
        var resultLabel = getOptionLabel(volumeUnitOptions, resultUnit, 'м³');
        var sampleValue = parseFloat(config.placeholder || (shape === 'sphere' ? '0.6' : '0.8')) || (shape === 'sphere' ? 0.6 : 0.8);
        var sampleDiameter = parseFloat(config.placeholderDiameter || (shape === 'sphere' ? '1.5' : String(sampleValue * 2))) || (shape === 'sphere' ? 1.5 : sampleValue * 2);
        var sampleCalc = new Function('a', 'PI', 'return ' + runtimeExpression + ';');
        var calcBody = shape === 'sphere'
            ? buildLayout(
                buildMethodSelect([
                    { value: 'method1', label: 'По радиусу' },
                    { value: 'method2', label: 'По диаметру' }
                ]) + buildMethodGrids([
                    {
                        id: 'grid_method1',
                        html: buildUnitInputGroup(config.label || 'Радиус r', 'input_a', 'unit_a', unitCode, String(sampleValue))
                    },
                    {
                        id: 'grid_method2',
                        html: buildUnitInputGroup('Диаметр d', 'diameter_value', 'unit_diameter', unitCode, formatInputNumber(sampleDiameter, 2))
                    }
                ]),
                buildResultUnitGroup(config.resultLabel || 'Единица объёма', volumeUnitOptions, resultUnit)
                    + (usesPi ? buildPiConstantGroup('full') : '')
                    + buildRoundingGroup('2')
            )
            : buildLayout(
                buildUnitInputGroup(config.label || 'Сторона a', 'input_a', 'unit_a', unitCode, String(sampleValue)),
                buildResultUnitGroup(config.resultLabel || 'Единица объёма', volumeUnitOptions, resultUnit) + buildRoundingGroup('2')
            );

        var formulaHtml = shape === 'sphere'
            ? formulaBlock(
                'По радиусу',
                legendItem('blue', 'var(--primary)', config.token || 'r', config.description || 'радиус шара'),
                config.formulaBody,
                config.formulaNote || ''
            )
                + formulaBlock(
                    'По диаметру',
                    legendItem('orange', 'var(--amber)', 'd', 'диаметр'),
                    'V = π · <span style="color:var(--amber)">d</span>³ / 6',
                    'Если известен диаметр шара, радиус отдельно вычислять не требуется.'
                )
                + formulaBlock(
                    'Площадь поверхности',
                    legendItem('blue', 'var(--primary)', config.token || 'r', config.description || 'радиус')
                        + legendItem('green', 'var(--teal)', 'S', 'площадь поверхности'),
                    'S = 4π · <span style="color:var(--primary)">' + escapeHtml(config.token || 'r') + '</span>²',
                    'Дополнительная формула полезна для оценки оболочки сферы или площади покрытия.'
                )
                + (config.extraFormulaHtml || '')
            : formulaBlock(
                config.formulaTitle || 'Формула',
                legendItem('blue', 'var(--primary)', config.token || 'a', config.description || config.label.toLowerCase()),
                config.formulaBody,
                config.formulaNote || ''
            )
                + formulaBlock(
                    'Площадь поверхности',
                    legendItem('blue', 'var(--primary)', config.token || 'a', config.description || config.label.toLowerCase())
                        + legendItem('green', 'var(--teal)', 'S', 'площадь поверхности'),
                    'S = 6 · <span style="color:var(--primary)">' + escapeHtml(config.token || 'a') + '</span>²',
                    'При расчёте куба площадь поверхности часто нужна вместе с объёмом.'
                )
                + formulaBlock(
                    'Пространственная диагональ',
                    legendItem('blue', 'var(--primary)', config.token || 'a', config.description || config.label.toLowerCase())
                        + legendItem('orange', 'var(--amber)', 'd', 'диагональ куба'),
                    'd = <span style="color:var(--primary)">' + escapeHtml(config.token || 'a') + '</span> · √3',
                    'Диагональ помогает оценить габарит куба внутри контейнера или корпуса.'
                )
                + (config.extraFormulaHtml || '');

        var seoPayload = config.seo_payload || buildPlaceholderSeo(item);
        seoPayload.examples = shape === 'sphere'
            ? [
                buildExample(
                    'РЕЗЕРВУАР СФЕРИЧЕСКОЙ ФОРМЫ',
                    config.resultTitle,
                    [{ label: 'Радиус r', value: formatMeasure(sampleValue, unitLabel, 2) }],
                    'Объём',
                    formatMeasure(sampleCalc(sampleValue * (lengthFactorsMap[unitCode] || 1), Math.PI) / (volumeFactorsMap[resultUnit] || 1), resultLabel, 2),
                    'Гипотетический пример для сферической ёмкости или декоративного купола по известному радиусу.'
                ),
                buildExample(
                    'ШАРОВАЯ ДЕТАЛЬ ПО ЧЕРТЕЖУ',
                    config.resultTitle,
                    [{ label: 'Диаметр d', value: formatMeasure(sampleDiameter, unitLabel, 2) }],
                    'Объём',
                    formatMeasure(sampleCalc((sampleDiameter / 2) * (lengthFactorsMap[unitCode] || 1), Math.PI) / (volumeFactorsMap[resultUnit] || 1), resultLabel, 2),
                    'Удобно, когда в исходных данных указан диаметр, а не радиус сферы.'
                ),
                buildExample(
                    'УМЕНЬШЕННЫЙ ВАРИАНТ',
                    config.resultTitle,
                    [{ label: 'Радиус r', value: formatMeasure(sampleValue * 0.75, unitLabel, 2) }],
                    'Объём',
                    formatMeasure(sampleCalc(sampleValue * 0.75 * (lengthFactorsMap[unitCode] || 1), Math.PI) / (volumeFactorsMap[resultUnit] || 1), resultLabel, 2),
                    'Помогает быстро сравнить, как меняется объём сферы при уменьшении радиуса.'
                )
            ]
            : [
                buildExample(
                    'КОРОБ ДЛЯ ХРАНЕНИЯ',
                    config.resultTitle,
                    [{ label: config.label || 'Сторона a', value: formatMeasure(sampleValue, unitLabel, 2) }],
                    'Объём',
                    formatMeasure(sampleCalc(sampleValue * (lengthFactorsMap[unitCode] || 1)) / (volumeFactorsMap[resultUnit] || 1), resultLabel, 2),
                    'Гипотетический пример для ящика, кубической ёмкости или компактного контейнера.'
                ),
                buildExample(
                    'УВЕЛИЧЕННЫЙ КУБ',
                    config.resultTitle,
                    [{ label: config.label || 'Сторона a', value: formatMeasure(sampleValue * 1.5, unitLabel, 2) }],
                    'Объём',
                    formatMeasure(sampleCalc(sampleValue * 1.5 * (lengthFactorsMap[unitCode] || 1)) / (volumeFactorsMap[resultUnit] || 1), resultLabel, 2),
                    'Показывает, насколько быстро растёт объём при увеличении ребра куба.'
                ),
                buildExample(
                    'КОМПАКТНЫЙ ВАРИАНТ',
                    config.resultTitle,
                    [{ label: config.label || 'Сторона a', value: formatMeasure(sampleValue * 0.65, unitLabel, 2) }],
                    'Объём',
                    formatMeasure(sampleCalc(sampleValue * 0.65 * (lengthFactorsMap[unitCode] || 1)) / (volumeFactorsMap[resultUnit] || 1), resultLabel, 2),
                    'Подходит для быстрой прикидки при выборе более компактного размера.'
                )
            ];

        var singleShapeUpdateJs = shape === 'sphere'
            ? 'var lf=lengthFactors();var mode=val("calcMethod","method1");var radiusMeters=mode==="method2"?(num("diameter_value")*(lf[val("unit_diameter","' + unitCode + '")]||1))/2:num("input_a")*(lf[val("unit_a","' + unitCode + '")]||1);'
                + buildSphereSvgJs(
                    'mode==="method2"?"d = "+trimNum(num("diameter_value"),2)+" "+txt("unit_diameter","' + unitLabel + '"):"' + escapeHtml(config.token || 'r') + ' = "+trimNum(num("input_a"),2)+" "+txt("unit_a","' + unitLabel + '")',
                    '"' + config.resultTitle + '"'
                )
            : 'var lf=lengthFactors();var edgeMeters=num("input_a")*(lf[val("unit_a","' + unitCode + '")]||1);'
                + buildCubeSvgJs(
                    '"' + (config.token || 'a') + ' = "+trimNum(num("input_a"),2)+" "+txt("unit_a","' + unitLabel + '")',
                    '"' + config.resultTitle + '"'
                );
        var singleShapeCalcJs = shape === 'sphere'
            ? 'var lf=lengthFactors();var vf=volumeFactors();var mode=val("calcMethod","method1");var a=mode==="method2"?(num("diameter_value")*(lf[val("unit_diameter","' + unitCode + '")]||1))/2:num("input_a")*(lf[val("unit_a","' + unitCode + '")]||1);'
                + 'if(!(a>0)){return setMessage("Введите значение больше 0.");}'
                + 'var unitCode=val("chGlobalResultUnit","' + resultUnit + '");var unitLabel=txt("chGlobalResultUnit","' + resultLabel + '");var rounding=val("chGlobalRounding","2");var PI=getPiValue();'
                + 'var finalValue=(' + runtimeExpression + ')/(vf[unitCode]||1);'
                + 'var rows=[{label:"Площадь поверхности",value:trimNum(4*PI*a*a,2)+" м²"}];'
                + 'return setResult("' + config.resultTitle + '",finalValue,unitLabel,rounding,rows);'
            : 'var lf=lengthFactors();var vf=volumeFactors();var a=num("input_a")*(lf[val("unit_a","' + unitCode + '")]||1);'
                + 'if(!(a>0)){return setMessage("Введите значение больше 0.");}'
                + 'var unitCode=val("chGlobalResultUnit","' + resultUnit + '");var unitLabel=txt("chGlobalResultUnit","' + resultLabel + '");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=(' + runtimeExpression + ')/(vf[unitCode]||1);'
                + 'return setResult("' + config.resultTitle + '",finalValue,unitLabel,rounding,[]);';
        var calcJs = wrapJs(
            'window.updateDrawing=function(){' + singleShapeUpdateJs + '};'
            + 'window.calculateResult=function(){' + singleShapeCalcJs + '};'
        );

        return buildSimplePage(item, {
            svg_mode: config.svg_mode || 'visible',
            svg_title: config.svg_title || 'Геометрическая схема',
            svg_hint: config.svg_hint || 'Схема фигуры обновляется при вводе линейного размера',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: config.guide_steps || buildGuideSteps([
                { title: 'Используйте готовые тестовые размеры.', text: 'Поля уже заполнены, поэтому фигура и расчёт доступны сразу после открытия страницы.' },
                { title: 'Выберите подходящий способ ввода.', text: shape === 'sphere' ? 'Для шара доступен расчёт как по радиусу, так и по диаметру.' : 'Для куба достаточно длины ребра, а формулы ниже показывают связанные параметры.' },
                { title: 'Получите объём.', text: 'Ответ можно вывести в кубических метрах, литрах и других единицах объёма под вашу задачу.' }
            ]),
            calc_js: calcJs,
            meta_desc: config.meta_desc,
            seo_payload: seoPayload
        });
    }

    function buildThreeLengthVolumePage(item, config) {
        var unitCode = config.defaultUnit || 'm';
        var resultUnit = config.resultUnit || 'm3';
        var unitLabel = getOptionLabel(lengthUnitOptions, unitCode, 'м');
        var resultLabel = getOptionLabel(volumeUnitOptions, resultUnit, 'м³');
        var sampleA = parseFloat(config.placeholderA || '10') || 10;
        var sampleB = parseFloat(config.placeholderB || '10') || 10;
        var sampleC = parseFloat(config.placeholderC || '10') || 10;
        var sampleCalc = new Function('a', 'b', 'c', 'return ' + config.expression + ';');
        var calcBody = buildLayout(
            buildUnitInputGroup(config.labelA, 'input_a', 'unit_a', unitCode, config.placeholderA || '10')
                + buildUnitInputGroup(config.labelB, 'input_b', 'unit_b', unitCode, config.placeholderB || '10')
                + buildUnitInputGroup(config.labelC, 'input_c', 'unit_c', unitCode, config.placeholderC || '10'),
            buildResultUnitGroup(config.resultLabel || 'Единица объёма', volumeUnitOptions, resultUnit) + buildRoundingGroup('2')
        );

        var formulaHtml = formulaBlock(
            config.formulaTitle || 'Формула',
            legendItem('blue', 'var(--primary)', config.tokenA || 'a', config.descA || config.labelA.toLowerCase())
                + legendItem('orange', 'var(--amber)', config.tokenB || 'b', config.descB || config.labelB.toLowerCase())
                + legendItem('green', 'var(--teal)', config.tokenC || 'c', config.descC || config.labelC.toLowerCase()),
            config.formulaBody,
            config.formulaNote || ''
        )
            + formulaBlock(
                'Площадь основания',
                legendItem('blue', 'var(--primary)', config.tokenA || 'a', config.descA || config.labelA.toLowerCase())
                    + legendItem('orange', 'var(--amber)', config.tokenB || 'b', config.descB || config.labelB.toLowerCase()),
                'Sосн = <span style="color:var(--primary)">' + escapeHtml(config.tokenA || 'a') + '</span> · <span style="color:var(--amber)">' + escapeHtml(config.tokenB || 'b') + '</span>',
                'Эта промежуточная формула удобна для любых прямоугольных резервуаров и коробов.'
            )
            + formulaBlock(
                'Перевод в литры',
                legendItem('green', 'var(--teal)', config.tokenC || 'c', config.descC || config.labelC.toLowerCase())
                    + legendItem('orange', 'var(--amber)', '1000 дм³', 'коэффициент перевода'),
                '1 м³ = 1000 л',
                'Если результат нужен в литрах, калькулятор автоматически переводит кубические метры в нужную единицу объёма.'
            )
            + (config.extraFormulaHtml || '');

        var seoPayload = config.seo_payload || buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'ПРИМЕР 1',
                config.resultTitle,
                [
                    { label: config.labelA, value: formatMeasure(sampleA, unitLabel, 2) },
                    { label: config.labelB, value: formatMeasure(sampleB, unitLabel, 2) },
                    { label: config.labelC, value: formatMeasure(sampleC, unitLabel, 2) }
                ],
                'Результат',
                formatMeasure(sampleCalc(sampleA * (lengthFactorsMap[unitCode] || 1), sampleB * (lengthFactorsMap[unitCode] || 1), sampleC * (lengthFactorsMap[unitCode] || 1)) / (volumeFactorsMap[resultUnit] || 1), resultLabel, 2),
                'Базовый объём прямоугольной ёмкости по трём известным размерам.'
            ),
            buildExample(
                'ПРИМЕР 2',
                config.resultTitle,
                [
                    { label: config.labelA, value: formatMeasure(sampleA * 1.2, unitLabel, 2) },
                    { label: config.labelB, value: formatMeasure(sampleB * 0.9, unitLabel, 2) },
                    { label: config.labelC, value: formatMeasure(sampleC * 1.5, unitLabel, 2) }
                ],
                'Результат',
                formatMeasure(sampleCalc(sampleA * 1.2 * (lengthFactorsMap[unitCode] || 1), sampleB * 0.9 * (lengthFactorsMap[unitCode] || 1), sampleC * 1.5 * (lengthFactorsMap[unitCode] || 1)) / (volumeFactorsMap[resultUnit] || 1), resultLabel, 2),
                'Полезно для сравнения нескольких вариантов заполнения или габаритов.'
            ),
            buildExample(
                'ПРИМЕР 3',
                config.resultTitle,
                [
                    { label: config.labelA, value: formatMeasure(sampleA * 0.7, unitLabel, 2) },
                    { label: config.labelB, value: formatMeasure(sampleB * 1.8, unitLabel, 2) },
                    { label: config.labelC, value: formatMeasure(sampleC * 0.6, unitLabel, 2) }
                ],
                'Результат',
                formatMeasure(sampleCalc(sampleA * 0.7 * (lengthFactorsMap[unitCode] || 1), sampleB * 1.8 * (lengthFactorsMap[unitCode] || 1), sampleC * 0.6 * (lengthFactorsMap[unitCode] || 1)) / (volumeFactorsMap[resultUnit] || 1), resultLabel, 2),
                'Подходит для оценки вытянутых и низких резервуаров с тем же типом формы.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var lf=lengthFactors();var boxLengthMeters=num("input_a")*(lf[val("unit_a","' + unitCode + '")]||1);var boxWidthMeters=num("input_b")*(lf[val("unit_b","' + unitCode + '")]||1);var boxHeightMeters=num("input_c")*(lf[val("unit_c","' + unitCode + '")]||1);'
                + buildBoxSvgJs(
                    '"' + (config.tokenA || 'a') + ' = "+trimNum(num("input_a"),2)+" "+txt("unit_a","' + unitLabel + '")',
                    '"' + (config.tokenB || 'b') + ' = "+trimNum(num("input_b"),2)+" "+txt("unit_b","' + unitLabel + '")',
                    '"' + (config.tokenC || 'c') + ' = "+trimNum(num("input_c"),2)+" "+txt("unit_c","' + unitLabel + '")'
                )
                + '};'
            + 'window.calculateResult=function(){'
                + 'var lf=lengthFactors();var vf=volumeFactors();var a=num("input_a")*(lf[val("unit_a","' + unitCode + '")]||1);var b=num("input_b")*(lf[val("unit_b","' + unitCode + '")]||1);var c=num("input_c")*(lf[val("unit_c","' + unitCode + '")]||1);'
                + 'if(!(a>0)||!(b>0)||!(c>0)){return setMessage("Введите все размеры больше 0.");}'
                + 'var unitCode=val("chGlobalResultUnit","' + resultUnit + '");var unitLabel=txt("chGlobalResultUnit","' + resultLabel + '");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=(' + config.expression + ')/(vf[unitCode]||1);'
                + 'return setResult("' + config.resultTitle + '",finalValue,unitLabel,rounding,[]);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: config.svg_mode || 'visible',
            svg_title: config.svg_title || 'Геометрическая схема',
            svg_hint: config.svg_hint || 'Схема ёмкости обновляется при вводе длины, ширины и высоты',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: config.guide_steps || buildGuideSteps([
                { title: 'Введите три размера.', text: 'Каждый параметр задаётся в своей единице длины, если это нужно для практической задачи.' },
                { title: 'Проверьте, что все значения положительные.', text: 'Нулевая или отрицательная длина не даёт корректной геометрической фигуры.' },
                { title: 'Получите объём.', text: 'Результат можно сразу вывести в литрах или кубических единицах.' }
            ]),
            calc_js: calcJs,
            meta_desc: config.meta_desc,
            seo_payload: seoPayload
        });
    }

    function buildTriangleAreaPage(item) {
        var calcBody = buildLayout(
            buildMethodSelect([
                { value: 'method1', label: 'По основанию и высоте' },
                { value: 'method2', label: 'По трём сторонам' },
                { value: 'method3', label: 'По двум сторонам и углу' }
            ]) + buildMethodGrids([
                {
                    id: 'grid_method1',
                    html: buildUnitInputGroup('Основание a', 'base_value', 'unit_base', 'm', '1.2')
                        + buildUnitInputGroup('Высота h', 'height_value', 'unit_height', 'm', '0.7')
                },
                {
                    id: 'grid_method2',
                    html: buildUnitInputGroup('Сторона a', 'side_a', 'unit_side_a', 'm', '0.7')
                        + buildUnitInputGroup('Сторона b', 'side_b', 'unit_side_b', 'm', '0.8')
                        + buildUnitInputGroup('Сторона c', 'side_c', 'unit_side_c', 'm', '0.9')
                },
                {
                    id: 'grid_method3',
                    html: buildUnitInputGroup('Сторона a', 'ang_side_a', 'unit_ang_side_a', 'm', '1')
                        + buildUnitInputGroup('Сторона b', 'ang_side_b', 'unit_ang_side_b', 'm', '1.2')
                        + buildSimpleInputGroup('Угол между сторонами γ, °', 'angle_value', '60')
                }
            ]),
            buildResultUnitGroup('Единица площади', areaUnitOptions, 'm2') + buildRoundingGroup('2')
        );

        var formulaHtml = ''
            + formulaBlock(
                'По основанию и высоте',
                legendItem('blue', 'var(--primary)', 'a', 'основание')
                    + legendItem('green', 'var(--teal)', 'h', 'высота'),
                'S = <span style="color:var(--primary)">a</span> · <span style="color:var(--teal)">h</span> / 2',
                'Базовая формула площади треугольника, когда известны основание и опущенная к нему высота.'
            )
            + formulaBlock(
                'По трём сторонам',
                legendItem('blue', 'var(--primary)', 'a, b, c', 'стороны треугольника')
                    + legendItem('orange', 'var(--amber)', 'p', 'полупериметр'),
                'S = √(<span style="color:var(--amber)">p</span>(<span style="color:var(--amber)">p</span> - <span style="color:var(--primary)">a</span>)(<span style="color:var(--amber)">p</span> - <span style="color:var(--primary)">b</span>)(<span style="color:var(--amber)">p</span> - <span style="color:var(--primary)">c</span>))',
                'Формула Герона подходит для произвольного треугольника, если известны все три стороны.'
            )
            + formulaBlock(
                'По двум сторонам и углу',
                legendItem('blue', 'var(--primary)', 'a, b', 'известные стороны')
                    + legendItem('orange', 'var(--amber)', 'γ', 'угол между ними'),
                'S = <span style="color:var(--primary)">a</span> · <span style="color:var(--primary)">b</span> · sin(<span style="color:var(--amber)">γ</span>) / 2',
                'Метод удобен, когда известны две стороны и включённый угол.'
            );

        var seoPayload = buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'ОСНОВАНИЕ И ВЫСОТА',
                'a = 12 см, h = 7 см',
                [
                    { label: 'Основание', value: '12 см' },
                    { label: 'Высота', value: '7 см' }
                ],
                'Площадь',
                '42 см²',
                'Прямой расчёт по классической формуле S = a · h / 2.'
            ),
            buildExample(
                'ТРИ СТОРОНЫ',
                'a = 7 см, b = 8 см, c = 9 см',
                [
                    { label: 'Стороны', value: '7 см, 8 см, 9 см' },
                    { label: 'Полупериметр', value: '12 см' }
                ],
                'Площадь',
                '26,83 см²',
                'Формула Герона удобна, когда высота неизвестна, но заданы все три стороны.'
            ),
            buildExample(
                'ДВЕ СТОРОНЫ И УГОЛ',
                'a = 10 см, b = 12 см, γ = 60°',
                [
                    { label: 'Стороны', value: '10 см и 12 см' },
                    { label: 'Угол', value: '60°' }
                ],
                'Площадь',
                '51,96 см²',
                'В этом режиме площадь находится через синус угла между сторонами.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();var aMeters=0;var bMeters=0;var cMeters=0;'
                + 'if(mode==="method1"){'
                    + 'aMeters=num("base_value")*(lf[val("unit_base","m")]||1);bMeters=num("height_value")*(lf[val("unit_height","m")]||1);cMeters=Math.sqrt((aMeters*aMeters/4)+(bMeters*bMeters));'
                + '}else if(mode==="method2"){'
                    + 'aMeters=num("side_a")*(lf[val("unit_side_a","m")]||1);bMeters=num("side_b")*(lf[val("unit_side_b","m")]||1);cMeters=num("side_c")*(lf[val("unit_side_c","m")]||1);'
                + '}else{'
                    + 'aMeters=num("ang_side_a")*(lf[val("unit_ang_side_a","m")]||1);bMeters=num("ang_side_b")*(lf[val("unit_ang_side_b","m")]||1);var angleValue=num("angle_value");'
                    + 'cMeters=Math.sqrt(Math.max((aMeters*aMeters)+(bMeters*bMeters)-(2*aMeters*bMeters*Math.cos(angleValue*Math.PI/180)),0));'
                + '}'
                + buildTriangleSvgJs(
                    'mode==="method1"?"a = "+trimNum(num("base_value"),2)+" "+txt("unit_base","м"):(mode==="method2"?"a = "+trimNum(num("side_a"),2)+" "+txt("unit_side_a","м"):"a = "+trimNum(num("ang_side_a"),2)+" "+txt("unit_ang_side_a","м"))',
                    'mode==="method1"?"h = "+trimNum(num("height_value"),2)+" "+txt("unit_height","м"):(mode==="method2"?"b = "+trimNum(num("side_b"),2)+" "+txt("unit_side_b","м"):"b = "+trimNum(num("ang_side_b"),2)+" "+txt("unit_ang_side_b","м"))',
                    'mode==="method2"?"c = "+trimNum(num("side_c"),2)+" "+txt("unit_side_c","м"):(mode==="method3"?"γ = "+trimNum(num("angle_value"),2)+"°":"Высота к основанию")',
                    'false'
                )
            + '};'
            + 'window.calculateResult=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();var af=areaFactors();var area=0;'
                + 'if(mode==="method1"){'
                    + 'var base=num("base_value")*(lf[val("unit_base","m")]||1);var height=num("height_value")*(lf[val("unit_height","m")]||1);'
                    + 'if(!(base>0)||!(height>0)){return setMessage("Введите основание и высоту больше 0.");}'
                    + 'area=base*height/2;'
                + '}else if(mode==="method2"){'
                    + 'var a=num("side_a")*(lf[val("unit_side_a","m")]||1);var b=num("side_b")*(lf[val("unit_side_b","m")]||1);var c=num("side_c")*(lf[val("unit_side_c","m")]||1);'
                    + 'if(!(a>0)||!(b>0)||!(c>0)){return setMessage("Введите все стороны больше 0.");}'
                    + 'if(a+b<=c||a+c<=b||b+c<=a){return setMessage("С такими сторонами треугольник не существует.");}'
                    + 'var p=(a+b+c)/2;area=Math.sqrt(Math.max(p*(p-a)*(p-b)*(p-c),0));'
                + '}else if(mode==="method3"){'
                    + 'var sa=num("ang_side_a")*(lf[val("unit_ang_side_a","m")]||1);var sb=num("ang_side_b")*(lf[val("unit_ang_side_b","m")]||1);var angle=num("angle_value");'
                    + 'if(!(sa>0)||!(sb>0)){return setMessage("Введите обе стороны больше 0.");}'
                    + 'if(!(angle>0&&angle<180)){return setMessage("Угол должен быть больше 0° и меньше 180°.");}'
                    + 'area=sa*sb*Math.sin(angle*Math.PI/180)/2;'
                + '}'
                + 'var unitCode=val("chGlobalResultUnit","m2");var unitLabel=txt("chGlobalResultUnit","м²");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=area/(af[unitCode]||1);'
                + 'return setResult("Площадь треугольника",finalValue,unitLabel,rounding,[]);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: 'visible',
            svg_title: 'Схема треугольника',
            svg_hint: 'Схема меняется в зависимости от выбранного способа расчёта',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: buildGuideSteps([
                { title: 'Выберите способ ввода.', text: 'Калькулятор поддерживает три практичных сценария: основание и высота, три стороны, а также две стороны с углом между ними.' },
                { title: 'Проверьте единицы измерения.', text: 'Каждую длину можно вводить в своей единице, а перед расчётом данные автоматически переводятся в общую базу.' },
                { title: 'Получите площадь.', text: 'Главный ответ выводится в выбранной единице площади без лишних промежуточных величин.' }
            ]),
            calc_js: calcJs,
            meta_desc: 'Онлайн калькулятор площади треугольника по основанию и высоте, трём сторонам или двум сторонам и углу.',
            seo_payload: seoPayload
        });
    }

    function buildTriangleAllParamsPage(item) {
        var calcBody = buildLayout(
            buildUnitInputGroup('Сторона a', 'side_a', 'unit_side_a', 'm', '0.7')
                + buildUnitInputGroup('Сторона b', 'side_b', 'unit_side_b', 'm', '0.8')
                + buildUnitInputGroup('Сторона c', 'side_c', 'unit_side_c', 'm', '0.9'),
            buildResultUnitGroup('Единица длины', lengthUnitOptions, 'm')
                + buildGroup('Единица площади', buildSelect('triangle_area_unit', areaUnitOptions, 'm2', 'ch-unit-select-group'))
                + buildRoundingGroup('2')
        );

        var formulaHtml = ''
            + formulaBlock(
                'Площадь и периметр',
                legendItem('blue', 'var(--primary)', 'a, b, c', 'стороны треугольника')
                    + legendItem('orange', 'var(--amber)', 'p', 'полупериметр'),
                'P = <span style="color:var(--primary)">a</span> + <span style="color:var(--primary)">b</span> + <span style="color:var(--primary)">c</span><br>S = √(<span style="color:var(--amber)">p</span>(<span style="color:var(--amber)">p</span> - <span style="color:var(--primary)">a</span>)(<span style="color:var(--amber)">p</span> - <span style="color:var(--primary)">b</span>)(<span style="color:var(--amber)">p</span> - <span style="color:var(--primary)">c</span>))',
                'По трём сторонам можно сразу найти периметр и площадь.'
            )
            + formulaBlock(
                'Высоты и медианы',
                legendItem('green', 'var(--teal)', 'hₐ, hᵦ, h𝚌', 'высоты')
                    + legendItem('orange', 'var(--amber)', 'mₐ, mᵦ, m𝚌', 'медианы'),
                '<span style="color:var(--teal)">hₐ</span> = 2S / a, <span style="color:var(--teal)">hᵦ</span> = 2S / b, <span style="color:var(--teal)">h𝚌</span> = 2S / c<br><span style="color:var(--amber)">mₐ</span> = 0.5√(2b² + 2c² - a²)',
                'После площади остальные параметры находятся через стандартные производные формулы.'
            )
            + formulaBlock(
                'Радиусы окружностей',
                legendItem('blue', 'var(--primary)', 'r', 'радиус вписанной окружности')
                    + legendItem('orange', 'var(--amber)', 'R', 'радиус описанной окружности'),
                '<span style="color:var(--primary)">r</span> = S / p<br><span style="color:var(--amber)">R</span> = abc / (4S)',
                'Эти величины полезны для геометрических задач и проверок построения.'
            );

        var seoPayload = buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'БАЗОВЫЙ НАБОР',
                'Стороны 7 см, 8 см, 9 см',
                [
                    { label: 'Стороны', value: '7 см, 8 см, 9 см' },
                    { label: 'Периметр', value: '24 см' }
                ],
                'Площадь',
                '26,83 см²',
                'Помимо площади калькулятор сразу показывает высоты, медианы и радиусы окружностей.'
            ),
            buildExample(
                'РАВНОБЕДРЕННЫЙ',
                'Стороны 10 см, 10 см, 12 см',
                [
                    { label: 'Стороны', value: '10 см, 10 см, 12 см' },
                    { label: 'Периметр', value: '32 см' }
                ],
                'Площадь',
                '48 см²',
                'Такой пример удобен для проверки симметричных треугольников и их высот.'
            ),
            buildExample(
                'КОМПАКТНЫЙ',
                'Стороны 5 см, 6 см, 7 см',
                [
                    { label: 'Стороны', value: '5 см, 6 см, 7 см' },
                    { label: 'Периметр', value: '18 см' }
                ],
                'Площадь',
                '14,7 см²',
                'Подходит для быстрой учебной проверки по формуле Герона.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var lf=lengthFactors();var aMeters=num("side_a")*(lf[val("unit_side_a","m")]||1);var bMeters=num("side_b")*(lf[val("unit_side_b","m")]||1);var cMeters=num("side_c")*(lf[val("unit_side_c","m")]||1);'
                + buildTriangleSvgJs(
                    '"a = "+trimNum(num("side_a"),2)+" "+txt("unit_side_a","м")',
                    '"b = "+trimNum(num("side_b"),2)+" "+txt("unit_side_b","м")',
                    '"c = "+trimNum(num("side_c"),2)+" "+txt("unit_side_c","м")',
                    'false'
                )
            + '};'
            + 'window.calculateResult=function(){'
                + 'var lf=lengthFactors();var af=areaFactors();'
                + 'var a=num("side_a")*(lf[val("unit_side_a","m")]||1);var b=num("side_b")*(lf[val("unit_side_b","m")]||1);var c=num("side_c")*(lf[val("unit_side_c","m")]||1);'
                + 'if(!(a>0)||!(b>0)||!(c>0)){return setMessage("Введите все три стороны больше 0.");}'
                + 'if(a+b<=c||a+c<=b||b+c<=a){return setMessage("С такими сторонами треугольник не существует.");}'
                + 'var perimeter=a+b+c;var p=perimeter/2;var area=Math.sqrt(Math.max(p*(p-a)*(p-b)*(p-c),0));'
                + 'var ha=2*area/a;var hb=2*area/b;var hc=2*area/c;'
                + 'var ma=0.5*Math.sqrt(Math.max((2*b*b)+(2*c*c)-(a*a),0));'
                + 'var mb=0.5*Math.sqrt(Math.max((2*a*a)+(2*c*c)-(b*b),0));'
                + 'var mc=0.5*Math.sqrt(Math.max((2*a*a)+(2*b*b)-(c*c),0));'
                + 'var r=area/p;var R=(a*b*c)/(4*area);'
                + 'var lengthCode=val("chGlobalResultUnit","m");var lengthLabel=txt("chGlobalResultUnit","м");'
                + 'var areaCode=val("triangle_area_unit","m2");var areaLabel=txt("triangle_area_unit","м²");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=area/(af[areaCode]||1);'
                + 'var rows=['
                    + '{label:"Периметр",value:trimNum(perimeter/(lf[lengthCode]||1),2)+" "+lengthLabel},'
                    + '{label:"Высота к a",value:trimNum(ha/(lf[lengthCode]||1),2)+" "+lengthLabel},'
                    + '{label:"Высота к b",value:trimNum(hb/(lf[lengthCode]||1),2)+" "+lengthLabel},'
                    + '{label:"Высота к c",value:trimNum(hc/(lf[lengthCode]||1),2)+" "+lengthLabel},'
                    + '{label:"Медиана к a",value:trimNum(ma/(lf[lengthCode]||1),2)+" "+lengthLabel},'
                    + '{label:"Медиана к b",value:trimNum(mb/(lf[lengthCode]||1),2)+" "+lengthLabel},'
                    + '{label:"Медиана к c",value:trimNum(mc/(lf[lengthCode]||1),2)+" "+lengthLabel},'
                    + '{label:"Радиус вписанной окружности",value:trimNum(r/(lf[lengthCode]||1),2)+" "+lengthLabel},'
                    + '{label:"Радиус описанной окружности",value:trimNum(R/(lf[lengthCode]||1),2)+" "+lengthLabel}'
                + '];'
                + 'return setResult("Площадь треугольника",finalValue,areaLabel,rounding,rows);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: 'visible',
            svg_title: 'Схема треугольника',
            svg_hint: 'Схема помогает визуально сверить три заданные стороны',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: buildGuideSteps([
                { title: 'Введите три стороны.', text: 'Этот калькулятор собирает основные параметры треугольника по трём сторонам, поэтому все размеры должны относиться к одной и той же фигуре.' },
                { title: 'Проверьте существование треугольника.', text: 'Если сумма двух сторон не превышает третью, расчёт будет остановлен как геометрически некорректный.' },
                { title: 'Смотрите полный набор параметров.', text: 'В результате показываются площадь, периметр, высоты, медианы и радиусы окружностей, полезные для учебных и практических задач.' }
            ]),
            calc_js: calcJs,
            meta_desc: 'Онлайн калькулятор треугольника по трём сторонам: площадь, периметр, высоты, медианы и радиусы окружностей.',
            seo_payload: seoPayload
        });
    }

    function buildRightTrianglePage(item) {
        var calcBody = buildLayout(
            buildMethodSelect([
                { value: 'method1', label: 'По двум катетам' },
                { value: 'method2', label: 'По катету и гипотенузе' }
            ]) + buildMethodGrids([
                {
                    id: 'grid_method1',
                    html: buildUnitInputGroup('Катет a', 'leg_a', 'unit_leg_a', 'm', '0.6')
                        + buildUnitInputGroup('Катет b', 'leg_b', 'unit_leg_b', 'm', '0.8')
                },
                {
                    id: 'grid_method2',
                    html: buildUnitInputGroup('Катет a', 'known_leg', 'unit_known_leg', 'm', '0.7')
                        + buildUnitInputGroup('Гипотенуза c', 'hyp_value', 'unit_hyp_value', 'm', '1.2')
                }
            ]),
            buildGroup('Единица длины', buildSelect('right_length_unit', lengthUnitOptions, 'm', 'ch-unit-select-group'))
                + buildResultUnitGroup('Единица площади', areaUnitOptions, 'm2')
                + buildRoundingGroup('2')
        );

        var formulaHtml = ''
            + formulaBlock(
                'По двум катетам',
                legendItem('blue', 'var(--primary)', 'a, b', 'катеты')
                    + legendItem('orange', 'var(--amber)', 'c', 'гипотенуза'),
                'c = √(<span style="color:var(--primary)">a</span>² + <span style="color:var(--primary)">b</span>²)<br>S = <span style="color:var(--primary)">a</span> · <span style="color:var(--primary)">b</span> / 2',
                'Сначала по теореме Пифагора находится гипотенуза, затем площадь.'
            )
            + formulaBlock(
                'По катету и гипотенузе',
                legendItem('blue', 'var(--primary)', 'a', 'известный катет')
                    + legendItem('orange', 'var(--amber)', 'c', 'гипотенуза'),
                'b = √(<span style="color:var(--amber)">c</span>² - <span style="color:var(--primary)">a</span>²)<br>S = <span style="color:var(--primary)">a</span> · b / 2',
                'Гипотенуза должна быть больше известного катета, иначе треугольник не существует.'
            )
            + formulaBlock(
                'Углы и периметр',
                legendItem('blue', 'var(--primary)', 'a, b', 'катеты')
                    + legendItem('orange', 'var(--amber)', 'c', 'гипотенуза')
                    + legendItem('green', 'var(--teal)', 'α, β', 'острые углы'),
                'P = a + b + c<br>α = arcsin(a / c), β = 90° - α',
                'После нахождения всех сторон удобно сразу получить периметр и два острых угла.'
            );

        var seoPayload = buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'ДВА КАТЕТА',
                'a = 6 см, b = 8 см',
                [
                    { label: 'Катеты', value: '6 см и 8 см' },
                    { label: 'Гипотенуза', value: '10 см' }
                ],
                'Площадь',
                '24 см²',
                'Классический прямоугольный треугольник 6-8-10 удобен для базовой проверки.'
            ),
            buildExample(
                'КАТЕТ И ГИПОТЕНУЗА',
                'a = 6 см, c = 10 см',
                [
                    { label: 'Катет', value: '6 см' },
                    { label: 'Гипотенуза', value: '10 см' }
                ],
                'Площадь',
                '24 см²',
                'Недостающий катет восстанавливается по теореме Пифагора.'
            ),
            buildExample(
                'УВЕЛИЧЕННЫЙ ВАРИАНТ',
                'a = 9 см, b = 12 см',
                [
                    { label: 'Катеты', value: '9 см и 12 см' },
                    { label: 'Гипотенуза', value: '15 см' }
                ],
                'Площадь',
                '54 см²',
                'Пример показывает, как масштабируются площадь и периметр при росте катетов.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();var aMeters=0;var bMeters=0;var cMeters=0;'
                + 'if(mode==="method1"){'
                    + 'aMeters=num("leg_a")*(lf[val("unit_leg_a","m")]||1);bMeters=num("leg_b")*(lf[val("unit_leg_b","m")]||1);cMeters=Math.sqrt((aMeters*aMeters)+(bMeters*bMeters));'
                + '}else{'
                    + 'aMeters=num("known_leg")*(lf[val("unit_known_leg","m")]||1);cMeters=num("hyp_value")*(lf[val("unit_hyp_value","m")]||1);bMeters=cMeters>aMeters?Math.sqrt(Math.max((cMeters*cMeters)-(aMeters*aMeters),0)):0;'
                + '}'
                + buildTriangleSvgJs(
                    '"a = "+trimNum(mode==="method1"?num("leg_a"):num("known_leg"),2)+" "+txt(mode==="method1"?"unit_leg_a":"unit_known_leg","м")',
                    '"b = "+trimNum(bMeters/(lf[val(mode==="method1"?"unit_leg_b":"unit_known_leg","m")]||1),2)+" "+txt(mode==="method1"?"unit_leg_b":"unit_known_leg","м")',
                    '"c = "+trimNum(mode==="method1"?cMeters/(lf[val("unit_leg_a","m")]||1):num("hyp_value"),2)+" "+txt(mode==="method1"?"unit_leg_a":"unit_hyp_value","м")',
                    'true'
                )
            + '};'
            + 'window.calculateResult=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();var af=areaFactors();'
                + 'var a=0;var b=0;var c=0;'
                + 'if(mode==="method1"){'
                    + 'a=num("leg_a")*(lf[val("unit_leg_a","m")]||1);b=num("leg_b")*(lf[val("unit_leg_b","m")]||1);'
                    + 'if(!(a>0)||!(b>0)){return setMessage("Введите оба катета больше 0.");}'
                    + 'c=Math.sqrt((a*a)+(b*b));'
                + '}else if(mode==="method2"){'
                    + 'a=num("known_leg")*(lf[val("unit_known_leg","m")]||1);c=num("hyp_value")*(lf[val("unit_hyp_value","m")]||1);'
                    + 'if(!(a>0)||!(c>0)){return setMessage("Введите катет и гипотенузу больше 0.");}'
                    + 'if(c<=a){return setMessage("Гипотенуза должна быть больше катета.");}'
                    + 'b=Math.sqrt((c*c)-(a*a));'
                + '}'
                + 'var area=a*b/2;var perimeter=a+b+c;var alpha=Math.asin(a/c)*180/Math.PI;var beta=90-alpha;'
                + 'var areaCode=val("chGlobalResultUnit","m2");var areaLabel=txt("chGlobalResultUnit","м²");'
                + 'var lengthCode=val("right_length_unit","m");var lengthLabel=txt("right_length_unit","м");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=area/(af[areaCode]||1);'
                + 'var rows=['
                    + '{label:"Гипотенуза",value:trimNum(c/(lf[lengthCode]||1),2)+" "+lengthLabel},'
                    + '{label:"Периметр",value:trimNum(perimeter/(lf[lengthCode]||1),2)+" "+lengthLabel},'
                    + '{label:"Угол α",value:trimNum(alpha,2)+"°"},'
                    + '{label:"Угол β",value:trimNum(beta,2)+"°"}'
                + '];'
                + 'return setResult("Площадь прямоугольного треугольника",finalValue,areaLabel,rounding,rows);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: 'visible',
            svg_title: 'Схема прямоугольного треугольника',
            svg_hint: 'На схеме видны катеты и гипотенуза для выбранного режима',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: buildGuideSteps([
                { title: 'Выберите известные параметры.', text: 'Калькулятор поддерживает расчёт либо по двум катетам, либо по катету с гипотенузой.' },
                { title: 'Проверьте тип фигуры.', text: 'Во втором режиме гипотенуза обязана быть больше катета, иначе прямоугольный треугольник не получится.' },
                { title: 'Используйте готовые параметры.', text: 'Результат сразу показывает площадь, гипотенузу, периметр и острые углы.' }
            ]),
            calc_js: calcJs,
            meta_desc: 'Онлайн калькулятор прямоугольного треугольника по двум катетам или по катету и гипотенузе.',
            seo_payload: seoPayload
        });
    }

    function buildFrustumPyramidVolumePage(item) {
        var calcBody = buildLayout(
            buildUnitInputGroup('Сторона нижнего основания a', 'base_a', 'unit_base_a', 'm', '1.4')
                + buildUnitInputGroup('Сторона верхнего основания b', 'base_b', 'unit_base_b', 'm', '0.8')
                + buildUnitInputGroup('Высота h', 'height_value', 'unit_height', 'm', '1'),
            buildResultUnitGroup('Единица объёма', volumeUnitOptions, 'm3') + buildRoundingGroup('2')
        );

        var formulaHtml = ''
            + formulaBlock(
                'Объём усечённой квадратной пирамиды',
                legendItem('blue', 'var(--primary)', 'a', 'сторона нижнего основания')
                    + legendItem('orange', 'var(--amber)', 'b', 'сторона верхнего основания')
                    + legendItem('green', 'var(--teal)', 'h', 'высота'),
                'V = <span style="color:var(--teal)">h</span> · (<span style="color:var(--primary)">a</span>² + <span style="color:var(--amber)">b</span>² + <span style="color:var(--primary)">a</span> · <span style="color:var(--amber)">b</span>) / 3',
                'Формула применяется для усечённой пирамиды с квадратными параллельными основаниями.'
            )
            + formulaBlock(
                'Через площади оснований',
                legendItem('blue', 'var(--primary)', 'S₁', 'площадь нижнего основания')
                    + legendItem('orange', 'var(--amber)', 'S₂', 'площадь верхнего основания')
                    + legendItem('green', 'var(--teal)', 'h', 'высота'),
                'V = <span style="color:var(--teal)">h</span> · (<span style="color:var(--primary)">S₁</span> + <span style="color:var(--amber)">S₂</span> + √(<span style="color:var(--primary)">S₁</span> · <span style="color:var(--amber)">S₂</span>)) / 3',
                'Эта форма записи полезна, если площади оснований уже известны отдельно.'
            )
            + formulaBlock(
                'Площади оснований',
                legendItem('blue', 'var(--primary)', 'a', 'сторона нижнего основания')
                    + legendItem('orange', 'var(--amber)', 'b', 'сторона верхнего основания'),
                'S₁ = <span style="color:var(--primary)">a</span>²<br>S₂ = <span style="color:var(--amber)">b</span>²',
                'Поскольку основания квадратные, их площади находятся через квадрат стороны.'
            );

        var seoPayload = buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'БАЗОВЫЙ',
                'a = 14 см, b = 8 см, h = 10 см',
                [
                    { label: 'Нижнее основание', value: '14 см' },
                    { label: 'Верхнее основание', value: '8 см' },
                    { label: 'Высота', value: '10 см' }
                ],
                'Объём',
                '1,24 л',
                'Подходит для ёмкостей и деталей с квадратными параллельными основаниями.'
            ),
            buildExample(
                'КОМПАКТНЫЙ',
                'a = 10 см, b = 6 см, h = 9 см',
                [
                    { label: 'Нижнее основание', value: '10 см' },
                    { label: 'Верхнее основание', value: '6 см' },
                    { label: 'Высота', value: '9 см' }
                ],
                'Объём',
                '0,59 л',
                'Показывает расчёт для более компактной усечённой пирамиды.'
            ),
            buildExample(
                'ВЫСОКИЙ ВАРИАНТ',
                'a = 18 см, b = 10 см, h = 15 см',
                [
                    { label: 'Нижнее основание', value: '18 см' },
                    { label: 'Верхнее основание', value: '10 см' },
                    { label: 'Высота', value: '15 см' }
                ],
                'Объём',
                '3,07 л',
                'Увеличение высоты сильнее влияет на итоговый объём, чем небольшое изменение верхнего основания.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var lf=lengthFactors();var aMeters=num("base_a")*(lf[val("unit_base_a","m")]||1);var bMeters=num("base_b")*(lf[val("unit_base_b","m")]||1);var hMeters=num("height_value")*(lf[val("unit_height","m")]||1);'
                + buildFrustumSvgJs(
                    '"a = "+trimNum(num("base_a"),2)+" "+txt("unit_base_a","м")',
                    '"b = "+trimNum(num("base_b"),2)+" "+txt("unit_base_b","м")',
                    '"h = "+trimNum(num("height_value"),2)+" "+txt("unit_height","м")'
                )
            + '};'
            + 'window.calculateResult=function(){'
                + 'var lf=lengthFactors();var vf=volumeFactors();'
                + 'var a=num("base_a")*(lf[val("unit_base_a","m")]||1);var b=num("base_b")*(lf[val("unit_base_b","m")]||1);var h=num("height_value")*(lf[val("unit_height","m")]||1);'
                + 'if(!(a>0)||!(b>0)||!(h>0)){return setMessage("Введите все размеры больше 0.");}'
                + 'var unitCode=val("chGlobalResultUnit","m3");var unitLabel=txt("chGlobalResultUnit","м³");var rounding=val("chGlobalRounding","2");'
                + 'var volume=h*((a*a)+(b*b)+(a*b))/3;'
                + 'var finalValue=volume/(vf[unitCode]||1);'
                + 'var areaCode=areaCodeFromLength(val("unit_base_a","m"));var areaLabel=areaLabelFromLength(val("unit_base_a","m"));'
                + 'var rows=['
                    + '{label:"Площадь нижнего основания",value:trimNum((a*a)/(window.chAreaUnitFactors&&window.chAreaUnitFactors[areaCode]?window.chAreaUnitFactors[areaCode]:1),2)+" "+areaLabel},'
                    + '{label:"Площадь верхнего основания",value:trimNum((b*b)/(window.chAreaUnitFactors&&window.chAreaUnitFactors[areaCode]?window.chAreaUnitFactors[areaCode]:1),2)+" "+areaLabel}'
                + '];'
                + 'return setResult("Объём усечённой пирамиды",finalValue,unitLabel,rounding,rows);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: 'visible',
            svg_title: 'Схема усечённой пирамиды',
            svg_hint: 'Схема показывает верхнее и нижнее квадратные основания и высоту',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: buildGuideSteps([
                { title: 'Укажите размеры оснований.', text: 'Нужно ввести стороны верхнего и нижнего квадратных оснований усечённой пирамиды.' },
                { title: 'Добавьте высоту.', text: 'Высота измеряется перпендикулярно основаниям, а не по боковому ребру.' },
                { title: 'Получите объём.', text: 'Ответ можно вывести в литрах, миллилитрах или кубических единицах.' }
            ]),
            calc_js: calcJs,
            meta_desc: 'Онлайн калькулятор объёма усечённой пирамиды по сторонам верхнего и нижнего оснований и высоте.',
            seo_payload: seoPayload
        });
    }

    function buildPipeVolumePage(item) {
        var calcBody = buildLayout(
            buildMethodSelect([
                { value: 'method1', label: 'Внутренний объём' },
                { value: 'method2', label: 'Объём материала' }
            ]) + buildMethodGrids([
                {
                    id: 'grid_method1',
                    html: buildUnitInputGroup('Внутренний диаметр d', 'inner_diameter', 'unit_inner_diameter', 'm', '0.05')
                        + buildUnitInputGroup('Длина трубы L', 'pipe_length', 'unit_pipe_length', 'm', '2')
                },
                {
                    id: 'grid_method2',
                    html: buildUnitInputGroup('Наружный диаметр D', 'outer_diameter', 'unit_outer_diameter', 'm', '0.06')
                        + buildUnitInputGroup('Внутренний диаметр d', 'material_inner_diameter', 'unit_material_inner_diameter', 'm', '0.05')
                        + buildUnitInputGroup('Длина трубы L', 'material_length', 'unit_material_length', 'm', '2')
                }
            ]),
            buildResultUnitGroup('Единица объёма', volumeUnitOptions, 'm3')
                + buildPiConstantGroup('full')
                + buildRoundingGroup('2')
        );

        var formulaHtml = ''
            + formulaBlock(
                'Внутренний объём трубы',
                legendItem('blue', 'var(--primary)', 'd', 'внутренний диаметр')
                    + legendItem('green', 'var(--teal)', 'L', 'длина трубы'),
                'V = Π · <span style="color:var(--primary)">d</span>² · <span style="color:var(--teal)">L</span> / 4',
                'Этот режим подходит для расчёта объёма жидкости или воздуха внутри трубы.'
            )
            + formulaBlock(
                'Объём материала трубы',
                legendItem('blue', 'var(--primary)', 'D', 'наружный диаметр')
                    + legendItem('orange', 'var(--amber)', 'd', 'внутренний диаметр')
                    + legendItem('green', 'var(--teal)', 'L', 'длина трубы'),
                'V = Π · (<span style="color:var(--primary)">D</span>² - <span style="color:var(--amber)">d</span>²) · <span style="color:var(--teal)">L</span> / 4',
                'Во втором режиме считается объём самого материала стенки трубы.'
            )
            + formulaBlock(
                'Толщина стенки',
                legendItem('blue', 'var(--primary)', 'D', 'наружный диаметр')
                    + legendItem('orange', 'var(--amber)', 'd', 'внутренний диаметр')
                    + legendItem('green', 'var(--teal)', 't', 'толщина стенки'),
                '<span style="color:var(--teal)">t</span> = (<span style="color:var(--primary)">D</span> - <span style="color:var(--amber)">d</span>) / 2',
                'Формула помогает быстро оценить толщину стенки по двум диаметрам.'
            );

        var seoPayload = buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'ВНУТРЕННИЙ ОБЪЁМ',
                'd = 5 см, L = 2 м',
                [
                    { label: 'Внутренний диаметр', value: '5 см' },
                    { label: 'Длина', value: '2 м' }
                ],
                'Объём',
                '3,93 л',
                'Подходит для оценки количества воды, теплоносителя или воздуха внутри трубы.'
            ),
            buildExample(
                'ОБЪЁМ МАТЕРИАЛА',
                'D = 6 см, d = 5 см, L = 2 м',
                [
                    { label: 'Наружный диаметр', value: '6 см' },
                    { label: 'Внутренний диаметр', value: '5 см' },
                    { label: 'Длина', value: '2 м' }
                ],
                'Объём',
                '1,73 л',
                'Такой сценарий полезен при оценке массы материала и расхода сырья.'
            ),
            buildExample(
                'УВЕЛИЧЕННЫЙ КАНАЛ',
                'd = 8 см, L = 1,5 м',
                [
                    { label: 'Внутренний диаметр', value: '8 см' },
                    { label: 'Длина', value: '1,5 м' }
                ],
                'Объём',
                '7,54 л',
                'Больший проходной диаметр резко увеличивает полезный внутренний объём трубы.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();var outerMeters=0;var innerMeters=0;var lengthMeters=0;'
                + 'if(mode==="method1"){'
                    + 'innerMeters=num("inner_diameter")*(lf[val("unit_inner_diameter","m")]||1);outerMeters=innerMeters*1.25;lengthMeters=num("pipe_length")*(lf[val("unit_pipe_length","m")]||1);'
                + '}else{'
                    + 'outerMeters=num("outer_diameter")*(lf[val("unit_outer_diameter","m")]||1);innerMeters=num("material_inner_diameter")*(lf[val("unit_material_inner_diameter","m")]||1);lengthMeters=num("material_length")*(lf[val("unit_material_length","m")]||1);'
                + '}'
                + buildPipeSvgJs(
                    'mode==="method1"?"d = "+trimNum(num("inner_diameter"),2)+" "+txt("unit_inner_diameter","м"):"D = "+trimNum(num("outer_diameter"),2)+" "+txt("unit_outer_diameter","м")',
                    'mode==="method1"?"L = "+trimNum(num("pipe_length"),2)+" "+txt("unit_pipe_length","м"):"d = "+trimNum(num("material_inner_diameter"),2)+" "+txt("unit_material_inner_diameter","м")',
                    'mode==="method1"?"Полезный объём":"L = "+trimNum(num("material_length"),2)+" "+txt("unit_material_length","м")'
                )
            + '};'
            + 'window.calculateResult=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();var vf=volumeFactors();var PI=getPiValue();var title="";var volume=0;'
                + 'if(mode==="method1"){'
                    + 'var d=num("inner_diameter")*(lf[val("unit_inner_diameter","m")]||1);var L=num("pipe_length")*(lf[val("unit_pipe_length","m")]||1);'
                    + 'if(!(d>0)||!(L>0)){return setMessage("Введите внутренний диаметр и длину больше 0.");}'
                    + 'volume=PI*d*d*L/4;title="Внутренний объём трубы";'
                + '}else if(mode==="method2"){'
                    + 'var D=num("outer_diameter")*(lf[val("unit_outer_diameter","m")]||1);var d2=num("material_inner_diameter")*(lf[val("unit_material_inner_diameter","m")]||1);var L2=num("material_length")*(lf[val("unit_material_length","m")]||1);'
                    + 'if(!(D>0)||!(d2>0)||!(L2>0)){return setMessage("Введите все размеры трубы больше 0.");}'
                    + 'if(D<=d2){return setMessage("Наружный диаметр должен быть больше внутреннего.");}'
                    + 'volume=PI*((D*D)-(d2*d2))*L2/4;title="Объём материала трубы";'
                + '}'
                + 'var unitCode=val("chGlobalResultUnit","m3");var unitLabel=txt("chGlobalResultUnit","м³");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=volume/(vf[unitCode]||1);'
                + 'return setResult(title,finalValue,unitLabel,rounding,[]);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: 'visible',
            svg_title: 'Схема трубы',
            svg_hint: 'Схема меняется между полезным внутренним объёмом и объёмом материала стенки',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: buildGuideSteps([
                { title: 'Выберите тип объёма.', text: 'Первый режим считает полезный внутренний объём, второй — объём материала стенки трубы.' },
                { title: 'Проверьте диаметры.', text: 'Для объёма материала наружный диаметр обязан быть больше внутреннего.' },
                { title: 'Смотрите ответ в нужной единице.', text: 'Результат можно получить в литрах, миллилитрах или кубических единицах.' }
            ]),
            calc_js: calcJs,
            meta_desc: 'Онлайн калькулятор объёма трубы: внутренний объём по диаметру и длине или объём материала трубы.',
            seo_payload: seoPayload
        });
    }

    function buildAquariumVolumePage(item) {
        return buildThreeLengthVolumePage(item, {
            labelA: 'Длина аквариума',
            labelB: 'Ширина аквариума',
            labelC: 'Высота воды',
            tokenA: 'L',
            tokenB: 'W',
            tokenC: 'H',
            descA: 'длина',
            descB: 'ширина',
            descC: 'высота воды',
            resultTitle: 'Объём аквариума',
            formulaTitle: 'Формула объёма аквариума',
            formulaBody: 'V = <span style="color:var(--primary)">L</span> · <span style="color:var(--amber)">W</span> · <span style="color:var(--teal)">H</span>',
            formulaNote: 'Для прямоугольного аквариума объём воды равен произведению длины, ширины и фактической высоты заполнения.',
            expression: 'a*b*c',
            resultUnit: 'm3',
            placeholderA: '1.2',
            placeholderB: '0.4',
            placeholderC: '0.5',
            meta_desc: 'Онлайн калькулятор объёма аквариума по длине, ширине и высоте воды.'
        });
    }

    function buildDuctAreaPage(item) {
        var calcBody = buildLayout(
            buildMethodSelect([
                { value: 'method1', label: 'Прямоугольный воздуховод' },
                { value: 'method2', label: 'Круглый воздуховод' }
            ]) + buildMethodGrids([
                {
                    id: 'grid_method1',
                    html: buildUnitInputGroup('Ширина канала a', 'duct_width', 'unit_duct_width', 'm', '0.4')
                        + buildUnitInputGroup('Высота канала b', 'duct_height', 'unit_duct_height', 'm', '0.2')
                        + buildUnitInputGroup('Длина L', 'duct_length', 'unit_duct_length', 'm', '3')
                },
                {
                    id: 'grid_method2',
                    html: buildUnitInputGroup('Диаметр d', 'round_diameter', 'unit_round_diameter', 'm', '0.25')
                        + buildUnitInputGroup('Длина L', 'round_length', 'unit_round_length', 'm', '3')
                }
            ]),
            buildResultUnitGroup('Единица площади', areaUnitOptions, 'm2')
                + buildPiConstantGroup('full')
                + buildRoundingGroup('2')
        );

        var formulaHtml = ''
            + formulaBlock(
                'Прямоугольный воздуховод',
                legendItem('blue', 'var(--primary)', 'a, b', 'размеры сечения')
                    + legendItem('green', 'var(--teal)', 'L', 'длина участка'),
                'S = 2 · (<span style="color:var(--primary)">a</span> + <span style="color:var(--primary)">b</span>) · <span style="color:var(--teal)">L</span>',
                'Формула даёт площадь боковой поверхности прямоугольного воздуховода.'
            )
            + formulaBlock(
                'Круглый воздуховод',
                legendItem('orange', 'var(--amber)', 'd', 'диаметр')
                    + legendItem('green', 'var(--teal)', 'L', 'длина участка'),
                'S = Π · <span style="color:var(--amber)">d</span> · <span style="color:var(--teal)">L</span>',
                'Для круглого воздуховода площадь поверхности равна длине окружности, умноженной на длину.'
            )
            + formulaBlock(
                'Периметр сечения',
                legendItem('blue', 'var(--primary)', 'a, b', 'прямоугольное сечение')
                    + legendItem('orange', 'var(--amber)', 'd', 'круглое сечение'),
                'Pпрям = 2(a + b)<br>Pкруг = Π · d',
                'Именно периметр или длина окружности сечения определяют площадь боковой поверхности воздуховода.'
            );

        var seoPayload = buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'ПРЯМОУГОЛЬНЫЙ',
                'a = 40 см, b = 20 см, L = 3 м',
                [
                    { label: 'Сечение', value: '40 × 20 см' },
                    { label: 'Длина', value: '3 м' }
                ],
                'Площадь',
                '3,6 м²',
                'Прямоугольный участок удобно считать для подбора утеплителя, окраски и обшивки.'
            ),
            buildExample(
                'КРУГЛЫЙ',
                'd = 25 см, L = 3 м',
                [
                    { label: 'Диаметр', value: '25 см' },
                    { label: 'Длина', value: '3 м' }
                ],
                'Площадь',
                '2,36 м²',
                'Круглый воздуховод считается через окружность сечения и длину участка.'
            ),
            buildExample(
                'УДЛИНЁННЫЙ УЧАСТОК',
                'a = 50 см, b = 25 см, L = 4 м',
                [
                    { label: 'Сечение', value: '50 × 25 см' },
                    { label: 'Длина', value: '4 м' }
                ],
                'Площадь',
                '6 м²',
                'Хороший сценарий для оценки расхода листового материала на длинный участок.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();'
                + 'if(mode==="method1"){'
                    + 'var boxWidthMeters=num("duct_width")*(lf[val("unit_duct_width","m")]||1);var boxHeightMeters=num("duct_height")*(lf[val("unit_duct_height","m")]||1);var boxLengthMeters=num("duct_length")*(lf[val("unit_duct_length","m")]||1);'
                    + buildBoxSvgJs(
                        '"a = "+trimNum(num("duct_width"),2)+" "+txt("unit_duct_width","м")',
                        '"b = "+trimNum(num("duct_height"),2)+" "+txt("unit_duct_height","м")',
                        '"L = "+trimNum(num("duct_length"),2)+" "+txt("unit_duct_length","м")'
                    )
                + '}else{'
                    + 'var radiusMeters=(num("round_diameter")*(lf[val("unit_round_diameter","m")]||1))/2;var heightMeters=num("round_length")*(lf[val("unit_round_length","m")]||1);'
                    + buildCylinderSvgJs(
                        '"d = "+trimNum(num("round_diameter"),2)+" "+txt("unit_round_diameter","м")',
                        '"L = "+trimNum(num("round_length"),2)+" "+txt("unit_round_length","м")'
                    )
                + '}'
            + '};'
            + 'window.calculateResult=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();var af=areaFactors();var PI=getPiValue();var area=0;'
                + 'if(mode==="method1"){'
                    + 'var a=num("duct_width")*(lf[val("unit_duct_width","m")]||1);var b=num("duct_height")*(lf[val("unit_duct_height","m")]||1);var L=num("duct_length")*(lf[val("unit_duct_length","m")]||1);'
                    + 'if(!(a>0)||!(b>0)||!(L>0)){return setMessage("Введите размеры прямоугольного воздуховода больше 0.");}'
                    + 'area=2*(a+b)*L;'
                + '}else if(mode==="method2"){'
                    + 'var d=num("round_diameter")*(lf[val("unit_round_diameter","m")]||1);var L2=num("round_length")*(lf[val("unit_round_length","m")]||1);'
                    + 'if(!(d>0)||!(L2>0)){return setMessage("Введите диаметр и длину воздуховода больше 0.");}'
                    + 'area=PI*d*L2;'
                + '}'
                + 'var unitCode=val("chGlobalResultUnit","m2");var unitLabel=txt("chGlobalResultUnit","м²");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=area/(af[unitCode]||1);'
                + 'return setResult("Площадь воздуховода",finalValue,unitLabel,rounding,[]);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: 'visible',
            svg_title: 'Схема воздуховода',
            svg_hint: 'Схема переключается между прямоугольным и круглым сечением',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: buildGuideSteps([
                { title: 'Выберите форму воздуховода.', text: 'Калькулятор считает площадь поверхности как для прямоугольного, так и для круглого воздуховода.' },
                { title: 'Введите размеры участка.', text: 'Указывайте только реальные монтажные размеры сечения и длину нужного отрезка.' },
                { title: 'Получите площадь поверхности.', text: 'Ответ подходит для оценки утеплителя, окраски, обшивки или облицовки воздуховода.' }
            ]),
            calc_js: calcJs,
            meta_desc: 'Онлайн калькулятор площади воздуховода для прямоугольного и круглого сечения.',
            seo_payload: seoPayload
        });
    }

    function buildThyroidVolumePage(item) {
        var calcBody = buildLayout(
            buildUnitInputGroup('Левая доля: длина', 'left_length', 'unit_left_length', 'cm', '4')
                + buildUnitInputGroup('Левая доля: ширина', 'left_width', 'unit_left_width', 'cm', '1.8')
                + buildUnitInputGroup('Левая доля: толщина', 'left_depth', 'unit_left_depth', 'cm', '1.6')
                + buildUnitInputGroup('Правая доля: длина', 'right_length', 'unit_right_length', 'cm', '4.2')
                + buildUnitInputGroup('Правая доля: ширина', 'right_width', 'unit_right_width', 'cm', '1.9')
                + buildUnitInputGroup('Правая доля: толщина', 'right_depth', 'unit_right_depth', 'cm', '1.7'),
            buildResultUnitGroup('Единица объёма', volumeUnitOptions, 'ml') + buildRoundingGroup('2')
        );

        var formulaHtml = ''
            + formulaBlock(
                'Объём одной доли',
                legendItem('blue', 'var(--primary)', 'L', 'длина')
                    + legendItem('orange', 'var(--amber)', 'W', 'ширина')
                    + legendItem('green', 'var(--teal)', 'T', 'толщина'),
                'Vдоли = <span style="color:var(--primary)">L</span> · <span style="color:var(--amber)">W</span> · <span style="color:var(--teal)">T</span> · 0.479',
                'Коэффициент 0.479 используется в стандартной ультразвуковой оценке объёма доли щитовидной железы.'
            )
            + formulaBlock(
                'Общий объём щитовидной железы',
                legendItem('blue', 'var(--primary)', 'Vₗ', 'объём левой доли')
                    + legendItem('orange', 'var(--amber)', 'Vᵣ', 'объём правой доли'),
                'Vобщ = <span style="color:var(--primary)">Vₗ</span> + <span style="color:var(--amber)">Vᵣ</span>',
                'Итоговый объём складывается из объёмов правой и левой долей.'
            )
            + formulaBlock(
                'Прямая запись в миллилитрах',
                legendItem('blue', 'var(--primary)', 'Lₗ, Wₗ, Tₗ', 'размеры левой доли')
                    + legendItem('orange', 'var(--amber)', 'Lᵣ, Wᵣ, Tᵣ', 'размеры правой доли'),
                'Vобщ = (Lₗ · Wₗ · Tₗ + Lᵣ · Wᵣ · Tᵣ) · 0.479<br>1 см³ = 1 мл',
                'При вводе размеров в сантиметрах итоговый объём удобно сразу читать в миллилитрах.'
            );

        var seoPayload = buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'СТАНДАРТНЫЕ РАЗМЕРЫ',
                'Левая 4 × 1,8 × 1,6 см, правая 4,2 × 1,9 × 1,7 см',
                [
                    { label: 'Левая доля', value: '4 × 1,8 × 1,6 см' },
                    { label: 'Правая доля', value: '4,2 × 1,9 × 1,7 см' }
                ],
                'Общий объём',
                '12,01 мл',
                'Калькулятор суммирует оба объёма и при этом отдельно показывает вклад каждой доли.'
            ),
            buildExample(
                'УМЕРЕННЫЙ ОБЪЁМ',
                'Левая 3,8 × 1,6 × 1,5 см, правая 4 × 1,7 × 1,6 см',
                [
                    { label: 'Левая доля', value: '3,8 × 1,6 × 1,5 см' },
                    { label: 'Правая доля', value: '4 × 1,7 × 1,6 см' }
                ],
                'Общий объём',
                '9,58 мл',
                'Полезно для быстрой проверки результатов ультразвукового исследования.'
            ),
            buildExample(
                'УВЕЛИЧЕННЫЕ ДОЛИ',
                'Левая 4,5 × 2 × 1,8 см, правая 4,4 × 1,9 × 1,8 см',
                [
                    { label: 'Левая доля', value: '4,5 × 2 × 1,8 см' },
                    { label: 'Правая доля', value: '4,4 × 1,9 × 1,8 см' }
                ],
                'Общий объём',
                '14,97 мл',
                'Сценарий помогает быстро оценить выраженное увеличение объёма железы.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var lf=lengthFactors();var leftLengthMeters=num("left_length")*(lf[val("unit_left_length","cm")]||1);var leftWidthMeters=num("left_width")*(lf[val("unit_left_width","cm")]||1);var leftDepthMeters=num("left_depth")*(lf[val("unit_left_depth","cm")]||1);var rightLengthMeters=num("right_length")*(lf[val("unit_right_length","cm")]||1);var rightWidthMeters=num("right_width")*(lf[val("unit_right_width","cm")]||1);var rightDepthMeters=num("right_depth")*(lf[val("unit_right_depth","cm")]||1);'
                + buildThyroidSvgJs(
                    '"Левая: "+trimNum(num("left_length"),2)+" × "+trimNum(num("left_width"),2)+" × "+trimNum(num("left_depth"),2)',
                    '"Правая: "+trimNum(num("right_length"),2)+" × "+trimNum(num("right_width"),2)+" × "+trimNum(num("right_depth"),2)'
                )
            + '};'
            + 'window.calculateResult=function(){'
                + 'var lf=lengthFactors();var vf=volumeFactors();'
                + 'var l1=num("left_length")*(lf[val("unit_left_length","cm")]||1);var w1=num("left_width")*(lf[val("unit_left_width","cm")]||1);var t1=num("left_depth")*(lf[val("unit_left_depth","cm")]||1);'
                + 'var l2=num("right_length")*(lf[val("unit_right_length","cm")]||1);var w2=num("right_width")*(lf[val("unit_right_width","cm")]||1);var t2=num("right_depth")*(lf[val("unit_right_depth","cm")]||1);'
                + 'if(!(l1>0)||!(w1>0)||!(t1>0)||!(l2>0)||!(w2>0)||!(t2>0)){return setMessage("Введите все размеры долей больше 0.");}'
                + 'var leftVolume=l1*w1*t1*0.479;var rightVolume=l2*w2*t2*0.479;var totalVolume=leftVolume+rightVolume;'
                + 'var unitCode=val("chGlobalResultUnit","ml");var unitLabel=txt("chGlobalResultUnit","мл");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=totalVolume/(vf[unitCode]||1);'
                + 'var rows=['
                    + '{label:"Левая доля",value:trimNum(leftVolume/(vf[unitCode]||1),2)+" "+unitLabel},'
                    + '{label:"Правая доля",value:trimNum(rightVolume/(vf[unitCode]||1),2)+" "+unitLabel}'
                + '];'
                + 'return setResult("Объём щитовидной железы",finalValue,unitLabel,rounding,rows);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: 'visible',
            svg_title: 'Схема долей щитовидной железы',
            svg_hint: 'Схема показывает левую и правую долю, размеры которых используются в расчёте',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: buildGuideSteps([
                { title: 'Введите размеры обеих долей.', text: 'Калькулятор использует стандартные ультразвуковые измерения: длину, ширину и толщину левой и правой доли.' },
                { title: 'Проверьте единицы.', text: 'Обычно размеры вводят в сантиметрах, но при необходимости можно задать и другие поддерживаемые единицы длины.' },
                { title: 'Смотрите общий и раздельный объём.', text: 'В результате показывается итоговый объём щитовидной железы и вклад каждой доли отдельно.' }
            ]),
            calc_js: calcJs,
            meta_desc: 'Онлайн калькулятор объёма щитовидной железы по размерам правой и левой доли.',
            seo_payload: seoPayload
        });
    }

    function buildTrapezoidAreaPage(item) {
        var calcBody = buildLayout(
            buildMethodSelect([
                { value: 'method1', label: 'Основания и высота' },
                { value: 'method2', label: 'Основания и боковые стороны' },
                { value: 'method3', label: 'Средняя линия и высота' }
            ]) + buildMethodGrids([
                {
                    id: 'grid_method1',
                    html: buildUnitInputGroup('Основание a', 'base_a', 'unit_base_a', 'm', '1.2')
                        + buildUnitInputGroup('Основание b', 'base_b', 'unit_base_b', 'm', '0.8')
                        + buildUnitInputGroup('Высота h', 'trap_height', 'unit_trap_height', 'm', '0.6')
                },
                {
                    id: 'grid_method2',
                    html: buildUnitInputGroup('Основание a', 'side_a', 'unit_side_a', 'm', '1.4')
                        + buildUnitInputGroup('Основание b', 'side_b', 'unit_side_b', 'm', '0.8')
                        + buildUnitInputGroup('Боковая сторона c', 'side_c', 'unit_side_c', 'm', '0.6')
                        + buildUnitInputGroup('Боковая сторона d', 'side_d', 'unit_side_d', 'm', '0.7')
                },
                {
                    id: 'grid_method3',
                    html: buildUnitInputGroup('Средняя линия m', 'midline_value', 'unit_midline_value', 'm', '1.3')
                        + buildUnitInputGroup('Высота h', 'midline_height', 'unit_midline_height', 'm', '0.5')
                }
            ]),
            buildResultUnitGroup('Единица площади', areaUnitOptions, 'm2') + buildRoundingGroup('2')
        );

        var formulaHtml = ''
            + formulaBlock(
                'По основаниям и высоте',
                legendItem('blue', 'var(--primary)', 'a, b', 'основания')
                    + legendItem('green', 'var(--teal)', 'h', 'высота'),
                'S = (<span style="color:var(--primary)">a</span> + <span style="color:var(--primary)">b</span>) · <span style="color:var(--teal)">h</span> / 2',
                'Самый прямой способ расчёта площади трапеции.'
            )
            + formulaBlock(
                'По основаниям и боковым сторонам',
                legendItem('blue', 'var(--primary)', 'a, b', 'основания')
                    + legendItem('orange', 'var(--amber)', 'c, d', 'боковые стороны'),
                'S = (<span style="color:var(--primary)">a</span> + <span style="color:var(--primary)">b</span>) · h / 2, где h = √(c² - x²), x = (Δ² + c² - d²) / (2Δ), Δ = |a - b|',
                'Высота восстанавливается через основания и боковые стороны, после чего используется базовая формула площади.'
            )
            + formulaBlock(
                'По средней линии и высоте',
                legendItem('blue', 'var(--primary)', 'm', 'средняя линия')
                    + legendItem('green', 'var(--teal)', 'h', 'высота'),
                'S = <span style="color:var(--primary)">m</span> · <span style="color:var(--teal)">h</span>',
                'Средняя линия трапеции уже равна полусумме оснований, поэтому формула получается особенно короткой.'
            );

        var seoPayload = buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'ОСНОВАНИЯ И ВЫСОТА',
                'a = 12 см, b = 8 см, h = 6 см',
                [
                    { label: 'Основания', value: '12 см и 8 см' },
                    { label: 'Высота', value: '6 см' }
                ],
                'Площадь',
                '60 см²',
                'Самый прямой способ расчёта площади трапеции без промежуточных восстановлений.'
            ),
            buildExample(
                'ЧЕТЫРЕ СТОРОНЫ',
                'a = 14 см, b = 8 см, c = 6 см, d = 7 см',
                [
                    { label: 'Основания', value: '14 см и 8 см' },
                    { label: 'Боковые стороны', value: '6 см и 7 см' }
                ],
                'Площадь',
                '62,54 см²',
                'Во втором режиме высота сначала восстанавливается по всем четырём сторонам.'
            ),
            buildExample(
                'СРЕДНЯЯ ЛИНИЯ',
                'm = 10 см, h = 6 см',
                [
                    { label: 'Средняя линия', value: '10 см' },
                    { label: 'Высота', value: '6 см' }
                ],
                'Площадь',
                '60 см²',
                'Если средняя линия уже известна, площадь находится особенно быстро.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();var aMeters=0;var bMeters=0;var hMeters=0;'
                + 'if(mode==="method1"){'
                    + 'aMeters=num("base_a")*(lf[val("unit_base_a","m")]||1);bMeters=num("base_b")*(lf[val("unit_base_b","m")]||1);hMeters=num("trap_height")*(lf[val("unit_trap_height","m")]||1);'
                + '}else if(mode==="method2"){'
                    + 'aMeters=num("side_a")*(lf[val("unit_side_a","m")]||1);bMeters=num("side_b")*(lf[val("unit_side_b","m")]||1);var cSide=num("side_c")*(lf[val("unit_side_c","m")]||1);var dSide=num("side_d")*(lf[val("unit_side_d","m")]||1);'
                    + 'var delta=Math.abs(aMeters-bMeters);var x=delta>0?(((delta*delta)+(cSide*cSide)-(dSide*dSide))/(2*delta)):0;hMeters=Math.sqrt(Math.max((cSide*cSide)-(x*x),0));'
                + '}else{'
                    + 'var mLine=num("midline_value")*(lf[val("unit_midline_value","m")]||1);aMeters=mLine*1.35;bMeters=mLine*0.65;hMeters=num("midline_height")*(lf[val("unit_midline_height","m")]||1);'
                + '}'
                + buildTrapezoidSvgJs(
                    'mode==="method3"?"m = "+trimNum(num("midline_value"),2)+" "+txt("unit_midline_value","м"):"a = "+trimNum(mode==="method1"?num("base_a"):num("side_a"),2)+" "+txt(mode==="method1"?"unit_base_a":"unit_side_a","м")',
                    'mode==="method3"?"h = "+trimNum(num("midline_height"),2)+" "+txt("unit_midline_height","м"):"b = "+trimNum(mode==="method1"?num("base_b"):num("side_b"),2)+" "+txt(mode==="method1"?"unit_base_b":"unit_side_b","м")',
                    '"h = "+trimNum(hMeters/(lf[val(mode==="method3"?"unit_midline_height":"unit_trap_height","m")]||1),2)+" "+txt(mode==="method3"?"unit_midline_height":"unit_trap_height","м")'
                )
            + '};'
            + 'window.calculateResult=function(){'
                + 'var mode=val("calcMethod","method1");var lf=lengthFactors();var af=areaFactors();var area=0;'
                + 'if(mode==="method1"){'
                    + 'var a=num("base_a")*(lf[val("unit_base_a","m")]||1);var b=num("base_b")*(lf[val("unit_base_b","m")]||1);var h=num("trap_height")*(lf[val("unit_trap_height","m")]||1);'
                    + 'if(!(a>0)||!(b>0)||!(h>0)){return setMessage("Введите основания и высоту больше 0.");}'
                    + 'area=(a+b)*h/2;'
                + '}else if(mode==="method2"){'
                    + 'var a2=num("side_a")*(lf[val("unit_side_a","m")]||1);var b2=num("side_b")*(lf[val("unit_side_b","m")]||1);var c=num("side_c")*(lf[val("unit_side_c","m")]||1);var d=num("side_d")*(lf[val("unit_side_d","m")]||1);'
                    + 'if(!(a2>0)||!(b2>0)||!(c>0)||!(d>0)){return setMessage("Введите все стороны трапеции больше 0.");}'
                    + 'var delta=Math.abs(a2-b2);'
                    + 'if(!(delta>0)){return setMessage("Для этого метода основания должны отличаться.");}'
                    + 'var x=((delta*delta)+(c*c)-(d*d))/(2*delta);var h2=Math.sqrt((c*c)-(x*x));'
                    + 'if(!isFinite(h2)||!(h2>0)){return setMessage("С такими сторонами трапеция не существует.");}'
                    + 'area=(a2+b2)*h2/2;'
                + '}else if(mode==="method3"){'
                    + 'var m=num("midline_value")*(lf[val("unit_midline_value","m")]||1);var h3=num("midline_height")*(lf[val("unit_midline_height","m")]||1);'
                    + 'if(!(m>0)||!(h3>0)){return setMessage("Введите среднюю линию и высоту больше 0.");}'
                    + 'area=m*h3;'
                + '}'
                + 'var unitCode=val("chGlobalResultUnit","m2");var unitLabel=txt("chGlobalResultUnit","м²");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=area/(af[unitCode]||1);'
                + 'return setResult("Площадь трапеции",finalValue,unitLabel,rounding,[]);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: 'visible',
            svg_title: 'Схема трапеции',
            svg_hint: 'Схема адаптируется под выбранный способ расчёта площади',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: buildGuideSteps([
                { title: 'Выберите известный набор размеров.', text: 'Калькулятор поддерживает три независимых сценария: основания с высотой, основания с боковыми сторонами и среднюю линию с высотой.' },
                { title: 'Следите за геометрией фигуры.', text: 'Во втором режиме основания должны различаться, а заданные боковые стороны обязаны давать положительную высоту.' },
                { title: 'Получите площадь.', text: 'Ответ выводится сразу в выбранной единице площади и подходит для учебных и прикладных расчётов.' }
            ]),
            calc_js: calcJs,
            meta_desc: 'Онлайн калькулятор площади трапеции по основаниям и высоте, по основаниям и боковым сторонам или по средней линии и высоте.',
            seo_payload: seoPayload
        });
    }

    function buildWallAreaPage(item) {
        var calcBody = buildLayout(
            buildUnitInputGroup('Длина комнаты', 'room_length', 'unit_room_length', 'm', '5')
                + buildUnitInputGroup('Ширина комнаты', 'room_width', 'unit_room_width', 'm', '4')
                + buildUnitInputGroup('Высота стен', 'wall_height', 'unit_wall_height', 'm', '2.7')
                + buildAreaInputGroup('Площадь проёмов', 'openings_area', 'unit_openings_area', 'm2', '2.1'),
            buildResultUnitGroup('Единица площади', areaUnitOptions, 'm2') + buildRoundingGroup('2')
        );

        var formulaHtml = ''
            + formulaBlock(
                'Чистая площадь стен',
                legendItem('blue', 'var(--primary)', 'L, W', 'длина и ширина комнаты')
                    + legendItem('green', 'var(--teal)', 'H', 'высота стен')
                    + legendItem('orange', 'var(--amber)', 'Sпроёмов', 'площадь окон и дверей'),
                'S = 2 · (<span style="color:var(--primary)">L</span> + <span style="color:var(--primary)">W</span>) · <span style="color:var(--teal)">H</span> - <span style="color:var(--amber)">Sпроёмов</span>',
                'Сначала находится общая площадь всех стен, после чего вычитаются проёмы.'
            )
            + formulaBlock(
                'Периметр комнаты',
                legendItem('blue', 'var(--primary)', 'L, W', 'размеры комнаты')
                    + legendItem('green', 'var(--teal)', 'P', 'периметр'),
                '<span style="color:var(--teal)">P</span> = 2 · (<span style="color:var(--primary)">L</span> + <span style="color:var(--primary)">W</span>)',
                'Периметр нужен как промежуточная величина для общей площади всех стен.'
            )
            + formulaBlock(
                'Общая площадь до вычета',
                legendItem('green', 'var(--teal)', 'P', 'периметр')
                    + legendItem('blue', 'var(--primary)', 'H', 'высота стен'),
                'Sобщ = <span style="color:var(--teal)">P</span> · <span style="color:var(--primary)">H</span>',
                'Отдельная формула общей площади удобна для проверки объёма работ до вычета проёмов.'
            );

        var seoPayload = buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'КОМНАТА 5 × 4 М',
                'L = 5 м, W = 4 м, H = 2,7 м',
                [
                    { label: 'Размеры', value: '5 × 4 × 2,7 м' },
                    { label: 'Проёмы', value: '2,1 м²' }
                ],
                'Чистая площадь',
                '46,5 м²',
                'Такой расчёт помогает быстро оценить количество краски, обоев или декоративных панелей.'
            ),
            buildExample(
                'УДЛИНЁННАЯ КОМНАТА',
                'L = 6 м, W = 3,5 м, H = 2,8 м',
                [
                    { label: 'Размеры', value: '6 × 3,5 × 2,8 м' },
                    { label: 'Проёмы', value: '3 м²' }
                ],
                'Чистая площадь',
                '50,2 м²',
                'Подходит для более длинных помещений с увеличенной площадью стен.'
            ),
            buildExample(
                'КВАДРАТНАЯ КОМНАТА',
                'L = 4,2 м, W = 4,2 м, H = 2,6 м',
                [
                    { label: 'Размеры', value: '4,2 × 4,2 × 2,6 м' },
                    { label: 'Проёмы', value: '1,8 м²' }
                ],
                'Чистая площадь',
                '41,88 м²',
                'Даже для почти квадратной комнаты калькулятор сразу вычитает окна и двери.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var lf=lengthFactors();var boxLengthMeters=num("room_length")*(lf[val("unit_room_length","m")]||1);var boxWidthMeters=num("room_width")*(lf[val("unit_room_width","m")]||1);var boxHeightMeters=num("wall_height")*(lf[val("unit_wall_height","m")]||1);'
                + buildBoxSvgJs(
                    '"L = "+trimNum(num("room_length"),2)+" "+txt("unit_room_length","м")',
                    '"W = "+trimNum(num("room_width"),2)+" "+txt("unit_room_width","м")',
                    '"H = "+trimNum(num("wall_height"),2)+" "+txt("unit_wall_height","м")'
                )
            + '};'
            + 'window.calculateResult=function(){'
                + 'var lf=lengthFactors();var af=areaFactors();'
                + 'var L=num("room_length")*(lf[val("unit_room_length","m")]||1);var W=num("room_width")*(lf[val("unit_room_width","m")]||1);var H=num("wall_height")*(lf[val("unit_wall_height","m")]||1);'
                + 'var openings=num("openings_area")*(af[val("unit_openings_area","m2")]||1);'
                + 'if(!(L>0)||!(W>0)||!(H>0)){return setMessage("Введите длину, ширину и высоту больше 0.");}'
                + 'var gross=2*(L+W)*H;var net=gross-openings;'
                + 'if(!(net>0)){return setMessage("Площадь проёмов не может быть больше или равна общей площади стен.");}'
                + 'var unitCode=val("chGlobalResultUnit","m2");var unitLabel=txt("chGlobalResultUnit","м²");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=net/(af[unitCode]||1);'
                + 'var rows=['
                    + '{label:"Общая площадь стен",value:trimNum(gross/(af[unitCode]||1),2)+" "+unitLabel},'
                    + '{label:"Площадь проёмов",value:trimNum(openings/(af[unitCode]||1),2)+" "+unitLabel}'
                + '];'
                + 'return setResult("Чистая площадь стен",finalValue,unitLabel,rounding,rows);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: 'visible',
            svg_title: 'Схема комнаты',
            svg_hint: 'Схема показывает размеры помещения, по которым считается площадь стен',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: buildGuideSteps([
                { title: 'Введите размеры комнаты.', text: 'Нужны длина, ширина и полная высота стен на том участке, который вы собираетесь отделывать.' },
                { title: 'Укажите суммарную площадь проёмов.', text: 'Сложите площади окон, дверей и других вырезов, чтобы не завышать результат по материалам.' },
                { title: 'Получите чистую площадь.', text: 'В ответе показывается итоговая площадь стен после вычета проёмов и отдельно — общая площадь до вычета.' }
            ]),
            calc_js: calcJs,
            meta_desc: 'Онлайн калькулятор площади стен комнаты с вычетом окон и дверных проёмов.',
            seo_payload: seoPayload
        });
    }

    function buildRegularPolygonAreaPage(item) {
        var calcBody = buildLayout(
            buildSimpleInputGroup('Количество сторон n', 'side_count', '6')
                + buildUnitInputGroup('Длина стороны a', 'side_length', 'unit_side_length', 'm', '1'),
            buildGroup('Единица длины периметра', buildSelect('polygon_length_unit', lengthUnitOptions, 'm', 'ch-unit-select-group'))
                + buildResultUnitGroup('Единица площади', areaUnitOptions, 'm2')
                + buildPiConstantGroup('full')
                + buildRoundingGroup('2')
        );

        var formulaHtml = ''
            + formulaBlock(
                'Площадь правильного многоугольника',
                legendItem('blue', 'var(--primary)', 'n', 'количество сторон')
                    + legendItem('orange', 'var(--amber)', 'a', 'длина стороны'),
                'S = <span style="color:var(--primary)">n</span> · <span style="color:var(--amber)">a</span>² / (4 · tan(Π / <span style="color:var(--primary)">n</span>))',
                'Формула подходит для правильных многоугольников, у которых все стороны и углы равны.'
            )
            + formulaBlock(
                'Периметр',
                legendItem('blue', 'var(--primary)', 'n', 'количество сторон')
                    + legendItem('orange', 'var(--amber)', 'a', 'длина стороны'),
                'P = <span style="color:var(--primary)">n</span> · <span style="color:var(--amber)">a</span>',
                'Периметр удобно выводить как дополнительный вычисленный параметр.'
            )
            + formulaBlock(
                'Через апофему',
                legendItem('blue', 'var(--primary)', 'P', 'периметр')
                    + legendItem('green', 'var(--teal)', 'r', 'апофема'),
                'r = a / (2 · tan(Π / n))<br>S = <span style="color:var(--primary)">P</span> · <span style="color:var(--teal)">r</span> / 2',
                'Апофема помогает проверить геометрию правильного многоугольника через центральные треугольники.'
            );

        var sampleAreaOne = regularPolygonArea(6, 1);
        var sampleAreaTwo = regularPolygonArea(8, 1.2);
        var sampleAreaThree = regularPolygonArea(5, 0.9);
        var seoPayload = buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                'ШЕСТИУГОЛЬНИК',
                'n = 6, a = 1 м',
                [
                    { label: 'Количество сторон', value: '6' },
                    { label: 'Сторона', value: '1 м' }
                ],
                'Площадь',
                formatMeasure(sampleAreaOne, 'м²', 2),
                'Для правильного шестиугольника площадь быстро считается по числу сторон и длине ребра.'
            ),
            buildExample(
                'ВОСЬМИУГОЛЬНИК',
                'n = 8, a = 1,2 м',
                [
                    { label: 'Количество сторон', value: '8' },
                    { label: 'Сторона', value: '1,2 м' }
                ],
                'Площадь',
                formatMeasure(sampleAreaTwo, 'м²', 2),
                'Чем больше число сторон, тем ближе форма многоугольника к окружности.'
            ),
            buildExample(
                'ПЯТИУГОЛЬНИК',
                'n = 5, a = 0,9 м',
                [
                    { label: 'Количество сторон', value: '5' },
                    { label: 'Сторона', value: '0,9 м' }
                ],
                'Площадь',
                formatMeasure(sampleAreaThree, 'м²', 2),
                'Калькулятор одновременно показывает главную площадь и дополнительный периметр.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var nSides=Math.round(num("side_count"));var lf=lengthFactors();var sideMeters=num("side_length")*(lf[val("unit_side_length","m")]||1);'
                + buildPolygonSvgJs(
                    '"n = "+Math.max(nSides,0)',
                    '"a = "+trimNum(num("side_length"),2)+" "+txt("unit_side_length","м")',
                    '"Правильный многоугольник"'
                )
            + '};'
            + 'window.calculateResult=function(){'
                + 'var n=Math.round(num("side_count"));var lf=lengthFactors();var af=areaFactors();var PI=getPiValue();'
                + 'var a=num("side_length")*(lf[val("unit_side_length","m")]||1);'
                + 'if(!(n>=3)){return setMessage("Количество сторон должно быть не меньше 3.");}'
                + 'if(!(a>0)){return setMessage("Введите длину стороны больше 0.");}'
                + 'var area=(n*a*a)/(4*Math.tan(PI/n));var perimeter=n*a;'
                + 'var areaCode=val("chGlobalResultUnit","m2");var areaLabel=txt("chGlobalResultUnit","м²");'
                + 'var lengthCode=val("polygon_length_unit","m");var lengthLabel=txt("polygon_length_unit","м");var rounding=val("chGlobalRounding","2");'
                + 'var finalValue=area/(af[areaCode]||1);'
                + 'var rows=[{label:"Периметр",value:trimNum(perimeter/(lf[lengthCode]||1),2)+" "+lengthLabel}];'
                + 'return setResult("Площадь многоугольника",finalValue,areaLabel,rounding,rows);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: 'visible',
            svg_title: 'Схема правильного многоугольника',
            svg_hint: 'Схема перестраивается по числу сторон и длине ребра',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: buildGuideSteps([
                { title: 'Введите число сторон.', text: 'Калькулятор рассчитан на правильный многоугольник, поэтому количество сторон должно быть целым и не меньше трёх.' },
                { title: 'Укажите длину одной стороны.', text: 'Этого достаточно, чтобы найти и площадь, и периметр правильного многоугольника.' },
                { title: 'Смотрите площадь и периметр.', text: 'Главный ответ выводится в единице площади, а периметр показывается как полезное дополнительное значение.' }
            ]),
            calc_js: calcJs,
            meta_desc: 'Онлайн калькулятор площади правильного многоугольника по количеству сторон и длине стороны.',
            seo_payload: seoPayload
        });
    }

    function buildTrigPage(item) {
        var angleUnits = [
            { value: 'deg', label: 'градусы' },
            { value: 'rad', label: 'радианы' }
        ];
        var trigModes = [
            { value: 'sin', label: 'sin' },
            { value: 'cos', label: 'cos' },
            { value: 'tan', label: 'tan' }
        ];
        var calcBody = buildLayout(
            buildGroup('Угол α', '<div class="calc-row">' + buildInput('angle_value', '30') + buildSelect('angle_unit', angleUnits, 'deg') + '</div>')
                + buildGroup('Главная функция результата', buildSelect('trig_mode', trigModes, 'sin')),
            buildRoundingGroup('4')
        );

        var formulaHtml = ''
            + formulaBlock('Синус', '', 'sin(α) = противолежащий катет / гипотенуза', 'Синус показывает отношение противолежащего катета к гипотенузе.')
            + formulaBlock('Косинус', '', 'cos(α) = прилежащий катет / гипотенуза', 'Косинус показывает отношение прилежащего катета к гипотенузе.')
            + formulaBlock('Тангенс', '', 'tan(α) = sin(α) / cos(α)', 'Тангенс удобен для выражения наклона и угловых соотношений.');

        var seoPayload = buildPlaceholderSeo(item);
        seoPayload.examples = [
            buildExample(
                '30 ГРАДУСОВ',
                'α = 30°',
                [
                    { label: 'sin(α)', value: '0,5' },
                    { label: 'cos(α)', value: '0,866' }
                ],
                'tan(α)',
                '0,5774',
                'Классическое значение для прямоугольного треугольника с острым углом 30°.'
            ),
            buildExample(
                '45 ГРАДУСОВ',
                'α = 45°',
                [
                    { label: 'sin(α)', value: '0,7071' },
                    { label: 'cos(α)', value: '0,7071' }
                ],
                'tan(α)',
                '1',
                'При угле 45° синус и косинус совпадают, а тангенс равен единице.'
            ),
            buildExample(
                'РАДИАНЫ',
                'α = π / 6',
                [
                    { label: 'Единица', value: 'радианы' },
                    { label: 'sin(α)', value: '0,5' }
                ],
                'cos(α)',
                '0,866',
                'Калькулятор одинаково надёжно работает и в градусах, и в радианах.'
            )
        ];

        var calcJs = wrapJs(
            'window.updateDrawing=function(){'
                + 'var unit=val("angle_unit","deg");var angleRaw=num("angle_value");var angleDeg=unit==="rad"?(angleRaw*180/Math.PI):angleRaw;'
                + buildTrigSvgJs(
                    '"α = "+trimNum(angleRaw,4)+" "+(unit==="rad"?"рад":"°")',
                    '"Главная функция: "+val("trig_mode","sin")'
                )
            + '};'
            + 'window.calculateResult=function(){'
                + 'var angle=num("angle_value");var mode=val("trig_mode","sin");var unit=val("angle_unit","deg");'
                + 'var rounding=val("chGlobalRounding","4");'
                + 'if(!isFinite(angle)){return setMessage("Введите корректный угол.");}'
                + 'var angleRad=unit==="rad"?angle:(angle*Math.PI/180);'
                + 'var sinVal=Math.sin(angleRad);var cosVal=Math.cos(angleRad);var tanVal=Math.tan(angleRad);'
                + 'if(mode==="tan"&&Math.abs(cosVal)<1e-12){return setMessage("Тангенс не определён для такого угла.");}'
                + 'var mainValue=mode==="cos"?cosVal:(mode==="tan"?tanVal:sinVal);'
                + 'var rows=['
                    + '{label:"sin(α)",value:trimNum(sinVal,parseInt(rounding,10)||4)},'
                    + '{label:"cos(α)",value:trimNum(cosVal,parseInt(rounding,10)||4)},'
                    + '{label:"tan(α)",value:Math.abs(cosVal)<1e-12?"не определён":trimNum(tanVal,parseInt(rounding,10)||4)}'
                + '];'
                + 'return setResult(mode+"(α)",mainValue,"",rounding,rows);'
            + '};'
        );

        return buildSimplePage(item, {
            svg_mode: 'visible',
            svg_title: 'Тригонометрическая схема',
            svg_hint: 'Схема на единичной окружности обновляется по введённому углу',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: buildGuideSteps([
                { title: 'Введите угол.', text: 'Угол можно задавать в градусах или радианах в зависимости от вашей задачи.' },
                { title: 'Выберите главную функцию.', text: 'Основной ответ выводится для выбранной функции, но рядом доступны и остальные тригонометрические значения.' },
                { title: 'Используйте результат в формулах.', text: 'Синус, косинус и тангенс полезны для геометрии, физики, инженерных и учебных расчётов.' }
            ]),
            calc_js: calcJs,
            meta_desc: 'Онлайн тригонометрический калькулятор: sin, cos и tan по углу в градусах или радианах.',
            seo_payload: seoPayload
        });
    }

    function buildProgrammerCalculatorPage(item) {
        var calcBody = ''
            + '<div class="calc-grid ch-circle-area-layout">'
            + '<section class="ch-circle-area-section ch-circle-area-section-input" style="grid-column:1 / -1;">'
            + '<div class="ch-circle-area-section-title">Ввод данных</div>'
            + '<div class="calc-grid ch-circle-area-panel-grid">'
            + buildMethodSelect([
                { value: 'method1', label: 'Перевод между системами счисления' },
                { value: 'method2', label: 'Арифметика программиста' }
            ])
            + buildMethodGrids([
                {
                    id: 'grid_method1',
                    html: buildTextInputGroup('Число', 'ss_input_value', '252', 'Например 252, 11111100 или FF')
                        + buildGroup('Из', buildSelect('ss_from_base', numeralSystemOptions, '10', 'ch-unit-select-group'))
                        + buildGroup('В', buildSelect('ss_to_base', numeralSystemOptions, '2', 'ch-unit-select-group'))
                },
                {
                    id: 'grid_method2',
                    html: buildTextInputGroup('Первое число', 'ss_operand_a', '1010', 'Например 1010')
                        + buildGroup('Операция', buildSelect('ss_operation', programmerOperationOptions, '+', 'ch-unit-select-group'))
                        + buildTextInputGroup('Второе число', 'ss_operand_b', '101', 'Например 101')
                        + buildGroup('База операции', buildSelect('ss_operation_base', numeralSystemOptions, '2', 'ch-unit-select-group'))
                }
            ])
            + buildGroup('Поддержка', '<div>Поддерживаются системы счисления от 2 до 36, символы 0-9 и A-Z, а также префиксы 0b, 0o и 0x. Ниже всегда показываются быстрые переводы между системами 2, 3, 8, 10 и 16.</div>')
            + '</div>'
            + '</section>'
            + '</div>';

        var formulaHtml = ''
            + formulaBlock(
                'Перевод в десятичную систему счисления',
                legendItem('blue', 'var(--primary)', 'dᵢ', 'цифра числа')
                    + legendItem('orange', 'var(--amber)', 'b', 'база записи')
                    + legendItem('green', 'var(--teal)', 'i', 'позиция разряда'),
                'N = Σ(<span style="color:var(--primary)">dᵢ</span> · <span style="color:var(--amber)">b</span><sup><span style="color:var(--teal)">i</span></sup>)',
                'Каждый разряд умножается на степень базы, после чего все значения суммируются.'
            )
            + formulaBlock(
                'Перевод из десятичной системы счисления в другую',
                legendItem('blue', 'var(--primary)', 'N', 'исходное десятичное число')
                    + legendItem('orange', 'var(--amber)', 'b', 'целевая база')
                    + legendItem('green', 'var(--teal)', 'q, r', 'частное и остаток'),
                '<span style="color:var(--primary)">N</span> = <span style="color:var(--amber)">b</span> · <span style="color:var(--teal)">q</span> + <span style="color:var(--teal)">r</span>',
                'Число последовательно делят на целевую базу, а остатки читают снизу вверх.'
            )
            + formulaBlock(
                'Быстрый перевод для 2, 8 и 16',
                legendItem('blue', 'var(--primary)', '2', 'двоичная')
                    + legendItem('orange', 'var(--amber)', '8', 'восьмеричная')
                    + legendItem('green', 'var(--teal)', '16', 'шестнадцатеричная'),
                '3 двоичных бита = 1 восьмеричный разряд<br>4 двоичных бита = 1 шестнадцатеричный разряд',
                'Поэтому бинарные числа удобно группировать по 3 или 4 бита для моментального перевода.'
            )
            + formulaBlock(
                'Арифметика в системе счисления',
                legendItem('blue', 'var(--primary)', 'A, B', 'операнды')
                    + legendItem('orange', 'var(--amber)', 'b', 'база'),
                '<span style="color:var(--primary)">A</span> ± <span style="color:var(--primary)">B</span>, <span style="color:var(--primary)">A</span> · <span style="color:var(--primary)">B</span>, <span style="color:var(--primary)">A</span> / <span style="color:var(--primary)">B</span> выполняются по тем же правилам переноса разрядов, но в базе <span style="color:var(--amber)">b</span>.',
                'В режиме программиста калькулятор считает прямо в выбранной базе и дополнительно показывает быстрый перевод результата в популярные СС.'
            );

        var seoPayload = buildPlaceholderSeo(item);
        seoPayload.accordion_summary = 'Подробнее о переводе систем счисления и калькуляторе программиста';
        seoPayload.h2_title = 'Калькулятор систем счисления и калькулятор программиста: перевод чисел и арифметика';
        seoPayload.intro_paragraphs = [
            'Этот калькулятор систем счисления онлайн переводит числа между позиционными системами: в десятичную, двоичную, восьмеричную, шестнадцатеричную и любые другие базы от 2 до 36.',
            'Внутри есть и режим «калькулятор программиста»: можно складывать, вычитать, умножать и делить числа в выбранной системе счисления, а затем сразу видеть результат в популярных базах 2, 3, 8, 10 и 16.'
        ];
        seoPayload.features.left_title = 'Что умеет калькулятор';
        seoPayload.features.left_items = [
            'перевод между системами 2-36',
            'перевод в десятичную систему счисления и обратно',
            'быстрый перевод в двоичную, восьмеричную и шестнадцатеричную',
            'арифметика программиста в выбранной системе счисления'
        ];
        seoPayload.features.right_title = 'Почему он закрывает поисковый intent';
        seoPayload.features.right_items = [
            'поддержка баз от 2 до 36',
            'понятные поля выбора исходной и целевой системы счисления',
            'таблица с быстрым выводом в популярных СС',
            'подходит для информатики, ЕГЭ и практики программиста'
        ];
        seoPayload.use_cases_title = 'Когда это пригодится';
        seoPayload.use_cases = [
            { icon: '💻', title: 'Калькулятор программиста', desc: 'Можно быстро посчитать сумму, разность, произведение или частное в двоичной, восьмеричной, десятичной или шестнадцатеричной системе счисления.' },
            { icon: '🎓', title: 'Информатика и учебные задачи', desc: 'Подходит для запросов вроде «перевод из одной системы счисления в другую», «1100 в десятичной» или «252 в двоичной системе».' },
            { icon: '⚙️', title: 'Проверка кода и данных', desc: 'Удобно переводить маски, адреса, флаги и числовые константы между популярными основаниями без ручных ошибок.' }
        ];
        seoPayload.examples_title = 'Примеры перевода и расчётов';
        seoPayload.examples = [
            buildExample(
                '252 В ДВОИЧНОЙ',
                'Перевод из 10 в 2',
                [
                    { label: 'Исходное число:', value: '252' },
                    { label: 'Из:', value: '10' },
                    { label: 'В:', value: '2' }
                ],
                'Результат:',
                '11111100',
                'Запросы вроде «252 в двоичной системе» закрываются напрямую: калькулятор сразу показывает бинарную запись и параллельные значения в популярных базах.'
            ),
            buildExample(
                '1100 В ДЕСЯТИЧНОЙ',
                'Перевод из 2 в 10',
                [
                    { label: 'Исходное число:', value: '1100' },
                    { label: 'Из:', value: '2' },
                    { label: 'В:', value: '10' }
                ],
                'Результат:',
                '12',
                'Это типичный сценарий «перевод в десятичную систему счисления», который часто встречается в задачах по информатике.'
            ),
            buildExample(
                'НАЙДИТЕ СУММУ 1010₂ И 101₂',
                'Режим калькулятора программиста',
                [
                    { label: 'Первое число:', value: '1010' },
                    { label: 'Операция:', value: '+' },
                    { label: 'Второе число:', value: '101' }
                ],
                'Результат:',
                '1111',
                'Режим арифметики по выбранной системе счисления закрывает учебные и практические запросы на сложение чисел прямо в нужной записи.'
            )
        ];
        seoPayload.faq_title = 'Частые вопросы по системам счисления';
        seoPayload.faq = [
            { q: 'Какие системы счисления поддерживаются?', a: 'Калькулятор работает с базами от 2 до 36. Для цифр выше 9 используются буквы A-Z.' },
            { q: 'Можно ли перевести число в десятичную?', a: 'Да. Для этого выберите исходную базу, поставьте целевую 10 и нажмите «Рассчитать».' },
            { q: 'Подходит ли калькулятор для двоичной, восьмеричной и шестнадцатеричной записи?', a: 'Да. Эти режимы закрыты полностью: можно переводить числа между ними и сразу видеть результат в популярных базах.' },
            { q: 'Что умеет режим калькулятора программиста?', a: 'Он выполняет сложение, вычитание, умножение и деление в выбранной базе, а затем показывает результат в ней же и в быстрых переводах 2, 3, 8, 10 и 16.' },
            { q: 'Поддерживаются ли префиксы 0b, 0o и 0x?', a: 'Да. Если база выбрана правильно, калькулятор понимает бинарный, восьмеричный и шестнадцатеричный префикс.' }
        ];
        seoPayload.conclusion_title = 'Быстрый перевод чисел и расчёты без ручных ошибок';
        seoPayload.conclusion_text = 'Используйте калькулятор систем счисления онлайн, когда нужно быстро перевести число в десятичную, двоичную, восьмеричную, шестнадцатеричную запись или выполнить арифметику программиста в нужной базе.';

        var calcJs = wrapJs(`
function getProgrammerBaseName(base){
 var names={2:'двоичная',3:'троичная',4:'четверичная',8:'восьмеричная',10:'десятичная',16:'шестнадцатеричная'};
 return names[base]||'';
}
function formatProgrammerBaseLabel(base){
 var name=getProgrammerBaseName(base);
 return name?String(base)+' ('+name+')':String(base);
}
function getProgrammerCopyIcon(){
 return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
}
function getProgrammerCheckIcon(){
 return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
}
function cleanProgrammerInput(raw,base){
 var text=String(raw===null||raw===undefined?'':raw).trim().replace(/\\s+/g,'').replace(/_/g,'').toUpperCase();
 if(text.charAt(0)==='+'){text=text.slice(1);}
 var sign='';
 if(text.charAt(0)==='-'){
  sign='-';
  text=text.slice(1);
 }
 if(base===2&&text.indexOf('0B')===0){text=text.slice(2);}
 else if(base===8&&text.indexOf('0O')===0){text=text.slice(2);}
 else if(base===10&&text.indexOf('0D')===0){text=text.slice(2);}
 else if(base===16&&text.indexOf('0X')===0){text=text.slice(2);}
 return sign+text;
}
function programmerDigitValue(ch){
 var chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
 return chars.indexOf(String(ch||'').toUpperCase());
}
function programmerDigitChar(digit,letterCase){
 var chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
 var output=chars.charAt(Number(digit)||0)||'0';
 return String(letterCase||'upper')==='lower'?output.toLowerCase():output;
}
function parseProgrammerInteger(raw,base){
 var cleaned=cleanProgrammerInput(raw,base);
 var sign=-1n;
 if(cleaned.charAt(0)!=='-'){sign=1n;}
 if(cleaned.charAt(0)==='-'){cleaned=cleaned.slice(1);}
 if(!cleaned){return {error:'Введите целое число без дробной части.'};}
 if(/[.,]/.test(cleaned)){return {error:'Дробная часть пока не поддерживается: введите целое число.'};}
 var total=0n;
 var baseBig=BigInt(base);
 for(var i=0;i<cleaned.length;i++){
  var ch=cleaned.charAt(i);
  var digit=programmerDigitValue(ch);
  if(digit<0||digit>=base){
   return {error:'Символ "'+ch+'" не подходит для базы '+base+'.'};
  }
  total=(total*baseBig)+BigInt(digit);
 }
 if(sign<0){total=-total;}
 return {value:total};
}
function formatProgrammerInteger(value,base,letterCase){
 var current=BigInt(value);
 if(current===0n){return '0';}
 var sign='';
 if(current<0n){
  sign='-';
  current=-current;
 }
 var baseBig=BigInt(base);
 var output='';
 while(current>0n){
  output=programmerDigitChar(current%baseBig,letterCase)+output;
  current=current/baseBig;
 }
 return sign+output;
}
function buildProgrammerQuickRows(value,quickMode,letterCase){
 var defs=quickMode==='classic'
  ? [
    {base:2,label:'Двоичная'},
    {base:8,label:'Восьмеричная'},
    {base:10,label:'Десятичная'},
    {base:16,label:'Шестнадцатеричная'}
   ]
  : [
    {base:2,label:'Двоичная'},
    {base:3,label:'Троичная'},
    {base:8,label:'Восьмеричная'},
    {base:10,label:'Десятичная'},
    {base:16,label:'Шестнадцатеричная'}
   ];
 return defs.map(function(def){
  return {
   base:def.base,
   label:def.label,
   value:formatProgrammerInteger(value,def.base,letterCase)
  };
 });
}
function buildProgrammerBaseMarkup(value,base){
 return '<span class="hi-result-freeform">'+escapeHtml(String(value===null||value===undefined?'':value))+'<sub>'+escapeHtml(String(base))+'</sub></span>';
}
function buildProgrammerEqualityMarkup(leftValue,leftBase,rightValue,rightBase){
 return buildProgrammerBaseMarkup(leftValue,leftBase)+' = '+buildProgrammerBaseMarkup(rightValue,rightBase);
}
function buildProgrammerMultiTable(headers,rows){
 var safeHeaders=(headers||[]).filter(function(header){return String(header||'').trim()!=='';});
 var safeRows=(rows||[]).filter(function(row){return Array.isArray(row)&&row.length;});
 if(!safeHeaders.length||!safeRows.length){return '';}
 return '<div class="table-responsive"><table class="calc-result-table"><thead><tr>'+safeHeaders.map(function(header){
  return '<th>'+escapeHtml(header)+'</th>';
 }).join('')+'</tr></thead><tbody>'+safeRows.map(function(row){
  return '<tr>'+row.map(function(cell){
   return '<td>'+escapeHtml(cell)+'</td>';
  }).join('')+'</tr>';
 }).join('')+'</tbody></table></div>';
}
function buildProgrammerSolutionBlock(title,steps,tableHtml,finalHtml){
 var safeSteps=(steps||[]).filter(function(step){return String(step||'').trim()!=='';});
 var html='<section class="ch-programmer-solution"><div class="formula-title">'+escapeHtml(title)+'</div>';
 html+=safeSteps.map(function(step,index){
  return '<div class="ch-step-card"><div class="step-num">'+(index+1)+'</div><div class="step-text"><p>'+escapeHtml(step)+'</p></div></div>';
 }).join('');
 if(tableHtml){html+=tableHtml;}
 if(finalHtml){
  html+='<div class="calc-res-row"><span class="lbl">Итог:</span><div class="val-wrapper"><strong>'+finalHtml+'</strong></div></div>';
 }
 html+='</section>';
 return html;
}
function buildDivisionRows(decimalValue,targetBase,letterCase){
 var rows=[];
 var current=BigInt(decimalValue);
 if(current<0n){current=-current;}
 var baseBig=BigInt(targetBase);
 if(current===0n){
  rows.push(['0 ÷ '+targetBase,'0','0']);
  return rows;
 }
 while(current>0n){
  var quotient=current/baseBig;
  var remainder=current%baseBig;
  rows.push([current.toString()+' ÷ '+targetBase,quotient.toString(),programmerDigitChar(remainder,letterCase)]);
  current=quotient;
 }
 return rows;
}
function buildExpansionRows(cleanedValue,fromBase){
 var source=String(cleanedValue||'');
 var isNegative=source.charAt(0)==='-';
 var text=isNegative?source.slice(1):source;
 var rows=[];
 for(var i=0;i<text.length;i++){
  var ch=text.charAt(i);
  var power=text.length-i-1;
  var digit=programmerDigitValue(ch);
  var contribution=BigInt(digit)*(BigInt(fromBase)**BigInt(power));
  rows.push([ch,'× '+fromBase+'^'+power,contribution.toString()]);
 }
 return rows;
}
function buildConversionToDecimalSolution(rawInput,fromBase,decimalValue,title){
 var cleaned=cleanProgrammerInput(rawInput,fromBase);
 var displayValue=String(cleaned||'0').toUpperCase();
 var steps=['Представляем число как сумму разрядов, умноженных на степени базы '+fromBase+'.'];
 if(String(cleaned).charAt(0)==='-'){
  steps.push('Сначала считаем модуль числа, затем возвращаем отрицательный знак.');
 }
 return buildProgrammerSolutionBlock(
  title||'Решение',
  steps,
  buildProgrammerMultiTable(['Разряд','Степень основания','Вклад в 10'],buildExpansionRows(cleaned,fromBase)),
  buildProgrammerEqualityMarkup(displayValue,fromBase,BigInt(decimalValue).toString(),10)
 );
}
function buildConversionFromDecimalSolution(decimalValue,targetBase,letterCase,convertedValue,title){
 var steps=[
  'Делим исходное число на целевую базу и записываем остаток до тех пор, пока частное не станет равно нулю.',
  'Полученные остатки читаем снизу вверх.'
 ];
 if(BigInt(decimalValue)<0n){
  steps.unshift('Для отрицательного числа сначала переводим модуль, затем возвращаем знак.');
 }
 return buildProgrammerSolutionBlock(
  title||'Решение',
  steps,
  buildProgrammerMultiTable(['Деление','Целое частное','Остаток'],buildDivisionRows(decimalValue,targetBase,letterCase)),
  buildProgrammerEqualityMarkup(BigInt(decimalValue).toString(),10,convertedValue,targetBase)
 );
}
function buildOperationSolution(leftValue,rightValue,op,base,resultValue,letterCase){
 var decimalResult=BigInt(resultValue);
 var decimalLeft=BigInt(leftValue);
 var decimalRight=BigInt(rightValue);
 var steps=[
  'Сначала переводим оба операнда в десятичную для проверки результата.',
  decimalLeft.toString()+' '+op+' '+decimalRight.toString()+' = '+decimalResult.toString()+'.'
 ];
 var html=buildProgrammerSolutionBlock(
  'Проверка и решение',
  steps,
  '',
  (base===10
   ? buildProgrammerBaseMarkup(decimalResult.toString(),10)
   : buildProgrammerEqualityMarkup(formatProgrammerInteger(resultValue,base,letterCase),base,decimalResult.toString(),10))
 );
 if(base!==10){
  html+=buildConversionFromDecimalSolution(decimalResult,base,letterCase,formatProgrammerInteger(resultValue,base,letterCase),'Перевод результата в базу '+base);
 }
 return html;
}
function copyProgrammerText(text){
 var normalized=String(text===null||text===undefined?'':text).trim();
 if(!normalized){
  return Promise.reject(new Error('empty'));
 }
 if(navigator.clipboard&&window.isSecureContext){
  return navigator.clipboard.writeText(normalized);
 }
 return new Promise(function(resolve,reject){
  var probe=document.createElement('textarea');
  probe.value=normalized;
  probe.setAttribute('readonly','readonly');
  probe.style.position='fixed';
  probe.style.left='-9999px';
  probe.style.top='0';
  document.body.appendChild(probe);
  probe.select();
  probe.setSelectionRange(0,probe.value.length);
  try{
   var copied=document.execCommand('copy');
   document.body.removeChild(probe);
   if(copied){resolve();}
   else{reject(new Error('copy_failed'));}
  }catch(error){
   document.body.removeChild(probe);
   reject(error);
  }
 });
}
window.copyProgrammerValue=function(btn){
 if(!btn){return;}
 var text=String(btn.getAttribute('data-copy-text')||'').trim();
 if(!text){return;}
 var original=btn.innerHTML;
 var originalBorder=btn.style.borderColor;
 var originalColor=btn.style.color;
 var originalBackground=btn.style.background;
 copyProgrammerText(text).then(function(){
  btn.classList.add('copied');
  btn.style.borderColor='#10b981';
  btn.style.color='#10b981';
  btn.style.background='rgba(16,185,129,0.10)';
  btn.innerHTML=getProgrammerCheckIcon();
  setTimeout(function(){
   btn.classList.remove('copied');
   btn.style.borderColor=originalBorder;
   btn.style.color=originalColor;
   btn.style.background=originalBackground;
   btn.innerHTML=original;
  },2000);
 }).catch(function(){});
};
function buildProgrammerCopyButton(value){
 return '<button type="button" class="ch-programmer-copy-btn" style="display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;margin-left:12px;padding:0;width:40px;height:40px;border-radius:10px;border:1px solid var(--border);background:var(--surface);color:var(--muted);cursor:pointer;transition:all .2s ease;" data-copy-text="'+escapeHtml(String(value===null||value===undefined?'':value))+'" aria-label="Скопировать результат" onclick="window.copyProgrammerValue(this)" title="Скопировать результат">'+getProgrammerCopyIcon()+'</button>';
}
function setProgrammerResult(title,mainValue,rows,solutionHtml){
 var box=q('calcResult');
 if(!box){return null;}
 var html='<div class="calc-res-row"><span class="lbl">'+escapeHtml(title)+':</span><div class="val-wrapper"><strong>'+escapeHtml(String(mainValue||''))+'</strong>'+buildProgrammerCopyButton(mainValue)+'</div></div>';
 html+=buildTable(rows||[]);
 if(solutionHtml){html+=solutionHtml;}
 box.innerHTML=html;
 return mainValue;
}
window.calculateResult=function(){
 var mode=val('calcMethod','method1');
 var letterCase='upper';
 var quickMode='extended';
 if(mode==='method1'){
 var fromBase=parseInt(val('ss_from_base','10'),10);
 var toBase=parseInt(val('ss_to_base','2'),10);
 if(!(fromBase>=2&&fromBase<=36&&toBase>=2&&toBase<=36)){
   return setMessage('Допустимы базы от 2 до 36.');
  }
  var parsed=parseProgrammerInteger(val('ss_input_value',''),fromBase);
  if(parsed.error){return setMessage(parsed.error);}
  var converted=formatProgrammerInteger(parsed.value,toBase,letterCase);
  var solutionHtml='';
  if(fromBase===toBase){
   solutionHtml=buildProgrammerSolutionBlock(
    'Решение',
    ['Исходная и целевая базы совпадают, поэтому запись числа не меняется.'],
    '',
    buildProgrammerEqualityMarkup(cleanProgrammerInput(val('ss_input_value',''),fromBase).toUpperCase(),fromBase,converted,toBase)
   );
  }else if(fromBase!==10&&toBase!==10){
   solutionHtml=buildConversionToDecimalSolution(val('ss_input_value',''),fromBase,parsed.value,'Шаг 1. Перевод в десятичную')
    + buildConversionFromDecimalSolution(parsed.value,toBase,letterCase,converted,'Шаг 2. Перевод в базу '+toBase);
  }else if(toBase===10){
   solutionHtml=buildConversionToDecimalSolution(val('ss_input_value',''),fromBase,parsed.value);
  }else{
   solutionHtml=buildConversionFromDecimalSolution(parsed.value,toBase,letterCase,converted);
  }
  var rows=[
   {label:'Из',value:formatProgrammerBaseLabel(fromBase)},
   {label:'В',value:formatProgrammerBaseLabel(toBase)}
  ].concat(buildProgrammerQuickRows(parsed.value,quickMode,letterCase).filter(function(row){
   return row.base!==toBase;
  }).map(function(row){
   return {label:row.label,value:row.value};
  }));
  return setProgrammerResult('Перевод в базу '+toBase,converted,rows,solutionHtml);
 }
 var base=parseInt(val('ss_operation_base','2'),10);
 if(!(base>=2&&base<=36)){
  return setMessage('Допустимы базы от 2 до 36.');
 }
 var left=parseProgrammerInteger(val('ss_operand_a',''),base);
 if(left.error){return setMessage(left.error);}
 var right=parseProgrammerInteger(val('ss_operand_b',''),base);
 if(right.error){return setMessage(right.error);}
 var op=val('ss_operation','+');
 var result=0n;
 var rows=[
  {label:'База',value:formatProgrammerBaseLabel(base)},
  {label:'Выражение',value:formatProgrammerInteger(left.value,base,letterCase)+' '+op+' '+formatProgrammerInteger(right.value,base,letterCase)}
 ];
 if(op==='+'){
  result=left.value+right.value;
 }else if(op==='-'){
  result=left.value-right.value;
 }else if(op==='*'){
  result=left.value*right.value;
 }else{
  if(right.value===0n){return setMessage('Деление на ноль невозможно.');}
  result=left.value/right.value;
  rows.push({label:'Остаток',value:formatProgrammerInteger(left.value%right.value,base,letterCase)});
 }
 rows=rows.concat(buildProgrammerQuickRows(result,quickMode,letterCase).map(function(row){
  return {label:row.label,value:row.value};
 }).filter(function(row){
  return !/^(двоичная|троичная|восьмеричная|десятичная|шестнадцатеричная)$/i.test(row.label)
   || {
    'двоичная':2,
    'троичная':3,
    'восьмеричная':8,
    'десятичная':10,
    'шестнадцатеричная':16
   }[String(row.label||'').toLowerCase()]!==base;
 }));
 return setProgrammerResult('Результат в базе '+base,formatProgrammerInteger(result,base,letterCase),rows,buildOperationSolution(left.value,right.value,op,base,result,letterCase));
};
`);

        var page = buildSimplePage(item, {
            svg_mode: 'hidden',
            button_text: 'Рассчитать',
            calc_body: calcBody,
            formula_html: formulaHtml,
            guide_steps: buildGuideSteps([
                { title: 'Выберите режим.', text: 'В первом режиме калькулятор переводит число из одной записи в другую, а во втором работает как калькулятор программиста для арифметики в выбранной базе.' },
                { title: 'Укажите систему счисления.', text: 'Поддерживаются системы счисления от 2 до 36, поэтому можно переводить двоичные, троичные, восьмеричные, десятичные, шестнадцатеричные и другие позиционные записи.' },
                { title: 'Получите готовый ответ.', text: 'Главный результат показывается в выбранной системе счисления, а ниже сразу доступна быстрая таблица популярных переводов 2, 3, 8, 10 и 16.' }
            ]),
            calc_js: calcJs,
            seo_payload: seoPayload,
            meta_desc: 'Калькулятор систем счисления онлайн: перевод из одной системы счисления в другую, в десятичную, двоичную, восьмеричную и шестнадцатеричную. Калькулятор программиста с арифметикой в системах 2-36.'
        });

        page.title = 'Перевод между системами счисления и калькулятор программиста онлайн';
        page.h1 = 'Перевод чисел между системами счисления и калькулятор программиста';
        page.meta_desc = 'Калькулятор систем счисления онлайн: перевод из одной системы счисления в другую, в десятичную, двоичную, восьмеричную и шестнадцатеричную. Калькулятор программиста с арифметикой в системах 2-36.';
        return page;
    }

    var legacyBuilders = {
        'Площадь круга': function(item) { return buildCircleMeasurePage(item, 'area'); },
        'Длина окружности': function(item) { return buildCircleMeasurePage(item, 'circumference'); },
        'Диаметр окружности': function(item) { return buildCircleMeasurePage(item, 'diameter'); },
        'Объём цилиндра': function(item) {
            return buildRadiusHeightVolumePage(item, {
                shape: 'cylinder',
                resultTitle: 'Объём цилиндра',
                formulaTitle: 'Формула объёма цилиндра',
                formulaBody: 'V = π · <span style="color:var(--primary)">r</span>² · <span style="color:var(--teal)">h</span>',
                formulaNote: 'Объём равен площади основания, умноженной на высоту цилиндра.',
                expression: 'Math.PI*radius*radius*height',
                meta_desc: 'Онлайн калькулятор объёма цилиндра по радиусу основания и высоте.'
            });
        },
        'Площадь цилиндра': function(item) {
            return buildRadiusHeightAreaPage(item, {
                resultTitle: 'Площадь цилиндра',
                formulaTitle: 'Полная площадь поверхности цилиндра',
                formulaBody: 'S = 2 · π · <span style="color:var(--primary)">r</span> · (<span style="color:var(--primary)">r</span> + <span style="color:var(--teal)">h</span>)',
                formulaNote: 'Формула учитывает два основания и боковую поверхность.',
                expression: '2*Math.PI*radius*(radius+height)',
                meta_desc: 'Онлайн калькулятор площади поверхности цилиндра по радиусу основания и высоте.'
            });
        },
        'Объём конуса': function(item) {
            return buildRadiusHeightVolumePage(item, {
                shape: 'cone',
                resultTitle: 'Объём конуса',
                formulaTitle: 'Формула объёма конуса',
                formulaBody: 'V = π · <span style="color:var(--primary)">r</span>² · <span style="color:var(--teal)">h</span> / 3',
                formulaNote: 'Объём конуса равен трети объёма цилиндра с тем же основанием и высотой.',
                expression: 'Math.PI*radius*radius*height/3',
                meta_desc: 'Онлайн калькулятор объёма конуса по радиусу основания и высоте.'
            });
        },
        'Объём шара': function(item) {
            return buildSingleLengthVolumePage(item, {
                shape: 'sphere',
                label: 'Радиус r',
                token: 'r',
                description: 'радиус шара',
                resultTitle: 'Объём шара',
                formulaTitle: 'Формула объёма шара',
                formulaBody: 'V = 4 · π · <span style="color:var(--primary)">r</span>³ / 3',
                formulaNote: 'Радиус задаёт полный масштаб сферы, после чего объём считается по стандартной формуле.',
                expression: '4*Math.PI*Math.pow(a,3)/3',
                meta_desc: 'Онлайн калькулятор объёма шара по радиусу.'
            });
        },
        'Площадь прямоугольника': function(item) {
            return buildTwoLengthAreaPage(item, {
                shape: 'rectangle',
                labelA: 'Длина a',
                labelB: 'Ширина b',
                tokenA: 'a',
                tokenB: 'b',
                descA: 'длина',
                descB: 'ширина',
                resultTitle: 'Площадь прямоугольника',
                formulaTitle: 'Формула площади прямоугольника',
                formulaBody: 'S = <span style="color:var(--primary)">a</span> · <span style="color:var(--amber)">b</span>',
                formulaNote: 'Для прямоугольника площадь равна произведению длины на ширину.',
                expression: 'a*b',
                meta_desc: 'Онлайн калькулятор площади прямоугольника по длине и ширине.'
            });
        },
        'Диагональ прямоугольника': function(item) {
            return buildTwoLengthLengthPage(item, {
                labelA: 'Длина a',
                labelB: 'Ширина b',
                tokenA: 'a',
                tokenB: 'b',
                descA: 'длина',
                descB: 'ширина',
                resultTitle: 'Диагональ прямоугольника',
                formulaTitle: 'Формула диагонали прямоугольника',
                formulaBody: 'd = √(<span style="color:var(--primary)">a</span>² + <span style="color:var(--amber)">b</span>²)',
                formulaNote: 'Диагональ прямоугольника находится по теореме Пифагора.',
                expression: 'Math.sqrt((a*a)+(b*b))',
                meta_desc: 'Онлайн калькулятор диагонали прямоугольника по длине и ширине.'
            });
        },
        'Площадь комнаты': function(item) {
            return buildTwoLengthAreaPage(item, {
                shape: 'rectangle',
                labelA: 'Длина комнаты',
                labelB: 'Ширина комнаты',
                tokenA: 'L',
                tokenB: 'W',
                descA: 'длина комнаты',
                descB: 'ширина комнаты',
                resultTitle: 'Площадь комнаты',
                formulaTitle: 'Формула площади комнаты',
                formulaBody: 'S = <span style="color:var(--primary)">L</span> · <span style="color:var(--amber)">W</span>',
                formulaNote: 'Для прямоугольной комнаты площадь пола равна произведению длины на ширину.',
                expression: 'a*b',
                meta_desc: 'Онлайн калькулятор площади комнаты по длине и ширине.'
            });
        },
        'Площадь эллипса': function(item) {
            return buildTwoLengthAreaPage(item, {
                shape: 'ellipse',
                labelA: 'Полуось a',
                labelB: 'Полуось b',
                tokenA: 'a',
                tokenB: 'b',
                descA: 'большая полуось',
                descB: 'малая полуось',
                resultTitle: 'Площадь эллипса',
                formulaTitle: 'Формула площади эллипса',
                formulaBody: 'S = π · <span style="color:var(--primary)">a</span> · <span style="color:var(--amber)">b</span>',
                formulaNote: 'Площадь эллипса равна произведению π на обе полуоси.',
                expression: 'Math.PI*a*b',
                meta_desc: 'Онлайн калькулятор площади эллипса по двум полуосям.'
            });
        }
    };

    var builders = Object.assign({}, legacyBuilders, {
        'Треугольник — все параметры': function(item) { return buildTriangleAllParamsPage(item); },
        'Прямоугольный треугольник': function(item) { return buildRightTrianglePage(item); },
        'Объём усечённой пирамиды': function(item) { return buildFrustumPyramidVolumePage(item); },
        'Объём трубы': function(item) { return buildPipeVolumePage(item); },
        'Объём аквариума': function(item) { return buildAquariumVolumePage(item); },
        'Площадь воздуховода': function(item) { return buildDuctAreaPage(item); },
        'Объём щитовидной железы': function(item) { return buildThyroidVolumePage(item); },
        'Площадь трапеции': function(item) { return buildTrapezoidAreaPage(item); },
        'Площадь треугольника': function(item) { return buildTriangleAreaPage(item); },
        'Площадь стен комнаты': function(item) { return buildWallAreaPage(item); },
        'Площадь многоугольника': function(item) { return buildRegularPolygonAreaPage(item); },
        'Тригонометрический': function(item) { return buildTrigPage(item); },
        'Объём куба': function(item) {
            return buildSingleLengthVolumePage(item, {
                shape: 'cube',
                label: 'Ребро a',
                token: 'a',
                description: 'длина ребра куба',
                resultTitle: 'Объём куба',
                formulaTitle: 'Формула объёма куба',
                formulaBody: 'V = <span style="color:var(--primary)">a</span>³',
                formulaNote: 'Объём куба равен третьей степени длины его ребра.',
                expression: 'Math.pow(a,3)',
                meta_desc: 'Онлайн калькулятор объёма куба по длине ребра.'
            });
        }
    });

    var mathBuilders = {
        'Калькулятор программиста': function(item) { return buildProgrammerCalculatorPage(item); }
    };

    window.chReadyGeometrySkippedNames = Object.keys(skippedNames);
    window.chReadyMathTemplateNames = Object.keys(mathBuilders);
    window.chBuildReadyGeometryPages = function(sourceData) {
        var items = Array.isArray(sourceData && sourceData.geometriya) ? sourceData.geometriya : [];
        return items
            .filter(function(item) {
                var name = String(item && item.n ? item.n : '').trim();
                return !!name && !skippedNames[name];
            })
            .map(function(item) {
                var name = String(item && item.n ? item.n : '').trim();
                var builder = builders[name] || buildNotImplementedPage;
                return builder(item);
            });
    };
    window.chBuildReadyMathPages = function(sourceData) {
        var items = Array.isArray(sourceData && sourceData.matematika) ? sourceData.matematika : [];
        return items
            .filter(function(item) {
                var name = String(item && item.n ? item.n : '').trim();
                return !!name && !!mathBuilders[name];
            })
            .map(function(item) {
                var name = String(item && item.n ? item.n : '').trim();
                return mathBuilders[name](item);
            });
    };
})();

