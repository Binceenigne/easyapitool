const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const controls = readFileSync(join(__dirname, '../frontend/scripts/modules/02-image-controls.js'), 'utf8');

test('auto lets the image model choose both dimensions regardless of prompt, reference or saved resolution', () => {
    const imageEditState = { aspectRatio: 'auto', files: [{ width: 1200, height: 900 }] };
    const ui = vm.createContext({ window: { imageEditState } });
    vm.runInContext(controls, ui);
    for (const mode of ['flexible', 'fixed', 'auto']) {
        for (const res of ['sd', 'hd', 'uhd']) {
            const ratio = ui.effectiveImageRatio(mode);
            assert.equal(ratio, 'auto');
            assert.equal(ui.imageRequestSize(ratio, res, mode, '横版 16:9 海报'), 'auto');
        }
    }
    imageEditState.files = [];
    assert.equal(ui.imageRequestSize('auto', 'uhd', 'flexible'), 'auto');
});

test('manual sizes retain resolution and model constraints', () => {
    const ui = vm.createContext({});
    vm.runInContext(controls, ui);
    assert.equal(ui.imageRequestSize('16:9', 'uhd', 'flexible'), '3840x2160');
    assert.equal(ui.imageRequestSize('3:2', 'sd', 'flexible'), '1536x1024');
    assert.equal(ui.imageRequestSize('1:1', 'sd', 'fixed'), '1024x1024');
    assert.equal(ui.imageRequestSize('2:3', 'sd', 'fixed'), '1024x1536');
});
