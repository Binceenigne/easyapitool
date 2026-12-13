// Shared by guided generation and individual channel repairs in the studio.
const PBR_MAP_RECIPE = {
    "prompt": "输出单张铺满画面的贴图，严格对齐参考图每个像素位置和轮廓，保持画幅、相机、边缘和遮挡关系。不加标注、边框、图例或分屏。",
    "steps": [
        {
            "id": "map",
            "name": "贴图通道",
            "choices": [
                {
                    "id": "normal",
                    "name": "法线",
                    "summary": "OpenGL 法线，红色向右、绿色向上、蓝色朝向镜头。",
                    "prompt": "Generate an RGB camera-facing OpenGL normal map. Encode unit normals from [-1,1] into [0,1], red +X right, green +Y up, blue +Z toward viewer. Flat areas RGB(128,128,255). No albedo or illumination.",
                    "cover": "effects/pbr-normal.webp"
                },
                {
                    "id": "depth",
                    "name": "深度",
                    "summary": "用灰度表示远近，近处亮、远处暗。",
                    "prompt": "输出平滑的线性相对深度灰度图，最近为白，最远为黑。遮挡边界清晰，曲面深度连续，忽略物体本色、纹理与明暗。",
                    "cover": "effects/pbr-depth.webp"
                },
                {
                    "id": "orm",
                    "name": "ORM",
                    "summary": "把环境遮蔽、粗糙度和金属度打包在 RGB 三个通道。",
                    "prompt": "Output a single linear RGB ORM texture. Red = ambient occlusion (white exposed, dark crevices), green = perceptual roughness (white matte, black smooth), blue = metallic (white bare metal, black dielectric). No albedo, labels or lighting.",
                    "cover": "effects/pbr-orm.webp"
                },
                {
                    "id": "base",
                    "name": "底色",
                    "summary": "减去明显的高光与投影，保留固有色。",
                    "prompt": "输出无光照的 sRGB Base Color，像上釉前的平面颜料扫描件。用周围同一材质的固有色与纹理补齐被镜面反光遮住的区域，彻底去除白色反光斑、亮边、投影、环境遮蔽和明暗渐变，保留真实浅色图案与裂纹。高光和凹凸留给独立贴图与灯光计算。",
                    "cover": "effects/pbr-base.webp"
                }
            ]
        }
    ]
};

window.MirraPBRFlow = (() => {
    // A session is a material. Its first round owns the base colour. Each additional
    // channel is a normal persisted image round, never a continuation of the last map.
    const labels = { base: '底色', normal: '法线', depth: '深度', orm: 'ORM' };
    const channels = Object.keys(labels);
    const scenes = { auto: '随风格', scene: '深度场景', photo: '静物摄影', paint: '插画场景', relief: '浅浮雕',
        custom: '无缝材质', stone: '釉面砖', metal: '氧化铜', wood: '拼花木', cloth: '斜纹布' };
    const roots = /^pbr-(\w+)-[0-9a-f]{32}$/;
    const child = /^pm-(normal|depth|orm)-[0-9a-f]{32}$/;
    const uuid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
    const state = () => window.imageEditState;
    const api = () => window.pywebview.api;
    const isSurface = preset => ['custom', 'stone', 'metal', 'wood', 'cloth'].includes(preset);
    const recipe = key => PBR_MAP_RECIPE.steps[0].choices.find(c => c.id === key).prompt;
    const base = set => set.items?.find(item => item.status === 'completed')?.result;
    const missing = set => channels.filter(k => k === 'base' ? !base(set) : !set.pbr.maps[k]);
    const create = preset => ({ preset, maps: {}, memberIds: [], currentId: '', stage: '', error: '', running: false });
    const allowed = () => activeImageTier()?.visualSkills !== false && imageTierFeature('imageEditing')
        && imageReferenceLimit() > 0 && imageTierAllows('formats', 'png');
    const status = text => { document.getElementById('imageEditStatus').textContent = text; };

    function syncControls(flow, button) {
        const prompt = document.getElementById('imageEditPrompt');
        document.body.classList.toggle('is-pbr-flow', !!flow);
        if (!prompt) return;
        prompt.dataset.plainHint ??= prompt.placeholder;
        prompt.placeholder = !flow ? prompt.dataset.plainHint : state().files.length || state().editSession
            ? '已添加参考图，可补充材质、颜色或构图要求'
            : '描述材质或场景，例如「雨后青石板，石缝里有苔藓」';
        if (flow && !button.disabled) {
            button.title = button.dataset.imageTip = '生成一套 PBR 资产，包括底色、法线、深度和 ORM。共 4 次生图，按实际用量计费。';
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
        if (!item?.path || !base(set)) return false;
        if (!matches(item, base(set))) {
            set.pbr.error = labels[key] + '画幅与底色不符，已保留底色，请重新补齐。';
            return false;
        }
        // Avoid retaining multiple full-size data URLs when a project collapses.
        set.pbr.maps[key] = { path: item.path, width: item.width, height: item.height, actualSize: item.actualSize, setId: id };
        return true;
    }
    function group(records) {
        const parents = new Map();
        for (const set of records) {
            const preset = roots.exec(set.setId)?.[1];
            if (preset && Object.hasOwn(scenes, preset)) {
                set.pbr = create(preset);
                parents.set(set.setId, set);
            }
        }
        const visible = records.filter(record => {
            const set = parents.get(record.sessionId), key = child.exec(record.setId)?.[1];
            if (!set || !key) return true;
            set.pbr.memberIds.push(record.setId);
            if (!set.pbr.maps[key]) link(set, key, base(record), record.setId);
            return false;
        });
        for (const set of parents.values()) {
            if (base(set)) set.status = missing(set).length ? 'interrupted' : 'completed';
        }
        return visible;
    }
    function exportEntries(set) {
        const prompt = set.originalPrompt || set.prompt || '图片生成';
        const rows = [{ setId: set.setId, sessionId: set.sessionId, prompt: set.pbr ? prompt + ' - BaseColor' : prompt }];
        if (set.pbr) for (const [key, map] of Object.entries(set.pbr.maps)) {
            rows.push({ setId: map.setId, sessionId: set.sessionId, prompt: prompt + ' - ' + key });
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
                const set = state().resultSets.find(s => s.pbr?.currentId === id);
                if (set) status(labels[set.pbr.stage] + '重试中 · ' + imageRequestRetryMessage(event));
            }
            return true;
        }
        if (!roots.test(id)) return false;
        const pbr = imageGenerationSetById(id)?.pbr;
        // Only the base pass streams previews and reasoning into the single asset card.
        return !pbr?.running || pbr.stage !== 'base' || ['set_completed', 'set_cancelled', 'set_failed'].includes(event.type);
    }
    function summary(set) {
        const f = set.pbr;
        const text = f.running ? set.stopRequested ? '正在停止' : '正在生成' + labels[f.stage]
            : ({ completed: '已保存', cancelled: '已停止', failed: '生成失败' })[set.status] || '待补齐';
        return `PBR · ${scenes[f.preset]} · ${4 - missing(set).length}/4 · ${text}`;
    }
    function preview(set) {
        if (!base(set) || activeImageTier()?.visualSkills === false) return;
        const preset = set.pbr.preset;
        void MirraPBR.open(base(set), isSurface(preset) ? preset : '', { maps: set.pbr.maps, title: scenes[preset] });
    }
    function previewButton(set) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pb-preview-asset';
        btn.title = '在 3D 资产预览台打开，自动载入已生成的贴图';
        btn.disabled = !base(set) || activeImageTier()?.visualSkills === false;
        btn.innerHTML = iconMarkup('box','icon-12') + '<span>3D 预览</span>';
        btn.onclick = () => preview(set);
        return btn;
    }
    function progress(set) {
        const strip = document.createElement('div'), pending = missing(set);
        strip.className = 'pb-asset-strip';
        for (const key of channels) {
            const item = document.createElement('span');
            const active = set.pbr.running && set.pbr.stage === key;
            item.className = !pending.includes(key) ? 'done' : active ? 'active' : '';
            item.innerHTML = iconMarkup(item.className === 'done' ? 'circle-check' : active ? 'loader-circle' : 'circle',
                active ? 'icon-12 is-spinning' : 'icon-12');
            item.append(labels[key]);
            if (key === 'orm') item.title = '环境遮蔽、粗糙度和金属度';
            strip.append(item);
        }
        if (!set.pbr.running && pending.length && base(set)) {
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
        dialog.innerHTML = '<form method="dialog"><strong></strong><div></div><p></p><footer><button value="cancel">取消</button><button value="ok">开始生成</button></footer></form>';
        dialog.querySelector('strong').textContent = (steps.includes('base') ? '生成 PBR 资产' : '补齐 PBR 贴图') + ' · ' + scenes[preset];
        dialog.querySelector('div').textContent = steps.map(k => labels[k]).join('   →   ');
        dialog.querySelector('p').textContent = (referenceCount ? '使用 ' + referenceCount + ' 张参考图。' : '')
            + (IMAGE_MODEL_LABELS[model] || model) + ' 将提交 ' + steps.length + ' 个生图任务，按实际用量计费。'
            + '完成后点击成品即可预览，ORM 包含遮蔽、粗糙度和金属度。';
        document.body.append(dialog);
        return new Promise(resolve => {
            dialog.onclose = () => { dialog.remove(); resolve(dialog.returnValue === 'ok'); };
            dialog.showModal();
        });
    }
    function settings(existing, title) {
        const st = state(), mode = imageModelFeatures().sizeMode;
        let ratio = existing?.aspectRatio || effectiveImageRatio();
        const sourceAspect = existing && aspect(base(existing));
        if (sourceAspect || ratio === 'auto') {
            const [width, height] = smartImageAspectRatio(title).split(':').map(Number);
            const target = sourceAspect || width / height;
            const candidates = Object.keys(IMAGE_SIZE_PRESETS).filter(r => r !== 'auto' && supportsImageRatio(r, mode));
            const distance = r => { const [w,h] = r.split(':'); return Math.abs(Math.log(w / h / target)); };
            ratio = candidates.sort((a,b) => distance(a) - distance(b))[0] || '1:1';
            if (sourceAspect && distance(ratio) > .015) throw Error('当前模型无法匹配底色比例，请切换模型');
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
        if (previous && base(previous)?.path) paths.unshift(base(previous).path);
        if (!existing && !prompt && !paths.length) {
            document.getElementById('imageEditPrompt').focus();
            return fail('请描述要生成的材质或场景');
        }
        if (paths.length > imageReferenceLimit()) return fail('参考图数量超过当前档位限制');
        const title = existing?.originalPrompt || visibleImagePrompt(prompt) || ('参考图 · ' + scenes[preset]);
        const referenceHint = !paths.length ? '' : isSurface(preset)
            ? '以参考图的指定表面为准，校正透视并铺满画面。'
            : '保留参考图的构图、轮廓、视角和空间关系，按用户描述调整。';
        const instructions = existing ? '' : [imageVisualSkills.compose(title), referenceHint, recipe('base')].filter(Boolean).join('\n');
        if (Array.from(instructions).length > 32000) return fail('请缩短提示词或减少风格数量');
        const steps = existing ? missing(existing) : channels;
        if (!steps.length) return;
        let opts;
        try { opts = settings(existing, title); } catch (e) { return fail(e.message); }
        const reasoning = currentImageReasoningRequestOptions();
        const think = imageModeUsesReasoning(reasoning.reasoningMode);
        const webSearchEnabled = imageTierFeature('webSearch') && (state().reasoningAdvanced || think && state().webSearchEnabled);
        if (!await confirmRun(steps, opts.imageModel, preset, paths.length)) return;
        if (existing && (!imageGenerationSetById(existing.setId) || existing.pbr.running)) return;
        const root = existing?.setId || 'pbr-' + preset + '-' + uuid();
        const set = existing || createImageGenerationSet(root, 1, title, { ...opts, ...reasoning,
            originalPrompt: title, reasoningStatus: think ? 'running' : 'idle', webSearchEnabled });
        const flow = set.pbr ||= create(preset);
        Object.assign(flow, { running: true, error: '' });
        Object.assign(set, { stopRequested: false, status: 'running', expanded: true });
        closeImageGenerationControls();
        closeImageReasoningMenu();
        state().activeRequests.set(root, { requestId: root, sessionId: root, startedAt: Date.now() });
        try {
            for (const stage of steps) {
                if (set.stopRequested) break;
                const first = stage === 'base';
                flow.stage = stage;
                flow.currentId = first ? root : 'pm-' + stage + '-' + uuid();
                if (!allowed() || key !== getActiveKey()?.id || opts.imageModel !== state().imageModel) {
                    throw Error('密钥、模型或权限已变更，已暂停生成');
                }
                const options = { ...opts, requestId: flow.currentId, sessionId: root,
                    ...(first ? { ...reasoning, originalPrompt: title, webSearchEnabled }
                        : { originalPrompt: 'PBR · ' + labels[stage], reasoningMode: 'instant', webSearchEnabled: false }) };
                const source = first ? paths : [base(set).path];
                const message = first ? instructions : [PBR_MAP_RECIPE.prompt, recipe(stage),
                    '场景：' + scenes[preset] + '。直接从所附底色图计算此通道，不要重新设计或移动任何内容。'].join('\n');
                if (!first) flow.memberIds.push(flow.currentId);
                status(summary(set));
                renderImageGenerationSets();
                let result;
                try { result = await api().generate_image(key, message, source, options); }
                catch (e) { result = { ok: false, error: e.message || String(e) }; }
                const item = result?.items?.find(i => i.ok && i.path);
                const error = result?.error || result?.items?.[0]?.error || '未收到完整贴图';
                if (first) syncImageGenerationResult({ ...result, ok: !!item, items: item ? [item] : [{ ok: false, error }] }, root);
                if (item && !first && !link(set, stage, item, flow.currentId)) throw Error(flow.error);
                if (result?.cancelled || set.stopRequested) { set.stopRequested = true; break; }
                if (!item) throw Error(error);
            }
        } catch (e) {
            flow.error = labels[flow.stage] + '生成失败 · ' + (e.message || String(e));
        } finally {
            flow.running = false;
            flow.currentId = '';
            set.status = !missing(set).length ? 'completed' : set.stopRequested ? 'cancelled' : 'failed';
            state().activeRequests.delete(root);
            if (set.status === 'completed') notifyImageGenerationCompleted(set);
            else if (flow.error) fail(flow.error);
            status(flow.error || summary(set));
            renderImageGenerationSets();
        }
    }
    return { syncControls, submit, intercept, group, exportEntries, remove, summary, preview, previewButton, progress };
})();

