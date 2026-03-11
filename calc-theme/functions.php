<?php
if (!function_exists('ch_calc_extract_outer_html')) {
    function ch_calc_extract_outer_html($node) {
        if (!$node || !$node->ownerDocument) return '';
        return $node->ownerDocument->saveHTML($node);
    }
}

if (!function_exists('ch_calc_extract_inner_html')) {
    function ch_calc_extract_inner_html($node) {
        if (!$node || !$node->ownerDocument) return '';

        $html = '';
        foreach ($node->childNodes as $child) {
            $html .= $node->ownerDocument->saveHTML($child);
        }

        return $html;
    }
}

if (!function_exists('ch_calc_node_has_class')) {
    function ch_calc_node_has_class($node, $class_name) {
        if (!$node || $node->nodeType !== XML_ELEMENT_NODE) return false;

        $classes = preg_replace('/\s+/', ' ', ' ' . trim((string) $node->getAttribute('class')) . ' ');
        return strpos($classes, ' ' . $class_name . ' ') !== false;
    }
}

if (!function_exists('ch_calc_node_has_ancestor_class')) {
    function ch_calc_node_has_ancestor_class($node, $class_name) {
        $parent = $node ? $node->parentNode : null;
        while ($parent) {
            if ($parent->nodeType === XML_ELEMENT_NODE && ch_calc_node_has_class($parent, $class_name)) {
                return true;
            }
            $parent = $parent->parentNode;
        }

        return false;
    }
}

if (!function_exists('ch_calc_build_auto_toc')) {
    function ch_calc_build_auto_toc($content) {
        if (!is_string($content) || trim($content) === '' || !class_exists('DOMDocument')) return $content;

        $placeholders = array();
        $content_for_dom = preg_replace_callback(
            '/<(script|style)[^>]*>.*?<\/\1>/is',
            function($match) use (&$placeholders) {
                $key = '%%CH_TOC_PH_' . count($placeholders) . '%%';
                $placeholders[$key] = $match[0];
                return $key;
            },
            $content
        );

        $prev_use_errors = libxml_use_internal_errors(true);
        $doc = new DOMDocument();
        $options = 0;
        if (defined('LIBXML_HTML_NOIMPLIED')) $options |= LIBXML_HTML_NOIMPLIED;
        if (defined('LIBXML_HTML_NODEFDTD')) $options |= LIBXML_HTML_NODEFDTD;

        $wrapped_content = '<div id="ch-toc-root">' . $content_for_dom . '</div>';
        $loaded = $options
            ? $doc->loadHTML('<?xml encoding="utf-8" ?>' . $wrapped_content, $options)
            : $doc->loadHTML('<?xml encoding="utf-8" ?>' . $wrapped_content);

        if (!$loaded) {
            libxml_clear_errors();
            libxml_use_internal_errors($prev_use_errors);
            return $content;
        }

        $xpath = new DOMXPath($doc);
        $root = $xpath->query('//*[@id="ch-toc-root"]')->item(0);
        if (!$root) {
            libxml_clear_errors();
            libxml_use_internal_errors($prev_use_errors);
            return $content;
        }

        $calc_tocs = array();
        foreach ($xpath->query('.//*[contains(concat(" ", normalize-space(@class), " "), " auto-toc ")]', $root) as $toc_node) {
            if (ch_calc_node_has_ancestor_class($toc_node, 'custom-calculator-holder')) {
                $calc_tocs[] = $toc_node;
            }
        }
        foreach ($calc_tocs as $toc_node) {
            if ($toc_node->parentNode) {
                $toc_node->parentNode->removeChild($toc_node);
            }
        }

        $used_ids = array();
        foreach ($xpath->query('.//*[@id]', $root) as $node_with_id) {
            $id = trim((string) $node_with_id->getAttribute('id'));
            if ($id !== '') $used_ids[$id] = true;
        }

        $toc_items = array();
        $first_heading = null;
        foreach ($xpath->query('.//h2 | .//h3', $root) as $heading) {
            if (ch_calc_node_has_ancestor_class($heading, 'custom-calculator-holder')) continue;
            if (ch_calc_node_has_ancestor_class($heading, 'auto-toc')) continue;
            if ($heading->getAttribute('data-ch-toc-skip') === 'true') continue;
            if (ch_calc_node_has_class($heading, 'ch-toc-skip')) continue;

            $title = trim(preg_replace('/\s+/u', ' ', (string) $heading->textContent));
            if ($title === '') continue;

            if (!$first_heading) $first_heading = $heading;

            $slug = trim((string) $heading->getAttribute('id'));
            if ($slug === '') {
                $base_slug = sanitize_title_with_dashes($title);
                if ($base_slug === '') $base_slug = 'section';

                $slug = $base_slug;
                $suffix = 2;
                while (isset($used_ids[$slug])) {
                    $slug = $base_slug . '-' . $suffix;
                    $suffix++;
                }

                $heading->setAttribute('id', $slug);
            }

            $used_ids[$slug] = true;
            $toc_items[] = array(
                'id' => $slug,
                'title' => $title,
                'class' => strtolower($heading->nodeName) === 'h3' ? 'toc-sub' : 'toc-main',
            );
        }

        if (count($toc_items) < 2) {
            libxml_clear_errors();
            libxml_use_internal_errors($prev_use_errors);
            return $content;
        }

        $toc_node = $doc->createElement('div');
        $toc_node->setAttribute('class', 'auto-toc');

        $toc_title = $doc->createElement('div');
        $toc_title->setAttribute('class', 'toc-title');
        $toc_title->appendChild($doc->createTextNode('Содержание'));
        $toc_node->appendChild($toc_title);

        $toc_list = $doc->createElement('ul');
        $toc_list->setAttribute('class', 'toc-list');

        foreach ($toc_items as $item) {
            $toc_item = $doc->createElement('li');
            $toc_item->setAttribute('class', $item['class']);

            $toc_link = $doc->createElement('a');
            $toc_link->setAttribute('href', '#' . $item['id']);
            $toc_link->appendChild($doc->createTextNode($item['title']));

            $toc_item->appendChild($toc_link);
            $toc_list->appendChild($toc_item);
        }

        $toc_node->appendChild($toc_list);

        $insert_parent = null;
        foreach ($xpath->query('.//*[contains(concat(" ", normalize-space(@class), " "), " accordion-content ")]', $root) as $candidate) {
            if (!ch_calc_node_has_ancestor_class($candidate, 'custom-calculator-holder')) {
                $insert_parent = $candidate;
                break;
            }
        }

        if ($insert_parent) {
            $existing_tocs = array();
            foreach ($xpath->query('.//*[contains(concat(" ", normalize-space(@class), " "), " auto-toc ")]', $insert_parent) as $existing_toc) {
                if (!ch_calc_node_has_ancestor_class($existing_toc, 'custom-calculator-holder')) {
                    $existing_tocs[] = $existing_toc;
                }
            }
            foreach ($existing_tocs as $existing_toc) {
                if ($existing_toc->parentNode) {
                    $existing_toc->parentNode->removeChild($existing_toc);
                }
            }

            if ($insert_parent->firstChild) $insert_parent->insertBefore($toc_node, $insert_parent->firstChild);
            else $insert_parent->appendChild($toc_node);
        } elseif ($first_heading && $first_heading->parentNode) {
            $first_heading->parentNode->insertBefore($toc_node, $first_heading);
        } else {
            libxml_clear_errors();
            libxml_use_internal_errors($prev_use_errors);
            return $content;
        }

        $result = ch_calc_extract_inner_html($root);
        foreach ($placeholders as $key => $original) {
            $result = str_replace($key, $original, $result);
        }

        libxml_clear_errors();
        libxml_use_internal_errors($prev_use_errors);

        return $result ?: $content;
    }
}



if (!function_exists('ch_normalize_calc_markup')) {
    function ch_normalize_calc_markup($code) {
        if (!is_string($code) || $code === '') return $code;

        $code = str_replace(array('<\\/script>', '<\/script>'), '</script>', $code);
        $code = str_replace(array("<script>\r\n</script>", "<script>\n</script>"), '', $code);

        return trim($code);
    }
}

if (!function_exists('ch_get_calc_payload_data')) {
    function ch_get_calc_payload_data($post_id) {
        $payload = get_post_meta($post_id, '_calc_payload_data', true);
        if (is_string($payload) && $payload !== '') {
            $decoded = json_decode($payload, true);
            if (is_array($decoded)) $payload = $decoded;
        }

        return is_array($payload) ? $payload : array();
    }
}

if (!function_exists('ch_render_calc_markup')) {
    function ch_render_calc_markup($post_id) {
        $payload = ch_get_calc_payload_data($post_id);
        if (!empty($payload) && function_exists('ch_factory_build_calculator_from_payload')) {
            $markup = ch_factory_build_calculator_from_payload($payload);
            if (is_string($markup) && $markup !== '') return ch_normalize_calc_markup($markup);
        }

        return ch_normalize_calc_markup((string) get_post_meta($post_id, '_calc_rendered_markup', true));
    }
}

if (!function_exists('ch_get_calc_seo_data')) {
    function ch_get_calc_seo_data($post_id = null) {
        $target_post_id = $post_id ?: get_the_ID();
        if (!$target_post_id) return array();

        $seo = get_post_meta($target_post_id, '_calc_seo_data', true);
        return is_array($seo) ? $seo : array();
    }
}

if (!function_exists('ch_get_theme_asset_version')) {
    function ch_get_theme_asset_version($relative_path) {
        $absolute_path = get_stylesheet_directory() . $relative_path;
        return file_exists($absolute_path) ? filemtime($absolute_path) : null;
    }
}

if (!function_exists('ch_enqueue_theme_style_file')) {
    function ch_enqueue_theme_style_file($handle, $relative_path, $deps = array()) {
        wp_enqueue_style(
            $handle,
            get_stylesheet_directory_uri() . $relative_path,
            $deps,
            ch_get_theme_asset_version($relative_path)
        );
    }
}

if (!function_exists('ch_enqueue_theme_script_file')) {
    function ch_enqueue_theme_script_file($handle, $relative_path, $deps = array(), $in_footer = true) {
        wp_enqueue_script(
            $handle,
            get_stylesheet_directory_uri() . $relative_path,
            $deps,
            ch_get_theme_asset_version($relative_path),
            $in_footer
        );
    }
}
add_action('init', function() {
    remove_action('wp_head', 'wp_generator');
    remove_action('wp_head', 'wlwmanifest_link');
    remove_action('wp_head', 'rsd_link');
    remove_action('wp_head', 'wp_shortlink_wp_head', 10, 0);
    remove_action('wp_head', 'rest_output_link_wp_head', 10);
    remove_action('wp_head', 'wp_oembed_add_discovery_links', 10);
    remove_action('wp_head', 'wp_oembed_add_host_js');
    remove_action('wp_head', 'print_emoji_detection_script', 7);
    remove_action('wp_print_styles', 'print_emoji_styles');
});

add_action('wp_enqueue_scripts', function() {
    wp_dequeue_style('wp-block-library');
    wp_dequeue_style('wp-block-library-theme');
    wp_dequeue_style('wc-blocks-style'); 
}, 100);

add_action('after_setup_theme', function() {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    register_nav_menus(array('primary' => 'Главное меню', 'footer' => 'Подвал'));
});

add_action('init', function() {
    register_taxonomy('calc_category', 'calculator', array(
        'labels' => array('name' => 'Рубрики', 'singular_name' => 'Рубрика'),
        'hierarchical' => true,
        'public' => true,
        'show_admin_column' => true,
        'rewrite' => array('slug' => 'category'),
    ));

    register_post_type('calculator', array(
        'labels'      => array('name' => 'Калькуляторы', 'singular_name' => 'Калькулятор'),
        'public'      => true,
        'has_archive' => true,
        'menu_icon'   => 'dashicons-calculator',
        'supports'    => array('title', 'editor', 'thumbnail', 'author', 'revisions'),
        'taxonomies'  => array('calc_category'),
        'rewrite'     => array('slug' => '/', 'with_front' => false),
    ));
});

add_action('add_meta_boxes', function() {
    add_meta_box('ch_calc_seo_box', '🔥 СУПЕР SEO & E-E-A-T', 'ch_render_seo_box', 'calculator', 'normal', 'high');
});

function ch_render_seo_box($post) {
    $seo = ch_get_calc_seo_data($post->ID);
    $is_noindex = isset($seo['noindex']) && $seo['noindex'] === 'yes' ? 'checked' : '';
    ?>
    <?php wp_nonce_field('save_calc_data', 'calc_nonce'); ?>
    <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 15px;">
        <div>
            <p><label><strong>Кастомный H1:</strong></label><input type="text" name="calc_seo[h1]" value="<?=esc_attr($seo['h1'] ?? '')?>" style="width:100%;"></p>
            <p><label><strong>SEO Title:</strong></label><input type="text" name="calc_seo[title]" value="<?=esc_attr($seo['title'] ?? '')?>" style="width:100%;"></p>
            <p><label><strong>Meta Description:</strong></label><textarea name="calc_seo[desc]" style="width:100%; height:80px;"><?=esc_textarea($seo['desc'] ?? '')?></textarea></p>
        </div>
        <div>
            <p><label><strong>Оценка (для Schema, напр. 4.9):</strong></label><input type="number" step="0.1" name="calc_seo[rating_score]" value="<?=esc_attr($seo['rating_score'] ?? '4.8')?>" style="width:100%;"></p>
            <p><label><strong>Кол-во отзывов:</strong></label><input type="number" name="calc_seo[rating_count]" value="<?=esc_attr($seo['rating_count'] ?? '124')?>" style="width:100%;"></p>
            <p><label><strong>Ключи для перелинковки (через запятую):</strong></label><br>
            <small><i>Пример: калькулятор труб, расчет трубы.</i></small>
            <textarea name="calc_seo[interlink_keys]" style="width:100%; height:60px;"><?=esc_textarea($seo['interlink_keys'] ?? '')?></textarea></p>
            
            <hr>
            <p>
                <label style="color: #dc2626; font-weight: bold;">
                    <input type="checkbox" name="calc_seo[noindex]" value="yes" <?=$is_noindex?>> 
                    🚫 Закрыть от индексации (noindex)
                </label>
            </p>
        </div>
    </div>
    <?php
}

add_action('save_post', function($post_id) {
    if (!isset($_POST['calc_nonce']) || !wp_verify_nonce($_POST['calc_nonce'], 'save_calc_data')) return;
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
    if (isset($_POST['calc_seo'])) {
        update_post_meta($post_id, '_calc_seo_data', $_POST['calc_seo']);
        delete_transient('ch_all_interlinking_keys'); // Сбрасываем кэш перелинковки
    } else {
        update_post_meta($post_id, '_calc_seo_data', array());
    }
});

function ch_get_interlinking_data() {
    $data = get_transient('ch_all_interlinking_keys');
    if (false === $data) {
        $data = [];
        $calcs = get_posts(['post_type' => 'calculator', 'posts_per_page' => -1, 'post_status' => 'publish']);
        foreach ($calcs as $calc) {
            $seo = ch_get_calc_seo_data($calc->ID);
            if (!empty($seo['interlink_keys'])) {
                $keys = array_map('trim', explode(',', $seo['interlink_keys']));
                foreach ($keys as $key) {
                    if (!empty($key)) $data[$key] = get_permalink($calc->ID);
                }
            }
        }
        uksort($data, function($a, $b) { return mb_strlen($b) - mb_strlen($a); });
        set_transient('ch_all_interlinking_keys', $data, 12 * HOUR_IN_SECONDS);
    }
    return $data;
}

add_filter('the_content', function($content) {
    if (!is_singular('calculator') || !in_the_loop() || !is_main_query() || !is_string($content) || trim($content) === '' || !class_exists('DOMDocument')) return $content;
    $links = ch_get_interlinking_data();
    if (empty($links)) return $content;
    $current_url = get_permalink();

    $placeholders = [];
    $content = preg_replace_callback(
        '/<(script|style)[^>]*>.*?<\/\1>/is',
        function($m) use (&$placeholders) {
            $key = '%%IL_PH_' . count($placeholders) . '%%';
            $placeholders[$key] = $m[0];
            return $key;
        },
        $content
    );

    foreach ($links as $keyword => $url) {
        if ($url === $current_url) continue;
        $pattern = '/(?!(?:[^<]+>|[^>]+<\/a>))\b(' . preg_quote($keyword, '/') . ')\b/iu';
        $content = preg_replace($pattern, '<a href="'.$url.'" class="auto-interlink" title="Перейти к $1">$1</a>', $content, 1);
    }

    foreach ($placeholders as $key => $original) {
        $content = str_replace($key, $original, $content);
    }

    return $content;
}, 10);

add_filter('the_content', function($content) {
    if (!is_singular('calculator') || !in_the_loop() || !is_main_query() || !is_string($content) || trim($content) === '' || !class_exists('DOMDocument')) {
        return $content;
    }

    return ch_calc_build_auto_toc($content);
}, 20);

add_action('admin_menu', function() {
    add_options_page(
        'SEO главной страницы',
        'SEO главной',
        'manage_options',
        'ch_homepage_seo',
        'ch_render_homepage_seo_page'
    );
});

function ch_render_homepage_seo_page() {
    if (!current_user_can('manage_options')) return;
    if (isset($_POST['ch_hp_nonce']) && wp_verify_nonce($_POST['ch_hp_nonce'], 'ch_save_homepage_seo')) {
        update_option('ch_hp_title', sanitize_text_field($_POST['ch_hp_title'] ?? ''));
        update_option('ch_hp_desc',  sanitize_textarea_field($_POST['ch_hp_desc'] ?? ''));
        echo '<div class="notice notice-success"><p>✅ Сохранено!</p></div>';
    }
    $title = get_option('ch_hp_title', '');
    $desc  = get_option('ch_hp_desc',  '');
    ?>
    <div class="wrap">
        <h1>🏠 SEO главной страницы</h1>
        <form method="post">
            <?php wp_nonce_field('ch_save_homepage_seo', 'ch_hp_nonce'); ?>
            <table class="form-table">
                <tr>
                    <th><label for="ch_hp_title">SEO Title</label></th>
                    <td>
                        <input type="text" id="ch_hp_title" name="ch_hp_title"
                               value="<?php echo esc_attr($title); ?>"
                               class="large-text"
                               placeholder="Онлайн Калькуляторы — CalcOnlineHub">
                        <p class="description">Тег &lt;title&gt; главной страницы. Рекомендуется 50–60 символов.</p>
                        <p class="description">Символов: <strong><span id="ch_title_count"><?php echo mb_strlen($title); ?></span></strong> / 60</p>
                    </td>
                </tr>
                <tr>
                    <th><label for="ch_hp_desc">Meta Description</label></th>
                    <td>
                        <textarea id="ch_hp_desc" name="ch_hp_desc" rows="3" class="large-text"
                                  placeholder="Агрегатор точных онлайн калькуляторов для инженеров, строителей и студентов. Бесплатно."><?php echo esc_textarea($desc); ?></textarea>
                        <p class="description">Рекомендуется 140–160 символов.</p>
                        <p class="description">Символов: <strong><span id="ch_desc_count"><?php echo mb_strlen($desc); ?></span></strong> / 160</p>
                    </td>
                </tr>
            </table>
            <?php submit_button('Сохранить'); ?>
        </form>
        <script>
        document.getElementById('ch_hp_title').addEventListener('input', function() {
            document.getElementById('ch_title_count').textContent = this.value.length;
        });
        document.getElementById('ch_hp_desc').addEventListener('input', function() {
            document.getElementById('ch_desc_count').textContent = this.value.length;
        });
        </script>
    </div>
    <?php
}

add_action('wp_head', function() {
    if (is_singular('calculator')) {
        $seo = ch_get_calc_seo_data();
        if (!empty($seo['desc'])) echo '<meta name="description" content="'.esc_attr($seo['desc']).'">' . "\n";

        if (isset($seo['noindex']) && $seo['noindex'] === 'yes') {
            echo '<meta name="robots" content="noindex, nofollow">' . "\n";
        }
    }

    if (is_home() || is_front_page()) {
        $hp_desc = get_option('ch_hp_desc', '');
        if (!empty($hp_desc)) {
            echo '<meta name="description" content="' . esc_attr($hp_desc) . '">' . "\n";
        }
    }
}, 1);

function ch_output_yandex_metrika_head() {
    ?>
<!-- Yandex.Metrika counter -->
<script type="text/javascript">
    (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
        k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=107030921', 'ym');

    ym(107030921, 'init', {
        ssr: true,
        webvisor: true,
        clickmap: true,
        ecommerce: 'dataLayer',
        referrer: document.referrer,
        url: location.href,
        accurateTrackBounce: true,
        trackLinks: true
    });
</script>
<!-- /Yandex.Metrika counter -->
    <?php
}
add_action('wp_head', 'ch_output_yandex_metrika_head', 20);

function ch_output_yandex_metrika_noscript() {
    ?>
<!-- Yandex.Metrika counter (noscript) -->
<noscript><div><img src="https://mc.yandex.ru/watch/107030921" style="position:absolute; left:-9999px;" alt="" /></div></noscript>
<!-- /Yandex.Metrika counter (noscript) -->
    <?php
}
add_action('wp_body_open', 'ch_output_yandex_metrika_noscript');

add_action('wp_footer', function() {
    if (!is_singular('calculator')) return;
    global $post;
    $seo = ch_get_calc_seo_data($post->ID);
    $rating = !empty($seo['rating_score']) ? $seo['rating_score'] : '4.8';
    $count = !empty($seo['rating_count']) ? $seo['rating_count'] : '120';
    $title = !empty($seo['h1']) ? $seo['h1'] : get_the_title();
    $desc = !empty($seo['desc']) ? $seo['desc'] : wp_trim_words($post->post_content, 20);

    $schema = array(
        "@context" => "https://schema.org",
        "@type" => "SoftwareApplication",
        "name" => $title,
        "operatingSystem" => "Web",
        "applicationCategory" => "CalculatorApplication",
        "offers" => array("@type" => "Offer", "price" => "0", "priceCurrency" => "USD"),
        "description" => $desc,
        "aggregateRating" => array(
            "@type" => "AggregateRating",
            "ratingValue" => $rating,
            "ratingCount" => $count,
            "bestRating" => "5",
            "worstRating" => "1"
        )
    );
    echo '<script type="application/ld+json">' . wp_json_encode($schema, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "</script>\n";

    $crumbs = array(
        "@context" => "https://schema.org",
        "@type" => "BreadcrumbList",
        "itemListElement" => array(array("@type" => "ListItem", "position" => 1, "name" => "Главная", "item" => home_url()))
    );
    $terms = get_the_terms($post->ID, 'calc_category');
    if ($terms && !is_wp_error($terms)) {
        $crumbs['itemListElement'][] = array("@type" => "ListItem", "position" => 2, "name" => $terms[0]->name, "item" => get_term_link($terms[0]));
        $crumbs['itemListElement'][] = array("@type" => "ListItem", "position" => 3, "name" => $title);
    } else {
        $crumbs['itemListElement'][] = array("@type" => "ListItem", "position" => 2, "name" => $title);
    }
    echo '<script type="application/ld+json">' . wp_json_encode($crumbs, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "</script>\n";
});

add_shortcode('insert_calc', function() {
    return ch_render_calc_markup(get_the_ID());
});

add_shortcode('calc_alert', function($atts, $content = null) {
    return '<div class="calc-alert">⚠️ <strong>Важно:</strong> ' . do_shortcode($content) . '</div>';
});

function ch_should_load_calculator_runtime() {
    if (is_singular('calculator')) return true;
    if (!is_singular()) return false;

    $post = get_post();
    return $post instanceof WP_Post && has_shortcode((string) $post->post_content, 'insert_calc');
}

function ch_enqueue_theme_assets() {
    ch_enqueue_theme_style_file('ch-calculator-style', '/assets/css/calculator-ui.css');
    ch_enqueue_theme_style_file('main-style', '/style.css', array('ch-calculator-style'));
    ch_enqueue_theme_script_file('ch-theme-runtime', '/assets/js/theme-runtime.js');

    if (is_front_page() || is_home()) {
        ch_enqueue_theme_style_file('ch-home-hero-style', '/assets/css/home-hero.css', array('main-style'));
        ch_enqueue_theme_script_file('ch-home-hero-calculator', '/assets/js/home-hero-calculator.js', array('ch-theme-runtime'));
    }

    if (ch_should_load_calculator_runtime()) {
        $calculator_runtime_scripts = array(
            array(
                'handle' => 'ch-calculator-runtime-core',
                'path' => '/assets/js/calculator-runtime/core.js',
                'deps' => array('ch-theme-runtime'),
            ),
            array(
                'handle' => 'ch-calculator-runtime-svg',
                'path' => '/assets/js/calculator-runtime/svg.js',
                'deps' => array('ch-calculator-runtime-core'),
            ),
            array(
                'handle' => 'ch-calculator-runtime-fractions',
                'path' => '/assets/js/calculator-runtime/fractions.js',
                'deps' => array('ch-calculator-runtime-core', 'ch-calculator-runtime-svg'),
            ),
            array(
                'handle' => 'ch-calculator-runtime-results',
                'path' => '/assets/js/calculator-runtime/results.js',
                'deps' => array('ch-calculator-runtime-core', 'ch-calculator-runtime-svg', 'ch-calculator-runtime-fractions'),
            ),
            array(
                'handle' => 'ch-calculator-runtime-init',
                'path' => '/assets/js/calculator-runtime/init.js',
                'deps' => array('ch-calculator-runtime-core', 'ch-calculator-runtime-svg', 'ch-calculator-runtime-fractions', 'ch-calculator-runtime-results'),
            ),
            array(
                'handle' => 'ch-calculator-runtime-presets',
                'path' => '/assets/js/calculator-runtime/presets.js',
                'deps' => array('ch-calculator-runtime-init'),
            ),
        );

        foreach ($calculator_runtime_scripts as $script) {
            ch_enqueue_theme_script_file($script['handle'], $script['path'], $script['deps']);
        }
    }
}
add_action('wp_enqueue_scripts', 'ch_enqueue_theme_assets');

function ch_breadcrumbs() {
    if (is_front_page() || is_home()) return;
    
    if (is_singular('calculator')) {
        $terms = get_the_terms(get_the_ID(), 'calc_category');
        $seo = ch_get_calc_seo_data();
        $h1 = (!empty($seo['h1'])) ? $seo['h1'] : get_the_title();
        
        echo '<nav class="ch-breadcrumbs ch-breadcrumbs-stack">';
        echo '<div class="ch-breadcrumbs-trail">';
        echo '<a href="'.home_url().'">Главная</a><span class="sep">/</span> ';
        if ($terms && !is_wp_error($terms)) {
            echo '<a href="'.get_term_link($terms[0]).'">'.$terms[0]->name.'</a><span class="sep">/</span> ';
        }
        echo '</div>';
        echo '<h1 class="entry-title ch-breadcrumbs-title">'.esc_html($h1).'</h1>';
        echo '</nav>';
    } else {
        echo '<nav class="ch-breadcrumbs">';
        echo '<a href="'.home_url().'">Главная</a><span class="sep">/</span> ';
        if (is_singular()) {
            echo '<span class="current">'.get_the_title().'</span>';
        }
        echo '</nav>';
    }
}

add_filter('document_title_parts', function($title) {
    if (is_home() || is_front_page()) {
        $hp_title = get_option('ch_hp_title', '');
        if (!empty($hp_title)) {
            return array('title' => $hp_title);
        }
    }
    if (is_singular('calculator')) {
        $seo = ch_get_calc_seo_data();
        if (!empty($seo['title'])) { $title['title'] = $seo['title']; unset($title['site'], $title['tagline']); }
    }
    return $title;
}, 999);

add_filter('document_title_separator', function($sep) { return is_singular('calculator') && !empty(ch_get_calc_seo_data()['title']) ? '' : $sep; });

add_filter('the_title', function($title, $id = null) {
    if (is_singular('calculator') && in_the_loop() && is_main_query() && $id === get_the_ID()) {
        $seo = ch_get_calc_seo_data($id);
        if (!empty($seo['h1'])) return $seo['h1'];
    }
    return $title;
}, 10, 2);

add_shortcode('ch_step', function($atts, $content = null) {
    $a = shortcode_atts(['num' => '1', 'title' => 'Шаг'], $atts);
    return "<div class='ch-step-card'><div class='step-num'>" . esc_html($a['num']) . "</div><div class='step-text'><strong>" . esc_html($a['title']) . "</strong><br>" . do_shortcode($content) . "</div></div>";
});

add_shortcode('ch_example', function($atts, $content = null) {
    $a = shortcode_atts(['title' => 'Пример'], $atts);
    return "<div class='ch-example-card'><h4>" . esc_html($a['title']) . "</h4><p>" . do_shortcode($content) . "</p></div>";
});

add_shortcode('ch_faq', function($atts, $content = null) {
    $a = shortcode_atts(['title' => 'Вопрос?'], $atts);
    static $faq_index = 0;
    $faq_index++;
    $id = 'faq-item-' . $faq_index;
    return "<div class='faq-item' id='{$id}'>" .
           "<div class='faq-item-summary' onclick=\"(function(el){var p=el.closest('.faq-item');p.classList.toggle('open');var c=p.querySelector('.faq-content');c.style.display=p.classList.contains('open')?'block':'none';})(this)\">" .
           esc_html($a['title']) .
           "</div>" .
           "<div class='faq-content' style='display:none'>" . do_shortcode($content) . "</div>" .
           "</div>";
});

add_shortcode('ch_formula', function($atts, $content = null) {
    $a = shortcode_atts(['title' => '', 'vars' => ''], $atts);
    $vars_html = '';
    if (!empty($a['vars'])) {
        $parts = array_map('trim', explode(',', $a['vars']));
        $vars_html = '<div class="formula-vars">где: ' . implode(', &nbsp; ', $parts) . '</div>';
    }
    $title_html = !empty($a['title']) ? '<div class="formula-title">' . esc_html($a['title']) . '</div>' : '';
    return '<div class="ch-formula-block">' . $title_html . '<div class="formula-body">' . do_shortcode($content) . '</div>' . $vars_html . '</div>';
});
