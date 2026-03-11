    const boot = window.chPromptFactoryBoot || {};
    const data = boot.data || {};
    const defaultTpl = boot.defaultTpl || {};
    const trackedFields = ['tpl_system', 'tpl_code', 'tpl_text', 'tpl_options', 'custom_instructions'];
    const SCRIPT_CLOSE_TAG = '<' + '/script>';
    
    const STORAGE_KEY = 'ch_calc_profiles_v22_35';
    const FIELD_PREFIX = 'ch_v22_35_';
    const READY_GEOMETRY_CATEGORY = 'geometriya';
    const READY_MATH_CATEGORY = 'matematika';
    const readyTemplatesState = {
        renderedFingerprint: '',
        pages: [],
        errors: [],
        rendering: false
    };

    function getSavedProfiles() { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    function saveProfilesToStorage(profs) { localStorage.setItem(STORAGE_KEY, JSON.stringify(profs)); }

    function updateDropdown() {
        var profs = getSavedProfiles();
        var sel = document.getElementById('tpl_profile_select');
        sel.innerHTML = '<option value="">-- Базовый шаблон v22.35 --</option>';
        for(var name in profs) { sel.innerHTML += '<option value="' + name + '">' + name + '</option>'; }
    }

    function saveProfile() {
        var name = document.getElementById('tpl_profile_name').value.trim();
        if(!name) { alert('Введите название для шаблона!'); return; }
        var profs = getSavedProfiles();
        var profileData = {};
        trackedFields.forEach(function(id) { profileData[id] = document.getElementById(id).value; });
        profs[name] = profileData;
        saveProfilesToStorage(profs);
        updateDropdown();
        document.getElementById('tpl_profile_select').value = name;
        document.getElementById('tpl_profile_name').value = '';
    }

    function loadProfile() {
        var name = document.getElementById('tpl_profile_select').value;
        if(!name) { resetTpl(); return; }
        var profs = getSavedProfiles();
        if(profs[name]) {
            trackedFields.forEach(function(id) {
                if(profs[name][id] !== undefined) document.getElementById(id).value = profs[name][id];
            });
            upgradePromptTemplatesInUi();
        }
    }

    function deleteProfile() {
        var name = document.getElementById('tpl_profile_select').value;
        if(!name) return;
        if(confirm('Удалить шаблон "' + name + '"?')) {
            var profs = getSavedProfiles();
            delete profs[name];
            saveProfilesToStorage(profs);
            updateDropdown();
            resetTpl();
        }
    }

    function resetTpl() {
        var fields = ['tpl_system', 'tpl_code', 'tpl_text', 'tpl_options'];
        fields.forEach(function(id) {
            if(defaultTpl[id] !== undefined) document.getElementById(id).value = defaultTpl[id];
        });
        upgradePromptTemplatesInUi();
        document.getElementById('tpl_profile_select').value = "";
    }

    function chFactoryGetReadyConfigs() {
        return [
            {
                category: READY_GEOMETRY_CATEGORY,
                categoryLabel: 'Геометрия',
                builderName: 'chBuildReadyGeometryPages',
                skipNames: Array.isArray(window.chReadyGeometrySkippedNames) ? window.chReadyGeometrySkippedNames : []
            },
            {
                category: READY_MATH_CATEGORY,
                categoryLabel: 'Математика',
                builderName: 'chBuildReadyMathPages',
                includeNames: Array.isArray(window.chReadyMathTemplateNames) ? window.chReadyMathTemplateNames : []
            }
        ].filter(function(config) {
            if (!Array.isArray(data[config.category]) || !data[config.category].length) return false;
            if (Object.prototype.hasOwnProperty.call(config, 'includeNames') && (!Array.isArray(config.includeNames) || !config.includeNames.length)) {
                return false;
            }
            return true;
        });
    }

    function chFactoryGetReadyFingerprint() {
        var items = chFactoryGetReadySourceItems();
        var libraryReady = chFactoryGetReadyConfigs().map(function(config) {
            return config.category + ':' + (typeof window[config.builderName] === 'function' ? 'on' : 'off');
        }).join('\u0002');
        return items.map(function(entry) {
            var item = entry && entry.item ? entry.item : {};
            return [entry.category || '', item.n || '', item.q || '', item.freq || ''].join('|');
        }).join('\u0001') + '\u0001' + libraryReady;
    }

    function chFactoryEscapeHtml(value) {
        return String(value === null || value === undefined ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function chFactorySetSelection(cat, index) {
        var catSelect = document.getElementById('sel_cat');
        var typeSelect = document.getElementById('sel_type');
        if (!catSelect || !typeSelect) return;

        catSelect.value = cat;
        updateList();
        typeSelect.value = String(index);
        updateInfo();
    }

    function chFactoryGetReadySourceItems() {
        var entries = [];

        chFactoryGetReadyConfigs().forEach(function(config) {
            var items = Array.isArray(data[config.category]) ? data[config.category] : [];
            var skippedMap = {};
            var includeMap = null;
            var readyIndex = 0;

            (config.skipNames || []).forEach(function(name) {
                skippedMap[String(name)] = true;
            });

            if (Array.isArray(config.includeNames) && config.includeNames.length) {
                includeMap = {};
                config.includeNames.forEach(function(name) {
                    includeMap[String(name)] = true;
                });
            }

            items.forEach(function(item, sourceIndex) {
                var name = String((item && item.n) || '').trim();
                if (!name || skippedMap[name]) return;
                if (includeMap && !includeMap[name]) return;

                entries.push({
                    category: config.category,
                    categoryLabel: config.categoryLabel,
                    builderName: config.builderName,
                    item: item,
                    sourceIndex: sourceIndex,
                    readyIndex: readyIndex
                });
                readyIndex += 1;
            });
        });

        return entries;
    }

    function chFactorySwitchAdminTab(tabName) {
        var panels = document.querySelectorAll('[data-admin-tab-panel]');
        var buttons = document.querySelectorAll('[data-admin-tab-btn]');

        panels.forEach(function(panel) {
            panel.style.display = panel.getAttribute('data-admin-tab-panel') === tabName ? 'block' : 'none';
        });

        buttons.forEach(function(button) {
            var isActive = button.getAttribute('data-admin-tab-btn') === tabName;
            button.classList.toggle('button-primary', isActive);
            if (!isActive) button.classList.remove('button-primary');
        });

        if (tabName === 'ready') {
            chFactoryRenderReadyTemplates(false);
        }
    }

    function chFactoryUpdateReadySummary() {
        var summary = document.getElementById('ch_ready_geometry_summary');
        if (!summary) return;

        var total = readyTemplatesState.pages.length || chFactoryGetReadySourceItems().length;
        var errors = readyTemplatesState.errors.length;

        if (errors > 0) {
            summary.textContent = 'Готовые страницы: ' + (total - errors) + ' готово, ' + errors + ' с ошибками';
            return;
        }

        summary.textContent = 'Готовые страницы: ' + total;
    }

    function upgradePromptTemplatesInUi() {
        var sys = document.getElementById('tpl_system');
        var code = document.getElementById('tpl_code');
        var text = document.getElementById('tpl_text');
        var options = document.getElementById('tpl_options');

        if (sys && sys.value) {
            sys.value = sys.value.replace(
                /6\. ⚡ МЕГА-КАЛЬКУЛЯТОР:[\s\S]*?7\. ВЕРНИ ТОЛЬКО JSON!/g,
                "6. Делай калькулятор под конкретный intent запроса: только реально нужные методы, обычно 1-3. Если задачу решает один сценарий, не добавляй <select> выбора метода.\n7. Калькулятор, формулы, инструкция, примеры и FAQ должны описывать одни и те же методы и переменные без расхождений.\n8. ВЕРНИ ТОЛЬКО JSON!"
            );
        }

        if (sys && sys.value && sys.value.indexOf('полный набор канонических методов для фигуры') === -1) {
            sys.value += "\nДля геометрии полный набор канонических методов для фигуры обязателен: если у фигуры есть несколько стандартных способов расчета по запросу, включай их все и не урезай до 1-2 вариантов.";
        }

        if (code && code.value) {
            code.value = code.value.replace(/<\\\/script>/g, SCRIPT_CLOSE_TAG);
            code.value = code.value.replace(
                "1. СЕЛЕКТОР МЕТОДА — первый в <div class='calc-wrapper'>:",
                "1. СЕЛЕКТОР МЕТОДА — добавляй только если действительно есть разные сценарии ввода. Если сценарий один, НЕ создавай <select id='calcMethod'>. Если методов несколько, селектор ставь первым в <div class='calc-wrapper'>:"
            );
            code.value = code.value.replace(
                "2. СЕТКИ: Под каждый option — <div class='calc-grid ch-mode-grid' id='grid_methodN'>. Все кроме первой display:none.",
                "2. СЕТКИ: Если используешь calcMethod, под каждый option делай <div class='calc-grid ch-mode-grid' id='grid_methodN'>. Все кроме первой display:none. Если calcMethod не нужен, используй один обычный блок ввода без лишних .ch-mode-grid."
            );
            code.value = code.value.replace(
                "6. 🔥 НАСТРОЙКИ РЕЗУЛЬТАТА — отдельный блок ПОСЛЕ сеток методов с разделителем:",
                "6. 🔥 НАСТРОЙКИ РЕЗУЛЬТАТА — добавляй только если пользователь реально может менять единицу результата или округление. Если настройка одна или не нужна, не показывай лишний UI. Пример блока, когда он действительно нужен:"
            );
            if (code.value.indexOf('Для геометрии, если у фигуры есть несколько общеупотребимых независимых способов расчета по запросу, включай их ВСЕ.') === -1) {
                if (code.value.indexOf('{category_rules}') !== -1) {
                    code.value = code.value.replace(
                        "\n\n{category_rules}",
                        "\n- Методы в calc_body, блоки в formula_html, шаги в guide_html/guide_steps, примеры в seo_payload и логика в calc_js должны описывать один и тот же полный набор сценариев без расхождений.\n- Для геометрии, если у фигуры есть несколько общеупотребимых независимых способов расчета по запросу, включай их ВСЕ. Не урезай канонический набор до 1-2 случайных формул.\n- Все формулы и расчеты в calc_js должны быть математически корректными и строго соответствовать formula_html после перевода единиц.\n\n{category_rules}"
                    );
                } else {
                    code.value += "\n- Методы в calc_body, блоки в formula_html, шаги в guide_html/guide_steps, примеры в seo_payload и логика в calc_js должны описывать один и тот же полный набор сценариев без расхождений.\n- Для геометрии, если у фигуры есть несколько общеупотребимых независимых способов расчета по запросу, включай их ВСЕ. Не урезай канонический набор до 1-2 случайных формул.\n- Все формулы и расчеты в calc_js должны быть математически корректными и строго соответствовать formula_html после перевода единиц.";
                }
            }
        }

        if (text && text.value) {
            text.value = text.value.replace(
                /<a href="#">этот бесплатный онлайн-калькулятор<\/a>/g,
                "этот бесплатный онлайн-калькулятор"
            );
        }
    }

    document.addEventListener("DOMContentLoaded", function() {
        var hasSavedData = false;
        trackedFields.forEach(function(id) {
            var saved = localStorage.getItem(FIELD_PREFIX + id);
            if(saved) {
                document.getElementById(id).value = saved;
                hasSavedData = true;
            }
        });
        
        if (!hasSavedData) {
            resetTpl();
        } else {
            upgradePromptTemplatesInUi();
        }
        
        if (data && Object.keys(data).length > 0) {
            updateDropdown();
            updateList();
        }

        chFactoryUpdateReadySummary();
        chFactorySwitchAdminTab('factory');
    });

    function updateList() {
        var cat = document.getElementById('sel_cat').value;
        var s = document.getElementById('sel_type');
        s.innerHTML = '';
        if(data[cat]) data[cat].forEach(function(x, i) { s.innerHTML += '<option value="' + i + '">' + x.n + '</option>'; });
        updateInfo();
    }

    function updateInfo() {
        var cat = document.getElementById('sel_cat').value;
        var i = document.getElementById('sel_type').value;
        if(data[cat] && data[cat][i]) {
            document.getElementById('seo_key').innerText = data[cat][i].q;
            document.getElementById('seo_freq').innerText = data[cat][i].freq;
        }
    }

    function buildPromptForCurrentSelection() {
        var cat = document.getElementById('sel_cat').value;
        var i = document.getElementById('sel_type').value;
        var item = data[cat][i];
        var itemSignature = String((item && item.n) || '') + ' ' + String((item && item.q) || '');

        trackedFields.forEach(function(id) { localStorage.setItem(FIELD_PREFIX + id, document.getElementById(id).value); });

        // 🔥 ГЛОБАЛЬНЫЙ ФИКС КНОПКИ РАССЧИТАТЬ И ЦВЕТОВ В ФОРМУЛАХ (ДЛЯ ВСЕХ КАТЕГОРИЙ)
        const safeParsing = `\n\n⛔ КРИТИЧЕСКИЕ ПРАВИЛА ДЛЯ COMPACT-ФОРМАТА:
1. calculator_payload.calc_body — это только внутренний HTML для .calc-wrapper. Не генерируй outer-wrapper, tabs, кнопку, calcResult, svgContainer и внешнюю .calc-wrapper.
2. calculator_payload.formula_html — это внутренность вкладки «Формулы». Для вкладки «Инструкция» предпочитай calculator_payload.guide_steps как массив шагов {title, text}; guide_html используй только как fallback. Пустые вкладки запрещены.
3. calculator_payload.calc_js — только JS без тега <script>. Внутри обязателен window.calculateResult = function() {...}; и, если нужен чертеж, window.updateDrawing = function() {...};.
4. Для чтения числовых инпутов в calc_js используй готовый runtime helper window.chGetCalcValue(id). Локальный getVal не дублируй без крайней необходимости.
5. svg_mode: если чертеж нужен — visible, если не нужен — hidden. При visible фабрика сама добавит #svgContainer, а calc_js должен только его обновлять.
5.1. Если обновляешь #svgContainer, вставляй внутрь полноценный корневой <svg viewBox="..." xmlns="http://www.w3.org/2000/svg">...</svg>. Сиротские <path>, <line>, <text>, <polygon> без корневого <svg> запрещены, потому что такой график не отрисуется.
5.2. SVG-подписи измеряемых величин собирай явно из отдельных частей: variableToken + formattedValue + unitText. Не вырезай хвосты через split('a')[1], split('h')[1], split('R')[1] и подобные хаки: из-за этого часто пропадают единицы или ломается текст подписи.
5.3. Для каждой SVG-подписи сначала получай unitText из видимого selected option, затем явно добавляй его в suffix вида ' = 12 см'. Единица не должна «подразумеваться» или восстанавливаться из другой строки постфактум.
6. В calc_js запрещены <script>, // и лишние theme-функции. Не переопределяй chOpenTab, chSwitchMode, chFormatRes, chGetCalcValue, chCopyCalcTable и историю.
7. Если собираешь HTML-строки внутри JS, используй одинарные кавычки с двойными HTML-атрибутами, чтобы не получить SyntaxError.
8. Во вкладке Формулы у каждой величины обязателен цветной маркер <span class="dot ..."></span>, а сама величина в formula_html должна быть окрашена тем же цветом.
9. Для любых сроков/возрастов/периодов используй явный выбор единиц времени, если это влияет на расчет.
10. Если точный результат — дробь, выводи его через .ch-res-fraction внутри <strong>, а не строкой через слэш.
11. seo_payload — это только данные для SEO-секций. Не генерируй готовый <details>, auto-toc и повторяющиеся HTML-каркасы SEO-блока: фабрика собирает их сама.
12. Ответ с <main>, <article>, <aside>, <footer>, <body>, </html>, wpadminbar или другим HTML-каркасом страницы невалиден.
13. seo_payload должен быть заполнен полностью: 2 intro_paragraphs, 3 use_cases, 3 examples и 5 faq. Пустые массивы и урезанные секции запрещены.`;

        const canonicalThemeMarkupRules = `\n\n🎨 КАНОНИЧЕСКАЯ ВЕРСТКА ТЕМЫ (ОБЯЗАТЕЛЬНО):
- В calc_body используй только классы темы: .calc-grid, .calc-group, .calc-row, .calc-input, .calc-select. Для секционного layout разрешены и рекомендуются уже существующие классы темы: .ch-circle-area-layout, .ch-circle-area-section, .ch-circle-area-section-input, .ch-circle-area-section-settings, .ch-circle-area-section-title, .ch-circle-area-panel-grid.
- Для режимов ввода используй только calcMethod + .ch-mode-grid с id формата grid_method1, grid_method2 и т.д. value у option должен точно совпадать с суффиксом сетки: method1 -> grid_method1.
- Не придумывай альтернативные классы и структуры: запрещены .ch-input-group, .ch-mode-item, .ch-mode-target, .ch-res-main, .ch-res-table, .ch-formula-card.
- РАЗДЕЛЕНИЕ ФОРМЫ ДЛЯ ВСЕХ КАЛЬКУЛЯТОРОВ: если в калькуляторе есть и исходные поля, и настройки результата, calc_body обязан быть разделен на 2 визуальных блока: «Ввод данных» и «Настройка результата». Не смешивай input-поля и output-настройки в одной общей сетке.
- Канонический каркас такой: <div class="calc-grid ch-circle-area-layout"><section class="ch-circle-area-section ch-circle-area-section-input"><div class="ch-circle-area-section-title">Ввод данных</div><div class="calc-grid ch-circle-area-panel-grid">...calcMethod, входные поля, их единицы...</div></section><section class="ch-circle-area-section ch-circle-area-section-settings"><div class="ch-circle-area-section-title">Настройка результата</div><div class="calc-grid ch-circle-area-panel-grid">...chGlobalResultUnit, chGlobalRounding и другие настройки вывода...</div></section></div>.
- В блок «Ввод данных» помещай calcMethod, все исходные параметры, их селекты единиц, выбор способа ввода и точности исходных данных. В блок «Настройка результата» помещай только настройки вывода: единицы результата, округление, режим представления ответа и подобные output-controls.
- Если у калькулятора нет ни одной реальной настройки вывода, не создавай фейковый второй блок. Но если настройки вывода есть, отдельный блок «Настройка результата» обязателен.
- Анти-паттерн запрещен: голый <div class="calc-grid">, где input-поля вперемешку стоят рядом с chGlobalResultUnit/chGlobalRounding. Если есть настройки результата, single-grid layout считается ошибкой prompt.
- Если в одной группе поле и селект единицы, оборачивай их в <div class="calc-row">...</div>.
- Если у поля нужен цветовой маркер переменной, в его label должен быть ровно один маркер и только слева от текста. Канонический вид: <label><span class="dot blue"></span> Основание a</label>. Не ставь два маркера в одном label, не дублируй маркер справа и не размещай маркер после текста.
- В рамках одного активного метода разные видимые входные величины должны иметь разные цвета маркеров, если для этого хватает стандартной палитры blue / amber / green / rose. Не давай одинаковый цвет двум разным переменным вроде a и b, пока свободны другие цвета.
- Каждая измеряемая величина в форме обязана иметь явную единицу измерения рядом с полем. Для длины, площади, объема, массы, времени, скорости, температуры, напряжения, тока, мощности, валюты и любых прикладных физических величин запрещен голый input без соседнего select единицы или без явного .ch-unit-text, если единица фиксирована.
- Без отдельной единицы можно оставлять только безразмерные величины: число сторон, количество, коэффициенты, индексы, логические флаги и углы, если градусы или радианы уже явно указаны в label.
- В .formula-legend используй только отдельные элементы вида <span class="legend-item"><span class="dot blue"></span><span style="color:var(--primary)">a</span> — описание</span>. Голый текст внутри .formula-legend, один общий абзац с точками или маркеры без .legend-item запрещены.
- Для цветных маркеров в formula_html используй именно классы .dot blue / .dot purple / .dot green / .dot orange. Не подменяй это inline-стилями вида <span class="dot" style="background:..."></span>, потому что такие легенды в теме часто отображаются неконсистентно.
- formula_html оформляй через .ch-formula-block и .formula-body. guide_html — только через .ch-step-card > .step-num + .step-text. Внутри .step-text сначала короткий заголовок в <strong>, затем один связный абзац в <p>; не вставляй <strong> посередине предложения.
- Цвет переменной или токена в .formula-body должен строго совпадать с цветом его маркера в .formula-legend: blue -> var(--primary), purple/rose -> var(--rose), green/teal -> var(--teal), orange/amber -> var(--amber).
- Не сваливай все методы формул в один текстовый блок с нумерованными <p>. Каждый метод оформляй как в эталонном стиле: сначала короткий подзаголовок метода (<h3>), сразу под ним отдельный .ch-formula-block. В .formula-header оставляй только расшифровку переменных (.formula-legend), саму формулу ставь в .formula-body, а поясняющий текст к методу, если нужен, выноси после формулы в .formula-note.
- Если есть <select id="chGlobalResultUnit">, рядом должен быть и <select id="chGlobalRounding"> с вариантами auto, 0, 1, 2, 3, 4, 6.
- Основной результат выводи через window.chFormatRes('Подпись', значение, unitText, roundingValue), а таблицы — через class="calc-result-table".
- Не выводи в результате уже введенные пользователем исходные величины, если они и так известны из формы.
- Внутрь <td> и <th> вставляй только само значение с единицей, без вложенного .calc-res-row и без inline-кнопок копирования.`;

        // СПЕЦИФИЧНЫЕ ПРАВИЛА ДЛЯ КАЖДОЙ КАТЕГОРИИ
        const globalSystemUpgrade = `\n\n🎯 PRODUCT-ЛОГИКА ГЕНЕРАЦИИ:
- Делай не раздутый "комбайн", а один сильный калькулятор под конкретный пользовательский intent.
- Добавляй только реально полезные методы для этой задачи. Обычно достаточно 1-3 методов, жесткий максимум — 4.
- Если задачу полностью решает один сценарий, не создавай calcMethod ради галочки.
- Все стартовые значения должны быть реалистичными, валидными и давать корректный расчет на первом экране.
- Калькулятор, формулы, инструкция, SVG, примеры и FAQ должны описывать одни и те же переменные и методы, без рассинхрона.
- Не добавляй декоративные блоки без пользы: фейковые методы, пустые табы, бессмысленный SVG, дублирующие результаты.`;

        const universalUxRules = `\n\n🔥 УНИВЕРСАЛЬНЫЕ UX-ПРАВИЛА:
- Показывай selector методов только если методы действительно различаются по входным данным. Не плодить псевдо-методы.
- На первом экране пользователь должен видеть валидные примерные данные и корректное состояние UI, а не ошибку.
- Оставляй только минимально нужные поля. Не дублируй одну и ту же величину без необходимости.
- Если есть настройки результата, интерфейс должен быть визуально разделен на 2 панели: «Ввод данных» и «Настройка результата». Пользователь не должен искать unit/result controls среди исходных параметров.
- Все label должны быть человеческими и прикладными, а не абстрактными "Параметр 1".
- Для типовых ошибок давай конкретное объяснение человеческим языком. Общая фраза "Ошибка в расчетах" запрещена.
- Первой строкой результата показывай главный ответ на запрос, ниже — только действительно полезные производные значения.
- Не дублируй в результате уже известные входные параметры из активной формы.
- Не выводи отдельную generic-таблицу «Параметр | Значение» ради вторичных величин, если пользователь ищет один конкретный результат вроде площади, объема или платежа.
- Не добавляй в блок результата отдельные кнопки «Копировать результаты» или «Копировать таблицу».
- Если у числового ответа есть единица измерения, показывай ее рядом с числом.
- Если в калькуляторе выводится несколько измеряемых величин, единица должна быть у каждой строки результата, а не только у главного ответа.
- Если комбинация входных данных математически, геометрически, физически или логически невозможна, обязательно показывай понятную ошибку пользователю и не пытайся молча строить приблизительный чертеж или подставной результат.
- Ошибка для невозможных данных должна быть предметной: объясняй, почему фигура или сценарий не существует. Примеры: «Трапеция с такими сторонами не существует», «Диагональ должна быть больше стороны», «Дата окончания не может быть раньше даты начала».
- То же правило действует для SVG и чертежей: каждая подпись измеряемой величины должна быть в формате "переменная = значение единица". Нельзя оставлять на графике подписи вроде "a = 12" или "h = 7.5" без единицы.
- Для обычных числовых результатов и SVG-подписей убирай паразитные хвосты .0 и .00, если они не нужны по смыслу.
- Настройки результата показывай только если они реально влияют на вывод.
- Во вкладке "Формулы" описывай только реально доступные пользователю методы.
- Во вкладке "Формулы" не оставляй цветные маркеры только в легенде: сами переменные и токены в формуле тоже обязаны быть раскрашены теми же цветами.
- Инструкция должна состоять из 3-5 коротких шагов, связанных с реальным UI.
- Если SVG не помогает понять задачу, ставь svg_mode='hidden' вместо декоративной пустышки.
- Чертеж, формулы и результат должны показывать именно выбранные пользователем входные величины, а не скрытые производные параметры.
- На SVG не допускай наложения текстовых подписей друг на друга: раздвигай подписи, сокращай текст или меняй позицию.`;

        const runtimeSyncRules = `\n- METHOD SWITCH: if calcMethod exists, its onchange must call window.chSwitchMode(); if (typeof window.updateDrawing === 'function') window.updateDrawing(); the visible inputs must immediately switch to the active method.
- INPUT MARKERS + SVG: different active input quantities must use different marker colors, and the same variables on the SVG/drawing must reuse those exact colors.
- RESULT UNITS: if the UI shows Russian unit labels, pass those visible labels to window.chFormatRes and keep the result in the same language; never output raw option values like m/cm/ft when the user sees м/см/фт.
- SVG UNITS: every measurable SVG label must include the visible unit label from the active field or from the selected result unit; never render measurable labels like "a = 12" or "R = 5.4" without units.
- SVG LABEL TEMPLATE IS MANDATORY: render measurable labels through an explicit template like <text ...><tspan fill="var(--primary)">a</tspan><tspan fill="currentColor"> = 12 см</tspan></text>. Do not reconstruct the suffix via split/substr/replace hacks on a prebuilt string, because this often drops the unit.
- SVG LABEL COLOR SPLIT: in measurable labels like "a = 12 см", color only the variable token and, if needed, the equals sign with the variable color. The numeric value and the unit text must stay in the regular text color. Do not paint the unit text blue/green/orange/purple.
- SVG COLOR SYNC IS STRICT: the color of each variable token on the SVG must exactly match the marker color of the corresponding active input field near the form. Example: if field "h" uses the teal/green marker, the "h" token on the SVG must use var(--teal), not var(--text-main) and not another accent.
- SVG ROOT IS MANDATORY: window.updateDrawing() must render a full <svg ...>...</svg> inside #svgContainer. Writing raw SVG children like <path>...</path><text>...</text> without a root <svg> is a prompt error.
- SVG SCALE IS MANDATORY: if the drawing depends on measurable inputs, convert every relevant value to a base unit BEFORE computing coordinates, widths, heights, radii, rx/ry, side lengths or distances on the SVG. Static geometry with changing labels is forbidden.
- If one dimension is actually larger after unit conversion, this must be visible on the drawing. Example: 10 см and 10 м must not look equal on the SVG. The picture must react to both the numeric value and the selected unit.
- Forbidden anti-pattern: draw a fixed triangle/rectangle/circle/path and only replace caption text. The geometry itself must be recalculated from converted values.
- In window.updateDrawing() create an explicit UNIT CONVERSION stage first: read raw value + selected unit, convert to base-unit variables like aBase, bBase, hBase, rBase, widthBase, heightBase, radiusBase, and only after that compute SVG points, line lengths, radii and label positions.
- If a calculator allows different units for different fields, SVG geometry must be based on converted base-unit variables only. Using raw form numbers directly for proportions is a prompt error even if captions show the right units.
- For SVG geometry use an explicit unitMap or window.chLengthUnitFactors and build points from converted lengths. Do not base proportions on raw form values when fields can have different units.
- LONG RESULT TABLES: do not build custom copy buttons. Render long tables canonically as .table-responsive + .calc-result-table so the theme runtime can attach the styled \"Копировать таблицу\" button automatically.`;

        const universalSeoRules = `\n\n🔥 УНИВЕРСАЛЬНЫЕ ПРАВИЛА ДЛЯ SEO-ТЕКСТА:
- Введение должно объяснять именно текущий калькулятор и его реальные сценарии использования.
- Примеры расчетов обязаны использовать те же методы, единицы и типы результатов, что есть в калькуляторе.
- Если у калькулятора несколько методов, в примерах и FAQ желательно покрыть разные методы, а не повторять один и тот же.
- FAQ должен отвечать на реальные вопросы по ограничениям формул, единицам, интерпретации результата и типовым ошибкам ввода.
- Не оставляй пустые ссылки вроде href=\"#\". Если реальной ссылки нет, не делай ссылку вовсе.
- SEO-текст не должен обещать функциональность, которой нет в самом калькуляторе.`;

        const scriptTagSafetyRule = `\n- СТРОГО: calculator_payload.calc_js должен быть без тега <script>. Если внутри строк нужен закрывающий script, используй обычный HTML-тег ${SCRIPT_CLOSE_TAG}, а не <\\/script> или <\\\\/script>.`;

        const catRules = {
            'finansy': `🔥🔥🔥 СПЕЦИФИКА КАТЕГОРИИ "ФИНАНСЫ":\n- ВАЛЮТА ТОЛЬКО РУБЛИ: Используй исключительно рубли (₽). Селекты валют и вывода — только вариант "Рубли (₽)" с value 1.\n- 🔥 ПОЛЗУНКИ ДЛЯ ВВОДА (RANGE SLIDERS): Для всех числовых полей обязательно добавляй ползунок СРАЗУ ПОД <div class="calc-row">...</div>. Верстка: <input type="range" id="[id]_range" class="calc-range">\nЛИМИТЫ СТРОГО: Стоимость/Кредит: min="0" max="100000000" step="10000" (в JS ограничивай от 1000). Ставка: min="0.1" max="100" step="0.1".\n- 🔥 ДИНАМИЧЕСКИЙ СРОК И ВЗНОС (КРИТИЧНО!): 1) При смене селекта срока (годы/месяцы) динамически в JS меняй max у ползунка срока (30 для лет, 360 для месяцев). 2) Первоначальный взнос ДОЛЖЕН БЫТЬ СТРОГО МЕНЬШЕ стоимости! В JS динамически обновляй max у ползунка взноса на (Стоимость - 1000) и принудительно уменьшай взнос, если он больше или равен стоимости.\n- СИНХРОНИЗАЦИЯ ПОЛЗУНКОВ: Ядро сайта АВТОМАТИЧЕСКИ синхронизирует input и range, если их ID совпадают (price и price_range). Тебе НЕ НУЖНО писать логику передачи значений! НО ТЫ ОБЯЗАН написать JS-логику для лимитов срока и взноса внутри updateDrawing().\n- Для чтения чисел в JS используй window.chGetCalcValue('id'), а не локальный helper getVal.\n- 🔥 ВИЗУАЛИЗАЦИЯ В НАЧАЛЕ: ставь svg_mode='visible'. Фабрика сама добавит SVG-блок, а тебе нужно только написать updateDrawing().\n- ⛔ НАСТРОЙКИ РЕЗУЛЬТАТА ЗАПРЕЩЕНЫ: ПОЛНОСТЬЮ УДАЛИ весь блок "Настройки результата". Все итоговые суммы в результатах округляй до ЦЕЛЫХ чисел без копеек (Math.round).\n- ТАБЛИЦА РЕЗУЛЬТАТОВ: Обязательно выводи таблицу графика платежей. Разметка: <div class="table-responsive"><table class="calc-result-table" id="resTable">...</table></div>. Отдельную кнопку копирования таблицы не добавляй.\n- Для графика платежей используй канонические колонки вида «Дата | Платеж | Проценты | Основной долг | Остаток долга». Если есть разбивка по годам, вставляй отдельные year-row с одним годом в строке, чтобы тема могла оформить их как разделители.` + safeParsing,
            
            'matematika': `🔥🔥🔥 СПЕЦИФИКА КАТЕГОРИИ "МАТЕМАТИКА":\n- 🔥 ВИЗУАЛИЗАЦИЯ И СКРОЛЛ: если нужен чертеж, ставь svg_mode='visible'. Рисуй наглядный SVG через updateDrawing(). Чтобы график скроллился по горизонтали, задавай для SVG нужную ширину (например viewBox="0 0 800 300" и min-width="800px").\n- ⛔ ЛИШНИЙ ВЫБОР МЕТОДА ЗАПРЕЩЕН: если калькулятор работает с дробями, НЕ создавай <select id="calcMethod">, НЕ добавляй grid_method1/grid_method2 и НЕ показывай пользователю варианты вроде "Стандартное сложение", "Метод НОК" или "Общий знаменатель". Для дробей должен быть один экран ввода, а общий знаменатель ищется автоматически внутри расчета.\n- 🎨 ВЫБОР ТИПА ДРОБЕЙ: Если калькулятор работает с дробями, ВСЕГДА давай пользователю выбор типа дробей. Верстай СТРОГО ТАК:\n<div class="calc-group" style="grid-column: span 2;">\n  <label>Тип дробей</label>\n  <select id="fracType" class="calc-select" onchange="toggleFracType(); window.updateDrawing();" style="width:100%;">\n    <option value="simple">Простые дроби</option>\n    <option value="mixed">Смешанные дроби</option>\n  </select>\n</div>\n<div class="calc-group" style="grid-column: span 2;">\n  <div class="ch-fraction-container" id="fractionsList">\n    <div class="ch-fraction-item">\n      <input type="number" class="calc-input ch-whole-input" placeholder="Цел" value="" style="display:none;">\n      <div class="ch-fraction-col">\n        <input type="number" class="calc-input ch-frac-input ch-num" placeholder="Числ" value="1">\n        <div class="ch-fraction-divider"></div>\n        <input type="number" class="calc-input ch-frac-input ch-den" placeholder="Знам" value="1">\n      </div>\n    </div>\n    <div class="ch-fraction-sign">+</div>\n    <div class="ch-fraction-item">\n      <input type="number" class="calc-input ch-whole-input" placeholder="Цел" value="" style="display:none;">\n      <div class="ch-fraction-col">\n        <input type="number" class="calc-input ch-frac-input ch-num" placeholder="Числ" value="1">\n        <div class="ch-fraction-divider"></div>\n        <input type="number" class="calc-input ch-frac-input ch-den" placeholder="Знам" value="1">\n      </div>\n    </div>\n  </div>\n  <div class="ch-frac-actions">\n    <button type="button" class="ch-frac-btn add" onclick="window.chSysAddFraction()">+ Добавить дробь</button>\n    <button type="button" class="ch-frac-btn remove" onclick="window.chSysRemoveFraction()">- Удалить дробь</button>\n  </div>\n</div>\n- ➕ ДИНАМИЧЕСКОЕ ДОБАВЛЕНИЕ/УДАЛЕНИЕ: 1) Напиши JS функцию toggleFracType(), которая у всех .ch-whole-input переключает style.display = (fracType === 'mixed' ? 'block' : 'none'). 🔥КРИТИЧНО: если выбран тип 'simple', ты ОБЯЗАН очистить значения целых полей (el.value = ''), чтобы они не ломали расчет! 2) Функции addFraction() и removeFraction() писать НЕ НАДО, они уже встроены в ядро сайта (на кнопках стоят window.chSysAddFraction). Твой JS должен собирать данные из ЛЮБОГО количества дробей через цикл (querySelectorAll('.ch-fraction-item'))!\n- 🎯 ВЫВОД РЕЗУЛЬТАТА (ДРОБИ): ЗАПРЕЩЕНО выводить результат через слэш (1/2)! Выводи итоговые дроби СТРОГО вертикально с помощью готового HTML-класса:\n<div class="ch-res-fraction"><span class="ch-res-whole">{ЦелаяЧасть}</span><div class="ch-res-fraction-col"><span class="ch-res-fraction-num">{Числитель}</span><span class="ch-res-fraction-den">{Знаменатель}</span></div></div>\nЕсли целой части нет, просто не выводи <span class="ch-res-whole">. Если знаменатель равен 1, выводи просто целое число без дробной части.` + safeParsing,
            
            'zdorove': `🔥🔥🔥 СПЕЦИФИКА КАТЕГОРИИ "ЗДОРОВЬЕ":\n- ЧЕРТЕЖ НЕ НУЖЕН: ставь svg_mode='hidden'.\n- ПОЛЯ ВВОДА (НЕ УРЕЗАЙ СЕЛЕКТЫ ЕДИНИЦ!): Пол (select), Возраст (лет), Рост (мм, см, м, дюймы, футы), Вес (мг, г, кг, унции, фунты), Уровень активности.\n- РЕЗУЛЬТАТ: Помимо цифр (ИМТ, калории) ОБЯЗАТЕЛЬНО выводи текстовую интерпретацию ("Дефицит массы", "Норма" и т.д.).` + safeParsing,
            
            'data_vremya': `🔥🔥🔥 СПЕЦИФИКА КАТЕГОРИИ "ДАТА И ВРЕМЯ":\n- ЧЕРТЕЖ НЕ НУЖЕН: ставь svg_mode='hidden'.\n- ПОЛЯ ВВОДА: Используй <input type="date">.\n- РЕЗУЛЬТАТ: Лет, месяцев, недель, дней, часов, минут. Учитывай високосные года в JS.` + safeParsing,
            
            'avto': `🔥🔥🔥 СПЕЦИФИКА КАТЕГОРИИ "АВТО":\n- ЧЕРТЕЖ: Нужен только для шинного калькулятора (клиренс). В остальных случаях ставь svg_mode='hidden'.\n- ПОЛЯ ВВОДА (НЕ УРЕЗАЙ ЕДИНИЦЫ): Расход (л/100км, галлоны/милю), Цена (₽/л, $/галлон), Расстояние (км, мили, метры).` + safeParsing,
            
            'povsednevnye': `🔥🔥🔥 СПЕЦИФИКА КАТЕГОРИИ "ПОВСЕДНЕВНЫЕ":\n- ЧЕРТЕЖ НЕ НУЖЕН: ставь svg_mode='hidden'.\n- РЕЗУЛЬТАТ: Понятный текстовый вывод. Округление до 1-2 знаков.` + safeParsing,

            'geometriya': `🔥🔥🔥 СПЕЦИФИКА КАТЕГОРИИ "ГЕОМЕТРИЯ" (КРИТИЧЕСКИ ВАЖНО):\n- ЧЕРТЕЖ ОБЯЗАТЕЛЕН: Подписи на SVG строго в формате "БУКВА = ЗНАЧЕНИЕ ЕДИНИЦА". Собирай строку в JS.\n- МАСШТАБИРОВАНИЕ ЧЕРТЕЖА: Обязательно приводи значения к БАЗОВОЙ единице измерения ПЕРЕД расчетом координат SVG.\n- Если после перевода единиц одна сторона/высота/радиус реально больше другой, это обязательно должно быть видно на фигуре. Пример: 10 см и 10 м не имеют права выглядеть одинаково на схеме.\n- Запрещено рисовать статичный треугольник, прямоугольник, круг или многоугольник, у которого меняются только подписи. Координаты и пропорции самой фигуры обязаны зависеть от конвертированных значений.\n- 🔥 УГЛЫ НА ЧЕРТЕЖЕ: ДУГИ РИСОВАТЬ ЗАПРЕЩЕНО! Просто размещай текстовую подпись угла в нужной области.\n- ЕДИНИЦЫ ИЗМЕРЕНИЯ: Длина (мм, см, дм, м, км, дюймы (in), футы (ft), ярды (yd), мили (mi)). НЕ СОКРАЩАЙ СПИСОК!\n- Для геометрии каждая линейная величина в форме обязана иметь свою единицу: стороны, высоты, медианы, биссектрисы, радиусы, диаметры, основания, диагонали, хорды, катеты, гипотенузы, периметры и координатные единицы. Площадь обязана иметь квадратные единицы, объем — кубические. Без единиц можно оставлять только n, углы и безразмерные коэффициенты.\n- На графике единицы должны быть у каждой измеряемой подписи, а не только у одной главной величины. Если показаны a, b, h, r, R или P, у каждой такой подписи должна быть своя единица.\n- 🔥 НАСТРОЙКИ РЕЗУЛЬТАТА: ЗАПРЕЩЕНО писать слова вроде "ары", "га", "кв. футы"!!! В <select id="chGlobalResultUnit"> ТУПО СКОПИРУЙ список из поля длины и добавь к тексту "²" или "³". РЯДОМ ОБЯЗАТЕЛЬНО добавляй <select id="chGlobalRounding"> с вариантами auto, 0, 1, 2, 3, 4, 6.\n- ФОРМУЛЫ ДЛЯ ГЕОМЕТРИИ: каждый метод расчета показывай отдельным блоком строго в стиле эталона. Сначала короткий подзаголовок метода (<h3>), сразу под ним .ch-formula-block. В .formula-header оставляй только строку расшифровки (.formula-legend), саму формулу ставь в .formula-body, а поясняющий текст к методу переноси после формулы в .formula-note. Не собирай всё в один нумерованный список.` + safeParsing,

            'stroitelstvo': `🔥🔥🔥 СПЕЦИФИКА КАТЕГОРИИ "СТРОИТЕЛЬСТВО":\n- ЧЕРТЕЖ: Схематичный (если применимо). Если не применим — ставь svg_mode='hidden'.\n- ПОЛЯ ВВОДА (НЕ УРЕЗАЙ ЕДИНИЦЫ!): Размеры (мм, см, дм, м, км, дюймы, футы), расход (кг/м², г/см²), цена за единицу.\n- МАСШТАБИРОВАНИЕ ЧЕРТЕЖА: Если есть чертеж, приводи значения к БАЗОВОЙ единице измерения ПЕРЕД расчетом координат SVG.\n- 🔥 НАСТРОЙКИ РЕЗУЛЬТАТА: В <select id="chGlobalResultUnit"> скопируй АБСОЛЮТНО ВСЕ единицы измерения из полей ввода (допиши квадраты/кубы).\n- РЕЗУЛЬТАТ: Количество (штук, мешков), Общая стоимость (₽). Штучные материалы округляй В БОЛЬШУЮ сторону (Math.ceil).` + safeParsing,

            'elektrika': `🔥🔥🔥 СПЕЦИФИКА КАТЕГОРИИ "ЭЛЕКТРИКА":\n- ЧЕРТЕЖ НЕ НУЖЕН: если это не цветовая маркировка резисторов, ставь svg_mode='hidden'.\n- ЕДИНИЦЫ ИЗМЕРЕНИЯ (НЕ УРЕЗАЙ!): В, мВ, кВ, А, мА, кА, Вт, мВт, кВт, МВт, Ом, кОм, МОм. Предусмотри огромный выбор кратностей.` + safeParsing,

            'perevod': `🔥🔥🔥 СПЕЦИФИКА КАТЕГОРИИ "ПЕРЕВОД ЕДИНИЦ":\n- ЧЕРТЕЖ НЕ НУЖЕН: ставь svg_mode='hidden'.\n- ВЕРСТКА: Два <select> (Из чего -> Во что) с МАКСИМАЛЬНО ПОЛНЫМ списком единиц измерения и поле ввода значения.\n- АВТОРАСЧЕТ: Для конвертера можешь считать сразу по вводу, если это удобно.` + safeParsing,

            'dostavka': `🔥🔥🔥 СПЕЦИФИКА КАТЕГОРИИ "ДОСТАВКА":\n- ЧЕРТЕЖ НЕ НУЖЕН: ставь svg_mode='hidden'.\n- ПОЛЯ ВВОДА: Вес (мг, г, кг, т, фунты), Габариты (мм, см, м, дюймы), Объем (мм³, см³, м³, литры).\n- РЕЗУЛЬТАТ: Учитывай "объемный вес", если он превышает физический.` + safeParsing
        };

        const catUxAdditions = {
            'finansy': `\n- UX ФИНАНСОВ: Главный результат должен сразу отвечать на intent запроса, а ниже уже вторичные показатели.\n- Не превращай узкий финансовый калькулятор в банковский комбайн с лишними режимами.\n- Если есть таблица графика, над ней должен быть краткий summary по ключевым итогам.`,
            'matematika': `\n- UX МАТЕМАТИКИ: Подписывай результаты конкретно: "Сумма дробей", "НОД", "Корень уравнения", а не просто "Результат".\n- Если есть точный и приближенный ответ, показывай оба, но явно различай их.\n- Если SVG не помогает пониманию именно этой математической темы, не рисуй декоративную пустышку.`,
            'zdorove': `\n- UX ЗДОРОВЬЯ: Помимо числа обязательно дай короткую интерпретацию результата и диапазон/статус, если это уместно.\n- Не формулируй вывод как диагноз. Пиши аккуратно и справочно.`,
            'data_vremya': `\n- UX ДАТЫ И ВРЕМЕНИ: Если важны часы и минуты, используй datetime-local/time, а не только date.\n- Четко определяй логику расчета: между датами, до события, возраст на дату, рабочие дни и т.д.`,
            'avto': `\n- UX АВТО: Главный вывод должен быть прикладным для водителя: стоимость поездки, расход, изменение размеров шины, клиренс и т.д.\n- Не добавляй чертеж, если он не дает пользы конкретной автозадаче.`,
            'povsednevnye': `\n- UX ПОВСЕДНЕВНЫХ: Максимально упрощай интерфейс. Обычно один сценарий, минимум полей и минимум настроек.`,
            'geometriya': `\n- UX ГЕОМЕТРИИ: Чертеж должен реально объяснять расчет и сохранять пропорции.\n- На чертеже и в формулах показывай именно выбранные пользователем входные величины.\n- Помимо главного результата полезно выводить связанные величины, если это соответствует intent.`,
            'stroitelstvo': `\n- UX СТРОИТЕЛЬСТВА: Результат должен быть прикладным для покупки и работ: количество материала, упаковки/мешки/листы, запас, итоговая стоимость.\n- Если материал покупается упаковками или штуками, округляй вверх и показывай это явно.`,
            'elektrika': `\n- UX ЭЛЕКТРИКИ: Показывай и численный результат, и краткую интерпретацию: эквивалент, ближайший стандартный номинал, норма/не норма — если это уместно.\n- Используй инженерные обозначения без путаницы между м/к/М.`,
            'perevod': `\n- UX КОНВЕРТЕРОВ: Конвертер должен быть максимально быстрым, без лишних табов методов, без лишних настроек и без декоративного SVG.\n- Для чистого конвертера можно считать сразу по вводу и смене единиц.`,
            'dostavka': `\n- UX ДОСТАВКИ: В явном виде показывай физический вес, объемный вес и расчетный тарифицируемый вес, чтобы пользователь видел источник итогового числа.`
        };

        const seoAdditions = {
            'finansy': `\n- В SEO-примерах для финансов используй реальные деньги, сроки и ставки, а не абстрактные числа.`,
            'matematika': `\n- В SEO-примерах для математики используй те же обозначения и формы записи, что и в калькуляторе.`,
            'zdorove': `\n- В FAQ по здоровью поясняй, что результаты справочные и зависят от исходных данных.`,
            'data_vremya': `\n- В тексте по датам поясняй, как именно считается период и что влияет на итог.`,
            'avto': `\n- В примерах для авто используй узнаваемые сценарии водителей, а не абстрактные формулы.`,
            'povsednevnye': `\n- Для повседневных калькуляторов текст должен быть особенно простым и бытовым по языку.`,
            'geometriya': `\n- В примерах по геометрии показывай разные способы ввода, если они реально есть в калькуляторе.`,
            'stroitelstvo': `\n- В строительных примерах обязательно связывай расчет с ремонтом, закупкой материалов или сметой.`,
            'elektrika': `\n- В FAQ по электрике поясняй смысл единиц и ограничений формул человеческим языком.`,
            'perevod': `\n- В тексте для конвертеров делай акцент на скорости перевода и полноте поддерживаемых единиц.`,
            'dostavka': `\n- В примерах доставки объясняй разницу между физическим и объемным весом.`
        };

        var currentCategoryRules = (catRules[cat] || "- ОСОБЕННОСТИ: Следуй стандартной логике расчетов.") + universalUxRules + runtimeSyncRules + (catUxAdditions[cat] || '');

        var options_str = '';
        if(document.getElementById('chk_options').checked) options_str = document.getElementById('tpl_options').value;
        var custom_inst = document.getElementById('custom_instructions').value.trim();
        var custom_str = custom_inst ? "\n🔥 ДОП. УКАЗАНИЯ ОТ ПОЛЬЗОВАТЕЛЯ:\n" + custom_inst + "\n" : "";

        var final_sys = document.getElementById('tpl_system').value
            .replace(/{name}/g, item.n)
            .replace(/{query}/g, item.q)
            .replace(/{custom}/g, custom_str) + globalSystemUpgrade;
            
        var code_rules = document.getElementById('tpl_code').value
            .replace(/{category_rules}/g, currentCategoryRules)
            .replace(/{options}/g, options_str) + scriptTagSafetyRule + canonicalThemeMarkupRules;

        if (cat === 'matematika') {
            code_rules += "\n\n⛔ ЖЕСТКОЕ ПРАВИЛО ДЛЯ ДРОБНЫХ КАЛЬКУЛЯТОРОВ: если калькулятор работает с дробями, НЕ добавляй <select id='calcMethod'>, НЕ создавай дополнительные .ch-mode-grid и НЕ показывай пользователю переключатели методов вроде 'Стандартное сложение', 'Метод НОК' или 'Общий знаменатель'. Оставляй только выбор типа дробей simple/mixed и единый блок ввода дробей.";
            code_rules += "\n- 🔥 ФОРМУЛЫ ДРОБЕЙ В ТАБЕ 'Формулы': дроби ЗАПРЕЩЕНО показывать разорванными символами, случайными переносами и набором букв столбиком. Используй читаемую HTML-верстку с классами .formula-line, .formula-frac, .formula-frac-num, .formula-frac-den, .formula-op.";
            code_rules += "\n- ЛЕГЕНДА ФОРМУЛЫ ОБЯЗАТЕЛЬНА: возле каждой величины нужен свой цветной маркер. Пример: <span class='legend-item'><span class='dot blue'></span> a, c — числители</span><span class='legend-item'><span class='dot purple'></span> b, d — знаменатели</span><span class='legend-item'><span class='dot green'></span> ad + bc — новый числитель</span><span class='legend-item'><span class='dot orange'></span> bd — новый знаменатель</span>.";
            code_rules += "\n- ПРИМЕР ЧИТАЕМОЙ ФОРМУЛЫ ДЛЯ ДРОБЕЙ: <div class='formula-line'><div class='formula-frac'><span class='formula-frac-num'><span style=\"color:var(--primary)\">a</span></span><span class='formula-frac-den'><span style=\"color:var(--rose)\">b</span></span></div><span class='formula-op'>+</span><div class='formula-frac'><span class='formula-frac-num'><span style=\"color:var(--primary)\">c</span></span><span class='formula-frac-den'><span style=\"color:var(--rose)\">d</span></span></div><span class='formula-op'>=</span><div class='formula-frac'><span class='formula-frac-num'><span style=\"color:var(--teal)\">a×d + b×c</span></span><span class='formula-frac-den'><span style=\"color:var(--amber)\">b×d</span></span></div></div>.";
            code_rules += "\n- ТЕМ ЖЕ ЦВЕТОМ, ЧТО И В ЛЕГЕНДЕ: если у переменной маркер blue, сама переменная в формуле должна быть color:var(--primary); если purple/rose — color:var(--rose); если green/teal — color:var(--teal); если orange/amber — color:var(--amber).";
            code_rules += "\n- ТОЧНЫЙ РЕЗУЛЬТАТ И СОКРАЩЕННУЮ ДРОБЬ выводи через .ch-res-fraction внутри <strong> в блоке результата. Не пиши '256' или '2/83' слитно одной строкой, если это дробь: тема потом покажет этот HTML и в истории расчетов.";
        }
            
        if (cat === 'geometriya' || cat === 'stroitelstvo') {
            code_rules += "\n- ПОДПИСИ НА SVG ДОЛЖНЫ ПОКАЗЫВАТЬ ИМЕННО ТЕ ПАРАМЕТРЫ, КОТОРЫЕ ВЫБРАНЫ В ТЕКУЩЕМ МЕТОДЕ ВВОДА. Не подменяй их вычисленными скрытыми величинами.";
            code_rules += "\n- В updateDrawing() сначала объявляй unitMap / window.chLengthUnitFactors, затем вычисляй отдельные переменные в базовой единице (например sideABase, sideBBase, heightBase, radiusBase), и только потом строй points, width, height, radius, rx/ry. Такой блок конвертации должен быть явным и читаемым в коде.";
            code_rules += "\n- В updateDrawing() финальный вывод должен быть только таким форматом: svg.innerHTML = '<svg viewBox=\"...\" xmlns=\"http://www.w3.org/2000/svg\" ...>' + content + '</svg>'; не вставляй в контейнер сырой набор <path>/<line>/<text> без корневого <svg>.";
            code_rules += "\n- Для подписей на графике единица измерения обязательна у каждой измеряемой величины: a, b, h, c, d, m, r, R, D, P и т.д. Формат подписи только такой: 'a = 12 см', 'h = 5 м', 'P = 24 ft'. Варианты без единицы запрещены.";
            code_rules += "\n- Для подписей на графике бери именно видимый текст единицы из selected option (например «м», «см», «ft»), а не raw value вроде m/cm/ft, если на странице показывается другой label.";
            code_rules += "\n- Не собирай SVG-подпись через split/substr/replace от готовой строки. Сразу рендери явный шаблон из частей: <tspan fill=\"var(--primary)\">a</tspan><tspan fill=\"currentColor\"> = 12 см</tspan>.";
            code_rules += "\n- Не крась всю SVG-подпись целиком. Буква величины должна быть цветной в цвет маркера у поля, а число и единица должны оставаться нейтральными. Правильно: <tspan fill=\"var(--primary)\">a</tspan><tspan fill=\"currentColor\"> = 12 см</tspan>.";
            code_rules += "\n- Цвет буквы величины на графике должен строго совпадать с цветом маркера у соответствующего поля ввода: a/b обычно primary(blue), h — teal/green, m — rose/purple, c/d — amber/orange, если именно такие маркеры показаны около полей.";
            code_rules += "\n- У каждого входного поля на форме должен быть только один цветовой маркер переменной слева в label. Не ставь второй маркер справа от текста и не дублируй цвета в одном label.";
            code_rules += "\n- Если введенные размеры не позволяют существование фигуры, не рисуй фиктивную геометрию и не считай приблизительно. Покажи явную ошибку пользователю человеческим языком.";
            code_rules += "\n- ЕСЛИ МЕТОД = 'сторона и периметр', на чертеже подписывай 'a = ...' и 'P = ...', а НЕ две стороны.";
            code_rules += "\n- ЕСЛИ МЕТОД = 'сторона и диагональ', на чертеже подписывай 'a = ...' и 'd = ...'.";
            code_rules += "\n- ФОРМАТ ЧИСЕЛ НА SVG: убирай лишние хвосты после запятой. Примеры: '5.0 м' -> '5 м', '5.50 м' -> '5.5 м'.";
        }

        if (cat === 'geometriya') {
            code_rules += "\n- ДЛЯ ГЕОМЕТРИИ НЕ УРЕЗАЙ КАНОНИЧЕСКИЕ МЕТОДЫ: если у фигуры существует несколько общеупотребимых независимых способов вычисления по запросу, добавляй и реализуй их все в calcMethod, .ch-mode-grid, formula_html, guide_html, calc_js и seo_payload.";
            code_rules += "\n- Количество методов в calcMethod / grid_methodN, количество формульных блоков и логика в calculateResult/updateDrawing должны совпадать 1:1. Нельзя показывать 2 метода в форме и 3 в формулах или наоборот.";
            code_rules += "\n- Все формулы и расчеты обязаны быть математически корректными. Запрещены вымышленные, приблизительные или неканонические формулы, если существует стандартная точная формула для этого метода.";
            if (/трапец/i.test(itemSignature)) {
                code_rules += "\n- ДЛЯ ТРАПЕЦИИ ОБЯЗАТЕЛЬНЫ 3 КАНОНИЧЕСКИХ МЕТОДА: 1) основания и высота, 2) основания и боковые стороны, 3) средняя линия и высота. Все три метода должны быть и в форме, и во вкладке «Формулы», и в calculateResult/updateDrawing.";
            }
            code_rules += "\n- КАНОНИЧЕСКИЙ SELECT ДЛИНЫ ДЛЯ ГЕОМЕТРИИ: копируй полный набор option, как в эталонных калькуляторах темы, и НЕ сокращай его до м/см. Обязательный список: <option value=\"mm\">мм</option><option value=\"cm\">см</option><option value=\"dm\">дм</option><option value=\"m\">м</option><option value=\"km\">км</option><option value=\"in\">in</option><option value=\"ft\">ft</option><option value=\"yd\">yd</option><option value=\"mi\">mi</option>.";
            code_rules += "\n- КАНОНИЧЕСКИЙ SELECT ПЛОЩАДИ ДЛЯ chGlobalResultUnit: <option value=\"mm2\">мм²</option><option value=\"cm2\">см²</option><option value=\"dm2\">дм²</option><option value=\"m2\">м²</option><option value=\"km2\">км²</option><option value=\"in2\">in²</option><option value=\"ft2\">ft²</option><option value=\"yd2\">yd²</option><option value=\"mi2\">mi²</option>.";
            code_rules += "\n- Если есть объемный результат, для кубических единиц используй тот же полный набор базовых единиц с суффиксом 3: mm3, cm3, dm3, m3, km3, in3, ft3, yd3, mi3 и видимые подписи мм³, см³, дм³, м³, км³, in³, ft³, yd³, mi³.";
        }

        var text_rules = document.getElementById('tpl_text').value
            .replace(/{name}/g, item.n)
            .replace(/{query}/g, item.q) + universalSeoRules + (seoAdditions[cat] || '');

        if (cat === 'geometriya') {
            text_rules += "\n- В SEO-блоке, примерах и FAQ перечисляй все реально реализованные методы расчета без пропусков и без упоминания несуществующих вариантов.";
            if (/трапец/i.test(itemSignature)) {
                text_rules += "\n- Для трапеции обязательно упоминай все 3 метода: по основаниям и высоте, по основаниям и боковым сторонам, по средней линии и высоте.";
            }
        }

        var p = final_sys + "\n\n=========================================\n🛠 ПРАВИЛА ГЕНЕРАЦИИ КОДА КАЛЬКУЛЯТОРА:\n=========================================\n" + code_rules + "\n\n=========================================\n📝 ПРАВИЛА ГЕНЕРАЦИИ SEO-ДАННЫХ:\n=========================================\n" + text_rules + "\n\n=========================================\n🔥 ФИНАЛЬНЫЙ ФОРМАТ ОТВЕТА:\n=========================================\nВЕРНИ ТОЛЬКО ВАЛИДНЫЙ JSON-ОБЪЕКТ. НЕ ПИШИ НИКАКОГО ВВОДНОГО ИЛИ ЗАКЛЮЧИТЕЛЬНОГО ТЕКСТА!\n\n{\n  \"title\": \"Калькулятор: " + item.n + " онлайн\",\n  \"h1\": \"Калькулятор: " + item.n + " (онлайн)\",\n  \"meta_desc\": \"Бесплатный инструмент для расчета " + item.n + ". Введите данные и получите мгновенный результат!\",\n  \"calculator_payload\": {\n    \"svg_mode\": \"visible\",\n    \"svg_title\": \"Интерактивный чертеж\",\n    \"svg_hint\": \"Обновляется при вводе данных\",\n    \"button_text\": \"Рассчитать\",\n    \"calc_body\": \"<div class=\\\"calc-grid ch-circle-area-layout\\\"><section class=\\\"ch-circle-area-section ch-circle-area-section-input\\\"><div class=\\\"ch-circle-area-section-title\\\">Ввод данных</div><div class=\\\"calc-grid ch-circle-area-panel-grid\\\">...calcMethod, входные поля, их единицы...</div></section><section class=\\\"ch-circle-area-section ch-circle-area-section-settings\\\"><div class=\\\"ch-circle-area-section-title\\\">Настройка результата</div><div class=\\\"calc-grid ch-circle-area-panel-grid\\\">...chGlobalResultUnit, chGlobalRounding и другие настройки вывода...</div></section></div>\",\n    \"formula_html\": \"<h3>...контент вкладки формул...</h3>\",\n    \"guide_html\": \"<div class=\\\"ch-step-card\\\">...контент инструкции...</div>\",\n    \"calc_js\": \"window.updateDrawing = function(){...}; window.calculateResult = function(){...};\"\n  },\n  \"seo_payload\": {\n    \"accordion_summary\": \"Подробнее об инструменте\",\n    \"h2_title\": \"" + item.n + ": расчет и особенности\",\n    \"intro_paragraphs\": [\"...\", \"...\"],\n    \"features\": {\n      \"left_title\": \"Возможности\",\n      \"left_items\": [\"...\", \"...\", \"...\"],\n      \"right_title\": \"Преимущества\",\n      \"right_items\": [\"...\", \"...\", \"...\"]\n    },\n    \"use_cases_title\": \"Сферы применения\",\n    \"use_cases\": [\n      {\"icon\": \"🏠\", \"title\": \"...\", \"desc\": \"...\"},\n      {\"icon\": \"📊\", \"title\": \"...\", \"desc\": \"...\"},\n      {\"icon\": \"🧮\", \"title\": \"...\", \"desc\": \"...\"}\n    ],\n    \"examples_title\": \"Примеры расчетов\",\n    \"examples\": [\n      {\"topic\": \"ПРИМЕР 1\", \"title\": \"...\", \"rows\": [{\"label\": \"...\", \"value\": \"...\"}], \"total_label\": \"...\", \"total_value\": \"...\", \"desc\": \"...\"},\n      {\"topic\": \"ПРИМЕР 2\", \"title\": \"...\", \"rows\": [{\"label\": \"...\", \"value\": \"...\"}], \"total_label\": \"...\", \"total_value\": \"...\", \"desc\": \"...\"},\n      {\"topic\": \"ПРИМЕР 3\", \"title\": \"...\", \"rows\": [{\"label\": \"...\", \"value\": \"...\"}], \"total_label\": \"...\", \"total_value\": \"...\", \"desc\": \"...\"}\n    ],\n    \"faq_title\": \"Частые вопросы\",\n    \"faq\": [\n      {\"q\": \"...\", \"a\": \"...\"},\n      {\"q\": \"...\", \"a\": \"...\"},\n      {\"q\": \"...\", \"a\": \"...\"},\n      {\"q\": \"...\", \"a\": \"...\"},\n      {\"q\": \"...\", \"a\": \"...\"}\n    ],\n    \"conclusion_title\": \"Надеемся, инструмент был полезен!\",\n    \"conclusion_text\": \"...\"\n  }\n}";

        return p;
    }

    function makePrompt() {
        var prompt = buildPromptForCurrentSelection();
        document.getElementById('txt_prompt').value = prompt || '';
        return prompt;
    }

    function chFactoryGeneratePromptForSelection(cat, index) {
        var catSelect = document.getElementById('sel_cat');
        var typeSelect = document.getElementById('sel_type');
        if (!catSelect || !typeSelect) return '';

        var prevCat = catSelect.value;
        var prevIndex = typeSelect.value;

        chFactorySetSelection(cat, index);
        var prompt = buildPromptForCurrentSelection();
        chFactorySetSelection(prevCat, prevIndex);

        return prompt || '';
    }

    function chFactoryBuildReadyTemplateCard(item, index, prompt) {
        var freq = Number(item.freq || 0).toLocaleString('ru-RU');
        var safeName = chFactoryEscapeHtml(item.n || '');
        var safeQuery = chFactoryEscapeHtml(item.q || '');
        var safePrompt = chFactoryEscapeHtml(prompt || '');

        return '' +
            '<article style="background:#fff; border:1px solid #dbeafe; border-radius:14px; padding:18px; box-shadow:0 8px 24px rgba(15,23,42,.04);">' +
                '<div style="display:flex; justify-content:space-between; gap:16px; align-items:flex-start; flex-wrap:wrap;">' +
                    '<div style="min-width:260px; flex:1;">' +
                        '<div style="font-size:18px; font-weight:700; color:#0f172a; margin-bottom:6px;">' + safeName + '</div>' +
                        '<div style="color:#475569; margin-bottom:4px;"><strong>Ключ:</strong> ' + safeQuery + '</div>' +
                        '<div style="color:#64748b;"><strong>Частотность:</strong> ' + freq + '</div>' +
                    '</div>' +
                    '<div style="display:flex; gap:10px; flex-wrap:wrap;">' +
                        '<button type="button" class="button button-primary" onclick="chFactoryUseReadyTemplate(' + index + ')">Открыть в фабрике</button>' +
                        '<button type="button" class="button" onclick="chFactoryCopyReadyTemplate(' + index + ')">Скопировать промпт</button>' +
                    '</div>' +
                '</div>' +
                '<details style="margin-top:14px;">' +
                    '<summary style="cursor:pointer; font-weight:600; color:#1d4ed8;">Показать готовый промпт</summary>' +
                    '<textarea id="ch_ready_prompt_' + index + '" readonly style="width:100%; height:320px; margin-top:12px; font-size:12px; font-family:monospace; padding:12px; border:1px solid #cbd5e1; border-radius:10px; line-height:1.45; background:#f8fafc; white-space:pre-wrap;">' + safePrompt + '</textarea>' +
                '</details>' +
            '</article>';
    }

    function chFactoryCopyText(text) {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(text);
            return;
        }

        var tmp = document.createElement('textarea');
        tmp.value = text;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
    }

    function chFactoryUseReadyTemplate(index) {
        var prompt = readyTemplatesState.prompts[index];
        if (!prompt) {
            prompt = chFactoryGeneratePromptForSelection(READY_GEOMETRY_CATEGORY, index);
            readyTemplatesState.prompts[index] = prompt;
        }

        chFactorySetSelection(READY_GEOMETRY_CATEGORY, index);
        document.getElementById('txt_prompt').value = prompt || '';
        chFactorySwitchAdminTab('factory');
    }

    function chFactoryCopyReadyTemplate(index) {
        var prompt = readyTemplatesState.prompts[index];
        if (!prompt) {
            prompt = chFactoryGeneratePromptForSelection(READY_GEOMETRY_CATEGORY, index);
            readyTemplatesState.prompts[index] = prompt;
        }

        chFactoryCopyText(prompt || '');
    }

    function chFactoryRenderReadyTemplates(force) {
        var container = document.getElementById('ch_ready_geometry_templates');
        var status = document.getElementById('ch_ready_geometry_status');
        var items = Array.isArray(data[READY_GEOMETRY_CATEGORY]) ? data[READY_GEOMETRY_CATEGORY] : [];
        var fingerprint = chFactoryGetReadyFingerprint();

        if (!container || !status) return;

        if (!items.length) {
            readyTemplatesState.prompts = {};
            readyTemplatesState.renderedFingerprint = fingerprint;
            container.innerHTML = '';
            status.textContent = 'В разделе «Геометрия» пока нет шаблонов.';
            chFactoryUpdateReadySummary();
            return;
        }

        if (readyTemplatesState.rendering) return;

        if (!force && readyTemplatesState.renderedFingerprint === fingerprint && Object.keys(readyTemplatesState.prompts).length === items.length) {
            status.textContent = 'Список готовых шаблонов актуален.';
            chFactoryUpdateReadySummary();
            return;
        }

        readyTemplatesState.rendering = true;
        readyTemplatesState.prompts = {};
        readyTemplatesState.renderedFingerprint = '';
        container.innerHTML = '';
        status.textContent = 'Собираю шаблоны геометрии...';
        chFactoryUpdateReadySummary();

        var index = 0;

        function renderNext() {
            if (index >= items.length) {
                readyTemplatesState.rendering = false;
                readyTemplatesState.renderedFingerprint = fingerprint;
                status.textContent = 'Готово: собрано ' + items.length + ' шаблонов для раздела «Геометрия».';
                return;
            }

            var prompt = chFactoryGeneratePromptForSelection(READY_GEOMETRY_CATEGORY, index);
            readyTemplatesState.prompts[index] = prompt;
            container.insertAdjacentHTML('beforeend', chFactoryBuildReadyTemplateCard(items[index], index, prompt));

            index += 1;
            status.textContent = 'Собираю шаблоны геометрии: ' + index + ' из ' + items.length + '.';
            setTimeout(renderNext, 0);
        }

        renderNext();
    }

    function chFactoryBuildReadyImportObject(page) {
        return {
            title: page && page.title ? page.title : '',
            h1: page && page.h1 ? page.h1 : '',
            meta_desc: page && page.meta_desc ? page.meta_desc : '',
            calculator_payload: page && page.calculator_payload ? page.calculator_payload : {},
            seo_payload: page && page.seo_payload ? page.seo_payload : {}
        };
    }

    function chFactoryBuildReadyTemplateCard(entry, index) {
        var page = entry && entry.page ? entry.page : {};
        var freq = Number((page && page.freq) || (entry && entry.item && entry.item.freq) || 0).toLocaleString('ru-RU');
        var safeName = chFactoryEscapeHtml((page && page.name) || (entry && entry.item && entry.item.n) || '');
        var safeCategory = chFactoryEscapeHtml((entry && entry.categoryLabel) || '');
        var safeQuery = chFactoryEscapeHtml((page && page.query) || (entry && entry.item && entry.item.q) || '');
        var safeStatus = chFactoryEscapeHtml(entry && entry.validationError ? entry.validationError : 'Готово к импорту');
        var safeJson = chFactoryEscapeHtml(JSON.stringify(chFactoryBuildReadyImportObject(page), null, 2));
        var borderColor = entry && entry.validationError ? '#fecaca' : '#bfdbfe';
        var bgColor = entry && entry.validationError ? '#fff7f7' : '#fff';
        var statusColor = entry && entry.validationError ? '#b91c1c' : '#047857';
        var createDisabled = entry && entry.validationError ? ' disabled' : '';

        return '' +
            '<article style="background:' + bgColor + '; border:1px solid ' + borderColor + '; border-radius:14px; padding:18px; box-shadow:0 8px 24px rgba(15,23,42,.04);">' +
                '<div style="display:flex; justify-content:space-between; gap:16px; align-items:flex-start; flex-wrap:wrap;">' +
                    '<div style="min-width:260px; flex:1;">' +
                        '<div style="font-size:18px; font-weight:700; color:#0f172a; margin-bottom:6px;">' + safeName + '</div>' +
                        '<div style="color:#475569; margin-bottom:4px;"><strong>Раздел:</strong> ' + safeCategory + '</div>' +
                        '<div style="color:#475569; margin-bottom:4px;"><strong>Ключ:</strong> ' + safeQuery + '</div>' +
                        '<div style="color:#64748b; margin-bottom:4px;"><strong>Частотность:</strong> ' + freq + '</div>' +
                        '<div style="color:' + statusColor + ';"><strong>Статус:</strong> ' + safeStatus + '</div>' +
                    '</div>' +
                    '<div style="display:flex; gap:10px; flex-wrap:wrap;">' +
                        '<button type="button" class="button button-primary" onclick="chFactoryCreateReadyPage(' + index + ')"' + createDisabled + '>Создать страницу</button>' +
                        '<button type="button" class="button" onclick="chFactoryCopyReadyPageJson(' + index + ')">Скопировать JSON</button>' +
                    '</div>' +
                '</div>' +
                '<details style="margin-top:14px;">' +
                    '<summary style="cursor:pointer; font-weight:600; color:#1d4ed8;">Показать importable JSON</summary>' +
                    '<textarea readonly style="width:100%; height:320px; margin-top:12px; font-size:12px; font-family:monospace; padding:12px; border:1px solid #cbd5e1; border-radius:10px; line-height:1.45; background:#f8fafc; white-space:pre-wrap;">' + safeJson + '</textarea>' +
                '</details>' +
            '</article>';
    }

    function chFactoryCreateReadyPage(index) {
        var entry = readyTemplatesState.pages[index];
        if (!entry) {
            alert('Готовая страница не найдена.');
            return;
        }
        if (entry.validationError) {
            alert(entry.validationError);
            return;
        }

        if (typeof entry.sourceIndex === 'number' && entry.sourceIndex >= 0) {
            chFactorySetSelection(entry.category, entry.sourceIndex);
        }

        chFactorySubmitImportObject(chFactoryBuildReadyImportObject(entry.page), {
            category: entry.category,
            item: entry.item || entry.page.source_item || null
        });
    }

    function chFactoryCopyReadyPageJson(index) {
        var entry = readyTemplatesState.pages[index];
        if (!entry) {
            alert('Готовая страница не найдена.');
            return;
        }

        chFactoryCopyText(JSON.stringify(chFactoryBuildReadyImportObject(entry.page), null, 2));
    }

    function chFactoryRenderReadyTemplates(force) {
        var container = document.getElementById('ch_ready_geometry_templates');
        var status = document.getElementById('ch_ready_geometry_status');
        var sourceItems = chFactoryGetReadySourceItems();
        var readyConfigs = chFactoryGetReadyConfigs();
        var fingerprint = chFactoryGetReadyFingerprint();

        if (!container || !status) return;

        if (!sourceItems.length) {
            readyTemplatesState.pages = [];
            readyTemplatesState.errors = [];
            readyTemplatesState.renderedFingerprint = fingerprint;
            container.innerHTML = '';
            status.textContent = 'В библиотеке готовых шаблонов пока нет импортируемых страниц.';
            chFactoryUpdateReadySummary();
            return;
        }

        if (readyTemplatesState.rendering) return;

        if (!force && readyTemplatesState.renderedFingerprint === fingerprint && readyTemplatesState.pages.length === sourceItems.length) {
            status.textContent = readyTemplatesState.errors.length
                ? 'Список готовых страниц собран, но часть карточек требует исправления.'
                : 'Список готовых страниц актуален и готов к импорту.';
            chFactoryUpdateReadySummary();
            return;
        }

        var missingConfigs = readyConfigs.filter(function(config) {
            return sourceItems.some(function(entry) {
                return entry.category === config.category;
            }) && typeof window[config.builderName] !== 'function';
        });

        if (missingConfigs.length) {
            readyTemplatesState.pages = [];
            readyTemplatesState.errors = missingConfigs.map(function(config) {
                return { validationError: 'Не подключена библиотека ready-страниц для раздела «' + config.categoryLabel + '».' };
            });
            readyTemplatesState.renderedFingerprint = '';
            container.innerHTML = '';
            status.textContent = 'Не удалось загрузить одну или несколько библиотек ready-страниц.';
            chFactoryUpdateReadySummary();
            return;
        }

        readyTemplatesState.rendering = true;
        readyTemplatesState.pages = [];
        readyTemplatesState.errors = [];
        readyTemplatesState.renderedFingerprint = '';
        container.innerHTML = '';
        status.textContent = 'Проверяю готовые importable-страницы...';

        var builtPagesByCategory = {};
        readyConfigs.forEach(function(config) {
            var builder = window[config.builderName];
            builtPagesByCategory[config.category] = typeof builder === 'function' ? builder(data) : [];
        });

        var entries = sourceItems.map(function(sourceEntry) {
            var item = sourceEntry.item || null;
            var builtPages = Array.isArray(builtPagesByCategory[sourceEntry.category]) ? builtPagesByCategory[sourceEntry.category] : [];
            var page = builtPages[sourceEntry.readyIndex] || null;
            var validationError = '';

            if (!page || typeof page !== 'object') {
                validationError = 'Библиотека не вернула готовую страницу для этой позиции.';
            } else if (!page.calculator_payload || typeof page.calculator_payload !== 'object') {
                validationError = 'В готовой странице отсутствует calculator_payload.';
            } else if (!page.seo_payload || typeof page.seo_payload !== 'object') {
                validationError = 'В готовой странице отсутствует seo_payload.';
            }

            if (!validationError) {
                validationError = chFactoryValidateCalculatorPayload(page.calculator_payload, {
                    category: sourceEntry.category,
                    item: item
                });
            }

            if (!validationError && sourceEntry.category === READY_GEOMETRY_CATEGORY) {
                validationError = chFactoryValidateGeometryCalculatorPayload(page.calculator_payload, {
                    category: sourceEntry.category,
                    item: item
                });
            }

            if (!validationError) {
                validationError = chFactoryValidateSeoPayload(page.seo_payload);
            }

            return {
                category: sourceEntry.category,
                categoryLabel: sourceEntry.categoryLabel,
                item: item,
                page: page || {
                    name: item.n,
                    query: item.q,
                    freq: item.freq,
                    title: '',
                    h1: '',
                    meta_desc: '',
                    calculator_payload: {},
                    seo_payload: {}
                },
                sourceIndex: sourceEntry.sourceIndex,
                validationError: validationError
            };
        });

        readyTemplatesState.pages = entries;
        readyTemplatesState.errors = entries.filter(function(entry) {
            return !!entry.validationError;
        });
        readyTemplatesState.renderedFingerprint = fingerprint;
        readyTemplatesState.rendering = false;
        container.innerHTML = entries.map(function(entry, index) {
            return chFactoryBuildReadyTemplateCard(entry, index);
        }).join('');

        if (readyTemplatesState.errors.length) {
            status.textContent = 'Проверено ' + entries.length + ' страниц. Ошибок: ' + readyTemplatesState.errors.length + '.';
        } else {
            status.textContent = 'Готово: проверено ' + entries.length + ' importable-страниц для библиотеки ready-шаблонов.';
        }

        chFactoryUpdateReadySummary();
    }

    function copyPr() { document.getElementById('txt_prompt').select(); document.execCommand('copy'); }

    function chFactoryEscapeRegExp(str) {
        return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function chFactoryNormalizeImportedMarkup(value) {
        if (value === null || value === undefined) return '';
        return String(value)
            .replace(/<\\\/script>/gi, SCRIPT_CLOSE_TAG)
            .replace(/\[http:\/\/www\.w3\.org\/2000\/svg\]\(http:\/\/www\.w3\.org\/2000\/svg\)/gi, 'http://www.w3.org/2000/svg');
    }

    function chFactoryExtractBalancedSlice(source, start) {
        var index = start;
        while (index < source.length && /\s/.test(source.charAt(index))) index++;
        if (index >= source.length) return '';

        var firstChar = source.charAt(index);
        if (firstChar !== '{' && firstChar !== '[') return '';

        var stack = [firstChar];
        var pairs = { '{': '}', '[': ']' };
        var inString = false;
        var escaped = false;

        for (var i = index + 1; i < source.length; i++) {
            var ch = source.charAt(i);

            if (inString) {
                if (escaped) {
                    escaped = false;
                } else if (ch === '\\') {
                    escaped = true;
                } else if (ch === '"') {
                    inString = false;
                }
                continue;
            }

            if (ch === '"') {
                inString = true;
                continue;
            }

            if (ch === '{' || ch === '[') {
                stack.push(ch);
                continue;
            }

            if (ch === '}' || ch === ']') {
                var open = stack.pop();
                if (!open || pairs[open] !== ch) return '';
                if (!stack.length) return source.slice(index, i + 1).trim();
            }
        }

        return '';
    }

    function chFactoryExtractTopLevelSlice(source, key, nextKeys) {
        var keyRe = new RegExp('"' + chFactoryEscapeRegExp(key) + '"\\s*:\\s*', 'i');
        var match = keyRe.exec(source);
        if (!match) return '';

        var start = match.index + match[0].length;
        var balancedSlice = chFactoryExtractBalancedSlice(source, start);
        if (balancedSlice) return balancedSlice;

        if (!nextKeys || !nextKeys.length) {
            return source.slice(start).trim().replace(/,\s*$/, '');
        }

        var nextRe = new RegExp(',\\s*"(' + nextKeys.map(chFactoryEscapeRegExp).join('|') + ')"\\s*:', 'ig');
        nextRe.lastIndex = start;
        var nextMatch = nextRe.exec(source);
        var slice = nextMatch ? source.slice(start, nextMatch.index) : source.slice(start);

        return slice.trim().replace(/,\s*$/, '');
    }

    function chFactoryExtractLooseString(source, key, nextKeys) {
        var keyRe = new RegExp('"' + chFactoryEscapeRegExp(key) + '"\\s*:\\s*"', 'i');
        var match = keyRe.exec(source);
        if (!match) return '';

        var start = match.index + match[0].length;
        if (nextKeys && nextKeys.length) {
            var nextRe = new RegExp('"\\s*,\\s*"(' + nextKeys.map(chFactoryEscapeRegExp).join('|') + ')"\\s*:', 'ig');
            nextRe.lastIndex = start;
            var nextMatch = nextRe.exec(source);
            if (nextMatch) return source.slice(start, nextMatch.index);
        }

        return source.slice(start).replace(/"\s*\}?\s*$/, '').trim();
    }

    function chFactoryTryParseObjectBlock(block) {
        if (!block) return null;

        try {
            return JSON.parse(block);
        } catch (e1) {}

        try {
            return (new Function('return (' + block + ');'))();
        } catch (e2) {}

        return null;
    }

    function chFactoryBuildLooseCalcPayload(source) {
        var calcPayload = {};
        var calcFields = ['svg_mode', 'svg_title', 'svg_hint', 'button_text', 'calc_body', 'formula_html', 'guide_html', 'calc_js'];
        var stopKeys = ['seo_payload', 'title', 'h1', 'meta_desc'];

        for (var i = 0; i < calcFields.length; i++) {
            var field = calcFields[i];
            var nextFields = calcFields.slice(i + 1).concat(stopKeys);
            var rawValue = chFactoryExtractLooseString(source, field, nextFields);
            if (!rawValue) continue;

            calcPayload[field] = field === 'calc_js'
                ? chFactoryNormalizeImportedMarkup(rawValue.replace(/\\n/g, '\n'))
                : chFactoryNormalizeImportedMarkup(rawValue.replace(/\\n/g, ' '));
        }

        return Object.keys(calcPayload).length ? calcPayload : null;
    }

    function chFactoryBuildDefaultSeoPayload(obj) {
        var title = String(obj.h1 || obj.title || 'Описание калькулятора').trim();
        var metaDesc = String(obj.meta_desc || '').trim();
        var baseName = title.replace(/^Калькулятор:\s*/i, '').replace(/\s+\(онлайн\)\s*$/i, '').trim();

        return {
            accordion_summary: 'Подробнее об инструменте',
            h2_title: baseName ? (baseName + ': описание и применение') : title,
            intro_paragraphs: [
                metaDesc || 'Инструмент помогает быстро выполнить расчет по введенным параметрам и получить результат без ручных вычислений.',
                'Введите исходные данные, проверьте единицы измерения и нажмите кнопку расчета, чтобы получить точный результат.'
            ],
            conclusion_title: 'Надеемся, инструмент был полезен!',
            conclusion_text: 'Если ответ выглядит неожиданным, проверьте исходные значения и единицы измерения перед повторным расчетом.'
        };
    }

    function chFactoryCountFilledArrayItems(items, fields) {
        if (!Array.isArray(items)) return 0;
        return items.filter(function(item) {
            if (item === null || item === undefined) return false;
            if (!fields || !fields.length) {
                return String(item).trim() !== '';
            }
            if (typeof item !== 'object') return false;
            return fields.some(function(field) {
                return String(item[field] || '').trim() !== '';
            });
        }).length;
    }

    function chFactoryCountUniqueMatches(source, regex) {
        var text = String(source || '');
        var flags = regex.flags.indexOf('g') === -1 ? (regex.flags + 'g') : regex.flags;
        var rx = new RegExp(regex.source, flags);
        var found = Object.create(null);
        var match;

        while ((match = rx.exec(text)) !== null) {
            var key = '';

            for (var i = match.length - 1; i >= 1; i--) {
                if (match[i]) {
                    key = String(match[i]).toLowerCase();
                    break;
                }
            }

            if (!key) {
                key = String(match[0] || '').toLowerCase();
            }
            if (key) found[key] = true;
        }

        return Object.keys(found).length;
    }

    function chFactoryGetMethodStats(calcBody) {
        var html = String(calcBody || '');
        var selectMatch = html.match(/<select\b[^>]*id=(["'])calcMethod\1[\s\S]*?<\/select>/i);
        var optionCount = selectMatch ? chFactoryCountUniqueMatches(selectMatch[0], /value=(["'])(method\d+)\1/gi) : 0;
        var gridCount = chFactoryCountUniqueMatches(html, /id=(["'])(grid_method\d+)\1/gi);

        return {
            hasCalcMethod: /id=(["'])calcMethod\1/i.test(html),
            optionCount: optionCount,
            gridCount: gridCount,
            methodCount: Math.max(optionCount, gridCount, 1)
        };
    }

    function chFactoryCountFormulaSections(formulaHtml) {
        var html = String(formulaHtml || '');
        var formulaTitleCount = (html.match(/class=(["'])formula-title\1/gi) || []).length;
        if (formulaTitleCount) return formulaTitleCount;

        var h3Count = (html.match(/<h3\b/gi) || []).length;
        if (h3Count) return h3Count;

        return (html.match(/class=(["'])ch-formula-block\1/gi) || []).length;
    }

    function chFactoryValidateGeometryCalculatorPayload(payload, context) {
        var calcBody = String(payload.calc_body || '');
        var formulaHtml = String(payload.formula_html || '');
        var calcJs = String(payload.calc_js || '');
        var methodStats = chFactoryGetMethodStats(calcBody);
        var formulaCount = chFactoryCountFormulaSections(formulaHtml);
        var itemSignature = String((((context || {}).item || {}).n) || '') + ' ' + String((((context || {}).item || {}).q) || '');

        if (methodStats.hasCalcMethod && methodStats.optionCount !== methodStats.gridCount) {
            return 'В геометрическом calculator_payload число option в calcMethod должно совпадать с числом grid_methodN.';
        }

        if (formulaCount < methodStats.methodCount) {
            return 'Во вкладке «Формулы» должно быть не меньше блоков, чем методов расчета в форме.';
        }

        if (methodStats.methodCount > 1) {
            for (var i = 2; i <= methodStats.methodCount; i++) {
                if (calcBody.indexOf('grid_method' + i) === -1) {
                    return 'В calc_body отсутствует grid_method' + i + ' для одного из методов геометрического калькулятора.';
                }
                if (calcJs.indexOf('method' + i) === -1) {
                    return 'В calculator_payload.calc_js нет явной логики для method' + i + '.';
                }
            }
        }

        if ((context || {}).category === 'geometriya' && /трапец/i.test(itemSignature)) {
            var combined = (calcBody + ' ' + formulaHtml + ' ' + calcJs).toLowerCase();

            if (methodStats.methodCount < 3) {
                return 'Для калькулятора трапеции обязательны 3 метода: основания и высота, основания и боковые стороны, средняя линия и высота.';
            }
            if (!/средн.*лини|midline|method3/.test(combined)) {
                return 'Для калькулятора трапеции отсутствует метод по средней линии и высоте.';
            }
            if (!/боков|четыр[её]м\s+сторон|side_c|side_d|inp_c|inp_d/.test(combined)) {
                return 'Для калькулятора трапеции отсутствует метод по основаниям и боковым сторонам.';
            }
            if (!/основан.*высот|height1|inp_h/.test(combined)) {
                return 'Для калькулятора трапеции отсутствует метод по основаниям и высоте.';
            }
        }

        return '';
    }

    function chFactoryValidateCalculatorPayload(payload, context) {
        if (!payload || typeof payload !== 'object') return 'calculator_payload отсутствует или поврежден.';
        if (!String(payload.calc_body || '').trim()) return 'В calculator_payload пустой calc_body.';
        if (!String(payload.formula_html || '').trim()) return 'В calculator_payload пустой formula_html.';

        var hasGuideSteps = Array.isArray(payload.guide_steps) && payload.guide_steps.some(function(step) {
            return step && (String(step.title || '').trim() !== '' || String(step.text || '').trim() !== '');
        });
        if (!String(payload.guide_html || '').trim() && !hasGuideSteps) {
            return 'В calculator_payload пустая инструкция: нужен guide_html или guide_steps.';
        }

        var calcJs = String(payload.calc_js || '').trim();
        if (!/(?:window\.)?calculateResult\s*=\s*function\b|function\s+calculateResult\s*\(/i.test(calcJs)) {
            return 'В calculator_payload.calc_js нет рабочего window.calculateResult.';
        }

        var svgMode = String(payload.svg_mode || 'visible').trim().toLowerCase();
        if (svgMode !== 'hidden' && !/(?:window\.)?updateDrawing\s*=\s*function\b|function\s+updateDrawing\s*\(/i.test(calcJs)) {
            return 'При svg_mode=visible в calculator_payload.calc_js нужен window.updateDrawing.';
        }

        return '';
    }

    function chFactoryValidateSeoPayload(payload) {
        if (!payload || typeof payload !== 'object') return 'seo_payload отсутствует или поврежден.';
        if (chFactoryCountFilledArrayItems(payload.intro_paragraphs) < 2) {
            return 'В seo_payload нужны 2 непустых intro_paragraphs.';
        }
        if (chFactoryCountFilledArrayItems(payload.use_cases, ['title', 'desc']) < 3) {
            return 'В seo_payload нужны 3 непустых use_cases.';
        }
        if (chFactoryCountFilledArrayItems(payload.examples, ['title', 'desc', 'total_value']) < 3) {
            return 'В seo_payload нужны 3 непустых examples.';
        }
        if (chFactoryCountFilledArrayItems(payload.faq, ['q', 'a']) < 5) {
            return 'В seo_payload нужны 5 непустых FAQ.';
        }

        return '';
    }

    function chFactoryBuildLooseImportObject(source) {
        var obj = {};

        var title = chFactoryExtractLooseString(source, 'title', ['h1', 'meta_desc', 'calculator_payload', 'seo_payload']);
        var h1 = chFactoryExtractLooseString(source, 'h1', ['meta_desc', 'calculator_payload', 'seo_payload']);
        var metaDesc = chFactoryExtractLooseString(source, 'meta_desc', ['calculator_payload', 'seo_payload']);

        if (title) obj.title = title.replace(/\\n/g, ' ').trim();
        if (h1) obj.h1 = h1.replace(/\\n/g, ' ').trim();
        if (metaDesc) obj.meta_desc = metaDesc.replace(/\\n/g, ' ').trim();

        var calcPayloadSlice = chFactoryExtractTopLevelSlice(source, 'calculator_payload', ['seo_payload']);
        if (calcPayloadSlice) {
            var calcPayload = chFactoryTryParseObjectBlock(calcPayloadSlice);
            if (!calcPayload || typeof calcPayload !== 'object') {
                calcPayload = chFactoryBuildLooseCalcPayload(calcPayloadSlice) || {};
            }
            if (calcPayload && typeof calcPayload === 'object' && Object.keys(calcPayload).length) {
                obj.calculator_payload = calcPayload;
            }
        }

        if (!obj.calculator_payload || !Object.keys(obj.calculator_payload).length) {
            var looseCalcPayload = chFactoryBuildLooseCalcPayload(source);
            if (looseCalcPayload) obj.calculator_payload = looseCalcPayload;
        }

        var seoPayloadSlice = chFactoryExtractTopLevelSlice(source, 'seo_payload', []);
        if (seoPayloadSlice) {
            var seoPayload = chFactoryTryParseObjectBlock(seoPayloadSlice);
            if (seoPayload && typeof seoPayload === 'object') {
                obj.seo_payload = seoPayload;
            }
        }

        if (!obj.seo_payload || typeof obj.seo_payload !== 'object') {
            obj.seo_payload = chFactoryBuildDefaultSeoPayload(obj);
        }

        return obj;
    }

    function chFactorySubmitImportObject(obj, context) {
        var category = String((context && context.category) || '');
        var item = context && context.item ? context.item : null;

        if (!obj || typeof obj !== 'object') {
            alert('JSON поврежден.');
            return false;
        }
        if (!obj.calculator_payload || typeof obj.calculator_payload !== 'object') {
            alert('В JSON нет calculator_payload.');
            return false;
        }
        if (!obj.seo_payload || typeof obj.seo_payload !== 'object') {
            obj.seo_payload = chFactoryBuildDefaultSeoPayload(obj);
        }

        var calcPayloadError = chFactoryValidateCalculatorPayload(obj.calculator_payload, {
            category: category,
            item: item
        });
        if (calcPayloadError) {
            alert(calcPayloadError);
            return false;
        }

        if (category === 'geometriya') {
            var geometryPayloadError = chFactoryValidateGeometryCalculatorPayload(obj.calculator_payload, {
                category: category,
                item: item
            });
            if (geometryPayloadError) {
                alert(geometryPayloadError);
                return false;
            }
        }

        var seoPayloadError = chFactoryValidateSeoPayload(obj.seo_payload);
        if (seoPayloadError) {
            alert(seoPayloadError);
            return false;
        }

        document.getElementById('f_title').value = obj.title || '';
        document.getElementById('f_h1').value = obj.h1 || '';
        document.getElementById('f_desc').value = obj.meta_desc || '';
        document.getElementById('f_calc_payload').value = '';
        document.getElementById('f_seo_payload').value = '';
        document.getElementById('f_text').value = '';

        var payload = Object.assign({}, obj.calculator_payload);
        ['calc_body', 'formula_html', 'guide_html'].forEach(function(field) {
            if (payload[field]) {
                payload[field] = chFactoryNormalizeImportedMarkup(payload[field]);
            }
        });
        if (payload.calc_js) {
            payload.calc_js = chFactoryNormalizeImportedMarkup(payload.calc_js)
                .replace(/^\s*<script\b[^>]*>/i, '')
                .replace(new RegExp('<' + '\\/script>\\s*$', 'i'), '');
        }

        document.getElementById('f_calc_payload').value = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
        document.getElementById('f_seo_payload').value = btoa(unescape(encodeURIComponent(JSON.stringify(obj.seo_payload))));
        document.getElementById('final_form').submit();
        return true;
    }

    function runImport() {
        var cat = document.getElementById('sel_cat').value;
        var typeIndex = document.getElementById('sel_type').value;
        var currentItem = data[cat] && data[cat][typeIndex] ? data[cat][typeIndex] : null;
        var raw = document.getElementById('txt_import').value.trim();
        if(!raw) { alert("Вставьте ответ от ИИ!"); return; }

        var clean = raw.replace(/^```(json)?/im, '').replace(/```$/im, '').trim();
        var firstBrace = clean.indexOf('{');
        var lastBrace = clean.lastIndexOf('}');
        
        if (firstBrace === -1 || lastBrace === -1) { alert("JSON объект не найден."); return; }
        
        var jsonStr = clean.substring(firstBrace, lastBrace + 1);
        
        // 🚀 Жесткий фикс Markdown до парсинга JSON
        jsonStr = jsonStr.replace(/\[http:\/\/www\.w3\.org\/2000\/svg\]\(http:\/\/www\.w3\.org\/2000\/svg\)/g, "http://www.w3.org/2000/svg");
        
        var submitData = function(obj) {
            if (!obj || typeof obj !== 'object') {
                alert("JSON поврежден.");
                return;
            }
            if (!obj.calculator_payload || typeof obj.calculator_payload !== 'object') {
                alert("В JSON нет calculator_payload.");
                return;
            }
            if (!obj.seo_payload || typeof obj.seo_payload !== 'object') {
                obj.seo_payload = chFactoryBuildDefaultSeoPayload(obj);
            }
            var calcPayloadError = chFactoryValidateCalculatorPayload(obj.calculator_payload, {
                category: cat,
                item: currentItem
            });
            if (calcPayloadError) {
                alert(calcPayloadError);
                return;
            }
            if (cat === 'geometriya') {
                var geometryPayloadError = chFactoryValidateGeometryCalculatorPayload(obj.calculator_payload, {
                    category: cat,
                    item: currentItem
                });
                if (geometryPayloadError) {
                    alert(geometryPayloadError);
                    return;
                }
            }
            var seoPayloadError = chFactoryValidateSeoPayload(obj.seo_payload);
            if (seoPayloadError) {
                alert(seoPayloadError);
                return;
            }
            document.getElementById('f_title').value = obj.title || '';
            document.getElementById('f_h1').value = obj.h1 || '';
            document.getElementById('f_desc').value = obj.meta_desc || '';
            document.getElementById('f_calc_payload').value = '';
            document.getElementById('f_seo_payload').value = '';
            document.getElementById('f_text').value = '';

            var payload = Object.assign({}, obj.calculator_payload);
            ['calc_body', 'formula_html', 'guide_html'].forEach(function(field) {
                if (payload[field]) {
                    payload[field] = chFactoryNormalizeImportedMarkup(payload[field]);
                }
            });
            if (payload.calc_js) {
                payload.calc_js = chFactoryNormalizeImportedMarkup(payload.calc_js)
                    .replace(/^\s*<script\b[^>]*>/i, '')
                    .replace(new RegExp('<' + '\\/script>\\s*$', 'i'), '');
            }
            document.getElementById('f_calc_payload').value = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));

            document.getElementById('f_seo_payload').value = btoa(unescape(encodeURIComponent(JSON.stringify(obj.seo_payload))));
            document.getElementById('final_form').submit();
        };

        try {
            var tempStr = jsonStr.replace(/\\(frac|text|cdot|pi|alpha|beta|gamma|delta|sqrt|sum|int|infty|left|right)/g, '\\\\$1');
            var obj = JSON.parse(tempStr);
            submitData(obj);
        } catch(e1) {
            console.warn("Smart Parser...");
            try {
                var obj = (new Function('return (' + jsonStr + ');'))();
                if (obj && typeof obj === 'object') {
                    submitData(obj);
                    return;
                }
            } catch (eEval) {}
            try {
                var looseObj = chFactoryBuildLooseImportObject(jsonStr);
                if (looseObj.calculator_payload && typeof looseObj.calculator_payload === 'object') {
                    submitData(looseObj);
                    return;
                }
            } catch (eLoose) {}
            alert("Критическая ошибка парсинга.");
        }
    }
