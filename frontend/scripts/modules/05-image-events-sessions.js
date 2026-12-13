        function applyImageOptionSnapshot(set, metadata) {
            if (metadata.size || metadata.requestedSize) set.size = metadata.size || metadata.requestedSize;
            if (metadata.resolution || metadata.size || metadata.requestedSize) {
                set.resolution = imageResolutionForSize(set.size, metadata.resolution || set.resolution);
            }
            if (metadata.quality) set.quality = metadata.quality;
            if (metadata.complexity !== undefined) set.complexity = metadata.complexity || 'auto';
            if (metadata.outputFormat || metadata.output_format) set.outputFormat = metadata.outputFormat || metadata.output_format;
            if (metadata.frameCount || metadata.frame_count) set.frameCount = Number(metadata.frameCount || metadata.frame_count);
        }

        function imageRequestErrorDetails(value) {
            if (!value || typeof value !== 'object') return null;
            const text = input => String(input || '').replace(/\bsk-[A-Za-z0-9_-]{8,}/gi, '[API Key]')
                .replace(/Bearer\s+[^\s",}]+/gi, 'Bearer [redacted]').slice(0, 1200);
            return { stage: text(value.stage), code: text(value.code), message: text(value.message),
                attempts: Math.max(0, Number(value.attempts) || 0), maxAttempts: Math.max(0, Number(value.maxAttempts) || 0),
                cause: text(value.cause || value.lastCause), lastCause: text(value.lastCause || value.cause),
                status: Math.max(0, Number(value.status) || 0), diagnosticId: text(value.diagnosticId), retryable: value.retryable === true };
        }

        function imageRequestErrorMessage(message, value) {
            const details = imageRequestErrorDetails(value);
            const parts = [String(message || details?.message || details?.cause || '请求失败')];
            if (!details) return parts[0];
            const metadata = [];
            if (details.stage) metadata.push(details.stage === 'image' ? '图片生成' : details.stage === 'agent' ? 'Agent' : details.stage);
            if (details.attempts) metadata.push(`尝试 ${details.attempts}/${details.maxAttempts || details.attempts}`);
            if (details.status) metadata.push(`HTTP ${details.status}`);
            if (details.code) metadata.push(details.code);
            if (metadata.length) parts.push(metadata.join(' · '));
            if (details.cause && !parts[0].includes(details.cause)) parts.push(`具体原因：${details.cause}`);
            if (details.diagnosticId && !parts[0].includes(details.diagnosticId)) parts.push(`诊断 ID：${details.diagnosticId}`);
            return parts.join('\n');
        }

        function imageRequestRetryMessage(retry) {
            if (!retry) return '';
            const stage = retry.stage === 'image' ? '图片' : 'Agent';
            const prefix = retry.waiting ? `等待 ${Math.max(1, Math.ceil(retry.delayMs / 1000))} 秒后` : '正在';
            return `${stage} ${prefix}进行第 ${retry.attempt}/${retry.maxAttempts} 次尝试`;
        }

        function confirmImageSubmission(requestId) {
            const pending = window.imageEditState.pendingSubmission;
            if (!pending || pending.requestId !== requestId) return;
            pending.confirmed = true;
            if (performance.now() < pending.unlockAt) return;
            window.imageEditState.pendingSubmission = null;
            const button = document.getElementById('generateEditedImageButton');
            syncImageGenerationAvailability();
            button.removeAttribute('aria-busy');
        }

        window.applyImageGenerationEvent = function(event) {
            if (MirraPBRFlow.intercept(event)) return;
            if (event?.type?.startsWith('prompt_polish_')) {
                if (event.type === 'prompt_polish_delta') {
                    const prompt = document.getElementById('imageEditPrompt');
                    prompt.value += event.delta || '';
                    document.getElementById('imagePromptModalTextarea').value = prompt.value;
                    resizeImagePrompt();
                }
                if (event.type === 'prompt_polish_completed' && event.prompt) {
                    document.getElementById('imageEditPrompt').value = event.prompt;
                    document.getElementById('imagePromptModalTextarea').value = event.prompt;
                    resizeImagePrompt();
                }
                return;
            }
            if (event?.type === 'request_retry' && !event.setId) {
                const status = document.getElementById('imageEditStatus');
                if (status) status.textContent = imageRequestRetryMessage({ ...event, waiting: Number(event.delayMs) > 0 });
                return;
            }
            if (!event?.setId) return;
            const eventRequestId = String(event.requestId || '');
            const set = imageGenerationSetById(event.setId)
                || imageGenerationSetById(eventRequestId)
                || createImageGenerationSet(
                    event.setId,
                    Number(event.requestedCount) || 1,
                    event.prompt || '',
                    event
                );
            if (eventRequestId) set.requestId = eventRequestId;
            syncReasoningSupplements(set, event);
            confirmImageSubmission(eventRequestId || set.requestId);
            if (event.type === 'request_retry') {
                const retry = { stage: event.stage || 'image', attempt: Math.max(1, Number(event.attempt) || 1),
                    maxAttempts: Math.max(1, Number(event.maxAttempts) || 3), delayMs: Math.max(0, Number(event.delayMs) || 0),
                    cause: String(event.cause || ''), waiting: Number(event.delayMs) > 0 };
                const item = Number.isInteger(event.itemIndex) ? set.items[event.itemIndex] : null;
                const target = item || set;
                target.retry = retry;
                target.errorDetails = null;
                if (item && item.status !== 'completed') {
                    item.status = 'running';
                    item.error = '';
                    if (event.resetPreview) {
                        Object.assign(item, { uri: '', previewUri: '', fullUri: '', path: '', result: null,
                            revealFrames: [], partialIndex: 0, originalLoadAttempted: false });
                    }
                } else if (!item) {
                    closeReasoningTools(set, 'retrying', { turn: event.turn, reason: '本次请求中断，正在重试' });
                    set.reasoningStatus = 'running';
                }
                if (retry.waiting) setTimeout(() => {
                    if (target.retry !== retry) return;
                    retry.waiting = false;
                    if (!item && refreshImageReasoningPanel(set)) return;
                    renderImageGenerationSets();
                }, Math.min(2147483647, retry.delayMs));
            } else if (event.type === 'set_started') {
                applyImageOptionSnapshot(set, event);
                set.requestedCount = Number(event.requestedCount) || set.requestedCount;
                set.imageModel = event.imageModel || set.imageModel;
                set.aspectRatio = event.aspectRatio || set.aspectRatio;
                set.prompt = event.prompt || set.prompt;
                set.originalPrompt = event.originalPrompt || set.originalPrompt || set.prompt;
                set.sessionId = event.sessionId || set.sessionId;
                set.parentSetId = event.parentSetId || set.parentSetId;
                set.roundNumber = Number(event.roundNumber) || set.roundNumber;
                if (['auto', 'opaque', 'transparent'].includes(event.transparency)) set.transparency = event.transparency;
                set.operation = event.operation || set.operation;
                set.continuation = event.continuation === true || set.continuation;
                set.continuationRationale = event.continuationRationale || set.continuationRationale;
                if (Array.isArray(event.selectedAssetIds)) set.selectedAssetIds = [...event.selectedAssetIds];
                set.reasoningMode = normalizeImageReasoningMode(event.reasoningMode || set.reasoningMode);
                set.reasoningModel = event.reasoningModel || set.reasoningModel;
                set.reasoningEffort = event.reasoningEffort || set.reasoningEffort;
                set.reasoningDepth = event.reasoningDepth || set.reasoningDepth || set.reasoningEffort;
                set.reasoningSummary = event.reasoningSummary || set.reasoningSummary;
                set.reasoningDurationMs = Math.max(0, Number(event.reasoningDurationMs) || set.reasoningDurationMs);
                set.reasoningUsage = normalizeReasoningUsage(event.reasoningUsage || set.reasoningUsage);
                set.effectivePrompt = event.prompt || set.effectivePrompt;
                set.webSearchEnabled = event.webSearchEnabled === true || set.webSearchEnabled;
                if (event.webSearchFailed) set.webSearchStatus = 'failed';
                else if (event.webSearchUsed) set.webSearchStatus = 'completed';
                else if (set.webSearchEnabled) set.webSearchStatus = 'skipped';
                set.webSearchResultCount = Number(event.webSearchResultCount) || set.webSearchResultCount;
                set.webReferenceCount = Number(event.webReferenceCount) || set.webReferenceCount;
                if (Array.isArray(event.webReferences)) {
                    set.webReferences = event.webReferences.map(reference => ({ ...reference }));
                    set.webReferenceCount = set.webReferences.length;
                }
                if (set.reasoningStatus === 'running') set.reasoningStatus = 'completed';
                while (set.items.length < set.requestedCount) {
                    set.items.push({ itemIndex: set.items.length, status: 'queued', uri: '', previewUri: '', path: '', result: null, error: '', revealFrames: [], partialIndex: 0, partialTotal: 3 });
                }
            } else if (event.type === 'react_started') {
                if (set.retry) set.retry.waiting = false;
                set.reasoningStatus = 'running';
                set.reasoningMode = normalizeImageReasoningMode(event.mode || set.reasoningMode);
                set.reasoningModel = event.model || '';
                set.reasoningEffort = event.reasoningEffort || '';
                set.reasoningDepth = event.reasoningDepth || set.reasoningDepth || set.reasoningEffort;
                set.webSearchEnabled = event.webSearchEnabled === true;
                set.reasoningStartedAt ||= Date.now();
                set.reasoningCompletedAt = 0;
            } else if (event.type === 'react_turn_started') {
                const turn = reasoningTurnByNumber(set, event.turn);
                if (event.reset) {
                    closeReasoningTools(set, 'retrying', { turn: event.turn, reason: '本次请求中断，正在重试' });
                    turn.text = '';
                    set.reasoningSummary = event.summary || '';
                }
                turn.title = event.title || turn.title;
                turn.status = 'running';
                turn.startedAt ||= Date.now();
                turn.completedAt = 0;
                turn.attempt = Math.max(1, Number(event.attempt) || turn.attempt || 1);
                set.reasoningStatus = 'running';
            } else if (event.type === 'react_turn_delta') {
                set.retry = null;
                const turn = reasoningTurnByNumber(set, event.turn);
                turn.text += event.delta || '';
                set.reasoningSummary += event.delta || '';
                set.reasoningStatus = 'running';
                queueReasoningTurnRender(set.setId, turn.turn);
                return;
            } else if (event.type === 'react_turn_completed') {
                const turn = reasoningTurnByNumber(set, event.turn);
                turn.title = event.title || turn.title;
                turn.text = event.text || turn.text;
                turn.status = 'completed';
                turn.completedAt ||= Date.now();
                closeReasoningTools(set, 'interrupted', { turn: turn.turn });
                set.reasoningUsage = normalizeReasoningUsage(event.reasoningUsage || set.reasoningUsage);
            } else if (event.type === 'react_tool_started') {
                const turn = reasoningTurnByNumber(set, event.turn);
                const tool = upsertReasoningTool(turn, event);
                if (!tool.status || tool.status === 'running') {
                    tool.status = set.reasoningStatus === 'running' ? 'running' : 'interrupted';
                    tool.startedAt ||= Date.now();
                }
                if (['web_search', 'search_web', 'search_visual_references'].includes(event.tool)) {
                    set.webSearchStatus = 'running';
                }
            } else if (['react_tool_completed', 'react_tool_failed', 'react_tool_cancelled'].includes(event.type)) {
                const turn = reasoningTurnByNumber(set, event.turn);
                const tool = upsertReasoningTool(turn, event);
                tool.status = event.type === 'react_tool_cancelled' || event.cancelled ? 'cancelled'
                    : event.retrying ? 'interrupted' : event.type === 'react_tool_failed' ? 'failed' : 'completed';
                tool.resultCount = Number(event.resultCount) || Number(event.sources?.length) || 0;
                tool.error = typeof event.error === 'object' ? event.error.message || event.error.cause || '' : event.error || '';
                tool.completedAt ||= Date.now();
                if (event.retrying) tool.interruptedReason = '本次请求中断，正在重试';
                if (['web_search', 'search_web', 'search_visual_references'].includes(event.tool)) {
                    set.webSearchStatus = event.type === 'react_tool_failed' ? 'failed' : 'completed';
                }
            } else if (event.type === 'react_visual_results') {
                set.webSearchStatus = 'running';
                set.webSearchResultCount = Number(event.webSearchResultCount) || set.webSearchResultCount;
            } else if (event.type === 'react_visual_selected') {
                set.webSearchStatus = 'completed';
                set.webReferenceCount = Number(event.webReferenceCount ?? event.selectedCount ?? event.selectedCandidateIds?.length) || 0;
            } else if (event.type === 'react_continuation_planned') {
                set.operation = event.operation || set.operation;
                set.continuation = true;
                set.continuationRationale = event.rationale || set.continuationRationale;
                if (Array.isArray(event.selectedAssetIds)) set.selectedAssetIds = [...event.selectedAssetIds];
            } else if (event.type === 'react_summary_delta') {
                if (!reasoningTurnsForSet(set).length) set.reasoningSummary += event.delta || '';
                return;
            } else if (event.type === 'react_completed') {
                set.retry = null;
                set.errorDetails = null;
                set.reasoningStatus = 'completed';
                set.reasoningSummary = event.summary || set.reasoningSummary;
                set.reasoningDurationMs = Math.max(0, Number(event.reasoningDurationMs) || set.reasoningDurationMs);
                set.reasoningUsage = normalizeReasoningUsage(event.reasoningUsage || set.reasoningUsage);
                set.reasoningCompletedAt ||= Date.now();
                closeReasoningTools(set);
                reasoningTurnsForSet(set).forEach(turn => {
                    if (turn.status === 'running') {
                        turn.status = 'completed';
                        turn.completedAt ||= set.reasoningCompletedAt;
                    }
                });
                set.effectivePrompt = event.prompt || '';
                set.reasoningModel = event.model || set.reasoningModel;
                set.reasoningEffort = event.reasoningEffort || set.reasoningEffort;
                set.reasoningDepth = event.reasoningDepth || set.reasoningDepth || set.reasoningEffort;
                set.webSearchEnabled = event.webSearchEnabled === true || set.webSearchEnabled;
                if (event.webSearchFailed) set.webSearchStatus = 'failed';
                else if (event.webSearchUsed) set.webSearchStatus = 'completed';
                else if (set.webSearchEnabled) set.webSearchStatus = 'skipped';
                set.webSearchResultCount = Number(event.webSearchResultCount) || set.webSearchResultCount;
                set.webReferenceCount = Number(event.webReferenceCount) || set.webReferenceCount;
                requestAnimationFrame(() => {
                    const panel = document.querySelector(`[data-reasoning-set="${CSS.escape(set.setId)}"]`);
                    if (!panel) return;
                    panel.classList.add('is-completion-pulsing');
                    const finishPulse = animationEvent => {
                        if (animationEvent.animationName !== 'reasoningPanelComplete') return;
                        panel.classList.remove('is-completion-pulsing');
                        panel.removeEventListener('animationend', finishPulse);
                    };
                    panel.addEventListener('animationend', finishPulse);
                });
            } else if (event.type === 'react_failed') {
                set.reasoningStatus = 'failed';
                set.retry = null;
                set.errorDetails = imageRequestErrorDetails(event.errorDetails);
                set.reasoningSummary = event.error || '思维处理失败';
                set.reasoningCompletedAt ||= Date.now();
                closeReasoningTools(set, 'failed', { reason: set.reasoningSummary });
                const turn = activeReasoningTurn(set) || reasoningTurnByNumber(set, 1);
                turn.status = 'failed';
                turn.text = set.reasoningSummary;
                turn.completedAt ||= Date.now();
            } else if (Number.isInteger(event.itemIndex) && set.items[event.itemIndex]) {
                const item = set.items[event.itemIndex];
                imageRevealItemContext.set(item, {
                    setId: set.setId,
                    itemIndex: event.itemIndex
                });
                if (event.type === 'item_started') { item.status = 'running'; if (item.retry) item.retry.waiting = false; }
                if (['item_partial', 'item_completed', 'item_failed'].includes(event.type)) item.retry = null;
                if (event.type === 'item_partial' && item.status !== 'completed') {
                    const previousPartialIndex = Number(item.partialIndex) || 0;
                    const incomingPartialIndex = Number(event.partialIndex) || previousPartialIndex + 1;
                    const incomingPartialTotal = Math.max(1, Number(event.partialTotal) || 3);
                    if (incomingPartialIndex <= previousPartialIndex) {
                        imageStreamDebugLog('partial-ignored', {
                            ...imageStreamDebugContext(item),
                            incomingPartialIndex,
                            incomingPartialTotal,
                            previousPartialIndex
                        });
                    } else {
                        item.status = 'partial';
                        item.uri = event.uri || item.uri;
                        item.previewUri = event.previewUri || item.previewUri;
                        item.path = event.path || item.path;
                        item.width = Number(event.width) || item.width || 0;
                        item.height = Number(event.height) || item.height || 0;
                        item.partialIndex = incomingPartialIndex;
                        item.partialTotal = Math.max(item.partialIndex, item.partialTotal, incomingPartialTotal);
                        appendImageRevealFrame(item, item.previewUri || item.uri, 'partial', {
                            fallbackUri: item.uri,
                            path: item.path,
                            partialIndex: item.partialIndex,
                            partialTotal: item.partialTotal
                        });
                    }
                }
                if (event.type === 'item_completed') {
                    item.status = 'completed';
                    item.result = event.result;
                    item.uri = event.result?.uri || item.uri;
                    item.previewUri = event.result?.previewUri || item.previewUri;
                    item.path = event.result?.path || item.path;
                        appendImageRevealFrame(item, item.previewUri || item.uri, 'final', {
                        fallbackUri: item.previewUri,
                        path: item.path
                    });
                }
                if (event.type === 'item_failed') {
                    item.status = 'failed';
                    item.error = event.error || '生成失败';
                    item.errorDetails = imageRequestErrorDetails(event.errorDetails);
                }
            }
            if (event.type === 'set_completed') {
                const wasRunning = set.status === 'running';
                set.retry = null;
                set.errorDetails = imageRequestErrorDetails(event.errorDetails) || set.errorDetails;
                set.items.forEach(item => { item.retry = null; });
                if (set.reasoningStatus === 'running') set.reasoningStatus = event.errorDetails?.stage === 'agent' ? 'failed' : 'completed';
                closeReasoningTools(set, set.reasoningStatus);
                set.reasoningUsage = normalizeReasoningUsage(event.reasoningUsage || set.reasoningUsage);
                if (Array.isArray(event.webReferences)) {
                    set.webReferences = event.webReferences.map(reference => ({ ...reference }));
                    set.webReferenceCount = set.webReferences.length;
                }
                if (Array.isArray(event.items)) {
                    event.items.forEach((result, itemIndex) => {
                        if (!set.items[itemIndex]) return;
                        if (result.ok) {
                            const wasCompleted = set.items[itemIndex].status === 'completed';
                            set.items[itemIndex].status = 'completed';
                            set.items[itemIndex].result = result;
                            set.items[itemIndex].uri = result.uri || set.items[itemIndex].uri;
                            set.items[itemIndex].previewUri = result.previewUri || set.items[itemIndex].previewUri;
                            set.items[itemIndex].path = result.path || set.items[itemIndex].path;
                            if (!wasCompleted) {
                                appendImageRevealFrame(
                                    set.items[itemIndex],
                                    set.items[itemIndex].previewUri || set.items[itemIndex].uri,
                                    'final',
                                    {
                                        fallbackUri: set.items[itemIndex].previewUri,
                                        path: set.items[itemIndex].path
                                    }
                                );
                            }
                        } else {
                            set.items[itemIndex].status = 'failed';
                            set.items[itemIndex].error = result.error || '生成失败';
                            set.items[itemIndex].errorDetails = imageRequestErrorDetails(result.errorDetails || event.errorDetails);
                        }
                    });
                }
                set.status = set.items.some(item => item.status === 'completed') ? 'completed' : 'failed';
                set.justCompleted = wasRunning && set.status === 'completed' && set.expanded !== true;
            }
            if (event.type === 'set_cancelled') {
                set.status = 'cancelled';
                set.retry = null;
                set.reasoningStatus = set.reasoningStatus === 'running' ? 'cancelled' : set.reasoningStatus;
                set.reasoningCompletedAt ||= Date.now();
                closeReasoningTools(set, 'cancelled', { reason: event.error || '任务已停止' });
                set.items.forEach(item => {
                    if (item.status === 'completed') return;
                    item.status = 'cancelled';
                    item.retry = null;
                    item.error = event.error || '生成已停止';
                });
            }
            const reasoningEvent = event.type.startsWith('react_')
                || event.type === 'request_retry' && !Number.isInteger(event.itemIndex);
            if (!reasoningEvent || !refreshImageReasoningPanel(set)) renderImageGenerationSets();
            if (event.type === 'set_completed') notifyImageGenerationCompleted(set);
            refreshOpenImageViewer(set, event.itemIndex);
        };

        function notifyImageGenerationCompleted(set) {
            if (!set || set.completionNotified || (set.pbr && set.status !== 'completed')) return;
            const completedCount = set.items.filter(item => item.status === 'completed').length;
            if (!completedCount) return;
            set.completionNotified = true;
            const prompt = String(set.originalPrompt || set.prompt || '图片生成任务').replace(/\s+/g, ' ').trim();
            const summary = prompt.length > 24 ? `${prompt.slice(0, 24)}…` : prompt;
            showToast(`您的任务已完成：${summary}`);
        }

        function syncImageGenerationResult(result, requestId = '') {
            const resultSetId = String(result?.setId || result?.requestId || requestId || '');
            if (!resultSetId) return;
            const set = imageGenerationSetById(requestId)
                || imageGenerationSetById(result?.requestId)
                || imageGenerationSetById(resultSetId)
                || createImageGenerationSet(resultSetId, result.requestedCount || 1, result.prompt || '', result);
            const wasRunning = set.status === 'running';
            syncReasoningSupplements(set, result);
            set.requestId ||= String(result?.requestId || requestId || resultSetId);
            set.retry = null;
            set.errorDetails = imageRequestErrorDetails(result.errorDetails) || set.errorDetails;
            set.status = result.cancelled ? 'cancelled' : result.ok ? 'completed' : 'failed';
            if (set.reasoningStatus === 'running' || result.errorDetails?.stage === 'agent') {
                set.reasoningStatus = result.cancelled ? 'cancelled' : result.errorDetails?.stage === 'agent' ? 'failed' : 'completed';
                if (set.reasoningStatus === 'failed') set.reasoningSummary = result.error || result.errorDetails?.cause || '思维处理失败';
            }
            closeReasoningTools(set, set.reasoningStatus);
            set.sessionId = result.sessionId || set.sessionId;
            set.parentSetId = result.parentSetId || set.parentSetId;
            set.roundNumber = Number(result.roundNumber) || set.roundNumber;
            set.imageModel = result.imageModel || set.imageModel;
            applyImageOptionSnapshot(set, result);
            set.aspectRatio = result.aspectRatio || set.aspectRatio;
            if (['auto', 'opaque', 'transparent'].includes(result.transparency)) set.transparency = result.transparency;
            set.originalPrompt = result.originalPrompt || set.originalPrompt || result.prompt || '';
            set.reasoningDurationMs = Math.max(0, Number(result.reasoningDurationMs) || set.reasoningDurationMs);
            set.reasoningUsage = normalizeReasoningUsage(result.reasoningUsage || set.reasoningUsage);
            set.operation = result.operation || set.operation;
            set.continuation = result.continuation === true || set.continuation;
            set.continuationRationale = result.continuationRationale || set.continuationRationale;
            if (Array.isArray(result.selectedAssetIds)) set.selectedAssetIds = [...result.selectedAssetIds];
            set.effectivePrompt = result.reasoningModel || set.reasoningStatus !== 'idle'
                ? result.prompt || set.effectivePrompt
                : set.effectivePrompt;
            set.webSearchEnabled = result.webSearchEnabled === true || set.webSearchEnabled;
            if (result.webSearchFailed) set.webSearchStatus = 'failed';
            else if (result.webSearchUsed) set.webSearchStatus = 'completed';
            else if (set.webSearchEnabled) set.webSearchStatus = 'skipped';
            set.webSearchResultCount = Number(result.webSearchResultCount) || set.webSearchResultCount;
            if (Array.isArray(result.webReferences)) {
                set.webReferences = result.webReferences.map(reference => ({ ...reference }));
                set.webReferenceCount = set.webReferences.length;
            }
            (result.items || []).forEach((resultItem, itemIndex) => {
                const item = set.items[itemIndex] || {
                    itemIndex,
                    status: 'queued',
                    uri: '',
                    previewUri: '',
                    fullUri: '',
                    path: '',
                    result: null,
                    error: '',
                    revealFrames: [],
                    originalLoadAttempted: false,
                    partialIndex: 0,
                    partialTotal: 3
                };
                if (!set.items[itemIndex]) set.items[itemIndex] = item;
                item.status = resultItem.ok ? 'completed' : result.cancelled ? 'cancelled' : 'failed';
                item.uri = resultItem.uri || item.uri;
                item.previewUri = resultItem.previewUri || item.previewUri;
                item.fullUri = item.fullUri || resultItem.fullUri || '';
                item.path = resultItem.path || item.path;
                item.result = resultItem.ok
                    ? { ...(item.result || {}), ...resultItem, fullUri: item.fullUri }
                    : null;
                item.error = resultItem.error || '';
                item.retry = null;
                item.errorDetails = imageRequestErrorDetails(resultItem.errorDetails || result.errorDetails);
            });
            set.items.forEach(item => {
                if (result.cancelled && item.status !== 'completed') {
                    item.status = 'cancelled';
                    item.error = result.error || '生成已停止';
                    return;
                }
                if (item.status !== 'completed') return;
                const existingFinalFrame = Array.isArray(item.revealFrames)
                    ? item.revealFrames.find(frame => frame.kind === 'final')
                    : null;
                if (existingFinalFrame) return;
                appendImageRevealFrame(item, item.uri || item.previewUri, 'final', {
                    fallbackUri: item.previewUri,
                    path: item.path
                });
            });
            if (set.pbr?.running && result.ok) set.status = 'running';
            set.justCompleted = set.justCompleted === true
                || wasRunning && set.status === 'completed' && set.expanded !== true;
            renderImageGenerationSets();
            notifyImageGenerationCompleted(set);
        }

        function setImageEditSessionUi(active) {
            const placeholder = active
                ? '描述本轮要修改或继续创作的内容；可添加必须参考的图片'
                : '描述要生成的图片；也可以粘贴或拖入参考图片';
            document.getElementById('imageEditPrompt').placeholder = placeholder;
            document.getElementById('imagePromptModalTextarea').placeholder = placeholder;
        }

        function enterImageEditSession(setId) {
            if (!imageTierFeature('imageEditing') || !imageReferenceLimit()) return showToast('当前档位未开放续作编辑', 'info');
            const set = imageGenerationSetById(setId);
            if (!set) return;
            const results = set.items.filter(item => item.result).map(item => item.result);
            if (!results.length) return showToast('该图片集还没有可编辑的完成图片', 'error');
            if (!window.imageEditState.draftBeforeSession) {
                window.imageEditState.draftBeforeSession = {
                    files: [...window.imageEditState.files],
                    prompt: document.getElementById('imageEditPrompt').value,
                    transparency: window.imageEditState.transparency,
                    quality: window.imageEditState.quality,
                    complexity: window.imageEditState.preferredImageComplexity,
                    outputFormat: window.imageEditState.preferredImageFormat,
                    frameCount: window.imageEditState.frameCount,
                    resolution: window.imageEditState.resolution,
                    imageModel: window.imageEditState.imageModel,
                    aspectRatio: effectiveImageRatio(),
                    reasoningMode: window.imageEditState.reasoningMode,
                    reasoningAdvancedModel: window.imageEditState.reasoningAdvancedModel,
                    reasoningAdvancedEffort: window.imageEditState.reasoningAdvancedEffort,
                    reasoningPreviousMode: window.imageEditState.reasoningPreviousMode,
                    webSearchEnabled: window.imageEditState.webSearchEnabled
                };
            }
            window.imageEditState.editSession = {
                sessionId: set.sessionId || set.setId,
                setId: set.setId,
                roundNumber: Number(set.roundNumber) || 1,
                previousPrompt: set.originalPrompt || set.prompt || ''
            };
            window.imageEditState.reasoningPreviousMode = normalizeImageReasoningPreset(
                set.reasoningPreviousMode || window.imageEditState.reasoningPreviousMode
            );
            setImageReasoningSelection(
                set.reasoningMode,
                set.reasoningModel,
                set.reasoningDepth || set.reasoningEffort,
                false
            );
            setImageTransparency(set.transparency || 'auto', false);
            setImageModel(set.imageModel || 'gpt-image-2', false);
            setImageAspectRatio(set.aspectRatio || 'auto', false);
            setImageQuality(set.quality || 'medium', false);
            if (set.complexity) setImageComplexity(set.complexity, false);
            if (set.outputFormat) setImageOutputFormat(set.outputFormat, false);
            setImageFrameCount(set.frameCount ?? 9, false);
            const savedResolution = imageResolutionForSize(set.size, set.resolution);
            if (savedResolution) setImageResolution(savedResolution, false);
            setImageWebSearchEnabled(set.webSearchEnabled === true, false);
            setImageEditSessionUi(true);
            window.imageEditState.files = [];
            renderEditImageList();
            const prompt = document.getElementById('imageEditPrompt');
            prompt.value = '';
            resizeImagePrompt();
            document.getElementById('exitImageEditSessionButton').hidden = false;
            document.getElementById('imageEditHeading').textContent = `会话续作 · 第 ${window.imageEditState.editSession.roundNumber + 1} 轮`;
            document.getElementById('imageEditStatus').textContent = `已切换到第 ${window.imageEditState.editSession.roundNumber} 轮结果，请追加新的修改需求`;
            prompt.focus();
        }

        function exitImageEditSession() {
            const draft = window.imageEditState.draftBeforeSession;
            window.imageEditState.editSession = null;
            window.imageEditState.draftBeforeSession = null;
            if (draft) {
                window.imageEditState.files = [...draft.files];
                document.getElementById('imageEditPrompt').value = draft.prompt || '';
                setImageTransparency(draft.transparency || 'auto', false);
                setImageModel(draft.imageModel || 'gpt-image-2', false);
                setImageAspectRatio(draft.aspectRatio || 'auto', false);
                setImageQuality(draft.quality || 'medium', false);
                window.imageEditState.preferredImageComplexity = draft.complexity || 'auto';
                window.imageEditState.preferredImageFormat = draft.outputFormat || 'png';
                setImageComplexity(window.imageEditState.preferredImageComplexity, false);
                setImageOutputFormat(window.imageEditState.preferredImageFormat, false);
                setImageFrameCount(draft.frameCount ?? 9, false);
                setImageResolution(draft.resolution || 'sd', false);
                window.imageEditState.reasoningPreviousMode = normalizeImageReasoningPreset(draft.reasoningPreviousMode);
                setImageReasoningSelection(
                    draft.reasoningMode,
                    draft.reasoningAdvancedModel,
                    draft.reasoningAdvancedEffort,
                    false
                );
                setImageWebSearchEnabled(draft.webSearchEnabled === true, false);
                persistImageGenerationPreferences();
            }
            setImageEditSessionUi(false);
            renderEditImageList();
            resizeImagePrompt();
            document.getElementById('exitImageEditSessionButton').hidden = true;
            setImageModel(window.imageEditState.imageModel, false);
            document.getElementById('imageEditStatus').textContent = window.imageEditState.files.length
                ? `已选择 ${window.imageEditState.files.length} 张参考图片`
                : '填写提示词即可生成，参考图可选';
        }

        function advanceImageEditSession(result) {
            if (!window.imageEditState.editSession) return;
            const successful = (result.items || []).filter(item => item.ok);
            if (!successful.length) return;
            window.imageEditState.editSession = {
                sessionId: result.sessionId,
                setId: result.setId,
                roundNumber: Number(result.roundNumber) || window.imageEditState.editSession.roundNumber + 1,
                previousPrompt: result.originalPrompt || result.prompt || ''
            };
            setImageEditSessionUi(true);
            renderEditImageList();
            document.getElementById('imageEditPrompt').value = '';
            resizeImagePrompt();
            document.getElementById('imageEditHeading').textContent = `会话续作 · 第 ${window.imageEditState.editSession.roundNumber + 1} 轮`;
            document.getElementById('imageEditStatus').textContent = `第 ${window.imageEditState.editSession.roundNumber} 轮已完成，可继续追加需求`;
        }

        async function closeImageSetDeleteModal() {
            window.imageEditState.pendingDeleteSetId = '';
            window.imageEditState.pendingDeleteSetIds = [];
            await closeAnimatedModal(document.getElementById('imageSetDeleteModal'));
        }

        function requestStopImageGeneration(setId) {
            const set = imageGenerationSetById(setId);
            if (!set || set.status !== 'running' || set.stopRequested) return;
            window.imageEditState.pendingStopSetId = set.setId;
            const modal = document.getElementById('imageGenerationStopModal');
            const appMain = document.getElementById('appMain');
            const message = document.getElementById('imageGenerationStopModalMessage');
            message.textContent = set.items.some(item => item.status === 'completed')
                ? '停止后会保留已经生成完成的图片，其余思维过程和图片生成会立即结束。'
                : '当前思维过程和图片生成会立即结束。此任务尚未完成的内容不会保存。';
            if (modal.parentElement !== appMain) appMain.append(modal);
            openAnimatedModal(modal);
            renderLucideIcons();
            requestAnimationFrame(() => document.getElementById('cancelImageGenerationStopButton').focus());
        }

        async function closeImageGenerationStopModal() {
            window.imageEditState.pendingStopSetId = '';
            await closeAnimatedModal(document.getElementById('imageGenerationStopModal'));
        }

        function handleImageGenerationStopModalBackdrop(event) {
            if (event.target === event.currentTarget) void closeImageGenerationStopModal();
        }

        async function confirmStopImageGeneration() {
            const setId = window.imageEditState.pendingStopSetId;
            const set = imageGenerationSetById(setId);
            if (!set || set.status !== 'running') return void closeImageGenerationStopModal();
            const confirmButton = document.getElementById('confirmImageGenerationStopButton');
            confirmButton.disabled = true;
            setIconLabel(confirmButton, 'loader-circle', '正在停止');
            confirmButton.querySelector('[data-lucide], svg')?.classList.add('is-spinning');
            set.stopRequested = true;
            renderImageGenerationSets();
            try {
                const result = set.pbr ? await MirraPBRFlow.cancelBatch(set.pbr.batch)
                    : await window.pywebview.api.cancel_image_generation(set.requestId || set.setId);
                if (!result.ok) throw new Error(result.error || '无法停止图片任务');
                await closeImageGenerationStopModal();
            } catch (error) {
                set.stopRequested = false;
                renderImageGenerationSets();
                showToast(error.message || String(error), 'error');
            } finally {
                confirmButton.disabled = false;
                setIconLabel(confirmButton, 'square', '确认停止');
            }
        }

        function handleImageSetDeleteModalBackdrop(event) {
            if (event.target === event.currentTarget) void closeImageSetDeleteModal();
        }

        async function confirmDeleteImageGenerationSet() {
            const pendingIds = window.imageEditState.pendingDeleteSetIds.length
                ? [...window.imageEditState.pendingDeleteSetIds]
                : [window.imageEditState.pendingDeleteSetId];
            const pendingSets = pendingIds
                .map(setId => imageGenerationSetById(setId))
                .filter(set => set && set.status !== 'running')
                .sort((left, right) => Number(right.roundNumber || 0) - Number(left.roundNumber || 0));
            if (!pendingSets.length) return void closeImageSetDeleteModal();
            const confirmButton = document.getElementById('confirmImageSetDeleteButton');
            confirmButton.disabled = true;
            setIconLabel(confirmButton, 'loader-circle', '删除中');
            confirmButton.querySelector('[data-lucide], svg')?.classList.add('is-spinning');
            const deletedSetIds = [];
            const failures = [];
            try {
                for (const set of pendingSets) {
                    try {
                        const result = set.pbr ? await MirraPBRFlow.remove(set)
                            : await window.pywebview.api.delete_image_set(set.sessionId || set.setId, set.setId);
                        if (!result.ok) throw new Error(result.error || '删除图片集失败');
                        deletedSetIds.push(set.setId);
                        if (window.imageEditState.editSession?.setId === set.setId) exitImageEditSession();
                        if (window.imageEditState.viewer.setId === set.setId) await closeImageResultModal();
                    } catch (error) {
                        failures.push(`${set.originalPrompt || set.prompt || set.setId}：${error.message || String(error)}`);
                    }
                }
                window.imageEditState.resultSets = window.imageEditState.resultSets.filter(item => !deletedSetIds.includes(item.setId));
                deletedSetIds.forEach(setId => window.imageEditState.selectedSetIds.delete(setId));
                renderImageGenerationSets();
                await closeImageSetDeleteModal();
                if (failures.length) showToast(`已删除 ${deletedSetIds.length} 个，${failures.length} 个失败`, 'error');
                else showToast(deletedSetIds.length > 1 ? `已删除 ${deletedSetIds.length} 个图片集` : '图片集已删除');
            } catch (error) {
                showToast(error.message || String(error), 'error');
            } finally {
                confirmButton.disabled = false;
                setIconLabel(confirmButton, 'trash-2', '确认删除');
            }
        }

        async function loadImageGenerationHistory() {
            if (!window.pywebview?.api?.list_image_sets) return;
            try {
                const result = await window.pywebview.api.list_image_sets();
                if (!result.ok) throw new Error(result.error || '无法读取图片集历史');
                const existing = new Map(window.imageEditState.resultSets.map(set => [set.setId, set]));
                MirraPBRFlow.group(result.sets || []).forEach(set => {
                    const current = existing.get(set.setId);
                    if (!current) {
                        existing.set(set.setId, {
                            ...set,
                            reasoningTurns: Array.isArray(set.reasoningTurns) ? set.reasoningTurns : [],
                            reasoningExpanded: set.reasoningExpanded === true,
                            reasoningContentExpanded: set.reasoningContentExpanded === true,
                            reasoningStats: { ...(set.reasoningStats || {}) },
                            webSearchSources: normalizeWebSearchSources(set.webSearchSources),
                            webSearchSourcesExpanded: false,
                            webReferences: Array.isArray(set.webReferences) ? set.webReferences : [],
                            webInspectedReferences: Array.isArray(set.webInspectedReferences) ? set.webInspectedReferences : [],
                            webReferenceFailures: Array.isArray(set.webReferenceFailures) ? set.webReferenceFailures : [],
                            webReferencesExpanded: false,
                            finalPromptExpanded: false,
                            webReferencesLoading: false,
                            expanded: false,
                            history: true,
                            previewsLoaded: false,
                            loadingPreviews: false,
                            originalsLoaded: false,
                            loadingOriginals: false
                        });
                    } else {
                        syncReasoningSupplements(current, set);
                    }
                });
                window.imageEditState.resultSets = [...existing.values()].sort((left, right) =>
                    String(right.createdAt || '').localeCompare(String(left.createdAt || ''))
                );
                window.imageEditState.resultSets.forEach((set, setIndex) => {
                    set.prompt = visibleImagePrompt(set.prompt);
                    set.originalPrompt = visibleImagePrompt(set.originalPrompt || set.prompt);
                    set.effectivePrompt = visibleImagePrompt(set.effectivePrompt);
                    syncReasoningSupplements(set, set);
                    if (set.reasoningStatus !== 'running') closeReasoningTools(set, set.reasoningStatus);
                    set.history = setIndex !== 0;
                    set.originalsLoaded = set.history || set.originalsLoaded === true;
                    if (set.history) set.loadingOriginals = false;
                });
                renderImageGenerationSets();
            } catch (error) {
                console.warn('图片集历史加载失败:', error);
            }
        }

        function applyImageViewerTransform() {
            const viewer = window.imageEditState.viewer;
            document.getElementById('imageResultModalImage').style.transform =
                `translate3d(${viewer.x}px, ${viewer.y}px, 0) scale(${viewer.scale})`;
            document.getElementById('imageViewerZoomLabel').textContent = `${Math.round(viewer.scale * 100)}%`;
        }

        function resetImageViewer() {
            Object.assign(window.imageEditState.viewer, {
                scale: 1,
                x: 0,
                y: 0,
                dragging: false,
                pinchDistance: 0,
                touchPointers: new Map()
            });
            document.getElementById('imageResultModalCanvas')?.classList.remove('is-dragging');
            applyImageViewerTransform();
        }

        function setImageViewerScale(scale, clientX = null, clientY = null) {
            const viewer = window.imageEditState.viewer;
            const nextScale = Math.max(0.2, Math.min(8, Number(scale) || 1));
            const canvas = document.getElementById('imageResultModalCanvas');
            if (clientX !== null && clientY !== null && canvas) {
                const rect = canvas.getBoundingClientRect();
                const pointX = clientX - (rect.left + rect.width / 2);
                const pointY = clientY - (rect.top + rect.height / 2);
                const ratio = nextScale / viewer.scale;
                viewer.x = pointX - (pointX - viewer.x) * ratio;
                viewer.y = pointY - (pointY - viewer.y) * ratio;
            }
            viewer.scale = nextScale;
            applyImageViewerTransform();
        }

        function zoomImageViewer(direction) {
            setImageViewerScale(window.imageEditState.viewer.scale * (direction > 0 ? 1.25 : 0.8));
        }

        async function setImageViewerSource(result, preferFullImage = false) {
            if (!result) return;
            window.imageEditState.viewerResult = result;
            document.getElementById('pbrViewer').hidden = activeImageTier()?.visualSkills === false
                || ['partial', 'reference'].includes(result.status) || ['gif', 'svg'].includes(String(result.format).toLowerCase());
            document.getElementById('imageResultModalCanvas')?.classList.toggle(
                'is-transparency-preview',
                result.transparency === 'transparent'
            );
            const image = document.getElementById('imageResultModalImage');
            image.classList.toggle('is-pixel-grid', result.pixelGrid === true);
            image.src = result.status === 'reference'
                ? browserImageSource(result.fullUri, result.uri, result.previewUri)
                : browserImageSource(result.previewUri, result.uri);
            document.getElementById('imageResultModalMeta').textContent = result.status === 'partial'
                ? '过程预览 · 生成仍在继续'
                : result.status === 'reference'
                    ? `${result.provider || '网络参考'} · 已纳入本轮生成`
                    : `${result.actualSize || `${result.width || 0}x${result.height || 0}`} · ${String(result.format || '').toUpperCase()} · 已自动保存`;
            document.getElementById('saveEditedImageButton').disabled = ['partial', 'reference'].includes(result.status) || !result.path;
            if (preferFullImage && result.status !== 'partial' && result.path && window.pywebview?.api?.load_generated_image) {
                try {
                    const loaded = await window.pywebview.api.load_generated_image(result.path);
                    if (loaded.ok && window.imageEditState.viewerResult?.path === result.path) image.src = loaded.dataUrl;
                } catch (error) {
                    console.warn('完整图片加载失败，继续使用压缩预览:', error);
                }
            }
        }

        function openImageResultModal(result, setId = '', itemIndex = -1) {
            if (!result?.previewUri && !result?.uri && !result?.fullUri && !result?.path) return;
            Object.assign(window.imageEditState.viewer, { setId, itemIndex, scale: 1, x: 0, y: 0, dragging: false });
            void setImageViewerSource(result, result.status !== 'partial');
            resetImageViewer();
            openAnimatedModal(document.getElementById('imageResultModal'));
            renderLucideIcons();
        }

        async function copyGeneratedImage(result) {
            if (!result?.path || result.status === 'partial') {
                showToast('图片生成完成后才能复制', 'error');
                return false;
            }
            if (!window.pywebview?.api?.copy_generated_image) {
                showToast('当前环境无法访问图片剪贴板', 'error');
                return false;
            }
            try {
                const copied = await window.pywebview.api.copy_generated_image(result.path);
                if (!copied.ok) throw new Error(copied.error || '复制图片失败');
                showToast(copied.message || '图片已复制到剪贴板');
                return true;
            } catch (error) {
                showToast(error.message || String(error), 'error');
                return false;
            }
        }

        function refreshOpenImageViewer(set, itemIndex) {
            const modal = document.getElementById('imageResultModal');
            const viewer = window.imageEditState.viewer;
            if (modal.hidden || viewer.setId !== set?.setId || viewer.itemIndex !== itemIndex) return;
            const item = set.items[itemIndex];
            if (!item) return;
            const result = item.status === 'completed'
                ? { ...item.result, transparency: set.transparency }
                : { path: item.path, previewUri: item.previewUri, uri: item.uri, status: 'partial', transparency: set.transparency };
            void setImageViewerSource(result, item.status === 'completed');
        }

        function initializeImageViewerInteractions() {
            const canvas = document.getElementById('imageResultModalCanvas');
            const modal = document.getElementById('imageResultModal');
            const appMain = document.getElementById('appMain');
            if (modal && appMain && modal.parentElement !== appMain) appMain.append(modal);
            if (!canvas || canvas.dataset.interactionsReady) return;
            canvas.dataset.interactionsReady = 'true';
            canvas.addEventListener('wheel', event => {
                event.preventDefault();
                setImageViewerScale(
                    window.imageEditState.viewer.scale * (event.deltaY < 0 ? 1.12 : 0.89),
                    event.clientX,
                    event.clientY
                );
            }, { passive: false });
            canvas.addEventListener('pointerdown', event => {
                if (event.pointerType !== 'touch' && event.button !== 0) return;
                const viewer = window.imageEditState.viewer;
                if (event.pointerType === 'touch') {
                    viewer.touchPointers = viewer.touchPointers || new Map();
                    viewer.touchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
                    if (viewer.touchPointers.size >= 2) {
                        const points = [...viewer.touchPointers.values()];
                        viewer.pinchDistance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
                        viewer.dragging = false;
                    } else {
                        viewer.dragging = true;
                        viewer.pointerX = event.clientX;
                        viewer.pointerY = event.clientY;
                    }
                    canvas.setPointerCapture(event.pointerId);
                    canvas.classList.add('is-dragging');
                    return;
                }
                viewer.dragging = true;
                viewer.pointerX = event.clientX;
                viewer.pointerY = event.clientY;
                canvas.setPointerCapture(event.pointerId);
                canvas.classList.add('is-dragging');
            });
            canvas.addEventListener('pointermove', event => {
                const viewer = window.imageEditState.viewer;
                if (event.pointerType === 'touch' && viewer.touchPointers?.has(event.pointerId)) {
                    const previous = viewer.touchPointers.get(event.pointerId);
                    viewer.touchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
                    if (viewer.touchPointers.size >= 2) {
                        const points = [...viewer.touchPointers.values()];
                        const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
                        if (viewer.pinchDistance > 0) {
                            setImageViewerScale(
                                viewer.scale * distance / viewer.pinchDistance,
                                (points[0].x + points[1].x) / 2,
                                (points[0].y + points[1].y) / 2
                            );
                        }
                        viewer.pinchDistance = distance;
                    } else if (previous) {
                        viewer.dragging = true;
                        viewer.x += event.clientX - previous.x;
                        viewer.y += event.clientY - previous.y;
                        viewer.pointerX = event.clientX;
                        viewer.pointerY = event.clientY;
                        applyImageViewerTransform();
                    }
                    return;
                }
                if (!viewer.dragging) return;
                viewer.x += event.clientX - viewer.pointerX;
                viewer.y += event.clientY - viewer.pointerY;
                viewer.pointerX = event.clientX;
                viewer.pointerY = event.clientY;
                applyImageViewerTransform();
            });
            const endDrag = event => {
                const viewer = window.imageEditState.viewer;
                if (event.pointerType === 'touch' && viewer.touchPointers?.has(event.pointerId)) {
                    viewer.touchPointers.delete(event.pointerId);
                    viewer.pinchDistance = 0;
                    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
                    const remaining = [...viewer.touchPointers.values()][0];
                    if (remaining) {
                        viewer.dragging = true;
                        viewer.pointerX = remaining.x;
                        viewer.pointerY = remaining.y;
                    } else {
                        viewer.dragging = false;
                        canvas.classList.remove('is-dragging');
                    }
                    return;
                }
                viewer.dragging = false;
                canvas.classList.remove('is-dragging');
                if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
            };
            canvas.addEventListener('pointerup', endDrag);
            canvas.addEventListener('pointercancel', endDrag);
            canvas.addEventListener('dblclick', resetImageViewer);
            canvas.addEventListener('contextmenu', event => {
                event.preventDefault();
                void copyGeneratedImage(window.imageEditState.viewerResult);
            });
        }

        async function closeImageResultModal() {
            window.imageEditState.viewer.setId = '';
            window.imageEditState.viewer.itemIndex = -1;
            document.getElementById('imageResultModalCanvas')?.classList.remove('is-transparency-preview');
            await closeAnimatedModal(document.getElementById('imageResultModal'));
            document.getElementById('imageResultModalImage').removeAttribute('src');
            window.imageEditState.viewerResult = null;
            resetImageViewer();
        }

        function handleImageResultModalBackdrop(event) {
            if (event.target === event.currentTarget) closeImageResultModal();
        }

        async function openGeneratedPictures() {
            try {
                const result = await window.pywebview.api.open_generated_pictures();
                if (!result.ok) throw new Error(result.error || '无法打开图片文件夹');
            } catch (error) {
                showToast(error.message || String(error), 'error');
            }
        }

        async function submitImageEdit(event) {
            event.preventDefault();
            if (window.imageEditState.pendingSubmission) return;
            const session = window.imageEditState.editSession
                ? { ...window.imageEditState.editSession }
                : null;
            if (session && [...window.imageEditState.activeRequests.values()].some(
                request => request.sessionId === session.sessionId
            )) {
                return showToast('该图片会话已有任务正在运行，请等待完成或先停止任务', 'error');
            }
            const files = [...window.imageEditState.files];
            const activeKey = getActiveKey();
            const promptInput = document.getElementById('imageEditPrompt');
            const prompt = promptInput.value.trim();
            if (!activeKey) return showToast('请先添加并选择一个有效的 API Key', 'error');
            const pbr = imageVisualSkills.materialOptions();
            if (pbr) return MirraPBRFlow.submit({ pbr, prompt, activeKey, files, session });
            if (!prompt) {
                promptInput.focus();
                return showToast('请输入生图提示词', 'error');
            }
            const button = document.getElementById('generateEditedImageButton');
            const status = document.getElementById('imageEditStatus');
            const requestId = globalThis.crypto?.randomUUID?.() || `image-${Date.now()}-${Math.random().toString(16).slice(2)}`;
            if (!imageGenerationAllowed()) return showToast('当前档位未开放这些生图选项，请调整模型、格式或参考图', 'error');
            const imageCount = window.imageEditState.imageCount;
            const aspectRatio = effectiveImageRatio();
            const transparency = window.imageEditState.transparency;
            const { outputFormat, complexity, quality, frameCount, resolution } = window.imageEditState;
            if (outputFormat === 'svg' && (files.length || session || imageCount !== 1)) {
                return showToast('SVG 仅支持单张生成，请先移除参考图并退出续作', 'error');
            }
            const finalPrompt = visibleImagePrompt(prompt);
            const styleError = imageVisualSkills.reasoningIssue();
            if (styleError) return showToast(styleError, 'info');
            const requestPrompt = imageVisualSkills.compose(finalPrompt);
            if (Array.from(requestPrompt).length > 32000) {
                return showToast('提示词与已选风格合计超过 32000 字符，请精简提示词或减少风格', 'error');
            }
            const reasoningOptions = currentImageReasoningRequestOptions();
            const useReasoning = imageModeUsesReasoning(reasoningOptions.reasoningMode);
            const pixelArt = imageVisualSkills.pixelArtOptions();
            const requestOptions = {
                ...(requestPrompt !== finalPrompt ? { originalPrompt: finalPrompt } : {}),
                ...(pixelArt ? { pixelArt } : {}),
                imageModel: window.imageEditState.imageModel,
                size: imageRequestSize(aspectRatio, resolution, imageModelFeatures().sizeMode, finalPrompt),
                resolution,
                aspectRatio,
                background: transparency,
                quality,
                ...(complexity === 'auto' ? {} : { complexity }),
                output_format: outputFormat,
                ...(outputFormat === 'gif' ? { frame_count: frameCount, frame_duration_ms: 200 } : {}),
                ...(['jpeg', 'webp'].includes(outputFormat) ? { output_compression: 75 } : {}),
                imageCount,
                requestId,
                sessionId: session?.sessionId || requestId,
                parentSetId: session?.setId || '',
                roundNumber: session ? session.roundNumber + 1 : 1,
                continuation: Boolean(session),
                ...reasoningOptions,
                reasoningDepth: window.imageEditState.reasoningAdvanced
                    ? window.imageEditState.reasoningAdvancedEffort
                    : '',
                webSearchEnabled: imageTierFeature('webSearch') && (window.imageEditState.reasoningAdvanced
                    || useReasoning && window.imageEditState.webSearchEnabled)
            };
            window.imageEditState.pendingSubmission = { requestId, unlockAt: performance.now() + 500, confirmed: false };
            button.disabled = true;
            button.setAttribute('aria-busy', 'true');
            setTimeout(() => {
                const pending = window.imageEditState.pendingSubmission;
                if (pending?.requestId === requestId && pending.confirmed) confirmImageSubmission(requestId);
            }, 510);
            createImageGenerationSet(requestId, imageCount, finalPrompt, {
                imageModel: requestOptions.imageModel,
                size: requestOptions.size,
                resolution: requestOptions.resolution,
                quality,
                complexity: complexity || 'auto',
                outputFormat,
                frameCount,
                aspectRatio,
                transparency,
                sessionId: session?.sessionId || requestId,
                parentSetId: session?.setId || '',
                roundNumber: session ? session.roundNumber + 1 : 1,
                continuation: Boolean(session),
                ...reasoningOptions,
                reasoningDepth: requestOptions.reasoningDepth,
                reasoningStatus: useReasoning ? 'running' : 'idle',
                reasoningStartedAt: Date.now(),
                reasoningTurns: useReasoning ? [{
                    turn: 1,
                    title: '正在分析问题',
                    text: '',
                    status: 'running',
                    startedAt: Date.now(),
                    completedAt: 0,
                    tools: []
                }] : [],
                webSearchEnabled: requestOptions.webSearchEnabled
            });
            closeImageGenerationControls();
            closeImageReasoningMenu();
            window.imageEditState.activeRequests.set(requestId, {
                requestId,
                sessionId: requestOptions.sessionId,
                parentSetId: requestOptions.parentSetId,
                startedAt: Date.now()
            });
            status.textContent = useReasoning
                ? `${imageReasoningModeLabel(
                    reasoningOptions.reasoningMode,
                    reasoningOptions.reasoningModel,
                    requestOptions.reasoningDepth || reasoningOptions.reasoningEffort
                )} 模式正在理解需求并设计方案`
                : session
                ? `正在生成第 ${session.roundNumber + 1} 轮图片`
                : files.length
                ? `正在参考 ${files.length} 张图片生成新图`
                : '正在根据提示词生成图片';
            if (isAndroidPlatform() && window.matchMedia('(max-width: 600px)').matches) {
                setWorkspaceMode('image-edit', true);
            }
            let finalStatus = '';
            try {
                const result = await window.pywebview.api.generate_image(
                    activeKey.id,
                    requestPrompt,
                    files.map(file => file.path),
                    requestOptions
                );
                if (result.cancelled) {
                    syncImageGenerationResult(result, requestId);
                    finalStatus = '任务已停止，已完成图片已保留';
                    return;
                }
                syncImageGenerationResult(result, requestId);
                if (!result.ok) throw Object.assign(new Error(result.error || '图片生成失败'), { errorDetails: result.errorDetails });
                syncImageGenerationResult(result, requestId);
                const currentSession = window.imageEditState.editSession;
                if (session
                    && currentSession?.sessionId === session.sessionId
                    && currentSession?.setId === session.setId) {
                    advanceImageEditSession(result);
                }
                const successCount = result.items.filter(item => item.ok).length;
                finalStatus = `任务完成：已生成 ${successCount}/${result.requestedCount} 张图片`;
            } catch (error) {
                const failedSet = imageGenerationSetById(requestId);
                if (failedSet) {
                    failedSet.status = 'failed';
                    failedSet.retry = null;
                    failedSet.errorDetails = imageRequestErrorDetails(error.errorDetails) || failedSet.errorDetails;
                    failedSet.items.forEach(item => {
                        if (!['completed', 'failed'].includes(item.status)) {
                            item.status = 'failed';
                            item.error = error.message || String(error);
                            item.retry = null;
                            item.errorDetails = imageRequestErrorDetails(error.errorDetails) || failedSet.errorDetails;
                        }
                    });
                    renderImageGenerationSets();
                }
                finalStatus = imageRequestErrorMessage(error.message || String(error), error.errorDetails);
                showToast(finalStatus, 'error');
            } finally {
                confirmImageSubmission(requestId);
                window.imageEditState.activeRequests.delete(requestId);
                const activeCount = window.imageEditState.activeRequests.size;
                status.textContent = activeCount
                    ? `${activeCount} 个任务正在后台运行，可继续创建新任务`
                    : finalStatus || '填写提示词即可生成，参考图可选';
                renderImageGenerationSets();
            }
        }

        async function saveEditedImage() {
            const result = window.imageEditState.viewerResult;
            if (!result?.path) return;
            try {
                const saved = await window.pywebview.api.save_edited_image(result.path);
                if (!saved.ok) throw new Error(saved.error || '保存图片失败');
                if (!saved.cancelled) showToast(`已保存到 ${saved.path}`);
            } catch (error) {
                showToast(error.message || String(error), 'error');
            }
        }
