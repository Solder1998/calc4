<?php
/**
 * Plugin Name: CalcHub Prompt Factory
 * Description: Версия 22.35.0. ЖЕСТКАЯ ЗАЩИТА: функции addFraction и removeFraction теперь встроены в ядро, ИИ не сможет сломать размер новых дробей!
 * Version: 22.35.0
 * Author: SEO Specialist
 */

if ( ! defined( 'ABSPATH' ) ) exit;

if (!function_exists('ch_normalize_calc_markup')) {
    function ch_normalize_calc_markup($code) {
        if (!is_string($code) || $code === '') return $code;

        $code = str_replace(array('<\\/script>', '<\/script>'), '</script>', $code);
        $code = str_replace(array("<script>\r\n</script>", "<script>\n</script>"), '', $code);

        return trim($code);
    }
}

if (!function_exists('ch_factory_get_default_prompt_templates')) {
    function ch_factory_get_default_prompt_templates() {
        return array(
            'tpl_system' => "Роль: Senior Frontend Developer + SEO-копирайтер. Тема: \"{name}\". Ключ: \"{query}\".\n\nВерни только валидный JSON без markdown и без вводного текста.\nНе делай раздутый комбайн: только сценарии, реально нужные под intent запроса. Для геометрии это означает полный набор канонических методов для фигуры, если по запросу их несколько.\nНе дублируй один и тот же UI и не обещай функциональность, которой нет в калькуляторе.\nЗапрещено: LaTeX, теги <html>/<body>/<head>, комментарии //, пустые вкладки, декоративные блоки без пользы.\n{custom}",
            'tpl_code' => "ФАБРИКА САМА СОБИРАЕТ СТАНДАРТНЫЙ UI. НЕ ГЕНЕРИРУЙ outer-wrapper, tabs, кнопку, calcResult, svgContainer, общие style/script-обвязки, chOpenTab, chSwitchMode, историю и прочую тему.\n\nВерни только calculator_payload со следующими полями:\n1. svg_mode — visible или hidden.\n2. svg_title — короткий заголовок над SVG, если svg_mode=visible.\n3. svg_hint — короткая подсказка для SVG, если svg_mode=visible.\n4. button_text — подпись кнопки расчета.\n5. calc_body — только внутренний HTML для .calc-wrapper.\n6. formula_html — только внутренний HTML вкладки «Формулы».\n7. guide_html — только внутренний HTML вкладки «Инструкция».\n8. calc_js — только JS без тега <script>, где объявлены window.calculateResult и, если нужен чертеж, window.updateDrawing.\n\nОбщие правила:\n- calc_body не должен содержать .custom-calculator-holder, .ch-tabs-container, .calc-btn-group, #calcResult, #svgContainer и внешнюю .calc-wrapper.\n- В calc_body используй канонические классы темы: .calc-grid, .calc-group, .calc-row, .calc-input, .calc-select, а для методов — только .ch-mode-grid с id вида grid_method1.\n- Запрещены самодельные классы вместо темы: .ch-input-group, .ch-mode-item, .ch-mode-target, .ch-res-main, .ch-res-table, .ch-formula-card.\n- formula_html строй через .ch-formula-block, при необходимости .formula-header/.formula-legend/.formula-body.\n- В каждой формуле цвет переменной или токена внутри .formula-body должен строго совпадать с цветом ее маркера в .formula-legend: blue -> var(--primary), purple/rose -> var(--rose), green/teal -> var(--teal), orange/amber -> var(--amber).\n- guide_html строй только через .ch-step-card с внутренними .step-num и .step-text, либо через guide_steps. Внутри .step-text сначала ставь короткий заголовок в <strong>, а ниже один связный абзац в <p>. Не разрывай одно предложение вставкой <strong> посередине.\n- formula_html и guide_html не должны быть пустыми.\n- Методы в calc_body, блоки в formula_html, шаги в guide_html/guide_steps, примеры в seo_payload и логика в calc_js должны описывать один и тот же полный набор сценариев без расхождений.\n- Для геометрии, если у фигуры есть несколько общеупотребимых независимых способов расчета по запросу, включай их ВСЕ. Не урезай канонический набор до 1-2 случайных формул.\n- Все формулы и расчеты в calc_js должны быть математически корректными и строго соответствовать formula_html после перевода единиц.\n- Если svg не нужен, ставь svg_mode='hidden' и не рисуй декоративный чертеж.\n- Если svg нужен, обновляй #svgContainer только через window.updateDrawing().\n- Если есть методы, создавай только calcMethod и .ch-mode-grid внутри calc_body. value у каждого option должен точно совпадать с суффиксом id сетки: method1 -> grid_method1, method2 -> grid_method2 и т.д.\n- Не переопределяй theme/runtime helpers, кроме window.calculateResult и window.updateDrawing.\n- Для чтения чисел используй готовый window.chGetCalcValue(id).\n- Не вставляй в calc_body декоративные <span class=\"dot ...\"></span> внутри label: тема сама рисует цветные маркеры.\n- Не добавляй в результат отдельные кнопки «Копировать результаты» или «Копировать таблицу».\n- Результат выводи через window.chFormatRes(...) и .calc-result-table, а не через собственные классы результата.\n- window.chFormatRes(...) возвращает HTML-строку результата: всегда вставляй её в #calcResult через innerHTML или insertAdjacentHTML и не вызывай chFormatRes «впустую».\n- Не выводи в результате уже известные пользователю входные переменные: показывай главный ответ и только полезные вычисленные значения.\n- Не делай generic-таблицу вида «Параметр | Значение», если она просто перечисляет вторичные производные величины вроде диагонали, когда пользователь ищет площадь. Главный ответ обязан быть первым и доминирующим.\n- В каждом числовом результате обязательно дописывай единицу измерения, если она существует по смыслу задачи.\n- Если значение вставляется внутрь <td> или <th>, выводи туда только само значение, без вложенного .calc-res-row и без inline-кнопки копирования.\n- SVG-подписи должны быть читаемыми и не должны налезать друг на друга.\n- Не используй комментарии // и не оборачивай JS в <script>.\n\n{category_rules}\n\n{options}",
            'tpl_text' => "ФАБРИКА САМА СОБИРАЕТ SEO-HTML. НЕ ГЕНЕРИРУЙ готовый SEO-блок, <details>, auto-toc, features-grid, use-cases-grid, examples-grid, faq-item и seo-conclusion.\n\nВерни только seo_payload со следующими полями:\n1. accordion_summary — текст summary у accordion.\n2. h2_title — главный H2 внутри SEO-блока.\n3. intro_paragraphs — массив из 2 вводных абзацев.\n4. features.left_title, features.left_items, features.right_title, features.right_items.\n5. use_cases_title и use_cases — массив из 3 карточек {icon, title, desc}.\n6. examples_title и examples — массив из 3 карточек {topic, title, rows, total_label, total_value, desc}. rows — массив строк {label, value}.\n7. faq_title и faq — массив из 5 элементов {q, a}.\n8. conclusion_title и conclusion_text.\n\nОбщие правила:\n- Не генерируй HTML-обвязку SEO-блока, только данные payload.\n- Не добавляй auto-toc: тема сама строит его по заголовкам.\n- Все тексты должны строго соответствовать реальному функционалу калькулятора.\n- Без href=\"#\", без таблиц, без пустых секций и без обещаний несуществующего функционала.",
            'tpl_options' => "SVG и единицы:\n- Если есть SVG, используй xmlns=\"http://www.w3.org/2000/svg\" и масштабируй фигуру по базовым единицам.\n- Подписи на SVG: «буква = значение единица», без хвостов .0 и без наложения текста друг на друга.\n- Если есть единицы результата, calc_body сам должен содержать соответствующий UI выбора и расчета.\n- Авторасчет результата при загрузке запрещен: допустим только начальный вызов updateDrawing()."
        );
    }
}

if (!function_exists('ch_factory_strip_script_wrapper')) {
    function ch_factory_strip_script_wrapper($js) {
        if (!is_string($js) || $js === '') return '';

        $js = trim(ch_normalize_calc_markup($js));
        $js = preg_replace('/^\s*<script\b[^>]*>/i', '', $js);
        $js = preg_replace('/<\/script>\s*$/i', '', $js);

        return trim($js);
    }
}

if (!function_exists('ch_factory_normalize_calc_js')) {
    function ch_factory_normalize_calc_js($js) {
        if (!is_string($js) || $js === '') return '';

        $js = ch_factory_strip_script_wrapper($js);

        $length_fallback = '{ mm: 0.001, cm: 0.01, dm: 0.1, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 }';
        $area_fallback = '{ mm2: 0.000001, cm2: 0.0001, dm2: 0.01, m2: 1, km2: 1000000, in2: 0.00064516, ft2: 0.09290304, yd2: 0.83612736, mi2: 2589988.110336 }';

        $js = preg_replace(
            '/window\.chLengthUnitFactors\s*\|\|\s*\{\s*mm\s*:\s*1\s*,\s*cm\s*:\s*10\s*,\s*dm\s*:\s*100\s*,\s*m\s*:\s*1000\s*,\s*km\s*:\s*1000000\s*,\s*in\s*:\s*25\.4\s*,\s*ft\s*:\s*304\.8\s*,\s*yd\s*:\s*914\.4\s*,\s*mi\s*:\s*1609344\s*\}/is',
            'window.chLengthUnitFactors || ' . $length_fallback,
            $js
        );

        $js = preg_replace(
            '/\b(const|let|var)\s+areaFactors\s*=\s*\{\s*mm2\s*:\s*1\s*,\s*cm2\s*:\s*100\s*,\s*dm2\s*:\s*10000\s*,\s*m2\s*:\s*1000000\s*,\s*km2\s*:\s*1e12\s*,\s*in2\s*:\s*645\.16\s*,\s*ft2\s*:\s*92903\.04\s*,\s*yd2\s*:\s*836127\.36\s*,\s*mi2\s*:\s*2589988110336\s*\}\s*;/is',
            '$1 areaFactors = window.chAreaUnitFactors || ' . $area_fallback . ';',
            $js
        );

        $trim_num_helper = <<<'JS'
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
JS;

$label_helpers = <<<'JS'
function normalizeSvgLabel(value){
 return String(value===null||value===undefined?'':value).toLowerCase().split(' ').join('');
}
function isLabelForToken(value,token){
 return normalizeSvgLabel(value).indexOf(String(token||'').toLowerCase()+'=')===0;
}
function isContourLabel(value){
 return isLabelForToken(value,'l')||isLabelForToken(value,'p');
}
JS;

        $js = preg_replace('/function\s+trimNum\s*\([^)]*\)\s*\{.*?\r?\n\}/s', $trim_num_helper, $js, 1);

        if (strpos($js, 'function isLabelForToken(') === false) {
            if (strpos($js, 'function setMessage(') !== false) {
                $js = str_replace('function setMessage(', $label_helpers . "\nfunction setMessage(", $js);
            } else {
                $js = $label_helpers . "\n" . $js;
            }
        }

        $js = str_replace(
            array(
                'var normalizedLabel=String(mainLabel).toLowerCase();',
                'var isDiameterLabel=/^d\\s*=/.test(normalizedLabel);',
                'var isDiameterLabel=/^ds*=/.test(normalizedLabel);',
                'var isCircumferenceLabel=/^l\\s*=/.test(normalizedLabel);',
                'var isCircumferenceLabel=/^ls*=/.test(normalizedLabel);',
                'var isRadiusLabel=/^r\\s*=/.test(String(mainLabel));',
                'var isRadiusLabel=/^rs*=/.test(String(mainLabel));',
                'var isHeightLabel=/^h\\s*=/.test(String(secondaryLabel));',
                'var isHeightLabel=/^hs*=/.test(String(secondaryLabel));'
            ),
            array(
                'var normalizedLabel=normalizeSvgLabel(mainLabel);',
                'var isDiameterLabel=isLabelForToken(mainLabel,\'d\');',
                'var isDiameterLabel=isLabelForToken(mainLabel,\'d\');',
                'var isCircumferenceLabel=isLabelForToken(mainLabel,\'l\');',
                'var isCircumferenceLabel=isLabelForToken(mainLabel,\'l\');',
                'var isRadiusLabel=isLabelForToken(mainLabel,\'r\');',
                'var isRadiusLabel=isLabelForToken(mainLabel,\'r\');',
                'var isHeightLabel=isLabelForToken(secondaryLabel,\'h\');',
                'var isHeightLabel=isLabelForToken(secondaryLabel,\'h\');'
            ),
            $js
        );

        $js = str_replace(
            'overlay=\'<circle cx="\'+cx+\'" cy="\'+cy+\'" r="\'+radiusPx+\'" fill="none" stroke="\'+accentColor+\'" stroke-width="2.5" stroke-dasharray="8 6"></circle>\';',
            'overlay=\'<circle cx="\'+cx+\'" cy="\'+cy+\'" r="\'+(radiusPx+5)+\'" fill="none" stroke="\'+accentColor+\'" stroke-width="3" stroke-dasharray="10 7" stroke-linecap="round"></circle>\';',
            $js
        );

        return trim($js);
    }
}

if (!function_exists('ch_factory_normalize_graph_title')) {
    function ch_factory_normalize_graph_title($title) {
        $title = trim((string) $title);

        if ($title === '') return 'Визуализация расчета';
        if (!preg_match('/(черт[её]ж|график|визуализац)/iu', $title)) {
            $title = 'Визуализация: ' . $title;
        }

        return $title;
    }
}

if (!function_exists('ch_factory_build_svg_header')) {
    function ch_factory_build_svg_header($title, $hint) {
        $title = ch_factory_normalize_graph_title($title);
        $hint = trim((string) $hint);

        if ($hint === '') $hint = 'Обновляется при вводе данных';

        return '<details class="ch-calc-graph-disclosure"><summary class="ch-calc-graph-summary">'
            . esc_html($title)
            . '</summary><div class="ch-calc-graph-body"><div class="ch-calc-graph-hint">'
            . esc_html($hint)
            . '</div><div class="calc-svg-box" id="svgContainer"></div></div></details>';
    }
}

if (!function_exists('ch_factory_build_guide_steps_html')) {
    function ch_factory_build_guide_steps_html($steps) {
        if (!is_array($steps) || empty($steps)) return '';

        $html = '';
        $step_num = 1;
        foreach ($steps as $step) {
            if (!is_array($step)) continue;

            $title = trim((string) ($step['title'] ?? ''));
            $text = trim(wp_kses_post((string) ($step['text'] ?? '')));
            if ($title === '' && $text === '') continue;

            $html .= '<div class="ch-step-card"><div class="step-num">' . $step_num . '</div><div class="step-text">';
            if ($title !== '') $html .= '<strong>' . esc_html($title) . '</strong>';
            if ($text !== '') $html .= '<p>' . $text . '</p>';
            $html .= '</div></div>';
            $step_num++;
        }

        return $html;
    }
}

if (!function_exists('ch_factory_normalize_formula_html')) {
    function ch_factory_normalize_formula_html($html) {
        $html = trim((string) $html);
        if ($html === '') return '';

        return preg_replace('/<h3\b[^>]*>(.*?)<\/h3>/is', '<div class="formula-title">$1</div>', $html);
    }
}

if (!function_exists('ch_factory_build_calculator_from_payload')) {
    function ch_factory_build_calculator_from_payload($payload) {
        if (!is_array($payload)) return '';
        if (function_exists('ch_factory_normalize_imported_payload')) {
            $payload = ch_factory_normalize_imported_payload($payload);
        }

        $calc_body = trim((string) ($payload['calc_body'] ?? ''));
        if ($calc_body === '') return '';

        $formula_html = ch_factory_normalize_formula_html((string) ($payload['formula_html'] ?? ''));
        $guide_steps = is_array($payload['guide_steps'] ?? null) ? $payload['guide_steps'] : array();
        $guide_html = !empty($guide_steps)
            ? ch_factory_build_guide_steps_html($guide_steps)
            : trim((string) ($payload['guide_html'] ?? ''));
        $calc_js = ch_factory_strip_script_wrapper((string) ($payload['calc_js'] ?? ''));
        $button_text = trim((string) ($payload['button_text'] ?? ''));
        $svg_mode = strtolower(trim((string) ($payload['svg_mode'] ?? 'visible')));
        $svg_title = (string) ($payload['svg_title'] ?? '');
        $svg_hint = (string) ($payload['svg_hint'] ?? '');
        $tabs_uid = function_exists('wp_unique_id') ? wp_unique_id('ch-calc-tabs-') : uniqid('ch-calc-tabs-');
        $calc_tab_id = $tabs_uid . '-calc';
        $formula_tab_id = $tabs_uid . '-formula';
        $guide_tab_id = $tabs_uid . '-guide';
        $calc_btn_id = $tabs_uid . '-btn-calc';
        $formula_btn_id = $tabs_uid . '-btn-formula';
        $guide_btn_id = $tabs_uid . '-btn-guide';

        if ($button_text === '') $button_text = 'Рассчитать';
        if ($svg_mode !== 'hidden') $svg_mode = 'visible';

        $svg_block = '';
        if ($svg_mode === 'visible') {
            $svg_block = ch_factory_build_svg_header($svg_title, $svg_hint);
        }

        $script_block = $calc_js !== '' ? "<script>\n" . $calc_js . "\n</script>" : '';

        return '<div class="custom-calculator-holder"><div class="ch-tabs-container"><div class="ch-tabs-nav" role="tablist"><button class="ch-tab-btn active" data-tab="' . esc_attr($calc_tab_id) . '" onclick="chOpenTab(event, \'' . esc_attr($calc_tab_id) . '\')" id="' . esc_attr($calc_btn_id) . '" role="tab" aria-controls="' . esc_attr($calc_tab_id) . '" aria-selected="true" tabindex="0">Калькулятор</button><button class="ch-tab-btn" data-tab="' . esc_attr($formula_tab_id) . '" onclick="chOpenTab(event, \'' . esc_attr($formula_tab_id) . '\')" id="' . esc_attr($formula_btn_id) . '" role="tab" aria-controls="' . esc_attr($formula_tab_id) . '" aria-selected="false" tabindex="-1">Формулы</button><button class="ch-tab-btn" data-tab="' . esc_attr($guide_tab_id) . '" onclick="chOpenTab(event, \'' . esc_attr($guide_tab_id) . '\')" id="' . esc_attr($guide_btn_id) . '" role="tab" aria-controls="' . esc_attr($guide_tab_id) . '" aria-selected="false" tabindex="-1">Инструкция</button></div><div id="' . esc_attr($calc_tab_id) . '" class="ch-tab-content active" style="display: block;" role="tabpanel" aria-labelledby="' . esc_attr($calc_btn_id) . '">'
            . $svg_block
            . '<div class="calc-wrapper">' . $calc_body . '</div><div class="calc-btn-group"><button type="button" class="calc-btn calc-btn-primary" onclick="window.calculateResult()">' . esc_html($button_text) . '</button></div><div id="calcResult" class="calc-result"></div></div><div id="' . esc_attr($formula_tab_id) . '" class="ch-tab-content" style="display: none;" role="tabpanel" aria-labelledby="' . esc_attr($formula_btn_id) . '" hidden="hidden">'
            . $formula_html
            . '</div><div id="' . esc_attr($guide_tab_id) . '" class="ch-tab-content" style="display: none;" role="tabpanel" aria-labelledby="' . esc_attr($guide_btn_id) . '" hidden="hidden">'
            . $guide_html
            . '</div></div></div>'
            . $script_block;
    }
}

if (!function_exists('ch_factory_build_seo_article_from_payload')) {
    function ch_factory_build_seo_article_from_payload($payload) {
        if (!is_array($payload)) return '';

        $summary = trim((string) ($payload['accordion_summary'] ?? ''));
        $h2_title = trim((string) ($payload['h2_title'] ?? ''));
        $features = is_array($payload['features'] ?? null) ? $payload['features'] : array();
        $intro_paragraphs = is_array($payload['intro_paragraphs'] ?? null) ? $payload['intro_paragraphs'] : array();
        $use_cases = is_array($payload['use_cases'] ?? null) ? $payload['use_cases'] : array();
        $examples = is_array($payload['examples'] ?? null) ? $payload['examples'] : array();
        $faq = is_array($payload['faq'] ?? null) ? $payload['faq'] : array();

        if ($summary === '') $summary = 'Подробнее об инструменте';

        $html = '<p>[insert_calc]</p><details class="seo-text-accordion" open><summary>' . esc_html($summary) . '</summary><div class="accordion-content">';

        if ($h2_title !== '') {
            $html .= '<h2>' . esc_html($h2_title) . '</h2>';
        }

        foreach (array_slice($intro_paragraphs, 0, 2) as $paragraph) {
            $paragraph = trim(wp_kses_post((string) $paragraph));
            if ($paragraph !== '') {
                $html .= '<p>' . $paragraph . '</p>';
            }
        }

        $left_title = trim((string) ($features['left_title'] ?? ''));
        $right_title = trim((string) ($features['right_title'] ?? ''));
        $left_items = is_array($features['left_items'] ?? null) ? $features['left_items'] : array();
        $right_items = is_array($features['right_items'] ?? null) ? $features['right_items'] : array();
        if ($left_title !== '' || $right_title !== '' || !empty($left_items) || !empty($right_items)) {
            $html .= '<div class="features-grid">';
            $html .= '<div class="feature-col pros"><div class="feature-col-title">' . esc_html($left_title !== '' ? $left_title : 'Возможности') . '</div><ul class="feature-list">';
            foreach ($left_items as $item) {
                $item = trim(wp_kses_post((string) $item));
                if ($item !== '') $html .= '<li>' . $item . '</li>';
            }
            $html .= '</ul></div>';
            $html .= '<div class="feature-col stars"><div class="feature-col-title">' . esc_html($right_title !== '' ? $right_title : 'Преимущества') . '</div><ul class="feature-list">';
            foreach ($right_items as $item) {
                $item = trim(wp_kses_post((string) $item));
                if ($item !== '') $html .= '<li>' . $item . '</li>';
            }
            $html .= '</ul></div></div>';
        }

        $use_cases_title = trim((string) ($payload['use_cases_title'] ?? ''));
        if ($use_cases_title !== '' || !empty($use_cases)) {
            $html .= '<section><h3>' . esc_html($use_cases_title !== '' ? $use_cases_title : 'Сферы применения') . '</h3><div class="use-cases-grid">';
            foreach ($use_cases as $card) {
                if (!is_array($card)) continue;
                $icon = trim((string) ($card['icon'] ?? ''));
                $title = trim((string) ($card['title'] ?? ''));
                $desc = trim(wp_kses_post((string) ($card['desc'] ?? '')));
                if ($title === '' && $desc === '') continue;
                $html .= '<div class="use-case-card">';
                if ($icon !== '') $html .= '<span class="use-case-icon">' . esc_html($icon) . '</span>';
                if ($title !== '') $html .= '<div class="use-case-title">' . esc_html($title) . '</div>';
                if ($desc !== '') $html .= '<p class="use-case-desc">' . $desc . '</p>';
                $html .= '</div>';
            }
            $html .= '</div></section>';
        }

        $examples_title = trim((string) ($payload['examples_title'] ?? ''));
        if ($examples_title !== '' || !empty($examples)) {
            $html .= '<section><h3>' . esc_html($examples_title !== '' ? $examples_title : 'Примеры расчетов') . '</h3><div class="examples-grid">';
            foreach ($examples as $card) {
                if (!is_array($card)) continue;
                $topic = trim((string) ($card['topic'] ?? ''));
                $title = trim((string) ($card['title'] ?? ''));
                $rows = is_array($card['rows'] ?? null) ? $card['rows'] : array();
                $total_label = trim((string) ($card['total_label'] ?? ''));
                $total_value = trim((string) ($card['total_value'] ?? ''));
                $desc = trim(wp_kses_post((string) ($card['desc'] ?? '')));
                if ($topic === '' && $title === '' && empty($rows) && $total_label === '' && $total_value === '' && $desc === '') continue;

                $html .= '<div class="ch-example-card">';
                if ($topic !== '') $html .= '<div class="example-topic">' . esc_html($topic) . '</div>';
                if ($title !== '') $html .= '<div class="example-title">' . esc_html($title) . '</div>';
                foreach ($rows as $row) {
                    if (!is_array($row)) continue;
                    $label = trim((string) ($row['label'] ?? ''));
                    $value = trim((string) ($row['value'] ?? ''));
                    if ($label === '' && $value === '') continue;
                    $html .= '<div class="example-row"><span>' . esc_html($label) . '</span><span>' . esc_html($value) . '</span></div>';
                }
                if ($total_label !== '' || $total_value !== '') {
                    $html .= '<div class="example-total"><span>' . esc_html($total_label) . '</span><span>' . esc_html($total_value) . '</span></div>';
                }
                if ($desc !== '') $html .= '<p class="example-desc">' . $desc . '</p>';
                $html .= '</div>';
            }
            $html .= '</div></section>';
        }

        $faq_title = trim((string) ($payload['faq_title'] ?? ''));
        if ($faq_title !== '' || !empty($faq)) {
            $html .= '<section><h3>' . esc_html($faq_title !== '' ? $faq_title : 'Частые вопросы') . '</h3>';
            foreach ($faq as $item) {
                if (!is_array($item)) continue;
                $question = trim((string) ($item['q'] ?? ''));
                $answer = trim(wp_kses_post((string) ($item['a'] ?? '')));
                if ($question === '' && $answer === '') continue;
                $html .= '<div class="faq-item">';
                if ($question !== '') $html .= '<div class="faq-item-summary">' . esc_html($question) . '</div>';
                if ($answer !== '') $html .= '<div class="faq-content">' . $answer . '</div>';
                $html .= '</div>';
            }
            $html .= '</section>';
        }

        $conclusion_title = trim((string) ($payload['conclusion_title'] ?? ''));
        $conclusion_text = trim(wp_kses_post((string) ($payload['conclusion_text'] ?? '')));
        if ($conclusion_title !== '' || $conclusion_text !== '') {
            $html .= '<div class="seo-conclusion">';
            if ($conclusion_title !== '') $html .= '<strong>' . esc_html($conclusion_title) . '</strong>';
            if ($conclusion_text !== '') $html .= ($conclusion_title !== '' ? ' ' : '') . $conclusion_text;
            $html .= '</div>';
        }

        $html .= '</div></details>';

        return $html;
    }
}


if (!function_exists('ch_factory_normalize_imported_payload')) {
    function ch_factory_normalize_imported_payload($payload) {
        if (!is_array($payload)) return array();

        $normalized = $payload;
        foreach (array('calc_body', 'formula_html', 'guide_html') as $field) {
            if (!isset($normalized[$field])) continue;

            $normalized[$field] = ch_normalize_calc_markup((string) $normalized[$field]);
            $normalized[$field] = str_replace(
                array('window.addFraction()', 'window.removeFraction()'),
                array('window.chSysAddFraction()', 'window.chSysRemoveFraction()'),
                $normalized[$field]
            );
            $normalized[$field] = preg_replace('/xmlns=[\'"]\[(.*?)\]\((.*?)\)[\'"]/i', 'xmlns="$2"', $normalized[$field]);
        }

        if (isset($normalized['calc_js'])) {
            $normalized['calc_js'] = ch_factory_normalize_calc_js((string) $normalized['calc_js']);
            $normalized['calc_js'] = preg_replace('/window\.addFraction\s*=\s*function\(\)\s*\{.*?\};/is', '', $normalized['calc_js']);
            $normalized['calc_js'] = preg_replace('/window\.removeFraction\s*=\s*function\(\)\s*\{.*?\};/is', '', $normalized['calc_js']);
        }

        return $normalized;
    }
}

add_action('admin_init', 'ch_handle_final_import');
if (!function_exists('ch_handle_final_import')) {
function ch_handle_final_import() {
    if (!isset($_POST['action']) || $_POST['action'] !== 'ch_final_import_action') return;

    check_admin_referer('ch_magic_factory_nonce');

    $title = sanitize_text_field(wp_unslash($_POST['f_title']));
    $h1    = sanitize_text_field(wp_unslash($_POST['f_h1']));
    $desc  = sanitize_textarea_field(wp_unslash($_POST['f_desc']));
    $text  = wp_unslash($_POST['f_text']);

    $payload = null;
    $seo_payload = null;
    if (!empty($_POST['f_calc_payload'])) {
        $payload_raw = base64_decode(wp_unslash($_POST['f_calc_payload']));
        $payload = json_decode($payload_raw, true);
    }
    if (!empty($_POST['f_seo_payload'])) {
        $seo_payload_raw = base64_decode(wp_unslash($_POST['f_seo_payload']));
        $seo_payload = json_decode($seo_payload_raw, true);
    }

    if (!is_array($payload) || empty($payload['calc_body'])) return;

    $payload = ch_factory_normalize_imported_payload($payload);
    $rendered_calc = ch_factory_build_calculator_from_payload($payload);
    if (!is_string($rendered_calc) || $rendered_calc === '') return;

    if (is_array($seo_payload)) {
        $built_text = ch_factory_build_seo_article_from_payload($seo_payload);
        if ($built_text !== '') $text = $built_text;
    }

    if (strpos($text, '[insert_calc]') === false) {
        $text = "<p>[insert_calc]</p>\n\n" . $text;
    }

    $post_id = wp_insert_post(array(
        'post_title'   => $title ? $title : 'Новый калькулятор',
        'post_content' => wp_slash($text),
        'post_status'  => 'draft',
        'post_type'    => 'calculator',
    ));

    if (!is_wp_error($post_id)) {
        update_post_meta($post_id, '_calc_payload_data', $payload);
        update_post_meta($post_id, '_calc_rendered_markup', $rendered_calc);
        delete_post_meta($post_id, '_calc_code_data');
        update_post_meta($post_id, '_calc_seo_data', wp_slash(array(
            'h1' => $h1,
            'title' => $title,
            'desc' => $desc,
            'noindex' => 'no'
        )));

        wp_redirect(admin_url('post.php?post=' . $post_id . '&action=edit'));
        exit;
    }
}
}
add_action('admin_menu', function() {
    add_menu_page('Фабрика Промптов', 'Фабрика Промптов', 'manage_options', 'ch-prompt-factory', 'ch_render_factory_page', 'dashicons-admin-generic', 20);
});

function ch_render_factory_page() {
    $json_file = plugin_dir_path(__FILE__) . 'ch-data.json';
    $json_data = file_exists($json_file) ? file_get_contents($json_file) : '{}';
    $json_data_decoded = json_decode($json_data, true);
    $json_data_for_js = is_array($json_data_decoded)
        ? wp_json_encode($json_data_decoded, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT)
        : '{}';

    $tpl_data_for_js = wp_json_encode(
        ch_factory_get_default_prompt_templates(),
        JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
    );
    ?>
    <div class="wrap" style="max-width: 1500px;">
        <h1 style="margin-bottom: 20px;">🚀 Магическая SEO-Фабрика Калькуляторов v22.35.0</h1>

        <div style="display:flex; gap:10px; margin-bottom:20px;">
            <button type="button" class="button button-primary" id="ch_factory_tab_btn_factory" data-admin-tab-btn="factory" onclick="window.chFactorySwitchAdminTab('factory')">Фабрика промптов</button>
            <button type="button" class="button" id="ch_factory_tab_btn_ready" data-admin-tab-btn="ready" onclick="window.chFactorySwitchAdminTab('ready')">Готовые шаблоны калькуляторов</button>
        </div>

        <div id="ch_factory_admin_tab_factory" data-admin-tab-panel="factory">
        <div style="display: flex; gap: 20px;">
            <div style="flex: 1.2; background:#fff; padding:25px; border:1px solid #ccd0d4; border-radius:8px; box-shadow: 0 1px 3px rgba(0,0,0,.04);">
                <h2 style="margin-top:0; border-bottom:1px solid #eee; padding-bottom:10px;">1. Настройка задания</h2>
                
                <select id="sel_cat" style="width:100%; margin-bottom:10px; padding: 6px; font-weight: bold;" onchange="updateList()">
                    <option value="finansy">💰 Финансы (Ипотека, Кредиты, Налоги...)</option>
                    <option value="matematika">🧮 Математика (Алгебра, Дроби...)</option>
                    <option value="zdorove">❤️ Здоровье (ИМТ, Калории, Медицина...)</option>
                    <option value="data_vremya">📅 Дата и Время</option>
                    <option value="avto">🚗 Авто (Шины, Расход...)</option>
                    <option value="povsednevnye">☕ Повседневные (Учеба, Хобби)</option>
                    <option value="geometriya">📐 Геометрия (Площадь, Объём...)</option>
                    <option value="stroitelstvo">🏗️ Строительство (Ремонт, Материалы...)</option>
                    <option value="elektrika">⚡ Электрика</option>
                    <option value="perevod">🔄 Перевод единиц</option>
                    <option value="dostavka">📦 Доставка</option>
                </select>
                <select id="sel_type" style="width:100%; margin-bottom:15px; padding: 6px;" onchange="updateInfo()"></select>
                
                <div id="seo_stats_box" style="background: #f0f6fb; border-left: 4px solid #2563eb; padding: 12px; margin-bottom: 20px; border-radius: 4px;">
                    <div style="font-size: 14px;">Ключ:<br><b id="seo_key" style="color: #2563eb;">-</b></div>
                    <div style="font-size: 14px; margin-top: 5px;">Частотность: <b id="seo_freq">-</b></div>
                </div>

                <div style="background:#f8fafc; padding:15px; border-radius:8px; margin-bottom:20px; border:1px solid #cbd5e1;">
                    <h3 style="margin-top:0; color:#334155;">⚙️ Менеджер Шаблонов</h3>
                    
                    <div style="background:#e2e8f0; padding:12px; border-radius:6px; margin-bottom:15px;">
                        <div style="display:flex; gap:10px; margin-bottom:10px;">
                            <select id="tpl_profile_select" style="flex:1; padding: 5px;" onchange="loadProfile()">
                                <option value="">-- Базовый шаблон v22.35 --</option>
                            </select>
                            <button type="button" class="button" style="color:#dc2626; border-color:#dc2626;" onclick="deleteProfile()">Удалить</button>
                        </div>
                        <div style="display:flex; gap:10px;">
                            <input type="text" id="tpl_profile_name" placeholder="Имя шаблона..." style="flex:1; padding: 5px;">
                            <button type="button" class="button button-primary" onclick="saveProfile()">💾 Сохранить</button>
                        </div>
                    </div>

                    <label style="font-size:13px; font-weight:bold; color:#64748b; display:block; margin-bottom:5px;">Главный системный промпт (Правила ИИ):</label>
                    <textarea id="tpl_system" rows="20" style="width:100%; margin-bottom:15px; font-size:13px; font-family:monospace; padding:10px;"></textarea>

                    <label style="font-size:13px; font-weight:bold; color:#64748b; display:block; margin-bottom:5px;">Calculator Payload (Правила UI и логики):</label>
                    <textarea id="tpl_code" rows="22" style="width:100%; margin-bottom:15px; font-size:13px; font-family:monospace; padding:10px;"></textarea>

                    <label style="font-size:13px; font-weight:bold; color:#64748b; display:block; margin-bottom:5px;">SEO Payload (Правила контента):</label>
                    <textarea id="tpl_text" rows="24" style="width:100%; margin-bottom:15px; font-size:13px; font-family:monospace; padding:10px; white-space: pre-wrap;"></textarea>

                    <div style="background:#fff; padding:12px; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:15px;">
                        <label style="font-size:13px; font-weight:bold; color:#0f172a; display:block; margin-bottom:8px;">Доп. инструкции (SVG, Единицы, Округление):</label>
                        <textarea id="tpl_options" rows="24" style="width:100%; font-size:12px; font-family:monospace; padding:8px;"></textarea>
                    </div>
                    
                    <button type="button" class="button" style="width:100%; padding:8px; font-weight:bold; color:#059669; border-color:#059669;" onclick="resetTpl()">🔄 Сбросить на стандартные шаблоны (ОБЯЗАТЕЛЬНО)</button>
                </div>

                <div style="background:#f9f9f9; padding:15px; border-radius:6px; margin-bottom:20px; font-size:14px; border: 1px solid #e2e8f0;">
                    <label style="display:block;"><input type="checkbox" id="chk_options" checked> Добавить доп. инструкции из поля выше (по умолчанию включено)</label>
                </div>

                <label style="font-size:13px; font-weight:bold; display:block; margin-bottom:5px;"><b>Доп. инструкции ({custom}):</b></label>
                <textarea id="custom_instructions" placeholder="Например: добавь расчет объема в этот же калькулятор..." rows="4" style="width:100%; margin-bottom:20px; font-size:13px; padding:10px; border-radius:6px;"></textarea>

                <button type="button" class="button button-primary button-hero" style="width:100%; padding:10px; font-size:16px;" onclick="makePrompt()">⚡ Сгенерировать Промпт</button>
            </div>

            <div style="flex: 1.5; background:#fff; padding:25px; border:2px solid #2563eb; border-radius:8px; box-shadow: 0 4px 12px rgba(37,99,235,.15);">
                <h2 style="margin-top:0; color:#2563eb;">2. Ваш Промпт</h2>
                <textarea id="txt_prompt" style="width:100%; height:800px; font-size:14px; font-family:monospace; padding:15px; border:1px solid #ccd0d4; border-radius:6px; line-height:1.5; background: #f8fafc; white-space: pre-wrap;"></textarea>
                <button type="button" class="button button-primary" style="width:100%; margin-top:15px; font-size:16px; padding:10px;" onclick="copyPr()">📋 Скопировать Промпт</button>
            </div>

            <div style="flex: 1.2; background:#fff; padding:25px; border:2px solid #10b981; border-radius:8px; box-shadow: 0 4px 12px rgba(16,185,129,.15);">
                <h2 style="margin-top:0; color:#10b981;">3. Импорт результата</h2>
                
                <form id="final_form" method="post" action="">
                    <?php wp_nonce_field('ch_magic_factory_nonce'); ?>
                    <input type="hidden" name="action" value="ch_final_import_action">
                    <input type="hidden" name="f_title" id="f_title">
                    <input type="hidden" name="f_h1" id="f_h1">
                    <input type="hidden" name="f_desc" id="f_desc">
                                        <input type="hidden" name="f_calc_payload" id="f_calc_payload">
                    <input type="hidden" name="f_seo_payload" id="f_seo_payload">
                    <input type="hidden" name="f_text" id="f_text">
                    
                    <textarea id="txt_import" placeholder="Вставьте JSON с calculator_payload и seo_payload сюда..." style="width:100%; height:800px; font-size:13px; font-family:monospace; padding:15px; background:#f0fdf4; border:1px solid #a7f3d0; border-radius:6px; line-height:1.5;"></textarea>
                    
                    <button type="button" class="button button-primary" style="background:#10b981; border-color:#059669; width:100%; margin-top:15px; font-size:16px; padding:10px;" onclick="runImport()">✨ Создать страницу</button>
                </form>
            </div>
        </div>
        </div>

        <div id="ch_factory_admin_tab_ready" data-admin-tab-panel="ready" style="display:none;">
            <div style="background:#fff; padding:25px; border:1px solid #ccd0d4; border-radius:8px; box-shadow: 0 1px 3px rgba(0,0,0,.04);">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:20px; margin-bottom:18px; flex-wrap:wrap;">
                    <div style="min-width:280px; flex:1;">
                        <h2 style="margin:0 0 8px; color:#0f172a;">Готовые шаблоны калькуляторов</h2>
                        <p style="margin:0; color:#475569; max-width:820px;">Во вкладке собрана библиотека готовых importable-страниц: здесь есть готовые калькуляторы по геометрии и отдельные математические шаблоны, включая калькулятор программиста и перевод систем счисления. Каждая карточка уже содержит calculator_payload и seo_payload, проходит локальную проверку и может быть сразу создана как draft-страница.</p>
                    </div>
                    <div style="display:flex; gap:10px; flex-wrap:wrap;">
                        <div id="ch_ready_geometry_summary" style="padding:10px 14px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:10px; color:#1d4ed8; font-weight:600;">Готовые страницы: 0</div>
                        <button type="button" class="button button-primary" onclick="window.chFactoryRenderReadyTemplates(true)">Пересобрать список</button>
                    </div>
                </div>

                <div id="ch_ready_geometry_status" style="margin-bottom:16px; color:#64748b;">Подготовка библиотеки шаблонов…</div>
                <div id="ch_ready_geometry_templates" style="display:grid; gap:16px;"></div>
            </div>
        </div>
    </div>

    <script>
    window.chPromptFactoryBoot = {
        data: <?php echo $json_data_for_js; ?>,
        defaultTpl: <?php echo $tpl_data_for_js; ?>
    };
    </script>
    <script src="<?php echo esc_url(plugin_dir_url(__FILE__) . 'assets/js/ch-ready-geometry-library.js?ver=' . filemtime(plugin_dir_path(__FILE__) . 'assets/js/ch-ready-geometry-library.js')); ?>"></script>
    <script src="<?php echo esc_url(plugin_dir_url(__FILE__) . 'assets/js/ch-prompt-factory-admin.js?ver=' . filemtime(plugin_dir_path(__FILE__) . 'assets/js/ch-prompt-factory-admin.js')); ?>"></script>
    <?php
}
