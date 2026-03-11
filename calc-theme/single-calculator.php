<?php get_header(); ?>

<?php while ( have_posts() ) : the_post(); ?>
<div class="page-header-bg">
    <div class="container">
        <?php ch_breadcrumbs(); ?>
    </div>
</div>

<main class="container">
    <div class="content-sidebar-layout">
        <article class="calculator-content-wrapper">
            <div class="entry-content">
                <?php the_content(); ?>
            </div>
        </article>

        <aside class="sidebar">
            <div class="widget related-widget">
                <div class="widget-title">С этим также считают</div>
                <ul class="widget-links">
                    <?php
                    $terms = get_the_terms(get_the_ID(), 'calc_category');
                    $term_ids = ($terms && !is_wp_error($terms)) ? wp_list_pluck($terms, 'term_id') : array();
                    
                    $related_args = array(
                        'post_type' => 'calculator',
                        'posts_per_page' => 5,
                        'post__not_in' => array(get_the_ID()),
                    );
                    if (!empty($term_ids)) {
                        $related_args['tax_query'] = array(array('taxonomy' => 'calc_category', 'field' => 'term_id', 'terms' => $term_ids));
                    }
                    $related_query = new WP_Query($related_args);

                    if ($related_query->have_posts()) {
                        while ($related_query->have_posts()) : $related_query->the_post();
                            echo '<li><a href="'.get_the_permalink().'">'.get_the_title().'</a></li>';
                        endwhile;
                        wp_reset_postdata();
                    } else {
                        echo '<li>Пока нет похожих калькуляторов</li>';
                    }
                    ?>
                </ul>
            </div>

            <div class="widget promo-widget">
                <p>Сохраните страницу в закладки (Ctrl+D), чтобы не потерять инструмент! ⭐</p>
            </div>
        </aside>
    </div>
</main>
<?php endwhile; ?>

<?php get_footer(); ?>
