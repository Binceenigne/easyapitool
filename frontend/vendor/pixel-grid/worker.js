const moduleReady = fetch(new URL('mirra_pixel_grid.wasm', self.location.href))
    .then(response => {
        if (!response.ok) throw new Error('像素网格恢复组件不可用');
        return response.arrayBuffer();
    })
    .then(bytes => WebAssembly.instantiate(bytes));

self.onmessage = async ({ data: { bytes, style, palette } }) => {
    try {
        const { instance } = await moduleReady;
        const { memory, pixel_grid_alloc: allocate, pixel_grid_free: free, pixel_grid_process: process } = instance.exports;
        const input = allocate(bytes.byteLength);
        const written = allocate(4);
        let output = 0;
        let size = 0;
        try {
            if (!input || !written) throw new Error('源图超出像素网格恢复的大小范围');
            new Uint8Array(memory.buffer, input, bytes.byteLength).set(new Uint8Array(bytes));
            output = process(input, bytes.byteLength, style, palette, written);
            size = new DataView(memory.buffer).getUint32(written, true);
            if (!output || !size) throw new Error('像素网格恢复失败，请检查源图尺寸和格式');
            const result = new Uint8Array(memory.buffer, output, size).slice();
            const decoded = result.buffer;
            self.postMessage({ bytes: decoded }, [decoded]);
        } finally {
            free(input, bytes.byteLength);
            free(written, 4);
            free(output, size);
        }
    } catch (error) {
        self.postMessage({ error: error.message || '像素网格恢复失败' });
    }
};
