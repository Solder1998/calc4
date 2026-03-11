// Calculator runtime: SVG and diagram helpers
if (typeof window.chCalculatorRuntimeSvgInitDone === 'undefined') {
    window.chCalculatorRuntimeSvgInitDone = true;

    var originalInputDescriptor = window.chGetOriginalInputDescriptor();

    window.chTrimSvgNumber = window.chTrimSvgNumber || function(value) {
        if (value === null || value === undefined || value === '') return '';
        var str = String(value).replace(/\s/g, '').replace(/,/g, '.');
        var num = parseFloat(str);
        if (!isFinite(num)) return String(value);
        var rounded = Math.round(num * 1000000) / 1000000;
        return String(rounded).replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.0+$/, '');
    };

    window.chExtractSvgParamSymbol = window.chExtractSvgParamSymbol || function(labelText) {
        labelText = String(labelText || '').replace(/\s+/g, ' ').trim();
        var match = labelText.match(/\b([A-Za-z]{1,3})\b(?!.*\b[A-Za-z]{1,3}\b)/);
        return match ? match[1] : '';
    };

    window.chNormalizeSvgTextSpacing = window.chNormalizeSvgTextSpacing || function(text) {
        return String(text || '')
            .replace(/\s+/g, ' ')
            .replace(/([₽€$%°№℃])(?=\p{L})/gu, '$1 ')
            .replace(/([0-9])(?=\p{L})/gu, '$1 ')
            .replace(/(\p{Ll})(?=\p{Lu})/gu, '$1 ')
            .replace(/([:;,.!?])(?=\p{L})/gu, '$1 ')
            .replace(/\s{2,}/g, ' ')
            .trim();
    };

    window.chRepairBrokenSvgTextNodes = window.chRepairBrokenSvgTextNodes || function(svg) {
        if (!svg || typeof svg.querySelectorAll !== 'function') return;

        var allowedChildren = {
            tspan: true,
            textpath: true,
            title: true,
            desc: true,
            a: true,
            animate: true,
            animatemotion: true,
            animatetransform: true,
            set: true
        };
        var inlineHtmlTags = {
            b: true,
            strong: true,
            i: true,
            em: true,
            small: true,
            span: true,
            mark: true,
            sup: true,
            sub: true
        };

        for (var pass = 0; pass < 4; pass++) {
            var changed = false;

            Array.from(svg.querySelectorAll('text')).forEach(function(node) {
                var directChildren = Array.from(node.children || []);
                if (!directChildren.length) return;

                var host = node;
                while (host.parentNode && host.parentNode.nodeType === 1 && String(host.parentNode.tagName || '').toLowerCase() === 'text') {
                    host = host.parentNode;
                }

                var targetParent = host.parentNode;
                if (!targetParent) return;

                var insertionPoint = host;
                directChildren.forEach(function(child) {
                    var tag = String(child.tagName || '').toLowerCase();
                    if (allowedChildren[tag]) return;
                    if (inlineHtmlTags[tag]) {
                        var replacementText = child.textContent || '';
                        if (replacementText) {
                            node.insertBefore(document.createTextNode(replacementText), child);
                        }
                        node.removeChild(child);
                        changed = true;
                        return;
                    }

                    targetParent.insertBefore(child, insertionPoint.nextSibling);
                    insertionPoint = child;
                    changed = true;
                });
            });

            if (!changed) break;
        }
    };

    window.chIsTinySvgViewport = window.chIsTinySvgViewport || function(viewBoxWidth, viewBoxHeight) {
        var width = parseFloat(viewBoxWidth) || 0;
        var height = parseFloat(viewBoxHeight) || 0;
        return !!(width && height && width <= 140 && height <= 140);
    };

    window.chCollectVisibleSvgParams = function() {
        var modeElem = document.getElementById('calcMethod');
        var holder = modeElem ? (modeElem.closest('.custom-calculator-holder') || document) : (document.querySelector('.custom-calculator-holder') || document);
        var scope = modeElem ? window.chResolveModeGrid(holder, modeElem.value) : null;
        if (!scope && holder && holder.querySelector) scope = holder.querySelector('.calc-wrapper');
        if (!scope) scope = document.querySelector('.calc-wrapper');
        if (!scope) return [];

        return Array.from(scope.querySelectorAll('.calc-group')).map(function(group, index) {
            if (group.querySelector('#chGlobalResultUnit, #chGlobalRounding')) return null;

            var label = group.querySelector('label');
            var input = Array.from(group.querySelectorAll('input:not(.calc-range)')).find(function(el) {
                return el.type !== 'hidden';
            });
            if (!label || !input) return null;

            var symbol = window.chExtractSvgParamSymbol(label.textContent || '');
            if (!symbol) return null;

            var select = Array.from(group.querySelectorAll('select')).find(function(el) {
                return el.id !== 'chGlobalResultUnit' && el.id !== 'chGlobalRounding';
            });
            var unitText = '';
            if (select) {
                unitText = window.chReadSelectText(select);
            } else if (typeof window.chFindSiblingUnitSelectForFieldGroup === 'function') {
                var siblingUnitSelect = window.chFindSiblingUnitSelectForFieldGroup(group);
                if (siblingUnitSelect) unitText = window.chReadSelectText(siblingUnitSelect);
            } else {
                var unitEl = group.querySelector('.ch-unit-text');
                if (unitEl) unitText = (unitEl.textContent || '').trim();
            }

            var rawValue = originalInputDescriptor.get.call(input) || input.value || '';
            var displayValue = window.chTrimSvgNumber(rawValue);
            if (!displayValue) return null;

            var markerClass = group.dataset.chMarkerClass || Array.from(group.classList).find(function(cls) {
                return /^ch-marker-/.test(cls) && cls !== 'ch-marker-none';
            }) || (window.chMarkerPalette || ['ch-marker-blue'])[index % (window.chMarkerPalette || ['ch-marker-blue']).length];

            return {
                symbol: symbol,
                text: symbol + ' = ' + displayValue + (unitText ? ' ' + unitText : ''),
                markerClass: markerClass,
                color: window.chGetMarkerColorValue(markerClass)
            };
        }).filter(Boolean);
    };

    window.chNormalizeSvgLabels = function() {
        var container = document.getElementById('svgContainer');
        if (!container) return;
        var svg = container.querySelector('svg');
        if (!svg) return;
        var rawViewBox = String(svg.getAttribute('viewBox') || '').trim().split(/\s+/);
        var viewBoxWidth = rawViewBox.length === 4 ? (parseFloat(rawViewBox[2]) || 0) : 0;
        var viewBoxHeight = rawViewBox.length === 4 ? (parseFloat(rawViewBox[3]) || 0) : 0;
        var tinySvg = !!window.chIsTinySvgViewport(viewBoxWidth, viewBoxHeight);

        window.chRepairBrokenSvgTextNodes(svg);

        Array.from(svg.querySelectorAll('text')).forEach(function(node) {
            var normalized = (node.textContent || '').replace(/-?\d+(?:[.,]\d+)?/g, function(match) {
                return /[.,]/.test(match) ? window.chTrimSvgNumber(match) : match;
            });
            normalized = window.chNormalizeSvgTextSpacing(normalized);
            if (normalized) node.textContent = normalized;

            node.setAttribute('paint-order', 'stroke');
            node.setAttribute('stroke', 'var(--surface)');
            node.setAttribute('stroke-width', '3');
            node.setAttribute('stroke-linejoin', 'round');
            node.style.paintOrder = 'stroke';
            node.style.stroke = 'var(--surface)';
            node.style.strokeWidth = '3px';
            node.style.strokeLinejoin = 'round';
            node.style.fontWeight = '700';

            var currentSize = parseFloat(node.getAttribute('font-size') || node.style.fontSize || '0') || 0;
            var minSize = /^[A-Za-z]{1,3}\s*=/.test(normalized) ? (normalized.length > 16 ? 16 : 17) : (/[:=]/.test(normalized) ? 15 : 13.5);
            if (tinySvg) {
                minSize = /^[A-Za-z]{1,3}\s*=/.test(normalized)
                    ? 11.5
                    : (/[:=]/.test(normalized) ? 11 : 9.5);
            }
            if (currentSize < minSize) {
                node.setAttribute('font-size', String(minSize));
                node.style.fontSize = minSize + 'px';
            }
        });

        var visibleParams = window.chCollectVisibleSvgParams();
        var visibleBySymbol = {};
        visibleParams.forEach(function(item) {
            visibleBySymbol[String(item.symbol || '').toLowerCase()] = item;
        });

        var paramTextNodes = Array.from(svg.querySelectorAll('text')).filter(function(node) {
            return /^[A-Za-z]{1,3}\s*=/.test((node.textContent || '').trim());
        });

        if (visibleParams.length > 0) {
            paramTextNodes.forEach(function(node) {
                var symbol = window.chExtractSvgParamSymbol(node.textContent || '');
                var item = symbol ? visibleBySymbol[String(symbol).toLowerCase()] : null;
                if (!item && visibleParams.length === 1) item = visibleParams[0];
                if (!item) return;
                node.textContent = item.text;
                node.setAttribute('data-ch-param-label', 'true');
                node.style.fontSize = item.text.length > 16 ? '16px' : '17px';
                node.setAttribute('font-size', item.text.length > 16 ? '16' : '17');
                node.style.fontWeight = '800';
                if (item.color) {
                    node.setAttribute('fill', item.color);
                    node.style.fill = item.color;
                }
            });
        }
    };

    window.chFitSvgTextToViewBox = window.chFitSvgTextToViewBox || function() {
        var container = document.getElementById('svgContainer');
        if (!container) return;
        var svg = container.querySelector('svg');
        if (!svg || typeof svg.querySelectorAll !== 'function') return;

        var rawViewBox = String(svg.getAttribute('viewBox') || '').trim().split(/\s+/);
        var viewBoxWidth = rawViewBox.length === 4 ? (parseFloat(rawViewBox[2]) || 0) : 0;
        var viewBoxHeight = rawViewBox.length === 4 ? (parseFloat(rawViewBox[3]) || 0) : 0;
        var compactSvg = !!(viewBoxHeight && viewBoxHeight <= 90);
        var tinySvg = !!window.chIsTinySvgViewport(viewBoxWidth, viewBoxHeight);

        Array.from(svg.querySelectorAll('text')).forEach(function(node) {
            if (node.closest && node.closest('defs')) return;
            if (node.closest && node.closest('svg[data-ch-fraction-mode]')) return;

            var text = (node.textContent || '').replace(/\s+/g, ' ').trim();
            if (!text) return;

            var x = parseFloat(node.getAttribute('x') || '0') || 0;
            var anchor = String(node.getAttribute('text-anchor') || 'start').toLowerCase();
            var fontSize = parseFloat(node.getAttribute('font-size') || node.style.fontSize || '0') || 12;
            var centerLabel = tinySvg && anchor === 'middle' && viewBoxWidth && Math.abs(x - (viewBoxWidth / 2)) <= Math.max(6, viewBoxWidth * 0.14);
            if (tinySvg) {
                fontSize = Math.max(centerLabel ? 11.5 : 10.5, Math.min(fontSize, centerLabel ? 13.5 : 12));
            } else if (compactSvg) {
                fontSize = Math.max(11.5, Math.min(fontSize, Math.max(11.5, Math.min(12.5, viewBoxHeight * 0.24))));
            } else {
                fontSize = Math.max(13.5, fontSize);
            }

            var applyTextMetrics = function(size) {
                var strokeWidth = tinySvg
                    ? Math.max(0.35, Math.min(0.95, size * 0.065))
                    : Math.max(0.8, Math.min(2.2, size * 0.09));
                node.setAttribute('font-size', String(Math.round(size * 1000) / 1000));
                node.style.fontSize = size + 'px';
                node.setAttribute('stroke-width', String(Math.round(strokeWidth * 1000) / 1000));
                node.style.strokeWidth = strokeWidth + 'px';
                node.setAttribute('vector-effect', 'non-scaling-stroke');
                node.style.vectorEffect = 'non-scaling-stroke';
            };

            applyTextMetrics(fontSize);

            if (!viewBoxWidth || !viewBoxHeight || typeof node.getBBox !== 'function') return;

            for (var attempt = 0; attempt < 10; attempt++) {
                var bbox = null;
                try { bbox = node.getBBox(); } catch (e) {}
                if (!bbox || !bbox.width || !bbox.height) break;

                var padding = tinySvg ? 1.5 : (compactSvg ? 2 : 4);
                var availableWidth = 0;
                if (anchor === 'middle') {
                    availableWidth = Math.max(0, (Math.min(x, viewBoxWidth - x) * 2) - (padding * 2));
                } else if (anchor === 'end') {
                    availableWidth = Math.max(0, x - (padding * 2));
                } else {
                    availableWidth = Math.max(0, viewBoxWidth - x - (padding * 2));
                }

                var fitsWidth = !availableWidth || bbox.width <= availableWidth;
                var fitsBounds = bbox.x >= padding && (bbox.x + bbox.width) <= (viewBoxWidth - padding);
                var fitsHeight = bbox.y >= 0 && (bbox.y + bbox.height) <= (viewBoxHeight - padding + 1);
                if (fitsWidth && fitsBounds && fitsHeight) break;

                var overflowLeft = padding - bbox.x;
                var overflowRight = (bbox.x + bbox.width) - (viewBoxWidth - padding);
                if (viewBoxWidth && (overflowLeft > 0 || overflowRight > 0)) {
                    var nextX = x;
                    if (anchor === 'middle') {
                        nextX = x + ((overflowLeft > 0 ? overflowLeft : 0) - (overflowRight > 0 ? overflowRight : 0)) / 2;
                    } else if (anchor === 'end') {
                        nextX = x + (overflowLeft > 0 ? overflowLeft : 0) - (overflowRight > 0 ? overflowRight : 0);
                    } else {
                        nextX = x + (overflowLeft > 0 ? overflowLeft : 0) - (overflowRight > 0 ? overflowRight : 0);
                    }
                    if (Math.abs(nextX - x) > 0.25) {
                        x = nextX;
                        node.setAttribute('x', String(Math.round(x * 1000) / 1000));
                        continue;
                    }
                }

                var minFontSize = tinySvg ? (centerLabel ? 10.5 : 9.5) : (compactSvg ? 11.5 : 12.5);
                if (fontSize <= minFontSize) break;
                fontSize = Math.max(minFontSize, fontSize - (tinySvg ? 0.5 : 1));
                applyTextMetrics(fontSize);
            }
        });
    };

    window.chAvoidSvgTextOverlap = window.chAvoidSvgTextOverlap || function() {
        var container = document.getElementById('svgContainer');
        if (!container) return;
        var svg = container.querySelector('svg');
        if (!svg || typeof svg.querySelectorAll !== 'function') return;

        var rawViewBox = String(svg.getAttribute('viewBox') || '').trim().split(/\s+/);
        var viewBoxWidth = rawViewBox.length === 4 ? (parseFloat(rawViewBox[2]) || 0) : 0;
        var viewBoxHeight = rawViewBox.length === 4 ? (parseFloat(rawViewBox[3]) || 0) : 0;
        if (!viewBoxWidth) {
            viewBoxWidth = svg.clientWidth || (svg.getBoundingClientRect ? svg.getBoundingClientRect().width : 0) || 0;
        }
        if (window.chIsTinySvgViewport(viewBoxWidth, viewBoxHeight)) return;

        var rows = [];
        Array.from(svg.querySelectorAll('text')).forEach(function(node) {
            var text = (node.textContent || '').replace(/\s+/g, ' ').trim();
            if (!text || typeof node.getBBox !== 'function') return;
            if (node.closest && node.closest('defs')) return;
            if (node.closest && node.closest('svg[data-ch-fraction-mode]')) return;
            if (node.getAttribute('data-ch-no-overlap') === 'true') return;

            var bbox = null;
            try { bbox = node.getBBox(); } catch (e) {}
            if (!bbox || !bbox.width || !bbox.height) return;

            var centerY = bbox.y + (bbox.height / 2);
            var row = rows.find(function(item) {
                return Math.abs(item.centerY - centerY) <= Math.max(12, bbox.height * 0.7);
            });

            if (!row) {
                row = { centerY: centerY, items: [] };
                rows.push(row);
            }

            row.items.push({
                node: node,
                baseX: parseFloat(node.getAttribute('x') || '0') || 0,
                baseY: parseFloat(node.getAttribute('y') || '0') || 0
            });
        });

        rows.forEach(function(row) {
            row.items.sort(function(a, b) {
                var aBox = null;
                var bBox = null;
                try { aBox = a.node.getBBox(); } catch (e) {}
                try { bBox = b.node.getBBox(); } catch (e) {}
                return (aBox ? aBox.x : 0) - (bBox ? bBox.x : 0);
            });

            for (var i = 1; i < row.items.length; i++) {
                var prev = row.items[i - 1];
                var curr = row.items[i];
                var prevBox = null;
                var currBox = null;

                try { prevBox = prev.node.getBBox(); } catch (e) {}
                try { currBox = curr.node.getBBox(); } catch (e) {}
                if (!prevBox || !currBox || !prevBox.width || !currBox.width) continue;

                var verticalOverlap = Math.abs((prevBox.y + prevBox.height / 2) - (currBox.y + currBox.height / 2)) <= Math.max(prevBox.height, currBox.height);
                var overlapX = (prevBox.x + prevBox.width + 10) - currBox.x;
                if (!verticalOverlap || overlapX <= 0) continue;

                var anchor = String(curr.node.getAttribute('text-anchor') || 'start').toLowerCase();
                var nextX = prevBox.x + prevBox.width + 12;
                if (anchor === 'middle') nextX += currBox.width / 2;
                if (anchor === 'end') nextX += currBox.width;

                curr.node.setAttribute('x', String(Math.round(nextX * 1000) / 1000));

                try { currBox = curr.node.getBBox(); } catch (e) {}
                if (viewBoxWidth && currBox && (currBox.x + currBox.width > viewBoxWidth - 6)) {
                    curr.node.setAttribute('x', String(curr.baseX));
                    curr.node.setAttribute('y', String(Math.round((curr.baseY + Math.max(18, currBox.height + 8)) * 1000) / 1000));
                }
            }
        });
    };

    window.chNormalizeSvgBoxLayout = window.chNormalizeSvgBoxLayout || function(root) {
        var scope = root || document;
        var holders = window.chGetCalcHolders(scope);

        holders.forEach(function(holder) {
            holder.querySelectorAll('.calc-svg-box').forEach(function(box) {
                var svg = box.querySelector('svg');
                if (!svg) {
                    box.classList.remove('ch-svg-scrollable');
                    return;
                }

                var isMobile = window.innerWidth <= 768;
                var boxWidth = box.clientWidth || 0;
                var rawViewBox = String(svg.getAttribute('viewBox') || '').trim().split(/\s+/);
                var viewBoxWidth = rawViewBox.length === 4 ? (parseFloat(rawViewBox[2]) || 0) : 0;

                svg.style.margin = '0';

                if (isMobile) {
                    box.style.justifyContent = 'flex-start';
                    box.style.overflowX = 'hidden';
                    box.style.overflowY = 'visible';

                    if (box.classList.contains('ch-fraction-svg-box') || (boxWidth && viewBoxWidth && viewBoxWidth <= 680)) {
                        svg.style.minWidth = '0px';
                        svg.style.width = '100%';
                        svg.style.maxWidth = '100%';
                    } else {
                        svg.style.width = 'auto';
                        svg.style.maxWidth = '100%';
                    }
                } else {
                    box.style.justifyContent = 'center';
                    box.style.overflowX = '';
                    box.style.overflowY = '';
                    svg.style.maxWidth = '100%';
                }

                var updateScrollState = function() {
                    var needsScroll = false;
                    try {
                        needsScroll = (svg.getBoundingClientRect().width - box.clientWidth) > 4;
                    } catch (e) {}
                    if (!needsScroll) {
                        needsScroll = box.scrollWidth > (box.clientWidth + 4);
                    }
                    box.classList.toggle('ch-svg-scrollable', !!needsScroll);
                    if (isMobile) {
                        box.style.overflowX = needsScroll ? 'auto' : 'hidden';
                        box.style.overflowY = needsScroll ? 'hidden' : 'visible';
                        if (!needsScroll) {
                            box.scrollLeft = 0;
                        }
                    }
                };

                updateScrollState();
                if (typeof window.requestAnimationFrame === 'function') {
                    window.requestAnimationFrame(updateScrollState);
                }
            });
        });
    };

    window.chPostProcessSvg = window.chPostProcessSvg || function(root) {
        window.chRunTasks([
            'chNormalizeSvgLabels',
            'chFitSvgTextToViewBox',
            'chAvoidSvgTextOverlap',
            'chFitSvgTextToViewBox',
            'chNormalizeSvgBoxLayout'
        ], root || document);
    };

    window.chShouldNormalizeSvgCalcValues = window.chShouldNormalizeSvgCalcValues || function(drawFn) {
        if (typeof drawFn !== 'function') return false;
        var source = String(drawFn);
        return !/(?:chLengthUnitFactors|unitMap|readUnitFactor|toMeters|toBaseUnit|convert(?:ed)?Unit)/i.test(source);
    };

    window.chRunSvgDrawingWithNormalizedUnits = window.chRunSvgDrawingWithNormalizedUnits || function(drawFn, context, argsLike) {
        if (typeof drawFn !== 'function') return null;

        var originalGetCalcValue = window.chGetCalcValue;
        var previousSvgNormalizeFlag = window.__chSvgUnitNormalizeActive === true;
        var args = Array.prototype.slice.call(argsLike || []);
        var result = null;

        if (typeof originalGetCalcValue !== 'function') {
            return drawFn.apply(context, args);
        }

        window.__chSvgUnitNormalizeActive = true;
        window.chGetCalcValue = function(id) {
            var el = document.getElementById(id);
            var value = 0;
            var currentFlag = window.__chSvgUnitNormalizeActive === true;

            window.__chSvgUnitNormalizeActive = false;
            try {
                value = originalGetCalcValue.call(window, id);
            } finally {
                window.__chSvgUnitNormalizeActive = currentFlag;
            }

            if (!el || typeof window.chGetSvgLengthUnitFactor !== 'function') return value;
            return value * window.chGetSvgLengthUnitFactor(el);
        };

        try {
            result = drawFn.apply(context, args);
        } finally {
            window.chGetCalcValue = originalGetCalcValue;
            window.__chSvgUnitNormalizeActive = previousSvgNormalizeFlag;
        }

        return result;
    };

    window.chWrapSvgLabelPostProcess = function() {
        if (!document.getElementById('svgContainer')) return;
        window.chWrapFunctionOnce('updateDrawing', '__chSvgLabelRuntimeWrapped', function(original) {
            return function() {
                var shouldNormalizeUnits = window.chShouldNormalizeSvgCalcValues(original);
                var result = null;
                result = shouldNormalizeUnits
                    ? window.chRunSvgDrawingWithNormalizedUnits(original, this, arguments)
                    : original.apply(this, arguments);

                window.chPostProcessSvg(document);
                return result;
            };
        });
    };
}
