const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const controls = readFileSync(join(__dirname, '../frontend/scripts/modules/02-image-controls.js'), 'utf8');

test('smart requests defer final size until planning without inferring a square in the client', () => {
    const imageEditState = { aspectRatio: 'auto', files: [{ width: 1200, height: 900 }] };
    const ui = vm.createContext({ window: { imageEditState } });
    vm.runInContext(controls, ui);
    for (const mode of ['flexible', 'fixed', 'auto']) {
        for (const res of ['sd', 'hd', 'uhd']) {
            const ratio = ui.effectiveImageRatio(mode);
            assert.equal(ratio, 'auto');
            assert.equal(ui.imageRequestSize(ratio, res, mode, '横版 16:9 海报'), 'auto');
            assert.deepEqual({ ...ui.imageSizeOptions(ratio, res, mode) },
                mode === 'flexible' ? { size: 'auto', smartSize: true } : { size: 'auto' });
        }
    }
    imageEditState.files = [];
    assert.equal(ui.imageRequestSize('auto', 'uhd', 'flexible'), 'auto');
});

test('manual sizes retain resolution and model constraints', () => {
    const ui = vm.createContext({});
    vm.runInContext(controls, ui);
    assert.deepEqual({ ...ui.imageSizeOptions('16:9', 'uhd', 'flexible') }, { size: '3840x2160' });
    assert.equal(ui.imageRequestSize('16:9', 'uhd', 'flexible'), '3840x2160');
    assert.equal(ui.imageSizeOptions('3:2', 'uhd', 'flexible').size, '3520x2352');
    assert.equal(ui.imageSizeOptions('21:9', 'uhd', 'flexible').size, '3840x1648');
    assert.equal(ui.imageRequestSize('3:2', 'sd', 'flexible'), '1536x1024');
    assert.equal(ui.imageRequestSize('1:1', 'sd', 'fixed'), '1024x1024');
    assert.equal(ui.imageRequestSize('2:3', 'sd', 'fixed'), '1024x1536');
});

test('smart shows resolution controls and remembers the selected quality across ratio changes', () => {
    const elements = {};
    const byId = id => elements[id] ??= { dataset: {}, classList: { toggle() {} } };
    const state = { resolution: 'hd', aspectRatio: 'auto', quality: 'medium' };
    const ui = vm.createContext({
        window: { imageEditState: state },
        imageVisualSkills: { pixelArtOptions: () => null },
        document: { getElementById: byId, querySelectorAll: () => [], querySelector: () => null },
    });
    vm.runInContext(controls, ui);
    ui.imageModelFeatures = () => ({ sizeMode: 'flexible' });
    ui.syncImageGenerationAvailability = ui.scheduleImageChoiceMarkers = () => {};
    for (const [ratio, size] of [['auto','auto'], ['9:16','1440x2560'], ['auto','auto']]) {
        state.aspectRatio = ratio;
        ui.updateImageGenerationControlSummary();
        assert.equal(elements.imageResolutionSection.hidden, false);
        assert.equal(elements.imageGenerationResolutionSummary.hidden, false);
        assert.equal(elements.imageGenerationResolutionSummary.textContent, '高清');
        assert.equal(elements.imageGenerationResolutionDivider.hidden, false);
        assert.equal(elements.imageEditSize.value, size);
    }
    ui.imageModelFeatures = () => ({ sizeMode: 'fixed' });
    ui.updateImageGenerationControlSummary();
    assert.equal(elements.imageResolutionSection.hidden, true);
    assert.equal(elements.imageGenerationResolutionSummary.hidden, true);
});
