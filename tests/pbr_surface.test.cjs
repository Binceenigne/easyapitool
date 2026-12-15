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

test('Geometric depth excludes shading; ORM requires distinct data channels', () => {
    const prompt=flow.mapPrompt('depth');
    assert.match(prompt,/几何深度缓冲区/);
    assert.match(prompt,/禁止白模渲染、环境遮蔽/);
    assert.match(prompt,/R=G=B/);
    assert.match(flow.mapPrompt('orm'),/品红色 RGB\(255,0,255\)/);
    const image=new Uint8ClampedArray(4000);
    for(let i=0;i<1000;i++)image.set([i%250,i%250+1,i%250+2,255],4*i);
    image.set([255,0,0,0],0);
    assert.equal(flow.isGrayORM(image),true);
    for(let i=10;i<100;i++)image.set([255,128,0,255],4*i);
    assert.equal(flow.isGrayORM(image),false);
});

test('Photographic relief retains broad depth, limits slopes symmetrically and skips the scene mode', () => {
    const Renderer=ctx.window.MirraMaterialRenderer;
    for(const preset of ['auto','photo','relief'])assert.equal(Renderer.smoothByDefault(preset),true);
    for(const preset of ['scene','paint','stone'])assert.equal(Renderer.smoothByDefault(preset),false);
    const w=192,h=112,cover=new Float32Array(w*h).fill(1);
    const data=new Float32Array(w*h).fill(.08);
    for(let y=0;y<h;y++)data.fill(.88,y*w+w/2,(y+1)*w);
    data[w*40+150]=.02; // Isolated dark sample inside a flat raised surface.
    ctx.pbrReliefHeights(data,cover,w,h,true);
    const mirrored=data.slice().reverse();
    for(const z of [data,mirrored])ctx.pbrBoundRelief(z,cover,w,h);
    mirrored.reverse();
    for(let i=0;i<w*h;i++){
        assert.ok(Math.abs(data[i]-mirrored[i])<1e-5);
        if(i%w)assert.ok(Math.abs(data[i]-data[i-1])<=1.601/w);
        if(i>=w)assert.ok(Math.abs(data[i]-data[i-w])<=1.601/w);
    }
    assert.ok(data[w-1]-data[0]>.16);
    assert.ok(data[w-1]-data[w*40+150]<.02);
});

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
