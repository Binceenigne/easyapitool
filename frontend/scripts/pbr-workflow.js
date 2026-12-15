// Shared by new sets, retrying missing channels and the studio's extraction tools.
// Each image request is independent and needs its own numeric encoding.
const PBR_MAP_RECIPE = {
    base: '底色（sRGB Base Color）。RGB 分别表示材质本身的红、绿、蓝分量。#000000 表示纯黑材质，#FFFFFF 表示纯白材质。保留固有色和纹理，用同一材质的颜色补齐高光、投影和遮蔽处，避免把光照明暗写入底色。',
    normal: '法线（OpenGL +Y）。每个像素的 RGB 编码一个单位法向量。各分量 0 对应 −1，128 对应 0，255 对应 +1。'
        + 'R 表示左右，向右大于 128，向左小于 128。G 表示上下，向上大于 128，向下小于 128。B 表示朝向镜头的程度，正对镜头为 255，与视线垂直为 128。'
        + '正面平坦处为蓝紫色 RGB(128,128,255)。法线向右倾斜 45° 约为 RGB(218,128,218)，向上倾斜 45° 约为 RGB(128,218,218)。',
    depth: '相对深度（Depth）。纯黑 #000000（0）表示最远，纯白 #FFFFFF（255）表示最近，中灰 #808080（128）表示远近中点。'
        + '越靠近镜头越亮，越远离镜头越暗。同一表面向镜头凸起的部分比周围亮，凹下的部分比周围暗。等深处灰度相同，透过通孔看到的背景与外部同一背景灰度一致。灰度只随几何深度变化，忽略原图颜色、阴影、高光与细碎纹理。',
    ao: '环境遮蔽（AO）。纯黑 #000000（0）表示完全遮蔽，纯白 #FFFFFF（255）表示完全开放，中灰 #808080（128）表示约一半环境光可达。'
        + '环境光越难到达越暗。忽略材质固有色、直射光、投影和高光。',
    rough: '粗糙度（Roughness）。纯黑 #000000（0）表示光滑镜面，纯白 #FFFFFF（255）表示最粗糙，中灰 #808080（128）表示粗糙度约 0.5。'
        + '反射越锐利越暗，越分散越亮。根据表面处理判断，勿反转为光泽度（Glossiness）。',
    metal: '金属度（Metallic）。纯黑 #000000（0）表示非金属，纯白 #FFFFFF（255）表示裸露金属。锈层、油漆、石材、木材和陶瓷为黑色。'
        + '灰色只表示混合覆盖，中灰 #808080（128）表示约一半像素面积为裸露金属。高光亮度不代表金属度。',
    orm: '只输出一张打包的线性 RGB ORM 贴图。每个像素的三个通道分别写入独立的 0–255 数值。'
        + 'R 红通道为环境遮蔽，0 完全遮蔽，255 完全开放，128 表示约一半环境光可达。忽略投影和固有色。'
        + 'G 绿通道为粗糙度，0 光滑镜面，255 最粗糙，128 为中等粗糙。反射越清晰，G 越低。勿反转为光泽度。'
        + 'B 蓝通道为金属度，0 非金属，255 裸露金属，灰色仅用于混合边界。石材、玻璃、油漆和锈层均为 0。'
        + '例如完全开放的粗糙度 0.5 非金属为 RGB(255,128,0)，完全开放的镜面金属为 RGB(255,0,255)。'
        + '按同一位置的真实材质编码，不用原图的明暗或高光作为通道值，不把三个通道画成三张图。'
};

window.MirraPBRFlow = (() => {
    // New sessions keep one lit reference as the root. Older pbr-<preset> sessions
    // already store BaseColor there, even when no child rounds have finished.
    const labels = { reference: '参考图', base: '底色', normal: '法线', depth: '深度', ao: '环境遮蔽', rough: '粗糙度', metal: '金属度', orm: 'ORM' };
    const components = ['ao', 'rough', 'metal'];
    const stages = ['reference', 'base', 'normal', 'depth', 'orm'];
    const stagesFor = set => set.pbr.legacy ? stages.slice(1) : stages;
    const scenes = { auto: '随风格', scene: '深度场景', photo: '静物摄影', paint: '插画场景', relief: '浅浮雕',
        custom: '无缝材质', stone: '釉面砖', metal: '氧化铜', wood: '拼花木', cloth: '斜纹布' };
    const roots = /^pbr-(ref-|full-)?(\w+)-[0-9a-f]{32}$/;
    const child = /^pm-(base|normal|depth|orm|ao|rough|metal)-[0-9a-f]{32}$/;
    const uuid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
    const state = () => window.imageEditState;
    const api = () => window.pywebview.api;
    const isSurface = preset => ['custom', 'stone', 'metal', 'wood', 'cloth'].includes(preset);
    function mapPrompt(key, context = '') {
        if (!Object.hasOwn(PBR_MAP_RECIPE, key)) throw Error('未知的 PBR 贴图通道');
        const grayscale = ['depth', 'ao', 'rough', 'metal'].includes(key);
        return [
            context,
            '仅输出一张与参考图逐像素对齐的贴图。保持画幅、视角、轮廓和遮挡关系。以下颜色定义仅用于编码像素，不画文字、图例、色标、边框或分屏。',
            PBR_MAP_RECIPE[key],
            grayscale ? '仅用灰度，R=G=B。0 到 255 线性映射到 0 到 1，保持上述黑白方向。' : '',
            key !== 'base' ? '直接写入数据值，不做伽马校正、自动对比度或色调映射。' : ''
        ].filter(Boolean).join('\n');
    }
    const primary = set => set.items?.find(item => item.status === 'completed')?.result;
    // A complete set from the previous split-channel version needs no paid migration.
    const hasMap = (maps, key) => !!maps[key] || (key === 'orm' && components.every(c => maps[c]));
    const missing = set => stagesFor(set).filter((k, index) => index === 0 ? !primary(set)?.path : !hasMap(set.pbr.maps,k));
    const create = (preset, version = 'ref-') => ({ preset, legacy: !version,
        maps: {}, memberIds: [], batch: null, error: '', running: false, folded: false });
    const allowed = () => activeImageTier()?.visualSkills !== false && imageTierFeature('imageEditing')
        && imageReferenceLimit() > 0 && imageTierAllows('formats', 'png');
    const status = text => { document.getElementById('imageEditStatus').textContent = text; };

    // Pace this client's submissions when a tier advertises a rolling RPM window.
    // Other clients and language-model traffic remain subject to gateway admission.
    const recent = new Map();
    function batchFor(key, parallel, names = labels) {
        return { key, parallel, names, active: new Map(), errors: {}, controller: new AbortController() };
    }
    async function acquire(batch) {
        const signal = batch.controller.signal;
        while (!signal.aborted) {
            if (getActiveKey()?.id !== batch.key) throw Error('密钥已切换');
            const limit = Number(activeImageTier()?.rpmLimit);
            if (!(limit > 0)) return;
            const now = Date.now();
            const times = (recent.get(batch.key) || []).filter(t => now - t < 60500);
            if (times.length < limit) {
                times.push(now);
                recent.set(batch.key, times);
                return;
            }
            await new Promise(resolve => {
                const finish = () => {
                    clearTimeout(timer);
                    signal.removeEventListener('abort', finish);
                    resolve();
                };
                const timer = setTimeout(finish, times[0] + 60500 - now);
                signal.addEventListener('abort', finish, { once: true });
            });
        }
    }
    async function runBatch(batch, keys, idFor, generate, refresh) {
        const signal = batch.controller.signal;
        async function run(key) {
            if (signal.aborted) return;
            try {
                await acquire(batch);
                if (signal.aborted) return;
                const id = idFor(key);
                batch.active.set(key, id);
                refresh();
                await generate(key, id);
            } catch (e) {
                if (!signal.aborted) batch.errors[key] = e.message || String(e);
            } finally {
                batch.active.delete(key);
                refresh();
            }
        }
        if (batch.parallel) await Promise.all(keys.map(run));
        else for (const key of keys) await run(key);
    }
    async function cancelBatch(batch) {
        if (!batch) return { ok: true };
        batch.controller.abort();
        const jobs = [...batch.active];
        const results = await Promise.allSettled(jobs.map(async ([, id]) => api().cancel_image_generation(id)));
        const pending = jobs.filter(([key, id], i) => batch.active.get(key) === id
            && (results[i].status === 'rejected' || results[i].value?.ok === false));
        return pending.length ? { ok: false, error: '未能停止' + pending.map(([k]) => batch.names[k]).join('、') + '，请重试' } : { ok: true };
    }

    function syncControls(flow, button) {
        const prompt = document.getElementById('imageEditPrompt');
        document.body.classList.toggle('is-pbr-flow', !!flow);
        if (!prompt) return;
        prompt.dataset.plainHint ??= prompt.placeholder;
        prompt.placeholder = !flow ? prompt.dataset.plainHint : state().files.length || state().editSession
            ? '已添加参考图，可补充材质、颜色或构图要求'
            : '描述材质或场景，例如「雨后青石板，石缝里有苔藓」';
        if (flow && !button.disabled) {
            button.title = button.dataset.imageTip = '先生成参考图，再提取底色、法线、深度和一张 ORM。共 5 个生图任务。';
        }
    }

    function aspect(item) {
        if (item?.width && item?.height) return item.width / item.height;
        const [w, h] = String(item?.actualSize || '').split('x').map(Number);
        return w / h;
    }
    function matches(a, b) {
        const ratio = aspect(a) / aspect(b);
        return !Number.isFinite(ratio) || Math.abs(ratio - 1) <= .015;
    }
    function link(set, key, item, id) {
        if (!item?.path || !primary(set)?.path) return false;
        if (!matches(item, primary(set))) {
            return false;
        }
        // Avoid retaining multiple full-size data URLs when a project collapses.
        set.pbr.maps[key] = { path: item.path, width: item.width, height: item.height, actualSize: item.actualSize, setId: id };
        return true;
    }
    function group(records) {
        const parents = new Map();
        for (const set of records) {
            const [, version, preset] = roots.exec(set.setId) || [];
            if (preset && Object.hasOwn(scenes, preset)) {
                set.pbr = create(preset, version || '');
                parents.set(set.setId, set);
            }
        }
        const visible = records.filter(record => {
            const set = parents.get(record.sessionId), key = child.exec(record.setId)?.[1];
            if (!set || !key) return true;
            set.pbr.memberIds.push(record.setId);
            if (!set.pbr.maps[key] && primary(record)?.path && !link(set, key, primary(record), record.setId)) {
                set.pbr.error = labels[key] + '画幅与原图不符，请重新补齐。';
            }
            return false;
        });
        for (const set of parents.values()) {
            if (primary(set)) set.status = missing(set).length ? 'interrupted' : 'completed';
            if (set.status === 'completed') set.pbr.error = '';
        }
        return visible;
    }
    function exportEntries(set) {
        const prompt = set.originalPrompt || set.prompt || '图片生成';
        const suffix = set.pbr?.legacy ? 'BaseColor' : 'Reference';
        const rows = [{ setId: set.setId, sessionId: set.sessionId, prompt: set.pbr ? prompt + ' - ' + suffix : prompt }];
        const names = { base: 'BaseColor', ao: 'AO', rough: 'Roughness', metal: 'Metallic', orm: 'ORM' };
        if (set.pbr) for (const key of [...stagesFor(set).slice(1), ...components]) {
            const map = set.pbr.maps[key];
            if (map) rows.push({ setId: map.setId, sessionId: set.sessionId, prompt: prompt + ' - ' + (names[key] || key) });
        }
        return rows;
    }
    async function remove(set) {
        for (const id of set.pbr?.memberIds || []) {
            const result = await api().delete_image_set(set.sessionId, id);
            if (!result.ok) return result;
        }
        return api().delete_image_set(set.sessionId || set.setId, set.setId);
    }
    function intercept(event) {
        const id = event?.setId || event?.requestId;
        if (child.test(id)) {
            if (event.type === 'request_retry') {
                const key = child.exec(id)[1];
                const set = state().resultSets.find(s => s.pbr?.batch?.active.get(key) === id);
                if (set) status(labels[key] + '重试中 · ' + imageRequestRetryMessage(event));
            }
            return true;
        }
        if (!roots.test(id)) return false;
        const pbr = imageGenerationSetById(id)?.pbr;
        // Keep the reference visible while the independent channel requests run.
        return !pbr?.batch?.active.has('reference') || ['set_completed', 'set_cancelled', 'set_failed'].includes(event.type);
    }
    function summary(set) {
        const f = set.pbr;
        const active = [...(f.batch?.active.keys() || [])];
        const text = f.running ? set.stopRequested ? '正在停止' : active.length > 1 ? '并发提取 ' + active.length + ' 张'
            : active.length ? '正在生成' + labels[active[0]] : '等待提取'
            : ({ completed: '已保存', cancelled: '已停止', failed: '生成失败' })[set.status] || '待补齐';
        const total = stagesFor(set).length;
        return `PBR · ${scenes[f.preset]} · ${total - missing(set).length}/${total} · ${text}`;
    }
    function preview(set) {
        if (!primary(set) || activeImageTier()?.visualSkills === false) return;
        const preset = set.pbr.preset;
        void MirraPBR.open(primary(set), isSurface(preset) ? preset : '', {
            maps: { ...set.pbr.maps }, legacy: set.pbr.legacy, title: scenes[preset], preset
        });
    }
    function previewButton(set) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pb-preview-asset';
        btn.title = '在 3D 资产预览台打开，自动载入已生成的贴图';
        btn.disabled = !primary(set) || activeImageTier()?.visualSkills === false;
        btn.innerHTML = iconMarkup('box','icon-12') + '<span>3D 预览</span>';
        btn.onclick = () => preview(set);
        return btn;
    }
    function progress(set) {
        const strip = document.createElement('div'), pending = missing(set);
        strip.className = 'pb-asset-strip';
        const flow = set.pbr;
        function indicator(key) {
            const item = document.createElement('span');
            const part = components.includes(key);
            const stage = part ? 'orm' : key;
            const active = !part && flow.batch?.active.has(stage), failed = flow.batch?.errors[stage];
            const done = part ? flow.maps[key] || flow.maps.orm : !pending.includes(key);
            item.dataset.stage = key;
            item.className = done ? 'done' : active ? 'active' : failed ? 'failed' : '';
            item.innerHTML = iconMarkup(item.className === 'done' ? 'circle-check' : active ? 'loader-circle' : failed ? 'circle-alert' : 'circle',
                active ? 'icon-12 is-spinning' : 'icon-12');
            item.append(part ? ['R','G','B'][components.indexOf(key)] + ' · ' + labels[key] : labels[key]);
            if (key === 'reference') item.title = '先生成完整画面，后续贴图都以这张图为准';
            if (key === 'orm') item.title = '环境遮蔽、粗糙度和金属度';
            if (failed) item.title = failed;
            return item;
        }
        for (const key of stagesFor(set)) {
            if (key !== 'orm') strip.append(indicator(key));
        }
        if (stagesFor(set).includes('orm')) {
            const toggle = document.createElement('button'), row = document.createElement('div');
            toggle.type = 'button';
            toggle.className = 'pb-orm-toggle';
            row.className = 'pb-orm-stages';
            toggle.title = '一次生成一张 ORM，展开查看各通道';
            toggle.append(indicator('orm'));
            toggle.insertAdjacentHTML('beforeend', iconMarkup('chevron-down', 'icon-12'));
            row.append(...components.map(indicator));
            const sync = () => {
                row.hidden = flow.folded;
                toggle.setAttribute('aria-expanded', String(!flow.folded));
            };
            toggle.onclick = () => { flow.folded = !flow.folded; sync(); };
            sync();
            strip.append(toggle, row);
        }
        if (!set.pbr.running && pending.length && primary(set)?.path) {
            const retry = document.createElement('button');
            retry.type = 'button';
            retry.className = 'pb-resume';
            retry.textContent = '补齐 ' + pending.length + ' 张';
            retry.onclick = () => submit({ existing: set, activeKey: getActiveKey() });
            strip.append(retry);
        }
        if (set.pbr.error) {
            const error = document.createElement('small');
            error.textContent = set.pbr.error;
            strip.append(error);
        }
        return strip;
    }

    function confirmRun(steps, model, preset, referenceCount) {
        const dialog = document.createElement('dialog');
        dialog.className = 'pb-flow-confirm';
        dialog.innerHTML = '<form method="dialog"><strong></strong><div></div><p></p><label class="pb-parallel"><input type="checkbox" checked>并发提取贴图</label><footer><button value="cancel">取消</button><button value="ok">开始生成</button></footer></form>';
        const fresh = steps.includes('reference');
        const maps = steps.filter(k => k !== 'reference');
        const parallel = dialog.querySelector('input');
        parallel.parentElement.hidden = maps.length < 2;
        dialog.querySelector('strong').textContent = (fresh ? '生成 PBR 资产' : '补齐 PBR 贴图') + ' · ' + scenes[preset];
        dialog.querySelector('div').textContent = (fresh ? '参考图 → ' : '') + maps.map(k => labels[k]).join(' · ');
        dialog.querySelector('p').textContent = (fresh
            ? (referenceCount ? '结合已添加的 ' + referenceCount + ' 张图片，' : '') + '先生成参考图，再提取四张贴图。ORM 只生成一次。'
            : '沿用已保存的原图，仅生成缺失的贴图。')
            + (IMAGE_MODEL_LABELS[model] || model) + ' 将提交 ' + steps.length + ' 个生图任务，按实际用量计费。';
        document.body.append(dialog);
        return new Promise(resolve => {
            dialog.onclose = () => { dialog.remove(); resolve(dialog.returnValue === 'ok' ? { parallel: parallel.checked } : null); };
            dialog.showModal();
        });
    }
    function settings(existing, title) {
        const st = state(), mode = imageModelFeatures().sizeMode;
        let ratio = existing?.aspectRatio || effectiveImageRatio();
        const sourceAspect = existing && aspect(primary(existing));
        if (sourceAspect || ratio === 'auto') {
            const [width, height] = smartImageAspectRatio(title).split(':').map(Number);
            const target = sourceAspect || width / height;
            const candidates = Object.keys(IMAGE_SIZE_PRESETS).filter(r => r !== 'auto' && supportsImageRatio(r, mode));
            const distance = r => { const [w,h] = r.split(':'); return Math.abs(Math.log(w / h / target)); };
            ratio = candidates.sort((a,b) => distance(a) - distance(b))[0] || '1:1';
            if (sourceAspect && distance(ratio) > .015) throw Error('当前模型无法匹配原图比例，请切换模型');
        }
        if (!supportsImageRatio(ratio, mode)) throw Error('当前模型不支持原画幅');
        return { imageModel: st.imageModel, aspectRatio: ratio, resolution: st.resolution,
            size: imageRequestSize(ratio, st.resolution, mode, title), quality: st.quality,
            ...(imageModelFeatures().complexity && st.complexity !== 'auto' ? { complexity: st.complexity } : {}),
            output_format: 'png', transparency: 'opaque', background: 'opaque', imageCount: 1 };
    }
    async function submit({ existing, pbr, prompt = '', activeKey, files = [], session }) {
        if (existing?.pbr.running || document.querySelector('.pb-flow-confirm')) return;
        const key = activeKey?.id, preset = existing?.pbr.preset || pbr.preset;
        const fail = msg => showToast(msg, 'error');
        if (!key) return fail('请先添加并选择密钥');
        if (!existing && imageVisualSkills.reasoningIssue()) return fail(imageVisualSkills.reasoningIssue());
        if (!allowed() || !imageGenerationAllowed()) return fail('请检查当前模型、参考图编辑和 PNG 权限');
        const paths = files.map(f => f.path).filter(Boolean);
        const previous = session && imageGenerationSetById(session.setId);
        if (previous && primary(previous)?.path) paths.unshift(primary(previous).path);
        if (!existing && !prompt && !paths.length) {
            document.getElementById('imageEditPrompt').focus();
            return fail('请描述要生成的材质或场景');
        }
        if (paths.length > imageReferenceLimit()) return fail('参考图数量超过当前档位限制');
        const title = existing?.originalPrompt || visibleImagePrompt(prompt) || ('参考图 · ' + scenes[preset]);
        const referenceHint = !paths.length ? '' : isSurface(preset)
            ? '以参考图的指定表面为准，校正透视并铺满画面。'
            : '保留参考图的构图、轮廓、视角和空间关系，按用户描述调整。';
        const instructions = existing ? '' : [imageVisualSkills.compose(title), referenceHint,
            '本轮只输出一张完整的彩色参考图，保留自然光影、材质反光和表面起伏。不要输出分通道贴图、分屏或说明文字。'].filter(Boolean).join('\n');
        if (Array.from(instructions).length > 32000) return fail('请缩短提示词或减少风格数量');
        const steps = existing ? missing(existing) : stages;
        if (!steps.length) return;
        let opts;
        try { opts = settings(existing, title); } catch (e) { return fail(e.message); }
        const reasoning = currentImageReasoningRequestOptions();
        const think = imageModeUsesReasoning(reasoning.reasoningMode);
        const webSearchEnabled = imageTierFeature('webSearch') && (state().reasoningAdvanced || think && state().webSearchEnabled);
        const confirm = await confirmRun(steps, opts.imageModel, preset, paths.length);
        if (!confirm) return;
        if (existing && (!imageGenerationSetById(existing.setId) || existing.pbr.running)) return;
        const root = existing?.setId || 'pbr-ref-' + preset + '-' + uuid();
        const set = existing || createImageGenerationSet(root, 1, title, { ...opts, ...reasoning,
            originalPrompt: title, reasoningStatus: think ? 'running' : 'idle', webSearchEnabled });
        const flow = set.pbr ||= create(preset);
        const batch = batchFor(key, confirm.parallel);
        Object.assign(flow, { running: true, error: '', batch });
        Object.assign(set, { stopRequested: false, status: 'running', expanded: true });
        closeImageGenerationControls();
        closeImageReasoningMenu();
        state().activeRequests.set(root, { requestId: root, sessionId: root, startedAt: Date.now() });
        // Coalesce simultaneous starts/completions into one gallery refresh.
        let frame = 0;
        const refresh = () => {
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                status(summary(set));
                renderImageGenerationSets();
            });
        };
        const generate = async (stage, requestId) => {
            const first = stage === 'reference';
            if (!allowed() || !imageGenerationAllowed() || key !== getActiveKey()?.id || opts.imageModel !== state().imageModel) {
                throw Error('密钥、模型或权限已变更，已暂停生成');
            }
            const options = { ...opts, requestId, sessionId: root,
                ...(first ? { ...reasoning, originalPrompt: title, webSearchEnabled }
                    : { originalPrompt: 'PBR · ' + labels[stage], reasoningMode: 'instant', webSearchEnabled: false }) };
            const source = first ? paths : [primary(set).path];
            const materialHint = ['base', 'orm'].includes(stage)
                ? '原始描述（仅用于辨别材质、涂层和表面处理）：' + JSON.stringify(Array.from(title).slice(0, 1600).join(''))
                : '';
            const message = first ? instructions : mapPrompt(stage, [materialHint,
                '场景：' + scenes[preset] + '。所有位置、形状和边界均以所附参考图为准。区分材质和光照，不增加物体。',
                isSurface(preset) ? '保持四边连续平铺。' : ''].filter(Boolean).join('\n'));
            if (!first) flow.memberIds.push(requestId);
            let result;
            try { result = await api().generate_image(key, message, source, options); }
            catch (e) { result = { ok: false, error: e.message || String(e) }; }
            const item = result?.items?.find(i => i.ok && i.path);
            const error = result?.error || result?.items?.[0]?.error || '未收到完整' + labels[stage];
            if (first) syncImageGenerationResult({ ...result, ok: !!item, items: item ? [item] : [{ ok: false, error }] }, root);
            if (item && !first && !link(set, stage, item, requestId)) throw Error('画幅与原图不符，请重新补齐');
            if (result?.cancelled) set.stopRequested = true;
            if (!item && !set.stopRequested) throw Error(error);
        };
        refresh();
        try {
            if (!existing) await runBatch(batch, ['reference'], () => root, generate, refresh);
            if (primary(set)?.path && !batch.errors.reference && !set.stopRequested) {
                await runBatch(batch, steps.filter(k => k !== 'reference'), k => 'pm-' + k + '-' + uuid(), generate, refresh);
            }
        } finally {
            cancelAnimationFrame(frame);
            flow.running = false;
            flow.error = Object.entries(batch.errors).map(([k, error]) => labels[k] + ' · ' + error).join(' / ');
            set.status = !missing(set).length ? 'completed' : set.stopRequested ? 'cancelled' : 'failed';
            state().activeRequests.delete(root);
            if (set.status === 'completed') notifyImageGenerationCompleted(set);
            else if (flow.error) fail(flow.error);
            status(flow.error || summary(set));
            renderImageGenerationSets();
        }
    }
    return { syncControls, submit, intercept, group, exportEntries, remove, summary, preview, previewButton, progress,
        batchFor, runBatch, cancelBatch, mapPrompt };
})();

