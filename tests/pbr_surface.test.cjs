// node --test tests/pbr_surface.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = vm.createContext({ window: {} });
for (const file of ['pbr-renderer.js','pbr-workflow.js']) {
    const source = readFileSync(path.resolve(__dirname, '../frontend/scripts', file), 'utf8');
    vm.runInContext(source,ctx,{filename:file});
}
const flow = ctx.window.MirraPBRFlow;

test('Cutouts preserve isolated glints and honour authored alpha', () => {
    const w = 64, count = w*w;
    const src = new Uint8ClampedArray(count*4).fill(255);
    // Dark plate with a white hole, and a depth map that has copied the white backdrop.
    for(let y=6;y<58;y++)for(let x=6;x<58;x++) {
        if(x>=27 && x<37 && y>=27 && y<37)continue;
        src.set([45,45,45,255],4*(y*w+x));
    }
    const center=32*w+32, glint=15*w+15;
    const base=src.slice(), depth=src.slice();
    src.set([255,255,255,255],glint*4);
    const mask=enabled=>ctx.pbrSurfaceMask(w,w,src,base,depth,null,enabled);
    const cover=mask(true);
    assert.equal(cover[0],0);
    assert.equal(cover[center],0);
    assert.equal(cover[glint],1);
    assert.equal(mask(false)[center],1);
    src[glint*4+3]=0;
    const authored=mask(true);
    assert.equal(authored[glint],0);
    assert.equal(authored[0],1);
    assert.equal(authored[center],1);
});

test('Relief suppresses single-pixel spikes without blurring across a hole', () => {
    const w=48, z=new Float32Array(w*w).fill(.5);
    const cover=new Float32Array(w*w).fill(1);
    const hole=w*20+20, spike=w*30+30;
    cover[hole]=0;
    z[hole]=z[spike]=1;
    ctx.pbrReliefHeights(z,cover,w,w);
    assert.ok(Math.abs(z[hole-1]-z[0])<1e-6);
    assert.ok(z[spike]>z[0] && z[spike]-z[0]<.02);
});

test('Shadow heights keep the original step after relief smoothing and exclude holes', () => {
    const w=64, cover=new Float32Array(w*w).fill(1);
    const surface=new Float32Array(w*w).fill(.32);
    for(let y=0;y<w;y++)surface.fill(.68,y*w+32,(y+1)*w);
    const hole=12*w+10, left=30*w+29, right=30*w+34;
    surface[hole]=1;
    cover[hole]=0;
    const casters=ctx.pbrReliefHeights(surface,cover,w,w);
    assert.ok(surface[right]-surface[left]<.06);
    assert.ok(casters[right]-casters[left]>.34);
    assert.equal(casters[hole],0);
    assert.ok(Math.abs(casters[hole+1]-.32)<1e-6);
});

test('New packed sets and previous split sets both reopen without regeneration', () => {
    const id='f'.repeat(32);
    function load(prefix,components){
        const root='pbr-'+prefix+'relief-'+id;
        const record=setId=>({setId,sessionId:root,items:[{status:'completed',result:{path:setId+'.png'}}]});
        const children=['base','depth','normal',...components].map(key=>record('pm-'+key+'-'+id));
        const groups=flow.group([record(root),...children]);
        assert.equal(groups.length,1);
        return groups[0];
    }
    for(const [prefix,keys] of [['full-',['ao','rough','metal']],['ref-',['orm']]]){
        const set=load(prefix,keys);
        assert.equal(set.status,'completed');
        assert.match(flow.summary(set),/5\/5/);
        assert.equal(flow.exportEntries(set).length,4+keys.length);
    }
    assert.equal(load('full-',['ao','metal']).status,'interrupted');
    assert.equal(load('full-',['ao','metal','orm']).status,'completed');
    assert.match(flow.mapPrompt('orm'),/R 红通道为环境遮蔽.*G 绿通道为粗糙度.*B 蓝通道为金属度/);
});
