// Calculator runtime: fraction UI and SVG rendering
if (typeof window.chCalculatorRuntimeFractionsInitDone === 'undefined') {
    window.chCalculatorRuntimeFractionsInitDone = true;

    window.chSyncFractionMode = window.chSyncFractionMode || function() {
        var list = document.getElementById('fractionsList');
        if (!list) return;
        var fracType = document.getElementById('fracType');
        var isMixed = !!(fracType && fracType.value === 'mixed');
        list.querySelectorAll('.ch-whole-input').forEach(function(el) {
            if (isMixed) {
                el.style.setProperty('display', 'block', 'important');
                if (el.value === '') el.value = '0';
            } else {
                el.style.setProperty('display', 'none', 'important');
                el.value = '';
            }
            if (el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('ch-input-wrapper')) {
                el.parentNode.style.setProperty('display', isMixed ? 'block' : 'none', 'important');
            }
        });
    };

    window.chEscapeSvgText = window.chEscapeSvgText || function(value) {
        if (typeof window.chEscapeHtml === 'function') {
            return window.chEscapeHtml(value);
        }

        return String(value === null || value === undefined ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    };

    window.chFractionGcd = window.chFractionGcd || function(a, b) {
        var x = Math.round(Math.abs(parseFloat(a) || 0));
        var y = Math.round(Math.abs(parseFloat(b) || 0));
        while (y) {
            var temp = x % y;
            x = y;
            y = temp;
        }
        return x || 1;
    };

    window.chFractionLcm = window.chFractionLcm || function(a, b) {
        var x = Math.round(Math.abs(parseFloat(a) || 0));
        var y = Math.round(Math.abs(parseFloat(b) || 0));
        if (!x || !y) return 0;
        return Math.abs(x * y) / window.chFractionGcd(x, y);
    };

    window.chFormatFractionCountLabel = window.chFormatFractionCountLabel || function(count) {
        var n = Math.abs(parseInt(count, 10) || 0);
        var mod100 = n % 100;
        var mod10 = n % 10;

        if (mod100 >= 11 && mod100 <= 19) return n + ' дробей';
        if (mod10 === 1) return n + ' дробь';
        if (mod10 >= 2 && mod10 <= 4) return n + ' дроби';
        return n + ' дробей';
    };

    window.chNormalizeFractionOperator = window.chNormalizeFractionOperator || function(signText) {
        var normalized = String(signText || '+').replace(/\s+/g, '').trim();
        if (normalized === '-' || normalized === '−' || normalized === '–' || normalized === '—') {
            return '-';
        }
        return '+';
    };

    window.chFormatImproperFractionLabel = window.chFormatImproperFractionLabel || function(improper, den) {
        var value = parseFloat(improper) || 0;
        var denominator = Math.abs(parseFloat(den) || 0);
        var epsilon = 1e-9;

        if (!denominator) return '';
        if (Math.abs(value) < epsilon) return '0';

        var sign = value < 0 ? '-' : '';
        var absValue = Math.abs(value);
        var whole = Math.floor((absValue + epsilon) / denominator);
        var remainder = absValue - (whole * denominator);

        if (Math.abs(remainder) < epsilon) remainder = 0;
        if (remainder > denominator - epsilon) {
            whole += 1;
            remainder = 0;
        }

        var wholeText = window.chTrimSvgNumber(whole);
        var remainderText = window.chTrimSvgNumber(remainder);
        var denominatorText = window.chTrimSvgNumber(denominator);

        if (!remainder) {
            return sign + wholeText;
        }
        if (whole > 0) {
            return sign + wholeText + ' ' + remainderText + '/' + denominatorText;
        }

        return sign + window.chTrimSvgNumber(absValue) + '/' + denominatorText;
    };

    window.chBuildImproperFractionParts = window.chBuildImproperFractionParts || function(improper, den) {
        var value = parseFloat(improper) || 0;
        var denominator = Math.abs(parseFloat(den) || 0);
        var epsilon = 1e-9;

        if (!denominator) return null;
        if (Math.abs(value) < epsilon) {
            return {
                whole: '0',
                num: '',
                den: '',
                text: '0',
                isWholeOnly: true
            };
        }

        var sign = value < 0 ? '-' : '';
        var absValue = Math.abs(value);
        var whole = Math.floor((absValue + epsilon) / denominator);
        var remainder = absValue - (whole * denominator);

        if (Math.abs(remainder) < epsilon) remainder = 0;
        if (remainder > denominator - epsilon) {
            whole += 1;
            remainder = 0;
        }

        var wholeText = whole ? window.chTrimSvgNumber(whole) : '';
        var remainderText = remainder ? window.chTrimSvgNumber(remainder) : '';
        var denominatorText = window.chTrimSvgNumber(denominator);
        var signWhole = sign ? (wholeText ? sign + wholeText : sign) : wholeText;

        if (!remainder) {
            return {
                whole: sign + wholeText,
                num: '',
                den: '',
                text: sign + wholeText,
                isWholeOnly: true
            };
        }

        return {
            whole: signWhole,
            num: remainderText,
            den: denominatorText,
            text: wholeText
                ? (signWhole + ' ' + remainderText + '/' + denominatorText)
                : ((sign ? '-' : '') + remainderText + '/' + denominatorText),
            isWholeOnly: false
        };
    };

    window.chBuildFractionFillShape = window.chBuildFractionFillShape || function(cx, cy, radius, ratio, color, opacity) {
        var safeRatio = Math.max(0, Math.min(1, parseFloat(ratio) || 0));
        if (!safeRatio) return '';

        if (safeRatio >= 0.999999) {
            return '<circle cx="' + cx + '" cy="' + cy + '" r="' + radius + '" fill="' + color + '" opacity="' + (opacity || '0.88') + '"></circle>';
        }

        var angle = Math.PI * 2 * safeRatio;
        var endX = cx + radius * Math.sin(angle);
        var endY = cy - radius * Math.cos(angle);
        var largeArc = safeRatio > 0.5 ? 1 : 0;
        var path = 'M ' + cx + ' ' + cy + ' L ' + cx + ' ' + (cy - radius) + ' A ' + radius + ' ' + radius + ' 0 ' + largeArc + ' 1 ' + endX + ' ' + endY + ' Z';
        return '<path d="' + path + '" fill="' + color + '" opacity="' + (opacity || '0.9') + '"></path>';
    };

    window.chGetFractionBadgeText = window.chGetFractionBadgeText || function(card) {
        if (!card) return '';
        if (card.index === 1 && card.operator !== '-') {
            return '#' + card.index;
        }
        return (card.operator === '-' ? '− ' : '+ ') + '#' + card.index;
    };

    window.chBuildSvgFractionMarkup = window.chBuildSvgFractionMarkup || function(x, y, parts, options) {
        options = options || {};
        if (!parts || !parts.num || !parts.den) {
            return { markup: '', width: 0, height: 0 };
        }

        var color = options.color || 'var(--primary)';
        var wholeFont = options.wholeFont || 24;
        var fracFont = options.fracFont || 18;
        var lineWidth = options.lineWidth || 2.2;
        var lineGap = options.lineGap || 8;
        var fracGap = options.fracGap || Math.max(5, Math.round(fracFont * 0.28));
        var topPadding = options.topPadding || Math.max(4, Math.round(fracFont * 0.22));
        var bottomPadding = options.bottomPadding || Math.max(8, Math.round(fracFont * 0.55));
        var sign = '';
        var wholeText = String(parts.whole || '').trim();
        var numText = String(parts.num || '').trim();
        var denText = String(parts.den || '').trim();

        if (/^-/.test(wholeText)) {
            sign = '-';
            wholeText = wholeText.replace(/^-/, '').trim();
        } else if (/^-/.test(numText)) {
            sign = '-';
            numText = numText.replace(/^-/, '').trim();
        }

        if (!numText || !denText) {
            return { markup: '', width: 0, height: 0 };
        }

        var leadText = (sign + wholeText).trim();
        var leadWidth = leadText ? Math.max(14, Math.round(leadText.length * wholeFont * 0.58)) : 0;
        var fracWidth = Math.max(22, Math.round((Math.max(numText.length, denText.length) * fracFont * 0.62) + 12));
        var totalHeight = 0;
        var startX = x;
        var markup = [];
        var topY = y;
        var numY = topY + topPadding + fracFont;
        var lineY = numY + fracGap;
        var denY = lineY + Math.max(fracFont + 2, Math.round(fracFont * 1.12));
        totalHeight = (denY - topY) + bottomPadding;
        var wholeY = topY + Math.round((totalHeight * 0.64));

        if (leadText) {
            markup.push('<text x="' + startX + '" y="' + wholeY + '" font-size="' + wholeFont + '" font-weight="800" fill="' + color + '" data-ch-no-overlap="true">' + window.chEscapeSvgText(leadText) + '</text>');
            startX += leadWidth + lineGap;
        }

        var centerX = startX + (fracWidth / 2);
        markup.push('<text x="' + centerX + '" y="' + numY + '" font-size="' + fracFont + '" font-weight="800" fill="' + color + '" text-anchor="middle" data-ch-no-overlap="true">' + window.chEscapeSvgText(numText) + '</text>');
        markup.push('<line x1="' + startX + '" y1="' + lineY + '" x2="' + (startX + fracWidth) + '" y2="' + lineY + '" stroke="' + color + '" stroke-width="' + lineWidth + '" stroke-linecap="round"></line>');
        markup.push('<text x="' + centerX + '" y="' + denY + '" font-size="' + fracFont + '" font-weight="800" fill="' + color + '" text-anchor="middle" data-ch-no-overlap="true">' + window.chEscapeSvgText(denText) + '</text>');

        return {
            markup: markup.join(''),
            width: (leadWidth ? (leadWidth + lineGap) : 0) + fracWidth,
            height: totalHeight
        };
    };

    window.chCollectFractionDrawingState = window.chCollectFractionDrawingState || function(container, list) {
        if (!container || !list) return null;

        var items = Array.from(list.querySelectorAll('.ch-fraction-item'));
        if (!items.length) {
            return {
                items: [],
                count: 0
            };
        }

        var fracType = document.getElementById('fracType');
        var isMixed = !!(fracType && fracType.value === 'mixed');
        var signs = Array.from(list.querySelectorAll('.ch-fraction-sign')).map(function(el) {
            return (el.textContent || '+').trim() || '+';
        });
        var palette = ['var(--primary)', 'var(--rose)', 'var(--teal)', 'var(--amber)', '#8b5cf6', '#10b981', '#f97316', '#06b6d4'];
        var boxWidth = container.clientWidth || (container.getBoundingClientRect ? Math.round(container.getBoundingClientRect().width) : 0) || 720;
        var data = [];
        var exactSupported = true;
        var exactNum = 0;
        var exactDen = 1;
        var totalNumeric = 0;
        var epsilon = 1e-9;

        for (var i = 0; i < items.length; i++) {
            var item = items[i];
            var wholeInput = item.querySelector('.ch-whole-input');
            var numInput = item.querySelector('.ch-num');
            var denInput = item.querySelector('.ch-den');
            var whole = isMixed ? (parseFloat(wholeInput ? wholeInput.value : '') || 0) : 0;
            var num = parseFloat(numInput ? numInput.value : '') || 0;
            var den = parseFloat(denInput ? denInput.value : '') || 0;

            if (!(den > 0)) {
                return {
                    error: 'Знаменатель должен быть больше 0',
                    boxWidth: boxWidth
                };
            }

            var sourceImproper = (whole * den) + num;
            var normalizedSign = i === 0 ? '+' : window.chNormalizeFractionOperator(signs[i - 1]);
            var effectiveImproper = i === 0 ? sourceImproper : (normalizedSign === '-' ? -sourceImproper : sourceImproper);
            var contributionSign = effectiveImproper < 0 ? '-' : '+';
            var sourceAbs = Math.abs(sourceImproper);
            var wholePart = Math.floor((sourceAbs + epsilon) / den);
            var remainder = sourceAbs - (wholePart * den);

            if (Math.abs(remainder) < epsilon) remainder = 0;
            if (remainder > den - epsilon) {
                wholePart += 1;
                remainder = 0;
            }

            var fractionRatio = 0;
            if (sourceAbs > epsilon) {
                fractionRatio = wholePart > 0 && !remainder ? 1 : (den > 0 ? Math.max(0, Math.min(1, remainder / den)) : 0);
                if (!fractionRatio && sourceAbs > 0) {
                    fractionRatio = Math.max(0, Math.min(1, sourceAbs / den));
                }
            }

            totalNumeric += den ? (effectiveImproper / den) : 0;

            var canUseExact = Math.abs(sourceImproper - Math.round(sourceImproper)) < epsilon && Math.abs(den - Math.round(den)) < epsilon;
            if (exactSupported && canUseExact) {
                var exactCurrentNum = Math.round(effectiveImproper);
                var exactCurrentDen = Math.round(den);
                if (i === 0) {
                    exactNum = exactCurrentNum;
                    exactDen = exactCurrentDen;
                } else {
                    var commonDen = window.chFractionLcm(exactDen, exactCurrentDen);
                    exactNum = (exactNum * (commonDen / exactDen)) + (exactCurrentNum * (commonDen / exactCurrentDen));
                    exactDen = commonDen;
                    var currentDiv = window.chFractionGcd(exactNum, exactDen);
                    exactNum = exactNum / currentDiv;
                    exactDen = exactDen / currentDiv;
                }
            } else {
                exactSupported = false;
            }

            data.push({
                index: i + 1,
                operator: contributionSign,
                whole: wholePart,
                remainder: remainder,
                label: window.chFormatImproperFractionLabel(sourceAbs, den),
                color: palette[i % palette.length],
                fractionRatio: fractionRatio
            });
        }

        var totalFractionParts = exactSupported ? window.chBuildImproperFractionParts(exactNum, exactDen) : null;

        return {
            items: data,
            count: data.length,
            boxWidth: boxWidth,
            isMobile: window.innerWidth <= 768,
            totalLabel: totalFractionParts ? totalFractionParts.text : window.chTrimSvgNumber(totalNumeric),
            totalFractionParts: totalFractionParts,
            totalDecimal: window.chTrimSvgNumber(totalNumeric),
            countLabel: window.chFormatFractionCountLabel(data.length)
        };
    };

    window.chResolveFractionDrawingMode = window.chResolveFractionDrawingMode || function(state) {
        if (!state || !state.items || !state.items.length) return 'wide';

        var count = state.items.length;
        var boxWidth = state.boxWidth || 0;
        var mode = count >= 9 ? 'dense' : (count >= 5 ? 'compact' : 'wide');

        if (boxWidth && boxWidth < 760 && count >= 4) {
            mode = 'compact';
        }
        if (boxWidth && boxWidth < 620 && count >= 6) {
            mode = 'dense';
        }
        if (state.isMobile) {
            if (count >= 2) mode = 'compact';
            if (count >= 5) mode = 'dense';
        }

        return mode;
    };

    window.chRenderWideFractionSvg = function(state) {
        var count = state.items.length;
        var margin = 24;
        var signWidth = count > 1 ? 30 : 0;
        var maxWidth = state.isMobile ? 680 : 920;
        var minCardWidth = state.isMobile ? 96 : 108;
        var maxCardWidth = state.isMobile ? 118 : 128;
        var usableWidth = maxWidth - (margin * 2) - (Math.max(0, count - 1) * signWidth);
        var cardWidth = Math.max(minCardWidth, Math.min(maxCardWidth, Math.floor(usableWidth / Math.max(1, count))));
        var width = Math.max(state.isMobile ? 196 : 220, (margin * 2) + (count * cardWidth) + (Math.max(0, count - 1) * signWidth));
        var height = 242;
        var parts = [];

        parts.push('<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" style="width:100%;max-width:100%;min-width:0;height:auto;display:block;" xmlns="http://www.w3.org/2000/svg" data-ch-fraction-mode="wide">');
        parts.push('<rect x="10" y="10" width="' + (width - 20) + '" height="' + (height - 20) + '" rx="24" fill="var(--surface-alt)" stroke="var(--border)"></rect>');

        for (var i = 0; i < count; i++) {
            var card = state.items[i];
            var x = margin + (i * (cardWidth + signWidth));
            var centerX = x + (cardWidth / 2);
            var badgeText = window.chGetFractionBadgeText(card);
            var badgeWidth = Math.max(36, Math.min(72, 18 + (badgeText.length * 7)));
            var badgeX = x + 12;
            var circleRadius = cardWidth >= 118 ? 32 : 28;
            var circleY = 98;

            parts.push('<rect x="' + x + '" y="28" width="' + cardWidth + '" height="178" rx="18" fill="var(--surface)" stroke="var(--border)"></rect>');
            if (i > 0) {
                parts.push('<text x="' + (x - (signWidth / 2)) + '" y="110" font-size="28" font-weight="800" fill="var(--muted)" text-anchor="middle" data-ch-no-overlap="true">' + (card.operator === '-' ? '-' : '+') + '</text>');
            }

            parts.push('<rect x="' + badgeX + '" y="40" width="' + badgeWidth + '" height="22" rx="11" fill="' + card.color + '" opacity="0.16"></rect>');
            parts.push('<text x="' + (badgeX + (badgeWidth / 2)) + '" y="55" font-size="11" font-weight="800" fill="' + card.color + '" text-anchor="middle" data-ch-no-overlap="true">' + window.chEscapeSvgText(badgeText) + '</text>');
            parts.push('<circle cx="' + centerX + '" cy="' + circleY + '" r="' + circleRadius + '" fill="var(--surface-alt)" stroke="var(--border)"></circle>');
            parts.push(window.chBuildFractionFillShape(centerX, circleY, circleRadius, card.fractionRatio, card.color, '0.9'));

            if (card.whole > 0) {
                parts.push('<rect x="' + (x + cardWidth - 50) + '" y="40" width="36" height="22" rx="11" fill="' + card.color + '" opacity="0.16"></rect>');
                parts.push('<text x="' + (x + cardWidth - 32) + '" y="55" font-size="11" font-weight="800" fill="' + card.color + '" text-anchor="middle" data-ch-no-overlap="true">' + window.chEscapeSvgText(window.chTrimSvgNumber(card.whole)) + '</text>');
            }

            parts.push('<text x="' + centerX + '" y="164" font-size="18" font-weight="800" fill="var(--dark)" text-anchor="middle" data-ch-no-overlap="true">' + window.chEscapeSvgText(card.label) + '</text>');
        }
        parts.push('</svg>');
        return parts.join('');
    };

    window.chRenderCompactFractionSvg = function(state) {
        var count = state.items.length;
        var margin = 22;
        var gapX = 16;
        var gapY = 16;
        var columns = state.isMobile ? 2 : ((state.boxWidth || 0) >= 980 ? 4 : 3);
        columns = Math.min(columns, count);
        if (columns < 2 && count > 1) columns = 2;

        var targetWidth = state.isMobile
            ? Math.max(460, Math.min(680, Math.round(state.boxWidth || 560)))
            : Math.max(580, Math.min(900, Math.round((state.boxWidth || 760) + 20)));
        var cardWidth = Math.floor((targetWidth - (margin * 2) - (gapX * Math.max(0, columns - 1))) / Math.max(1, columns));
        cardWidth = Math.max(146, Math.min(192, cardWidth));
        var width = (margin * 2) + (columns * cardWidth) + (gapX * Math.max(0, columns - 1));
        var cardHeight = state.isMobile ? 108 : 116;
        var rows = Math.ceil(count / columns);
        var gridTop = 52;
        var gridBottom = gridTop + (rows * cardHeight) + (Math.max(0, rows - 1) * gapY);
        var height = gridBottom + 34;
        var parts = [];

        parts.push('<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" style="width:100%;max-width:100%;min-width:0;height:auto;display:block;" xmlns="http://www.w3.org/2000/svg" data-ch-fraction-mode="compact">');
        parts.push('<rect x="10" y="10" width="' + (width - 20) + '" height="' + (height - 20) + '" rx="24" fill="var(--surface-alt)" stroke="var(--border)"></rect>');
        parts.push('<text x="' + margin + '" y="36" font-size="15" font-weight="800" fill="var(--dark)" data-ch-no-overlap="true">Доли по слагаемым</text>');
        parts.push('<rect x="' + (width - margin - 116) + '" y="20" width="116" height="26" rx="13" fill="var(--surface)" stroke="var(--border)"></rect>');
        parts.push('<text x="' + (width - margin - 58) + '" y="37" font-size="12" font-weight="700" fill="var(--muted)" text-anchor="middle" data-ch-no-overlap="true">' + window.chEscapeSvgText(state.countLabel) + '</text>');

        for (var i = 0; i < count; i++) {
            var card = state.items[i];
            var row = Math.floor(i / columns);
            var col = i % columns;
            var x = margin + (col * (cardWidth + gapX));
            var y = gridTop + (row * (cardHeight + gapY));
            var badgeText = window.chGetFractionBadgeText(card);
            var badgeWidth = Math.max(34, Math.min(72, 18 + (badgeText.length * 6.6)));
            var trackX = x + 16;
            var trackY = y + cardHeight - 28;
            var trackWidth = cardWidth - 32;
            var fillWidth = Math.max(0, Math.min(trackWidth, trackWidth * card.fractionRatio));

            parts.push('<rect x="' + x + '" y="' + y + '" width="' + cardWidth + '" height="' + cardHeight + '" rx="18" fill="var(--surface)" stroke="var(--border)"></rect>');
            parts.push('<rect x="' + (x + 14) + '" y="' + (y + 14) + '" width="' + badgeWidth + '" height="22" rx="11" fill="' + card.color + '" opacity="0.15"></rect>');
            parts.push('<text x="' + (x + 14 + (badgeWidth / 2)) + '" y="' + (y + 29) + '" font-size="11" font-weight="800" fill="' + card.color + '" text-anchor="middle" data-ch-no-overlap="true">' + window.chEscapeSvgText(badgeText) + '</text>');

            if (card.whole > 0) {
                parts.push('<rect x="' + (x + cardWidth - 48) + '" y="' + (y + 14) + '" width="34" height="22" rx="11" fill="' + card.color + '" opacity="0.15"></rect>');
                parts.push('<text x="' + (x + cardWidth - 31) + '" y="' + (y + 29) + '" font-size="11" font-weight="800" fill="' + card.color + '" text-anchor="middle" data-ch-no-overlap="true">' + window.chEscapeSvgText(window.chTrimSvgNumber(card.whole)) + '</text>');
            }

            parts.push('<text x="' + (x + (cardWidth / 2)) + '" y="' + (y + 66) + '" font-size="' + (state.isMobile ? 18 : 20) + '" font-weight="800" fill="var(--dark)" text-anchor="middle" data-ch-no-overlap="true">' + window.chEscapeSvgText(card.label) + '</text>');
            parts.push('<rect x="' + trackX + '" y="' + trackY + '" width="' + trackWidth + '" height="10" rx="5" fill="var(--surface-alt)" stroke="var(--border)"></rect>');
            if (fillWidth > 0) {
                parts.push('<rect x="' + trackX + '" y="' + trackY + '" width="' + fillWidth + '" height="10" rx="5" fill="' + card.color + '" opacity="0.9"></rect>');
            }
        }
        parts.push('</svg>');
        return parts.join('');
    };

    window.chRenderDenseFractionSvg = function(state) {
        var count = state.items.length;
        var margin = 20;
        var width = state.isMobile
            ? Math.max(460, Math.min(680, Math.round(state.boxWidth || 560)))
            : Math.max(600, Math.min(880, Math.round((state.boxWidth || 760) + 20)));
        var stripY = 54;
        var stripHeight = 92;
        var stripInnerY = stripY + 24;
        var stripInnerWidth = width - (margin * 2) - 28;
        var barGap = count > 12 ? 6 : 8;
        var barWidth = Math.floor((stripInnerWidth - (Math.max(0, count - 1) * barGap)) / Math.max(1, count));
        var trackHeight = 34;
        var barBaseY;
        var barsStartX;
        var height;
        var parts = [];

        barWidth = Math.max(8, Math.min(24, barWidth));
        barBaseY = stripInnerY + trackHeight;
        barsStartX = Math.max(margin + 14, margin + ((width - (margin * 2) - ((barWidth * count) + (Math.max(0, count - 1) * barGap))) / 2));
        height = stripY + stripHeight + 36;

        parts.push('<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" style="width:100%;max-width:100%;min-width:0;height:auto;display:block;" xmlns="http://www.w3.org/2000/svg" data-ch-fraction-mode="dense">');
        parts.push('<rect x="10" y="10" width="' + (width - 20) + '" height="' + (height - 20) + '" rx="24" fill="var(--surface-alt)" stroke="var(--border)"></rect>');
        parts.push('<rect x="' + (width - margin - 116) + '" y="18" width="116" height="24" rx="12" fill="var(--surface)" stroke="var(--border)"></rect>');
        parts.push('<text x="' + (width - margin - 58) + '" y="34" font-size="12" font-weight="700" fill="var(--muted)" text-anchor="middle" data-ch-no-overlap="true">' + window.chEscapeSvgText(state.countLabel) + '</text>');

        parts.push('<rect x="' + margin + '" y="' + stripY + '" width="' + (width - (margin * 2)) + '" height="' + stripHeight + '" rx="18" fill="var(--surface)" stroke="var(--border)"></rect>');
        parts.push('<text x="' + (margin + 16) + '" y="' + (stripY + 18) + '" font-size="11" font-weight="800" fill="var(--muted)" data-ch-no-overlap="true">Доли по слагаемым</text>');

        for (var j = 0; j < count; j++) {
            var barCard = state.items[j];
            var barX = barsStartX + (j * (barWidth + barGap));
            var barFillHeight = Math.max(0, Math.min(trackHeight, trackHeight * barCard.fractionRatio));

            parts.push('<rect x="' + barX + '" y="' + stripInnerY + '" width="' + barWidth + '" height="' + trackHeight + '" rx="' + Math.min(6, Math.floor(barWidth / 2)) + '" fill="var(--surface-alt)" stroke="var(--border)"></rect>');
            if (barFillHeight > 0) {
                parts.push('<rect x="' + barX + '" y="' + (barBaseY - barFillHeight) + '" width="' + barWidth + '" height="' + barFillHeight + '" rx="' + Math.min(6, Math.floor(barWidth / 2)) + '" fill="' + barCard.color + '" opacity="0.92"></rect>');
            }
            if (barCard.whole > 0) {
                parts.push('<text x="' + (barX + (barWidth / 2)) + '" y="' + (stripInnerY - 2) + '" font-size="9" font-weight="800" fill="' + barCard.color + '" text-anchor="middle" data-ch-no-overlap="true">' + window.chEscapeSvgText(window.chTrimSvgNumber(barCard.whole)) + '</text>');
            }
            parts.push('<text x="' + (barX + (barWidth / 2)) + '" y="' + (stripY + stripHeight - 10) + '" font-size="9" font-weight="700" fill="var(--muted)" text-anchor="middle" data-ch-no-overlap="true">#' + (j + 1) + '</text>');
        }
        parts.push('</svg>');
        return parts.join('');
    };

    window.chRenderFractionDrawing = function() {
        var container = document.getElementById('svgContainer');
        var list = document.getElementById('fractionsList');
        if (!container || !list) return;

        var box = container.closest ? container.closest('.calc-svg-box') : null;
        var holder = container.closest ? container.closest('.custom-calculator-holder') : null;
        var syncLayout = function() {
            try {
                if (typeof window.chNormalizeSvgBoxLayout === 'function') {
                    window.chNormalizeSvgBoxLayout(holder || document);
                }
            } catch (e) {}
        };

        if (box) {
            box.classList.add('ch-fraction-svg-box');
            box.classList.remove('ch-svg-scrollable');
            if (window.innerWidth <= 768) {
                box.style.overflowX = 'hidden';
                box.style.overflowY = 'visible';
            }
        }

        var state = window.chCollectFractionDrawingState(container, list);
        if (!state) {
            container.innerHTML = '';
            syncLayout();
            return;
        }

        if (state.error) {
            container.innerHTML = '<svg viewBox="0 0 640 180" width="100%" style="width:100%;max-width:100%;min-width:0;height:auto;display:block;" xmlns="http://www.w3.org/2000/svg" data-ch-fraction-mode="wide"><rect x="12" y="12" width="616" height="156" rx="18" fill="var(--surface-alt)" stroke="var(--border)"></rect><text x="320" y="102" font-size="24" font-weight="800" fill="var(--rose)" text-anchor="middle" data-ch-no-overlap="true">' + window.chEscapeSvgText(state.error) + '</text></svg>';
            syncLayout();
            return;
        }

        if (!state.items || !state.items.length) {
            container.innerHTML = '';
            syncLayout();
            return;
        }

        var mode = window.chResolveFractionDrawingMode(state);
        var svg = mode === 'dense'
            ? window.chRenderDenseFractionSvg(state)
            : (mode === 'compact' ? window.chRenderCompactFractionSvg(state) : window.chRenderWideFractionSvg(state));

        container.innerHTML = svg;
        syncLayout();
    };

    window.chWrapFractionDrawing = window.chWrapFractionDrawing || function() {
        if (!document.getElementById('fractionsList') || !document.getElementById('svgContainer')) return;
        window.chWrapFunctionOnce('updateDrawing', '__chFractionWrapped', function(original) {
            return function() {
                var result = original.apply(this, arguments);
                try {
                    window.chRenderFractionDrawing();
                } catch (e) {}
                if (typeof window.chPostProcessSvg === 'function') {
                    window.chPostProcessSvg(document);
                }
                return result;
            };
        });
    };

    window.chBuildFractionItemNode = window.chBuildFractionItemNode || function(options) {
        options = options || {};

        var item = document.createElement('div');
        item.className = 'ch-fraction-item';

        var wholeInput = document.createElement('input');
        wholeInput.type = 'number';
        wholeInput.className = 'calc-input ch-whole-input';
        wholeInput.placeholder = '\u0426\u0435\u043b';
        wholeInput.value = options.wholeValue !== undefined && options.wholeValue !== null ? String(options.wholeValue) : '';
        wholeInput.style.display = options.showWhole ? 'block' : 'none';
        wholeInput.setAttribute('oninput', 'window.updateDrawing()');
        item.appendChild(wholeInput);

        var fractionCol = document.createElement('div');
        fractionCol.className = 'ch-fraction-col';

        var numInput = document.createElement('input');
        numInput.type = 'number';
        numInput.className = 'calc-input ch-frac-input ch-num';
        numInput.placeholder = '\u0427\u0438\u0441\u043b';
        numInput.value = options.numValue !== undefined && options.numValue !== null ? String(options.numValue) : '1';
        numInput.setAttribute('oninput', 'window.updateDrawing()');
        fractionCol.appendChild(numInput);

        var divider = document.createElement('div');
        divider.className = 'ch-fraction-divider';
        fractionCol.appendChild(divider);

        var denInput = document.createElement('input');
        denInput.type = 'number';
        denInput.className = 'calc-input ch-frac-input ch-den';
        denInput.placeholder = '\u0417\u043d\u0430\u043c';
        denInput.value = options.denValue !== undefined && options.denValue !== null ? String(options.denValue) : '1';
        denInput.setAttribute('oninput', 'window.updateDrawing()');
        fractionCol.appendChild(denInput);

        item.appendChild(fractionCol);
        return item;
    };

    window.chBuildFractionSignNode = window.chBuildFractionSignNode || function(signText) {
        var sign = document.createElement('div');
        sign.className = 'ch-fraction-sign';
        sign.textContent = (signText || '+').trim() || '+';
        return sign;
    };

    window.chNormalizeFractionListMarkup = window.chNormalizeFractionListMarkup || function() {
        var list = document.getElementById('fractionsList');
        if (!list) return;

        var rawItems = Array.from(list.querySelectorAll('.ch-fraction-item'));
        if (!rawItems.length) return;

        var fracType = document.getElementById('fracType');
        var isMixed = !!(fracType && fracType.value === 'mixed');
        var rawSigns = Array.from(list.querySelectorAll('.ch-fraction-sign')).map(function(node) {
            return (node.textContent || '').replace(/\s+/g, ' ').trim() || '+';
        });
        var actions = list.querySelector('.ch-frac-actions');
        var actionsClone = actions ? actions.cloneNode(true) : null;

        var records = rawItems.map(function(item, index) {
            var wholeInput = item.querySelector('.ch-whole-input');
            var numInput = item.querySelector('.ch-num');
            var denInput = item.querySelector('.ch-den');

            return {
                wholeValue: wholeInput ? (wholeInput.value || '') : '',
                numValue: numInput ? (numInput.value || '1') : '1',
                denValue: denInput ? (denInput.value || '1') : '1',
                sign: index > 0 ? (rawSigns[index - 1] || '+') : ''
            };
        });

        var fragment = document.createDocumentFragment();
        records.forEach(function(record, index) {
            if (index > 0) {
                fragment.appendChild(window.chBuildFractionSignNode(record.sign));
            }
            fragment.appendChild(window.chBuildFractionItemNode({
                wholeValue: record.wholeValue,
                numValue: record.numValue,
                denValue: record.denValue,
                showWhole: isMixed
            }));
        });

        if (actionsClone) {
            fragment.appendChild(actionsClone);
        }

        list.innerHTML = '';
        list.appendChild(fragment);
    };

    window.chFinalizeFractionUi = window.chFinalizeFractionUi || function() {
        window.chRunTasks(['chNormalizeFractionListMarkup', 'chSyncFractionMode']);
        if (typeof window.updateDrawing === 'function') {
            try {
                window.updateDrawing();
            } catch (e) {}
        }
    };

    window.chMutateFractionList = window.chMutateFractionList || function(mutator) {
        var list = document.getElementById('fractionsList');
        if (!list || typeof mutator !== 'function') return;

        try {
            window.chNormalizeFractionListMarkup();
        } catch (e) {}

        mutator(list);
        window.chFinalizeFractionUi();
    };

    window.chSysAddFraction = window.chSysAddFraction || function() {
        window.chMutateFractionList(function(list) {
            var fracType = document.getElementById('fracType');
            var isMixed = !!(fracType && fracType.value === 'mixed');
            var existingItems = Array.from(list.children).filter(function(child) {
                return child.classList && child.classList.contains('ch-fraction-item');
            });
            var existingSigns = Array.from(list.querySelectorAll('.ch-fraction-sign'));
            var signText = existingSigns.length ? ((existingSigns[0].textContent || '+').trim() || '+') : '+';
            var actions = list.querySelector('.ch-frac-actions');

            if (existingItems.length > 0) {
                list.insertBefore(window.chBuildFractionSignNode(signText), actions || null);
            }

            list.insertBefore(window.chBuildFractionItemNode({
                wholeValue: isMixed ? '0' : '',
                numValue: '1',
                denValue: '1',
                showWhole: isMixed
            }), actions || null);
        });
    };

    window.chSysRemoveFraction = window.chSysRemoveFraction || function() {
        window.chMutateFractionList(function(list) {
            var directChildren = Array.from(list.children);
            var itemIndexes = directChildren.reduce(function(acc, child, index) {
                if (child.classList && child.classList.contains('ch-fraction-item')) {
                    acc.push(index);
                }
                return acc;
            }, []);

            if (itemIndexes.length <= 2) return;

            var lastItemIndex = itemIndexes[itemIndexes.length - 1];
            var lastItem = directChildren[lastItemIndex];
            if (lastItem && lastItem.parentNode === list) {
                list.removeChild(lastItem);
            }

            for (var i = lastItemIndex - 1; i >= 0; i--) {
                var prevNode = directChildren[i];
                if (prevNode && prevNode.classList && prevNode.classList.contains('ch-fraction-sign') && prevNode.parentNode === list) {
                    list.removeChild(prevNode);
                    break;
                }
            }
        });
    };

    window.chNormalizeFractionLayout = function() {
        if (!document.getElementById('fractionsList') || !document.getElementById('fracType')) return;
        var methodEl = document.getElementById('calcMethod');
        if (methodEl) {
            methodEl.value = 'method1';
            var methodGroup = methodEl.closest('.calc-group');
            if (methodGroup) {
                methodGroup.style.setProperty('display', 'none', 'important');
            }
            var firstGrid = document.getElementById('grid_method1');
            if (firstGrid) {
                firstGrid.style.setProperty('display', 'grid', 'important');
            }
            document.querySelectorAll('.ch-mode-grid').forEach(function(grid) {
                if (grid.id !== 'grid_method1') {
                    grid.style.setProperty('display', 'none', 'important');
                }
            });
        }
    };

    window.chInitFractionUi = function() {
        if (!document.getElementById('fractionsList')) return;
        window.chRunTasks([
            'chWrapSvgLabelPostProcess',
            'chWrapFractionDrawing',
            'chNormalizeFractionListMarkup',
            'chNormalizeFractionLayout',
            'chSyncFractionMode'
        ]);
        if (typeof window.updateDrawing === 'function') {
            try {
                window.updateDrawing();
            } catch (e) {}
        }
    };

    document.addEventListener('change', function(e) {
        if (e.target && e.target.id === 'fracType') {
            setTimeout(window.chInitFractionUi, 0);
        }
    });
}
