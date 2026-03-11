if (typeof window.chThemeRuntimeInitDone === 'undefined') {
    window.chThemeRuntimeInitDone = true;

    function initThemeRuntime() {
        var menuButton = document.getElementById('mobileMenuBtn');
        var mainNav = document.getElementById('mainNav');
        if (menuButton && mainNav && !menuButton.dataset.menuBound) {
            menuButton.dataset.menuBound = 'true';
            menuButton.setAttribute('aria-label', 'Открыть мобильное меню');
            menuButton.addEventListener('click', function() {
                mainNav.classList.toggle('active');
                menuButton.classList.toggle('active');
            });
        }

        var themeButton = document.getElementById('themeToggleBtn');
        if (themeButton && !themeButton.dataset.bound) {
            themeButton.dataset.bound = 'true';
            themeButton.addEventListener('click', function() {
                var root = document.documentElement;
                var isLight = root.getAttribute('data-theme') === 'light';
                var nextTheme = isLight ? 'dark' : 'light';
                root.setAttribute('data-theme', nextTheme);
                localStorage.setItem('ch_theme', nextTheme);
            });
        }

        if (!window.chTocBound) {
            window.chTocBound = true;
            document.addEventListener('click', function(evt) {
                var link = evt.target && evt.target.closest ? evt.target.closest('.auto-toc a') : null;
                if (!link) return;

                evt.preventDefault();
                var targetHref = link.getAttribute('href') || '';
                if (!targetHref || targetHref.charAt(0) !== '#') return;

                var id = targetHref.slice(1);
                var target = document.getElementById(id) || document.getElementById(decodeURIComponent(id));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        }

        document.querySelectorAll('.faq-item').forEach(function(item) {
            if (item.dataset.faqBound === 'true') return;
            item.dataset.faqBound = 'true';

            var trigger = item.querySelector('.faq-item-summary');
            var content = item.querySelector('.faq-content');
            if (!trigger || !content) return;

            content.style.display = 'none';
            trigger.addEventListener('click', function() {
                var isOpen = item.classList.contains('open');
                item.classList.toggle('open', !isOpen);
                content.style.display = isOpen ? 'none' : 'block';
            });
        });

        document.querySelectorAll('.entry-content table').forEach(function(table) {
            var parent = table.parentNode;
            if (!parent || (parent.classList && parent.classList.contains('table-responsive'))) return;

            var wrapper = document.createElement('div');
            wrapper.className = 'table-responsive';
            parent.insertBefore(wrapper, table);
            wrapper.appendChild(table);
        });
    }

    document.addEventListener('DOMContentLoaded', initThemeRuntime);
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(initThemeRuntime, 10);
    }
}