const imageVisualSkills = (() => {
    const catalog = new Map(IMAGE_VISUAL_SKILLS.map(skill => [skill.id, skill]));
    const selected = new Map();
    const assets = 'assets/visual-skills/';
    const categories = [
        ['all', '全部'], ['photography', '写实摄影'], ['illustration', '插画创作'],
        ['design', '平面设计'], ['commerce', '电商产品'], ['engineering', '工程制图'],
        ['pbr', 'PBR 材质'], ['games', '游戏像素'], ['spaces', '建筑空间']
    ];
    const categoryStorageKey = 'mirra.visualSkills.category.v1';
    const motionEase = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const closedFrame = { opacity: 0, transform: 'translateY(6px) scale(.99)' };
    const openFrame = { opacity: 1, transform: 'translateY(0) scale(1)' };
    let editor = null;
    let opener = null;
    let panelMotion = null;
    let gridMotion = null;
    let outgoingGrid = null;
    let availability = null;
    let category = readCategory();
    let categoryFrame = 0;
    let root;
    let grid;

    function readCategory() {
        try {
            const stored = localStorage.getItem(categoryStorageKey);
            return categories.some(([id]) => id === stored) ? stored : 'all';
        } catch { return 'all'; }
    }

    function skillsForCategory(id) {
        return id === 'all' ? IMAGE_VISUAL_SKILLS : IMAGE_VISUAL_SKILLS.filter(skill => skill.tags?.includes(id));
    }

    function updateCategoryOverflow() {
        const bar = document.getElementById('imageSkillCategories');
        bar.classList.toggle('has-before', bar.scrollLeft > 1);
        bar.classList.toggle('has-after', bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 1);
    }

    function updateCategoryIndicator(reveal = false) {
        const tabs = document.getElementById('imageSkillTabs');
        const bar = document.getElementById('imageSkillCategories');
        const active = tabs.querySelector('[aria-selected="true"]');
        if (!active || bar.hidden || root.hidden) return;
        tabs.style.setProperty('--skill-tab-x', `${active.offsetLeft}px`);
        tabs.style.setProperty('--skill-tab-width', `${active.offsetWidth}px`);
        if (reveal) {
            const start = active.offsetLeft - 6;
            const end = active.offsetLeft + active.offsetWidth + 6 - bar.clientWidth;
            const left = Math.max(0, start < bar.scrollLeft ? start : end > bar.scrollLeft ? end : bar.scrollLeft);
            bar.scrollTo({ left, behavior: motionEnabled() ? 'smooth' : 'auto' });
        }
        updateCategoryOverflow();
    }

    function renderCategories() {
        document.getElementById('imageSkillCategories').hidden = Boolean(editor);
        document.getElementById('pbrLaunch').hidden = !!editor || category !== 'pbr' || !!lockReason();
        document.querySelectorAll('#imageSkillTabs [role="tab"]').forEach(button => {
            const active = button.dataset.skillCategory === category;
            button.setAttribute('aria-selected', String(active));
            button.tabIndex = active ? 0 : -1;
        });
        cancelAnimationFrame(categoryFrame);
        categoryFrame = requestAnimationFrame(() => updateCategoryIndicator(true));
    }

    function setCategory(id, focus = false) {
        if (!categories.some(([value]) => value === id)) return;
        if (id !== category) {
            const previous = categories.findIndex(([value]) => value === category);
            category = id;
            try { localStorage.setItem(categoryStorageKey, id); } catch { /* Keep filtering when storage is unavailable. */ }
            render(categories.findIndex(([value]) => value === id) > previous ? 'right' : 'left', false);
        }
        if (focus) document.getElementById(`imageSkillTab-${id}`).focus({ preventScroll: true });
    }

    function initCategories() {
        const tabs = document.getElementById('imageSkillTabs');
        document.getElementById('imageSkillCategories').addEventListener('scroll', updateCategoryOverflow, { passive: true });
        for (const [id, name] of categories) {
            const button = document.createElement('button');
            button.id = `imageSkillTab-${id}`;
            button.type = 'button';
            button.role = 'tab';
            button.dataset.skillCategory = id;
            button.dataset.imageTip = `${name} · ${skillsForCategory(id).length} 个风格。一个风格可出现在多个分类中。`;
            button.setAttribute('aria-controls', 'imageSkillGrid');
            button.textContent = name;
            button.addEventListener('click', () => setCategory(id));
            button.addEventListener('keydown', event => {
                const index = categories.findIndex(([value]) => value === id);
                let next;
                if (event.key === 'ArrowRight') next = (index + 1) % categories.length;
                else if (event.key === 'ArrowLeft') next = (index + categories.length - 1) % categories.length;
                else if (event.key === 'Home') next = 0;
                else if (event.key === 'End') next = categories.length - 1;
                else return;
                event.preventDefault();
                setCategory(categories[next][0], true);
            });
            tabs.append(button);
        }
    }

    function motionEnabled() {
        return typeof root.animate === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function panelFrame() {
        const style = getComputedStyle(root);
        return { opacity: style.opacity, transform: style.transform };
    }

    function stepsFor(skill, choices) {
        return skill.steps.filter(step => !step.when || Object.entries(step.when)
            .every(([id, allowed]) => allowed.includes(choices[id])));
    }

    function choicesFor(step, chosen) {
        return step.exclude ? step.choices.filter(choice => choice.id !== chosen[step.exclude]) : step.choices;
    }

    function choiceList(skill, chosen) {
        return stepsFor(skill, chosen).map(step => choicesFor(step, chosen)
            .find(choice => choice.id === chosen[step.id])).filter(Boolean);
    }

    function agentInstructions(skill, chosen) {
        return [skill.agent, ...choiceList(skill, chosen).map(choice => choice.agent)].filter(Boolean);
    }

    function requiresAgent() {
        return activeRecipes().some(({ agent }) => agent.length > 0);
    }

    function materialOptions() {
        const recipe = activeRecipes().find(({ skill }) => skill.id === 'pbr-material');
        if (!recipe) return null;
        return { preset: recipe.chosen.surface || recipe.chosen.scene };
    }

    function pixelArtOptions() {
        const recipe = activeRecipes().find(({ skill }) => skill.postprocess === 'pixel-grid');
        return recipe ? { style: recipe.chosen.style, palette: recipe.chosen.palette } : null;
    }

    function hasAgentMode() {
        return imageAdvancedAllowed() || imageReasoningModesForTier().some(mode => mode !== 'instant');
    }

    function lockReason(needsAgent = false) {
        if (activeImageTier()?.visualSkills === false) return '当前档位未开放视觉风格';
        return needsAgent && !hasAgentMode() ? '当前档位未开放此风格所需的思维模式' : '';
    }

    function activeRecipes() {
        if (lockReason()) return [];
        return [...selected].map(([id, chosen]) => {
            const skill = catalog.get(id);
            return { skill, chosen, agent: agentInstructions(skill, chosen) };
        }).filter(({ agent }) => !lockReason(agent.length > 0));
    }

    function styleLock(button, reason) {
        applyImageChoiceAvailability(button, !!reason, !!reason, reason);
        button.removeAttribute('title');
    }

    function ensureAgentMode() {
        const state = imageEditState;
        if (!requiresAgent() || state.reasoningAdvanced && imageAdvancedAllowed()) return;
        const modes = imageReasoningModesForTier().filter(mode => mode !== 'instant');
        if (modes.includes(state.reasoningMode)) return;
        if (modes.length) setImageReasoningMode('flash');
        else setImageAdvancedMode(state.reasoningAdvancedModel, state.reasoningAdvancedEffort);
    }

    function syncPermissions() {
        const allowed = !lockReason();
        const key = String(allowed) + ':' + hasAgentMode();
        if (key !== availability) {
            availability = key;
            const trigger = document.getElementById('imageSkillButton');
            trigger.dataset.imageTip = '打开风格库，选择可叠加的摄影、印刷或插画风格。';
            styleLock(trigger, lockReason());
            if (opener) {
                if (!allowed) close(false);
                else {
                    if (editor && lockReason(Boolean(editor.skill.agent))) editor = null;
                    render();
                }
            }
        }
        ensureAgentMode();
    }

    function reasoningIssue() {
        if (materialOptions() && (!imageTierFeature('imageEditing') || !imageReferenceLimit() || !imageTierAllows('formats', 'png'))) {
            return '生成配套贴图需要参考图编辑权限和 PNG 格式';
        }
        if (!requiresAgent()) return '';
        return imageEditState.reasoningMode === 'instant'
            ? 'Agent 风格需要 Flash 或其他已开放的思维模式' : '';
    }

    function compose(prompt) {
        const recipes = activeRecipes().map(({ skill, chosen, agent }) => {
            const options = choiceList(skill, chosen).filter(choice => choice.prompt);
            return [`${skill.name}`, skill.prompt, ...options.map(choice => `${choice.name}：${choice.prompt}`),
                ...agent.map(instruction => `Agent 规划：${instruction}`)].join('\n');
        });
        if (!recipes.length) return prompt;
        return `${prompt}\n\n【已选视觉风格】\n按用户的主题、参考图和所选输出规格使用下列配方。按现有素材理解模板变量，组合多个风格时融合相容特征。\n\n${recipes.join('\n\n')}`;
    }

    function thumbnail(skill, choice) {
        const thumb = document.createElement('span');
        thumb.className = 'visual-skill-thumb';
        thumb.setAttribute('aria-hidden', 'true');
        const cover = choice?.cover || skill.cover;
        if (cover) {
            const picture = document.createElement('img');
            picture.src = assets + cover;
            picture.alt = '';
            picture.draggable = false;
            thumb.append(picture);
        } else {
            thumb.classList.add('is-atlas');
            thumb.style.backgroundImage = `url('${assets}${skill.atlas}.webp')`;
            thumb.style.backgroundPosition = `${skill.cell % 3 * 50}% ${Math.floor(skill.cell / 3) * 50}%`;
        }
        return thumb;
    }

    function choiceDescription(choice) {
        if (choice.summary) return choice.summary;
        if (choice.id === 'default') return '沿用此风格的默认处理。';
        const sentence = choice.prompt.replace(/[【】]/g, '').match(/^[^。！？\r\n]+[。！？]?/)?.[0].trim() || choice.prompt;
        return sentence.length > 64 ? sentence.slice(0, 63).trimEnd() + '…' : sentence;
    }

    // Search the original catalog, never the filtered or currently rendered grid.
    let search, results, searchIndex, matches = [], highlighted = -1;
    const normalizeQuery = text => text.normalize('NFKC').toLowerCase().replace(/[\s→>·-]/g, '');

    function descriptionFor(skill, choice) {
        const description = [choice ? choiceDescription(choice) : skill.summary];
        if (skill.agent || choice?.agent) description.push('需要 Flash 或其他已开放的思维档位。');
        else if (!choice && skill.steps.some(step => step.choices.some(option => option.agent))) description.push('部分配置需要 Agent。');
        if (choice ? choice.edit : skill.edit) description.push('适合基于参考图编辑，也支持纯文字生成。');
        return description.join(' ');
    }

    function buildSearchIndex() {
        const index = [];
        for (const skill of IMAGE_VISUAL_SKILLS) {
            function add(step, choice, parents = {}) {
                const path = [skill.name, ...skill.steps.flatMap(item => {
                    const parent = item.choices.find(option => option.id === parents[item.id]);
                    return parent ? [parent.name] : [];
                })];
                if (choice) path.push(choice.name);
                const title = path.join(' › ');
                const description = descriptionFor(skill, choice);
                index.push({ skill, step, choice, parents, title, description,
                    name: normalizeQuery(path.at(-1)), path: normalizeQuery(path.join('')),
                    keywords: normalizeQuery([skill.title, step?.name, description].join(' ')) });
            }
            add();
            for (const step of skill.steps) {
                let branches = [{}];
                for (const [key, values] of Object.entries(step.when || {})) {
                    branches = branches.flatMap(parent => values.map(value => ({ ...parent, [key]: value })));
                }
                for (const parents of branches) for (const choice of step.choices) add(step, choice, parents);
            }
        }
        return index;
    }

    function clearSearch() {
        if (!search) return;
        search.value = '';
        search.removeAttribute('aria-activedescendant');
        search.setAttribute('aria-expanded', 'false');
        results.hidden = true;
        results.replaceChildren();
        matches = [];
        highlighted = -1;
        document.getElementById('imageSkillSearchClear').hidden = true;
    }

    function pickResult(hit) {
        if (!hit || hit.lock) return;
        const { skill, step, choice, parents } = hit;
        clearSearch();
        search.blur();
        if (!choice) return chooseSkill(skill);
        const current = editor?.skill === skill ? editor.chosen : selected.get(skill.id);
        const chosen = { ...current, ...parents, [step.id]: choice.id };
        if (step.exclude && chosen[step.exclude] === choice.id) delete chosen[step.exclude];
        editor = { skill, chosen, index: 0, fromSearch: true };
        refreshEditor();
        finishOrAsk();
    }

    function highlightResult(index) {
        if (index === highlighted) return;
        results.children[highlighted]?.setAttribute('aria-selected', 'false');
        highlighted = index;
        const row = results.children[index];
        if (row) {
            row.setAttribute('aria-selected', 'true');
            search.setAttribute('aria-activedescendant', row.id);
            row.scrollIntoView({ block: 'nearest' });
        }
    }

    function showResults() {
        const terms = search.value.trim().split(/\s+/).map(normalizeQuery).filter(Boolean);
        if (!terms.length) return clearSearch();
        const query = terms.join('');
        searchIndex ??= buildSearchIndex();
        matches = [];
        for (const hit of searchIndex) {
            const rank = hit.name === query ? 0 : hit.name.startsWith(query) ? 1 : hit.name.includes(query) ? 2
                : hit.path.includes(query) ? 3 : terms.every(term => hit.path.includes(term) || hit.keywords.includes(term)) ? 4 : -1;
            if (rank < 0) continue;
            const lock = lockReason(Boolean(hit.skill.agent || hit.choice?.agent || agentInstructions(hit.skill, hit.parents).length));
            matches.push({ ...hit, rank, lock });
        }
        matches.sort((a, b) => a.rank - b.rank);
        const items = document.createDocumentFragment();
        matches.forEach((hit, index) => {
            const row = document.createElement('button');
            row.type = 'button';
            row.role = 'option';
            row.tabIndex = -1;
            row.className = 'visual-skill-result';
            row.id = 'imageSkillHit-' + index;
            row.setAttribute('aria-selected', 'false');
            row.disabled = !!hit.lock;
            const icon = thumbnail(hit.skill, hit.choice);
            const img = icon.querySelector('img');
            if (img) img.loading = 'lazy';
            const copy = document.createElement('span');
            const title = document.createElement('strong');
            title.textContent = hit.title;
            const detail = document.createElement('span');
            detail.textContent = hit.lock || hit.description;
            copy.append(title, detail);
            row.append(icon, copy);
            if (hit.lock) row.insertAdjacentHTML('beforeend', iconMarkup('lock-keyhole', 'icon-12'));
            row.addEventListener('mousedown', event => event.preventDefault());
            row.addEventListener('click', () => pickResult(hit));
            items.append(row);
        });
        if (!matches.length) {
            const label = document.createElement('p');
            label.role = 'status';
            label.textContent = '没有匹配的风格，试试其他关键词';
            items.append(label);
        }
        results.replaceChildren(items);
        results.scrollTop = 0;
        highlighted = -1;
        search.removeAttribute('aria-activedescendant');
        search.setAttribute('aria-expanded', 'true');
        document.getElementById('imageSkillSearchClear').hidden = false;
        results.hidden = false;
        highlightResult(matches.findIndex(hit => !hit.lock));
    }

    function initSearch() {
        search = document.getElementById('imageSkillSearch');
        results = document.getElementById('imageSkillResults');
        search.addEventListener('input', event => { if (!event.isComposing) showResults(); });
        search.addEventListener('compositionend', showResults);
        search.addEventListener('keydown', event => {
            if (event.isComposing || event.keyCode === 229) {
                event.stopPropagation();
                return;
            }
            if (event.key === 'Escape' && search.value) {
                event.preventDefault();
                event.stopPropagation();
                clearSearch();
            } else if (event.key === 'Enter') {
                event.preventDefault();
                pickResult(matches[highlighted]);
            } else if (['ArrowDown', 'ArrowUp'].includes(event.key) && highlighted >= 0) {
                event.preventDefault();
                let next = highlighted;
                do {
                    next = (next + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
                } while (matches[next].lock);
                highlightResult(next);
            } else if (event.key === 'Tab') clearSearch();
        });
        document.getElementById('imageSkillSearchClear').addEventListener('click', () => {
            clearSearch();
            search.focus();
        });
        root.addEventListener('pointerdown', event => {
            if (!event.target.closest('.visual-skill-search, #imageSkillResults')) clearSearch();
        });
    }

    function refreshEditor() {
        editor.steps = stepsFor(editor.skill, editor.chosen);
        const steps = new Map(editor.steps.map(item => [item.id, item]));
        editor.chosen = Object.fromEntries(Object.entries(editor.chosen).filter(([id, value]) => {
            const item = steps.get(id);
            return item && choicesFor(item, editor.chosen).some(option => option.id === value);
        }));
    }

    function finishOrAsk() {
        const missing = editor.steps.findIndex(step => !editor.chosen[step.id]);
        if (missing < 0) return activate(editor.skill, editor.chosen);
        editor.index = missing;
        render('right');
    }

    function makeTile(skill, { choice, active = false, onSelect }) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'visual-skill-choice';
        button.dataset.skillId = skill.id;
        if (choice) button.dataset.choiceId = choice.id;
        button.toggleAttribute('data-selected', active);
        button.setAttribute('aria-pressed', String(active));
        const needsAgent = Boolean(skill.agent || choice?.agent);
        const containsAgentChoice = !choice && !needsAgent && skill.steps.some(item => item.choices.some(option => option.agent));
        const name = document.createElement('span');
        name.className = 'visual-skill-choice-name';
        name.textContent = choice?.name || skill.name;
        const editHint = choice ? choice.edit : skill.edit;
        button.setAttribute('aria-label', choice?.name || skill.title);
        button.dataset.imageTip = descriptionFor(skill, choice);
        button.append(thumbnail(skill, choice), name);
        if (needsAgent || containsAgentChoice) {
            const badge = document.createElement('span');
            badge.className = 'visual-skill-agent-badge';
            badge.textContent = containsAgentChoice ? '含 Agent' : 'Agent';
            button.append(badge);
        }
        if (editHint) {
            const badge = document.createElement('span');
            badge.className = 'visual-skill-edit-badge';
            badge.textContent = '适合改图';
            button.append(badge);
        }
        if (active) {
            const mark = document.createElement('span');
            mark.className = 'visual-skill-choice-mark';
            mark.setAttribute('aria-hidden', 'true');
            mark.innerHTML = iconMarkup('check', 'icon-12');
            button.append(mark);
        }
        styleLock(button, lockReason(needsAgent));
        button.addEventListener('click', onSelect);
        return button;
    }

    function activeStep() {
        return editor && editor.steps[editor.index];
    }

    function finishGridSlide() {
        gridMotion?.cancel();
        outgoingGrid?.remove();
        gridMotion = null;
        outgoingGrid = null;
    }

    function slideGrids(previousGrid, scrollTop, direction, compact = false) {
        previousGrid.removeAttribute('id');
        previousGrid.classList.add('is-leaving');
        previousGrid.inert = true;
        previousGrid.setAttribute('aria-hidden', 'true');
        grid.parentElement.append(previousGrid);
        previousGrid.scrollTop = scrollTop;
        outgoingGrid = previousGrid;
        const offset = (direction === 'right' ? 1 : -1) * (compact ? 18 : 100);
        const unit = compact ? 'px' : '%';
        const options = { duration: 240, easing: motionEase };
        const exit = previousGrid.animate([
            { transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${-offset}${unit})`, opacity: compact ? 0 : 1 }
        ], options);
        gridMotion = grid.animate([
            { transform: `translateX(${offset}${unit})`, opacity: compact ? 0 : 1 }, { transform: 'translateX(0)', opacity: 1 }
        ], options);
        void exit.finished.then(() => {
            if (outgoingGrid === previousGrid) finishGridSlide();
        }, () => {});
    }

    function render(direction = '', focusGrid = true) {
        clearSearch();
        const previousGrid = direction && motionEnabled() && grid.childElementCount ? grid.cloneNode(true) : null;
        const previousView = root.dataset.view;
        const previousScroll = grid.scrollTop;
        finishGridSlide();
        const step = activeStep();
        root.dataset.view = editor ? 'steps' : 'library';
        renderCategories();
        grid.setAttribute('role', editor ? 'group' : 'tabpanel');
        grid.setAttribute('aria-labelledby', editor ? 'imageSkillStepLabel' : `imageSkillTab-${category}`);
        document.getElementById('imageSkillTitle').textContent = editor?.skill.name || '视觉风格';
        document.getElementById('imageSkillBack').hidden = !editor;
        document.getElementById('imageSkillSteps').hidden = !step;
        const indicator = document.getElementById('imageSkillStepLabel');
        indicator.textContent = step ? `${step.name} · ${editor.index + 1}/${editor.steps.length}` : '';
        document.getElementById('imageSkillSteps').style.setProperty('--skill-step-progress',
            step ? (editor.index + 1) / editor.steps.length : 0);
        const next = document.getElementById('imageSkillNext');
        next.disabled = !step || !editor.chosen[step.id];
        const nextLabel = step && editor.index === editor.steps.length - 1 ? '应用风格' : '下一步';
        next.dataset.imageTip = nextLabel;
        next.setAttribute('aria-label', nextLabel);
        const previous = document.getElementById('imageSkillPrevious');
        previous.disabled = !step || editor.index === 0;
        if (step) {
            grid.replaceChildren(...choicesFor(step, editor.chosen).map(choice => makeTile(editor.skill, {
                choice, active: choice.id === editor.chosen[step.id], onSelect: () => selectChoice(choice)
            })));
        } else {
            grid.replaceChildren(...skillsForCategory(category).map(skill => makeTile(skill, {
                active: selected.has(skill.id), onSelect: () => chooseSkill(skill)
            })));
        }
        grid.scrollTop = 0;
        if (previousGrid) slideGrids(previousGrid, previousScroll, direction, previousView === 'library' && !editor);
        renderLucideIcons();
        if (focusGrid) grid.focus({ preventScroll: true });
    }

    function begin(skill, direction = 'right') {
        const chosen = { ...selected.get(skill.id) };
        editor = { skill, chosen, steps: stepsFor(skill, chosen), index: 0 };
        render(direction);
    }

    function chooseSkill(skill) {
        const reason = lockReason(Boolean(skill.agent));
        if (reason) return showToast(reason, 'info');
        if (!skill.steps.length) return activate(skill, {});
        begin(skill);
    }

    function selectChoice(choice) {
        const step = activeStep();
        if (!step) return;
        const reason = lockReason(Boolean(editor.skill.agent || choice.agent));
        if (reason) return showToast(reason, 'info');
        editor.chosen[step.id] = choice.id;
        refreshEditor();
        nextStep();
    }

    function nextStep() {
        if (!activeStep() || !editor.chosen[activeStep().id]) return;
        if (editor.fromSearch) return finishOrAsk();
        if (editor.index === editor.steps.length - 1) return activate(editor.skill, editor.chosen);
        editor.index += 1;
        render('right');
    }

    function activate(skill, chosen) {
        const reason = lockReason(agentInstructions(skill, chosen).length > 0);
        if (reason) return showToast(reason, 'info');
        const editing = selected.has(skill.id);
        if (skill.id.startsWith('pbr-') || skill.postprocess === 'pixel-grid') {
            for (const id of selected.keys()) {
                if (id.startsWith('pbr-') || catalog.get(id).postprocess === 'pixel-grid') selected.delete(id);
            }
        }
        selected.set(skill.id, { ...chosen });
        close(false);
        updateSelection();
        const card = document.querySelector(`.visual-skill-reopen[data-skill-id="${skill.id}"]`);
        card?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        const target = editing ? card : document.getElementById('imageSkillButton');
        target?.focus({ preventScroll: true });
    }

    function updateSelection() {
        ensureAgentMode();
        syncImageReasoningLabels();
        renderEditImageList();
        setImageOutputFormat(imageEditState.preferredImageFormat, false);
        if (!imageEditState.activeRequests.size) {
            const status = document.getElementById('imageEditStatus');
            if (materialOptions()) status.textContent = 'PBR · 1 张参考图 + 4 张贴图，含 1 张 ORM';
            else if (status.textContent.startsWith('PBR ·')) status.textContent = '填写提示词即可生成，参考图可选';
        }
    }

    function renderCards(list) {
        for (const [id, chosen] of selected) {
            const skill = catalog.get(id);
            const card = document.createElement('div');
            card.className = 'image-edit-file visual-skill-package';
            const agent = agentInstructions(skill, chosen).length > 0;
            const reason = lockReason(agent);
            card.toggleAttribute('data-agent', agent);
            card.toggleAttribute('data-locked', Boolean(reason));
            const edit = document.createElement('button');
            edit.type = 'button';
            edit.className = 'visual-skill-reopen';
            edit.dataset.skillId = id;
            const options = choiceList(skill, chosen).filter(choice => choice.id !== 'default').map(choice => choice.name);
            const editHint = skill.edit || choiceList(skill, chosen).some(choice => choice.edit);
            const details = [skill.summary, options.length ? `已选 ${options.join('、')}。` : '',
                editHint ? '适合参考图编辑，也支持纯文字生成。' : '',
                agent ? '此风格由 Agent 规划。' : '', reason ? '此风格已暂停使用。' : '点击重新编辑。'];
            edit.dataset.imageTip = details.filter(Boolean).join(' ');
            edit.setAttribute('aria-label', `编辑风格 ${skill.name}`);
            edit.setAttribute('aria-haspopup', 'dialog');
            edit.setAttribute('aria-controls', 'imageSkillPicker');
            edit.setAttribute('aria-expanded', 'false');
            const label = document.createElement('span');
            label.className = 'visual-skill-package-name';
            const variant = skill.id === 'pbr-material' ? choiceList(skill, chosen) : [];
            label.textContent = variant[0]?.name || skill.name;
            edit.append(label, thumbnail(skill, variant.at(-1)));
            if (agent || editHint) {
                const badge = document.createElement('span');
                badge.className = agent ? 'visual-skill-agent-badge' : 'visual-skill-edit-badge';
                badge.textContent = agent ? 'Agent' : '适合改图';
                edit.append(badge);
            }
            edit.addEventListener('click', () => open(edit, skill));
            styleLock(edit, reason);
            const remove = createEditImageRemoveButton(skill.name, () => {
                selected.delete(id);
                updateSelection();
                document.getElementById('imageSkillButton')?.focus({ preventScroll: true });
            });
            card.append(edit, remove);
            list.append(card);
        }
    }

    function clearReferences() {
        selected.clear();
        imageEditState.files = [];
        close(false);
        updateSelection();
        if (!imageEditState.activeRequests.size) {
            document.getElementById('imageEditStatus').textContent = '填写提示词即可生成，参考图可选';
        }
        document.getElementById('editImageSelection').focus({ preventScroll: true });
    }

    function clearPrompt() {
        if (imageEditState.polishing) return;
        const textarea = document.getElementById('imageEditPrompt');
        textarea.value = '';
        document.getElementById('imagePromptModalTextarea').value = '';
        resizeImagePrompt();
        textarea.focus({ preventScroll: true });
    }

    function position() {
        if (!root || root.hidden) return;
        const shell = document.querySelector('.image-edit-prompt-shell').getBoundingClientRect();
        const trigger = document.getElementById('imageSkillButton').getBoundingClientRect();
        const bounds = document.getElementById('appMain').getBoundingClientRect();
        const left = Math.max(8, shell.left + 1);
        const available = window.innerWidth - left - 8;
        const minWidth = document.documentElement.dataset.platform === 'android'
            ? Math.min(396, window.innerWidth - left * 2) : 310;
        const width = Math.max(0, Math.min(available, Math.max(minWidth, shell.width - 2)));
        const viewport = window.visualViewport;
        const top = viewport?.offsetTop || 0;
        const limit = Math.min(trigger.top, top + (viewport?.height || window.innerHeight));
        const bottom = Math.max(8, window.innerHeight - limit + 8);
        const height = Math.max(0, limit - Math.max(top + 8, bounds.top + 8) - 8);
        const anchor = opener?.getBoundingClientRect() || trigger;
        const origin = Math.max(0, Math.min(width, anchor.left + anchor.width / 2 - left));
        root.style.left = `${left}px`;
        root.style.width = `${width}px`;
        root.style.bottom = `${bottom}px`;
        root.style.height = `${Math.min(height, 420)}px`;
        root.style.transformOrigin = `${origin}px bottom`;
    }

    function open(trigger, skill = null) {
        const reason = lockReason(Boolean(skill?.agent));
        if (reason) return showToast(reason, 'info');
        if (opener === trigger) return close();
        closeImageGenerationControls();
        closeImageReasoningMenu();
        const start = root.hidden ? closedFrame : panelFrame();
        panelMotion?.cancel();
        panelMotion = null;
        if (opener) opener.setAttribute('aria-expanded', 'false');
        opener = trigger;
        editor = null;
        root.hidden = false;
        root.inert = false;
        opener.setAttribute('aria-expanded', 'true');
        position();
        if (skill?.steps.length) begin(skill, '');
        else render();
        if (motionEnabled()) panelMotion = root.animate([start, openFrame], { duration: 180, easing: motionEase });
    }

    function close(restoreFocus = true) {
        if (!opener) return;
        clearSearch();
        const source = opener;
        opener = null;
        editor = null;
        source.setAttribute('aria-expanded', 'false');
        if (restoreFocus && source.isConnected) source.focus({ preventScroll: true });
        root.inert = true;
        finishGridSlide();
        const start = panelFrame();
        panelMotion?.cancel();
        panelMotion = null;
        if (!motionEnabled()) {
            root.hidden = true;
            return;
        }
        const closing = root.animate([start, closedFrame], { duration: 150, easing: 'ease-in', fill: 'forwards' });
        panelMotion = closing;
        void closing.finished.then(() => {
            if (panelMotion !== closing) return;
            root.hidden = true;
            closing.cancel();
            panelMotion = null;
        }, () => {});
    }

    function init() {
        root = document.getElementById('imageSkillPicker');
        document.body.append(root);
        grid = document.getElementById('imageSkillGrid');
        initCategories();
        initSearch();
        document.getElementById('pbrLaunch').addEventListener('click', () => {
            close();
            void MirraPBR.open();
        });
        const trigger = document.getElementById('imageSkillButton');
        trigger.addEventListener('click', () => open(trigger));
        document.getElementById('clearImagePromptButton').addEventListener('click', clearPrompt);
        document.getElementById('clearImageReferencesButton').addEventListener('click', clearReferences);
        document.getElementById('imageSkillClose').addEventListener('click', () => close());
        document.getElementById('imageSkillBack').addEventListener('click', () => {
            editor = null;
            render('left');
        });
        document.getElementById('imageSkillNext').addEventListener('click', nextStep);
        document.getElementById('imageSkillPrevious').addEventListener('click', () => {
            if (editor?.index > 0) { editor.index -= 1; render('left'); }
        });
        document.addEventListener('pointerdown', event => {
            if (opener && !root.contains(event.target) && !opener.contains(event.target)) close(false);
        });
        window.addEventListener('resize', () => { position(); updateCategoryIndicator(); }, { passive: true });
        window.visualViewport?.addEventListener('resize', position, { passive: true });
        renderEditImageList();
    }

    return { init, close, renderCards, syncPermissions, count: () => selected.size, requiresAgent, reasoningIssue, compose, pixelArtOptions, materialOptions };
})();
