<?php get_header(); ?>

<div class="page-header-bg">
    <div class="container hero-flex-container">
        <h2 class="calc-main-title">Калькулятор</h2>
        <div class="hero-calc-container">
            <div class="hc-wrapper">
                <div class="hc-top-bar">
                    <button type="button" class="hc-mode-btn" id="hcToggleSci">Расширенный</button>
                    <button type="button" class="hc-copy-btn" id="hcCopyBtn">
                        <span id="copyIcon">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                        </span>
                        <span id="copyText">Копировать</span>
                    </button>
                </div>
                <div class="hc-display">
                    <div class="hc-history" id="hcHistory"></div>
                    <div class="hc-divider"></div>
                    <div class="hc-input" id="hcInput">0</div>
                </div>
                <div class="hc-grid-extra" id="hcExtra">
                    <div class="hc-btn hc-btn-sci" data-val="Math.PI">π</div>
                    <div class="hc-btn hc-btn-sci" data-val="**2">x²</div>
                    <div class="hc-btn hc-btn-sci" data-val="Math.sqrt(">√</div>
                    <div class="hc-btn hc-btn-sci" data-val="**">xʸ</div>
                    <div class="hc-btn hc-btn-sci" data-val="(">(</div>
                    <div class="hc-btn hc-btn-sci" data-val=")">)</div>
                    <div class="hc-btn hc-btn-sci" data-val="Math.sin(">sin</div>
                    <div class="hc-btn hc-btn-sci" data-val="Math.cos(">cos</div>
                </div>
                <div class="hc-grid">
                    <div class="hc-btn hc-op-action" data-val="C">C</div>
                    <div class="hc-btn hc-op-action" data-val="BACK">⌫</div>
                    <div class="hc-btn hc-op-math" data-val="%">%</div>
                    <div class="hc-btn hc-op-math" data-val="/">÷</div>
                    <div class="hc-btn" data-val="7">7</div>
                    <div class="hc-btn" data-val="8">8</div>
                    <div class="hc-btn" data-val="9">9</div>
                    <div class="hc-btn hc-op-math" data-val="*">×</div>
                    <div class="hc-btn" data-val="4">4</div>
                    <div class="hc-btn" data-val="5">5</div>
                    <div class="hc-btn" data-val="6">6</div>
                    <div class="hc-btn hc-op-math" data-val="-">−</div>
                    <div class="hc-btn" data-val="1">1</div>
                    <div class="hc-btn" data-val="2">2</div>
                    <div class="hc-btn" data-val="3">3</div>
                    <div class="hc-btn hc-op-math" data-val="+">+</div>
                    <div class="hc-btn" data-val="0">0</div>
                    <div class="hc-btn" data-val=".">.</div>
                    <div class="hc-btn hc-eq" data-val="=">=</div>
                </div>
            </div>
        </div>
        <div class="hero-text-content">
            <h1 class="entry-title">Точные вычисления<br><span>в один клик</span></h1>
            <p class="hero-desc">Бесплатный агрегатор профессиональных инструментов для любых задач.</p>
        </div>
    </div>
</div>

<main class="container home-catalog" id="katalog">
    <?php /* Цикл вывода категорий остается без изменений */ ?>
</main>

<?php get_footer(); ?>
