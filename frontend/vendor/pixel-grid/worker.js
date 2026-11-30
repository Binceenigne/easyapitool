const moduleReady = fetch(new URL('mirra_pixel_grid.wasm?v=4', self.location.href))
    .then(response => {
        if (!response.ok) throw new Error('像素网格恢复组件不可用');
        return response.arrayBuffer();
    })
    .then(bytes => WebAssembly.instantiate(bytes));

function transform(engine, operation, bytes, ...options) {
    const { memory, pixel_grid_alloc: allocate, pixel_grid_free: free } = engine;
    const input = allocate(bytes.byteLength);
    const written = allocate(4);
    let output = 0;
    let size = 0;
    try {
        if (!input || !written) throw new Error('图片超出像素画处理的大小范围');
        new Uint8Array(memory.buffer, input, bytes.byteLength).set(new Uint8Array(bytes));
        output = engine[operation](input, bytes.byteLength, ...options, written);
        size = new DataView(memory.buffer).getUint32(written, true);
        if (!output || !size) {
            throw new Error(operation === 'pixel_grid_scale' ? '像素画放大失败' : '像素网格恢复失败，请检查源图尺寸和格式');
        }
        return new Uint8Array(memory.buffer, output, size).slice().buffer;
    } finally {
        free(input, bytes.byteLength);
        free(written, 4);
        free(output, size);
    }
}

function dimensions(bytes) {
    const header = new DataView(bytes);
    const gif = header.getUint8(0) === 71;
    return {
        gif,
        width: gif ? header.getUint16(6, true) : header.getUint32(16),
        height: gif ? header.getUint16(8, true) : header.getUint32(20)
    };
}

self.onmessage = async ({ data: { bytes, style, palette, sourceWidth, sourceHeight, longestEdge } }) => {
    try {
        const { instance: { exports: engine } } = await moduleReady;
        const native = transform(engine, 'pixel_grid_process', bytes, style, palette);
        const size = dimensions(native);
        const matched = sourceWidth > 0 && sourceHeight > 0 && (size.width !== sourceWidth || size.height !== sourceHeight);
        if (matched && longestEdge >= 2 * Math.max(size.width, size.height)) {
            const standard = transform(engine, 'pixel_grid_scale', native, longestEdge);
            self.postMessage({ bytes: standard, native, ...dimensions(standard), matched }, [standard, native]);
        } else {
            self.postMessage({ bytes: native, ...size, matched }, [native]);
        }
    } catch (error) {
        self.postMessage({ error: error.message || '像素网格恢复失败' });
    }
};
