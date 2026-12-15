// Shared by the desktop, Android and offline preview. No requests on open or on drag.
window.MirraPBR = (() => {
    const labels=['打光','底色','法线','深度','遮蔽','粗糙度','金属度','ORM','原图','浮雕高度'];
    const files=['Preview','BaseColor','NormalGL','Depth','AO','Roughness','Metallic','ORM','Source','ReliefHeight'];
    const slots=['','base','normal','depth','ao','rough','metal','orm','original'];
    const scalarKeys=slots.slice(4,7);
    const entireSet=[1,2,3,7];
    const descriptions=[
        '拖动光源，查看实时光照。','材质固有色，尽量不带高光和阴影。','OpenGL 切线法线，绿色朝上。若凹凸相反，尝试翻转绿通道。',
        '原始深度，白近黑远。开启「浮雕平滑」后可对比打光时实际使用的网格高度。','环境遮蔽，凹槽与接触处较暗。对应 ORM 的红通道。',
        '越亮越粗糙，反光越分散。对应 ORM 的绿通道。','白色表示金属，黑色表示非金属。对应 ORM 的蓝通道。',
        'R 环境遮蔽 · G 粗糙度 · B 金属度。作为非颜色数据使用。','载入时的底图，未经打光。',
        '打光时使用的浮雕网格，越亮越高。可单独保存高度图，原始深度保持不变。'
    ];
    const icons={
        cube:'M12 2 2.8 7v10l9.2 5 9.2-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
        back:'M20 12H4m7-7-7 7 7 7',save:'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5',
        folder:'M3 19V5h7l2 3h9v11H3ZM3 11h18',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
        rotate:'M2 10c0-5 20-5 20 0s-20 6-20 0M6 14l4 2-4 2M12 3v3m0 10v5',
        restore:'M3 5v6h6M3 11a9 9 0 1 1 2 7', point:'M12 4v2m0 12v2M4 12h2m12 0h2M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 6l1 1m10 10 1 1M6 18l1-1M17 7l1-1',
        parallel:'M4 13l9-9M9 18l9-9m-4 11 7-7M4 9v4h4M9 14v4h4M14 16v4h4',
        spot:'M9 3h6l2 6H7l2-6Zm0 9-5 8m11-8 5 8M12 13v8',paint:'M4 5h16v14H4zM4 16l6-6 5 5 2-2 3 3',
        ball:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M6 11a7 7 0 0 1 6-6M3 14c4 4 14 4 18-1',
        cylinder:'M4 6c0-5 16-5 16 0s-16 5-16 0v12c0 5 16 5 16 0V6',grid:'M3 3h18v18H3zM3 12h18M12 3v18',
        layers:'M2 7l10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',star:'M10 4l2 7 6 2-6 2-2 6-2-6-6-2 6-2zM19 2v6M16 5h6'
    };
    const icon=id=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[id]}"/></svg>`;
    const buttons=(name,options)=>`<div class="pb-segments" data-group="${name}">${options.map(([id,label],i)=>
        `<button type="button" data-${name}="${i}">${icon(id)}${label}</button>`).join('')}</div>`;
    const slider=(key,name,min,max,step=.01)=>`<label class="pb-slider" data-row="${key}"><span>${name}</span>
        <input aria-label="${name}" type="range" min="${min}" max="${max}" step="${step}" data-value="${key}"><output></output></label>`;
    const defaults=()=>({model:0,lamp:0,drag:0,light:[-.54,.54],orbit:[0,0],color:'#ffe0bb',
        power:3.6,elevation:.82,ambient:.32,rough:.5,metal:0,bump:1,tiles:2,flipY:false,depthScale:.52,
        shadows:true,shadowStrength:.86,softness:.48,
        shallow:MirraMaterialRenderer.smoothByDefault(maps?.preset),cutouts:maps?.preset==='relief'});
    const mobile=()=>!!window.Capacitor?.isNativePlatform?.();
    const api=()=>window.pywebview?.api;
    const inApp=()=>typeof activeImageTier==='function';
    const allowed=()=>!inApp()||activeImageTier()?.visualSkills!==false;
    const example=key=>window.mirraDemo?.[key]||api()?.load_pbr_sample?.(key)||'assets/visual-skills/pbr/'+key+'.webp';
    let panel,renderer,state,maps,sources,channel,sourceName,drag,frame,job,busy;
    const $=q=>panel.querySelector(q), all=q=>[...panel.querySelectorAll(q)];
    const status=(message,bad=false)=>{
        const out=$('.pb-status'); out.textContent=message; out.classList.toggle('pb-error',bad);
    };
    function mapRow(i){
        return `<div class="pb-map" data-map="${i}">
            <button data-inspect="${i}" title="${descriptions[i]}">${labels[i]}<small></small></button>
            <button data-import="${i}" title="导入${labels[i]}贴图">导入</button>
            ${entireSet.includes(i)?`<button data-ai="${i}" title="用当前模型生成一张${labels[i]}，会消耗额度" ${inApp()?'':'hidden'}>${icon('star')}提取</button>`:''}
            <button data-remove="${i}" title="还原${labels[i]}" aria-label="还原${labels[i]}">${icon('restore')}</button></div>`;
    }
    function markup(){
        return `<header class="pb-head"><button data-do="close" title="返回" aria-label="返回">${icon('back')}返回</button><strong>材质打光台</strong><div class="pb-files">
            <button data-do="load">${icon('folder')}载入底图</button><button data-do="zip">${icon('layers')}导出贴图</button>
            <button class="pb-primary" data-do="save">${icon('save')}保存效果</button></div></header>
        <div class="pb-layout"><section class="pb-work">
          <div class="pb-top">${buttons('model',[['paint','原画'],['ball','材质球'],['cylinder','圆柱'],['grid','平铺']])}
          ${buttons('drag',[['sun','移灯'],['rotate','转动']])}</div>
          <div class="pb-stage">
            <div class="pb-frame"><canvas aria-label="实时材质预览"></canvas>
              <button class="pb-handle" aria-label="拖动光源，也可以使用方向键" title="拖动光源或按方向键微调">${icon('sun')}</button>
            </div>
          </div>
          <div class="pb-info"><span class="pb-source"></span><button data-do="compare-depth" hidden>查看浮雕高度</button><span class="pb-size"></span></div>
          <div class="pb-strip">${[0,8,1,2,3,4,5,6,7].map(i=>`<button data-channel="${i}" title="${descriptions[i]}"><canvas width="108" height="76"></canvas>${labels[i]}</button>`).join('')}</div>
          <div class="pb-status" role="status"></div>
        </section><aside class="pb-side">
          <div class="pb-block"><div class="pb-title">${icon('sun')}灯光<button data-do="reset" title="重置灯光、视角和材质，保留贴图">${icon('restore')}重置</button></div>
          ${buttons('lamp',[['point','点光'],['parallel','平行光'],['spot','聚光']])}
          <div class="pb-tint"><span>灯色</span>${['#ffffff','#ffe0bb','#ff9965','#97d7ff','#ab9aff','#ff96be'].map(c=>`<button aria-label="灯色 ${c}" data-tint="${c}" style="--tint:${c}"></button>`).join('')}<input title="自定义灯色" aria-label="自定义灯色" type="color"></div>
          ${slider('power','强度',0,9,.05)}${slider('elevation','灯高',.1,2.6)}${slider('ambient','环境光',0,1.5)}
          <label class="pb-switch" title="计算光源被表面起伏遮挡的区域。关闭可提高拖动流畅度。">投射阴影<input type="checkbox" role="switch" data-toggle="shadows"></label>
          <div class="pb-shadow-controls">${slider('shadowStrength','阴影强度',0,1)}${slider('softness','柔和度',0,1)}</div></div>
          <div class="pb-block"><div class="pb-title">${icon('cube')}表面<span class="pb-kind"></span></div>
          ${slider('rough','粗糙度',0,1)}${slider('metal','金属度',0,1)}${slider('bump','凹凸',0,3)}${slider('depthScale','立体深度',0,1)}${slider('tiles','平铺',1,8,1)}
          <div class="pb-geometry">
            <label class="pb-flip" title="根据深度确定大轮廓，结合法线还原起伏，减轻阴影和高光导致的尖刺。点击深度可对比重建结果。"><input type="checkbox" data-toggle="shallow">浮雕平滑</label>
            <label class="pb-flip" title="从纯色背景和材质贴图估算轮廓与通孔，仅改变立体预览和保存效果。误切时可关闭。"><input type="checkbox" data-toggle="cutouts">镂空纯色背景</label>
          </div>
          <label class="pb-flip pb-normal-flip"><input type="checkbox" data-toggle="flipY">翻转法线绿通道</label></div>
          <div class="pb-block pb-channels">
            <div class="pb-title">${icon('layers')}贴图管理<button data-do="extract-all" ${inApp()?'':'hidden'}>${icon('star')}整套提取</button></div>
            <div class="pb-map-list">${[1,2,3].map(mapRow).join('')}
              <details class="pb-orm-group" open><summary>ORM 材质通道</summary>
                <div class="pb-note pb-orm-warning" role="status" hidden>上游返回近灰度图，未采用。缺失通道暂用本地估算，可单独提取 ORM 或导入贴图。</div>
                ${[7,4,5,6].map(mapRow).join('')}
                <div class="pb-note">一次提取一张 ORM。R 环境遮蔽 · G 粗糙度 · B 金属度。可单独查看、导入和导出各通道。</div>
              </details></div>
            <div class="pb-note">${inApp()?'AI 提取按生图计费。':''}材质数值为估算值，请核对贴图边缘。导出含七张贴图和 glTF 材质样例。</div>
            <label class="pb-switch pb-clean" title="从周围的材质颜色估计反光处的底色，不改动原图。">抑制原图高光<input type="checkbox" role="switch"></label>
          </div>
          <div class="pb-examples"><span>试用样例</span><button data-do="owl">陶瓷猫头鹰</button><button data-do="stone">釉面砖</button></div>
        </aside></div>
        <div class="pb-progress" hidden><span></span><button data-do="cancel">停止提取</button></div>
        <dialog class="pb-confirm"><strong>提取材质贴图</strong><p></p><label class="pb-parallel"><input type="checkbox" checked>并发提取贴图</label><form method="dialog"><button value="cancel">取消</button><button value="ok">确认提取</button></form></dialog>
        <input class="pb-input" type="file" hidden accept="image/png,image/jpeg,image/webp">`;
    }
    function sync(){
        for(const key of ['model','lamp','drag','channel']){
            const current=key==='channel'?(channel===9?3:channel):state[key];
            for(const el of all('[data-'+key+']')) el.setAttribute('aria-pressed',Number(el.dataset[key])===current);
        }
        for(const el of all('[data-value]')){
            const k=el.dataset.value;el.value=state[k];
            el.style.setProperty('--value',100*(state[k]-Number(el.min))/(Number(el.max)-Number(el.min))+'%');
            el.nextElementSibling.textContent=k==='tiles'?state[k]+'×':state[k].toFixed(2);
            if(k==='tiles')el.parentElement.hidden=state.model===0;
            if(k==='depthScale')el.parentElement.hidden=state.model!==0;
        }
        $('.pb-geometry').hidden=state.model!==0;
        $('.pb-normal-flip').hidden=!maps.normal;
        for(const key of ['flipY','shallow','cutouts'])$('[data-toggle="'+key+'"]').checked=state[key];
        $('[data-toggle=shadows]').checked=state.shadows;
        $('.pb-shadow-controls').hidden=!state.shadows;
        $('.pb-clean').hidden=!maps.original;
        $('.pb-clean input').checked=!!maps.estimated&&maps.base===maps.estimated;
        $('.pb-kind').textContent=maps.orm?'贴图偏移 · 0.50 原值':'本地估算';
        $('.pb-orm-warning').hidden=!maps.ormRejected;
        $('input[type=color]').value=state.color;
        for(const el of all('[data-tint]'))el.setAttribute('aria-pressed',el.dataset.tint===state.color);
        for(const row of all('.pb-map')){
            const k=slots[row.dataset.map];
            const component=scalarKeys.indexOf(k), packed=component>=0&&hasScalar(maps,component);
            row.querySelector('small').textContent=sources[k]||(packed?'来自 ORM':k==='base'?'原图':'本地估算');
            row.querySelector('[data-remove]').disabled=!(packed||maps[k])||!!busy;
        }
        $('.pb-source').textContent=sourceName+'  /  '+labels[channel];
        const compare=$('[data-do=compare-depth]');
        compare.hidden=!(state.model===0&&state.shallow&&(channel===3||channel===9));
        compare.textContent=channel===9?'查看原始深度':'查看浮雕高度';
        $('.pb-size').textContent=channel===9?renderer.gridW+' × '+renderer.gridH:renderer?.w?renderer.w+' × '+renderer.h:'';
        $('.pb-handle').hidden=!!channel||!!state.drag;
        $('.pb-stage').dataset.drag=channel?'inspect':state.drag?'orbit':'light';
        $('[data-do=save]').lastChild.textContent=channel?'保存通道':'保存效果';
    }
    function paint(){
        if(!maps.original||!panel.open||!renderer||busy==='export')return;
        const stage=$('.pb-stage'), box=$('.pb-frame');
        const aspect=channel||state.model===0?renderer.w/renderer.h:1;
        const w=Math.min(stage.clientWidth-8,(stage.clientHeight-8)*aspect);
        if(w<=0)return;
        box.style.width=w+'px';box.style.height=w/aspect+'px';
        const scale=Math.min(devicePixelRatio||1,1200/Math.max(w,w/aspect));
        renderer.draw(state,channel,Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(w/aspect*scale)));
        const h=$('.pb-handle');
        h.style.left=(state.light[0]+1)*50+'%';h.style.top=(1-state.light[1])*50+'%';
        h.style.setProperty('--light',state.color);
    }
    function redraw(){
        cancelAnimationFrame(frame);
        frame=requestAnimationFrame(()=>{try{paint()}catch(e){status(e.message,true)}});
    }
    function updateThumbnail(i){
        const c=$('[data-channel="'+i+'"] canvas'),ctx=c.getContext('2d');
        const a=renderer.canvas.width/renderer.canvas.height;
        const w=Math.max(c.width,c.height*a);
        ctx.clearRect(0,0,c.width,c.height);
        ctx.drawImage(renderer.canvas,(c.width-w)/2,(c.height-w/a)/2,w,w/a);
    }
    function thumbnails(){
        if(!maps.original)return;
        for(const btn of all('[data-channel]')){
            const i=Number(btn.dataset.channel);
            if(i===0)continue;
            const a=renderer.w/renderer.h;
            renderer.draw(state,i,Math.max(1,Math.round(128*Math.min(a,1))),Math.max(1,Math.round(128/Math.max(a,1))));
            updateThumbnail(i);
        }
        if(channel){renderer.draw(state,0,128,128);updateThumbnail(0)}
        paint();
        if(!channel)updateThumbnail(0);
    }
    const clamp=x=>Math.min(1,Math.max(-1,x));
    function pointer(e){
        if(!drag||drag.id!==e.pointerId)return;
        const r=$('.pb-frame').getBoundingClientRect();
        if(state.drag){
            const dx=(e.clientX-drag.x)/r.width,dy=(drag.y-e.clientY)/r.height;
            state.orbit=state.model?[drag.orbit[0]+dx*5,clamp(drag.orbit[1]+dy*2)]:
                [.38*clamp(drag.orbit[0]/.38+dx*2.4),.33*clamp(drag.orbit[1]/.33+dy*2.4)];
        }else state.light=[clamp((e.clientX-r.left)/r.width*2-1),clamp(1-(e.clientY-r.top)/r.height*2)];
        redraw();
    }
    function lock(kind){
        busy=kind;
        for(const el of all('[data-do]:not([data-do=cancel]),[data-import],[data-ai],[data-remove]'))el.disabled=!!kind&&!(kind==='ai'&&el.dataset.do==='close');
        $('.pb-layout').inert=kind==='export'||kind==='load';
        $('.pb-progress').hidden=kind!=='ai';
        if(!kind){
            sync();
            if(!maps.original)for(const el of all('[data-import],[data-ai],[data-do=save],[data-do=zip],[data-do=extract-all]'))el.disabled=true;
        }
    }
    async function task(kind,work){
        if(busy)return;
        lock(kind);
        try{await work()}catch(e){status(e.message||String(e),true)}
        finally{lock('');redraw()}
    }
    function decode(src,align=false){
        return new Promise((resolve,reject)=>{
            const img=new Image();
            img.onerror=()=>reject(Error('无法读取图像，请使用 PNG、JPEG 或 WebP'));
            img.onload=()=>{
                try{
                    const ratio=img.width/img.height;
                    const target=align===true?renderer:align;
                    if(align&&Math.abs(ratio/(target.w/target.h)-1)>.015) throw Error('贴图比例与底图不符，已保留原通道。请先按相同画幅生成。');
                    const scale=Math.min(1,(mobile()?1536:2048)/Math.max(img.width,img.height));
                    const c=document.createElement('canvas');
                    c.width=align?target.w:Math.max(1,Math.round(img.width*scale));
                    c.height=align?target.h:Math.max(1,Math.round(img.height*scale));
                    const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);
                    ctx.getImageData(0,0,1,1); // refuse tainted sources before replacing the current map
                    c.scaled=scale<1;
                    resolve(c);
                }catch(e){reject(e)}
            };
            img.src=src;
        });
    }
    function refresh(){
        renderer.upload(maps);sync();thumbnails();
    }
    function grayPackedImage(source){
        const sample=document.createElement('canvas');
        sample.width=Math.min(192,source.width);
        sample.height=Math.min(192,source.height);
        const ctx=sample.getContext('2d',{willReadFrequently:true});
        ctx.imageSmoothingEnabled=false;
        ctx.drawImage(source,0,0,sample.width,sample.height);
        return MirraPBRFlow.isGrayORM(ctx.getImageData(0,0,sample.width,sample.height).data);
    }
    async function isGrayResult(item){
        const image=new Image();
        image.src=await resultUri(item);
        try{await image.decode()}catch{throw Error('无法读取 ORM 原图，未应用。')}
        return grayPackedImage(image);
    }
    // Suppress narrow, bright specular outliers with a local diffuse estimate.
    // Broad white pigment and saturated detail should not be treated as glare.
    function estimateBase(original){
        const {width:w,height:h}=original;
        const canvas=document.createElement('canvas');
        canvas.width=w;canvas.height=h;
        const ctx=canvas.getContext('2d');
        ctx.drawImage(original,0,0);
        const output=ctx.getImageData(0,0,w,h),data=output.data,src=data.slice();
        const scale=Math.min(2,Math.max(.6,Math.min(w,h)/768));
        const rings=[2,5,11,19].map(r=>Math.round(r*scale));
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
            const i=(y*w+x)*4;
            const low=Math.min(src[i],src[i+1],src[i+2]),high=Math.max(src[i],src[i+1],src[i+2]);
            if(low<86||high<130||high-low>92||src[i+3]<200)continue;
            let r=0,g=0,b=0,n=0,total=0;
            for(const d of rings){
                for(let k=0;k<8;k++){
                    const u=x+(k<3?-d:k<5?0:d),v=y+(k===0||k===3||k===5?-d:k===2||k===4||k===7?d:0);
                    if(u<0||v<0||u>=w||v>=h)continue;
                    const j=(v*w+u)*4;
                    if(src[j+3]<200)continue;
                    total++;
                    const floor=Math.min(src[j],src[j+1],src[j+2]);
                    if(floor>=low-17)continue;
                    r+=src[j];g+=src[j+1];b+=src[j+2];n++;
                }
                if(n>=11&&n>=total*.68)break;
            }
            if(n<6||n<total*.44)continue;
            r/=n;g/=n;b/=n;
            const neutral=1-(high-low)/95;
            const lighter=low-Math.min(r,g,b);
            // White reflection moves all diffuse channels toward white together.
            // Check that color trajectory before touching less intense highlights.
            const mix=Math.max(0,Math.min(1,lighter/(255-Math.min(r,g,b))));
            const residual=Math.max(Math.abs(src[i]-r-mix*(255-r)),Math.abs(src[i+1]-g-mix*(255-g)),
                Math.abs(src[i+2]-b-mix*(255-b)));
            const colored=Math.max(r,g,b)-Math.min(r,g,b);
            const specular=Math.max(0,Math.min(1,(56-residual)/27,(colored-20)/35,(mix-.12)*6));
            const bright=Math.max(0,Math.min(1,(low-142)/62,(lighter-12)/48,neutral*1.4));
            const confidence=Math.min(1,(n/total-.44)*4.5)*Math.max(bright,specular);
            data[i]+=(r-src[i])*confidence;
            data[i+1]+=(g-src[i+1])*confidence;
            data[i+2]+=(b-src[i+2])*confidence;
        }
        ctx.putImageData(output,0,0);
        return canvas;
    }
    function useEstimate(){
        maps.estimated ||= estimateBase(maps.rawBase||maps.original);
        maps.base=maps.estimated;
        sources.base=maps.rawBase?maps.baseLabel+' · 去光':'本地去光';
    }
    function hasScalar(target,index){
        return !!target.orm && (!target.mask || !!target.mask[index]);
    }
    // Keep a single data texture in memory. Update one byte per pixel, without
    // applying a colour curve, multiplying by alpha or changing the other channels.
    function writeScalar(target,index,source){
        const {width,height}=target.original;
        if(!target.orm){
            if(!source)return;
            const packed=document.createElement('canvas');
            packed.width=width;packed.height=height;
            target.orm=packed;target.mask=[0,0,0];
        }
        target.mask ||= [1,1,1];
        target.mask[index]=source?1:0;
        if(!target.mask.some(Boolean)){delete target.orm;delete target.mask;return}
        if(!source)return;
        const dst=target.orm.getContext('2d'),src=source.getContext('2d');
        for(let y=0;y<height;y+=128){
            const h=Math.min(128,height-y);
            const row=dst.getImageData(0,y,width,h),data=row.data;
            const gray=src.getImageData(0,y,width,h).data;
            for(let j=0;j<data.length;j+=4){
                data[j+index]=(54*gray[j]+183*gray[j+1]+19*gray[j+2]+128)>>8;
                data[j+3]=255;
            }
            dst.putImageData(row,0,y);
        }
    }
    function replaceMap(i,c,from){
        const k=slots[i];
        if(i>=4&&i<=6){
            writeScalar(maps,i-4,c);
            if(scalarKeys.every((_,index)=>hasScalar(maps,index)))maps.ormRejected=false;
            if(c)sources[k]=from;else delete sources[k];
            if(maps.orm)sources.orm='本地合成';else delete sources.orm;
            if(i===5)state.rough=.5;
            if(i===6)state.metal=c ? .5 : 0;
        }else if(c){maps[k]=c;sources[k]=from}else{delete maps[k];delete sources[k]}
        if(k==='base'){
            maps.estimated=null;maps.rawBase=c;maps.baseLabel=from;
            if(!c)useEstimate();
        }
        if(k==='orm'){
            maps.ormRejected=false;
            delete maps.mask;
            for(const name of scalarKeys)delete sources[name];
            state.metal=c ? .5 : 0;state.rough=.5;
        }
        if(k==='normal'){state.bump=1;state.flipY=false}
        channel=0;
        refresh();
        status(c?labels[i]+'已应用，点击下方通道核对边缘。':'已还原'+labels[i]);
    }
    async function load(src,name,preset='',demo=false,bundle=null){
        status('正在载入底图与贴图…');
        const next={original:await decode(await src),preset:bundle?.preset||preset};
        if(demo)await Promise.all(['normal','depth','orm','base'].map(async k=>{
            next[k]=await decode(await example((preset==='stone'?'stone-':'')+k));
        }));
        const supplied={...bundle?.maps};
        if(bundle){
            // Decode into a private set before replacing the viewer's live maps.
            const target={w:next.original.width,h:next.original.height};
            next.ormRejected=!!bundle.ormRejected;
            // Validate previously saved rounds as well. Prefer a good packed
            // repair over partial scalar maps, but never replace them with gray.
            if(supplied.orm){
                const image=await decode(await resultUri(supplied.orm),target);
                if(grayPackedImage(image)){
                    bundle.onGrayORM?.(supplied.orm.setId);
                    delete supplied.orm;
                    next.ormRejected=!scalarKeys.every(key=>supplied[key]);
                }else{
                    next.orm=image;
                    next.ormRejected=false;
                    for(const key of scalarKeys)delete supplied[key];
                }
            }
            for(const [key,item] of Object.entries(supplied)){
                if(key==='orm')continue;
                const image=await decode(await resultUri(item),target);
                if(scalarKeys.includes(key))writeScalar(next,scalarKeys.indexOf(key),image);
                else next[key]=image;
            }
        }
        sourceName=name;
        maps=next;sources={};channel=0;
        if(bundle){
            // The lit reference belongs to Original. Keep the extracted albedo intact.
            maps.rawBase=maps.base||(bundle.legacy?maps.original:null);
            maps.baseLabel='AI 底色';
            for(const k of Object.keys(supplied))sources[k]='AI 生成';
            if(maps.mask)sources.orm='本地合成';
        }
        if(!maps.base)useEstimate();
        if(demo){
            for(const k of ['normal','depth','orm','base'])sources[k]='AI 样例';
            maps.rawBase=maps.base;maps.baseLabel='AI 样例';
        }
        state=defaults();
        if(preset){
            state.model=1;
            state.rough=({metal:.32,wood:.43,stone:.23,cloth:.88})[preset]??.5;
            state.metal=preset==='metal' ? .9 : 0;
        }
        if(maps.orm){state.metal=hasScalar(maps,2) ? .5 : 0;state.rough=.5}
        refresh();
        if(maps.ormRejected){
            $('.pb-orm-group').open=true;
            return status('ORM 三通道几乎相同，未采用。缺失通道当前为本地估算。',true);
        }
        status((maps.original.scaled?'预览和导出已等比缩至 '+Math.max(renderer.w,renderer.h)+' px，原文件保留。':'')+
            (demo?'样例含四张 AI 贴图。':bundle?(maps.rawBase&&maps.normal&&maps.depth&&maps.orm&&(!maps.mask||maps.mask.every(Boolean))?'已载入整套贴图。':'缺失通道使用本地估算。'):'')+'拖动光源，或切到「转动」查看表面。');
    }
    function choose(i){
        const input=$('.pb-input');input.value='';
        input.onchange=()=>{const file=input.files[0];if(!file)return;
            task('load',async()=>{
                const url=URL.createObjectURL(file);
                try{
                    if(i)replaceMap(i,await decode(url,true),'已导入');
                    else await load(url,file.name);
                }finally{URL.revokeObjectURL(url)}
            });
        };
        input.click();
    }
    async function resultUri(result){
        if(result.path&&api()?.load_generated_image){
            const full=await api().load_generated_image(result.path);
            if(full.ok&&full.dataUrl)return full.dataUrl;
            if(!result.fullUri)throw Error(full.error||'无法读取原图');
        }
        return result.fullUri||result.uri||result.previewUri;
    }
    function inspect(i){
        channel=i;sync();redraw();
        status(descriptions[i]);
        $('[data-channel="'+(i===9?3:i)+'"]').scrollIntoView({block:'nearest',inline:'nearest'});
    }
    async function requestMaps(indices){
        if(busy||!inApp())return;
        const confirmBox=$('.pb-confirm');
        const model=window.imageEditState.imageModel;
        const key=getActiveKey()?.id;
        if(!key)return status('请先在客户端选择密钥',true);
        const names=indices.map(i=>labels[i]).join('、');
        const option=confirmBox.querySelector('.pb-parallel');
        option.hidden=indices.length<2;
        confirmBox.querySelector('p').textContent='将当前底图作为参考，使用 '+model+' 提取'+names+'。共提交 '+indices.length+' 个生图任务，按实际用量计费。生成成功后会替换对应贴图。';
        confirmBox.returnValue='cancel';
        confirmBox.showModal();
        await new Promise(resolve=>confirmBox.addEventListener('close',resolve,{once:true}));
        if(confirmBox.returnValue!=='ok')return;
        await task('ai',async()=>{
            if(!allowed()||!imageTierAllows('formats','png')||!imageReferenceLimit()||!imageGenerationAllowed()){
                throw Error('请检查档位的改图、PNG 和当前模型权限');
            }
            const batch=job=MirraPBRFlow.batchFor(key,option.querySelector('input').checked,labels);
            let done=0;
            const update=()=>{
                const count=batch.active.size;
                $('.pb-progress span').textContent=(batch.controller.signal.aborted?'正在停止':count?'正在提取 '+count+' 张':'等待提取')
                    +' · 已完成 '+done+' / '+indices.length;
            };
            update();
            try{
                const input=maps.file||await api().import_reference_image(maps.original.toDataURL(),'PBR-source.png');
                if(batch.controller.signal.aborted)return;
                if(!input?.ok||!input.path)throw Error(input?.error||'无法准备底图');
                maps.file=input;
                const run=async(i,requestId)=>{
                    if(model!==window.imageEditState.imageModel||key!==getActiveKey()?.id)throw Error('模型或密钥已切换');
                    if(await extract(i,requestId,batch,input))done++;
                };
                const idFor=i=>crypto.randomUUID?.()||'pbr-map-'+i+'-'+Date.now();
                await MirraPBRFlow.runBatch(batch,indices,idFor,run,update);
                if(batch.controller.signal.aborted)return status('已停止提取，已完成的贴图已保留。');
                const errors=Object.entries(batch.errors).map(([i,error])=>labels[i]+' · '+error);
                if(errors.length)throw Error(errors.join(' / '));
                if(indices.length>1)status('四张贴图已应用，可展开 ORM 查看三个通道。');
            }finally{job=null}
        });
    }
    async function extract(i,requestId,batch,input){
        const key=getActiveKey(),st=window.imageEditState;
        if(!key?.id)throw Error('请先在客户端选择密钥');
        if(!allowed()||!imageTierAllows('formats','png')||!imageReferenceLimit()||!imageGenerationAllowed()){
            throw Error('请检查档位的改图、PNG 和当前模型权限');
        }
        const ratio=renderer.w/renderer.h;
        const aspectRatio=['1:1','3:2','2:3','4:3','3:4','16:9','9:16','21:9','9:21'].find(x=>{
            const [w,h]=x.split(':');return Math.abs(w/h/ratio-1)<.015;
        });
        if(!aspectRatio||imageModelFeatures().sizeMode==='fixed'&&!['1:1','3:2','2:3'].includes(aspectRatio)){
            throw Error('当前模型无法匹配这个画幅，请使用支持的标准比例或直接导入贴图');
        }
        const size=imageRequestSize(aspectRatio,st.resolution);
        const model=st.imageModel,quality=st.quality,complexity=st.complexity,resolution=st.resolution;
        const prompt=MirraPBRFlow.mapPrompt(slots[i]);
        const title='PBR · '+labels[i]+'贴图';
        const options={imageModel:model,quality,resolution,aspectRatio,size,originalPrompt:title,
            ...(imageModelFeatures().complexity&&complexity!=='auto'?{complexity}:{}),
            background:'opaque',transparency:'opaque',output_format:'png',imageCount:1,
            requestId,sessionId:requestId,reasoningMode:'instant',webSearchEnabled:false};
        status('正在提取'+labels[i]+'，可在贴图管理停止。');
        try{
            createImageGenerationSet(requestId,1,title,{...options,outputFormat:'png',roundNumber:1,reasoningStatus:'idle'});
            st.activeRequests.set(requestId,{requestId,sessionId:requestId,startedAt:Date.now()});
            let result;
            try{result=await api().generate_image(key.id,prompt,[input.path],options)}
            catch(e){result={ok:false,error:e.message||String(e),items:[]}}
            if(!result?.items?.length)result={...result,ok:false,items:[{ok:false,error:result?.error||'未收到贴图'}]};
            syncImageGenerationResult(result,requestId);
            if(batch.controller.signal.aborted)return;
            if(result.cancelled)throw Error('提取已停止');
            const item=result.items.find(item=>item.ok);
            if(!item)throw Error(result.error||result.items[0].error||'未收到完整贴图');
            const c=await decode(await resultUri(item),true);
            if(i===7&&grayPackedImage(c))throw Error('上游返回近灰度图，未覆盖现有材质。请检查原图或单独提取 ORM。');
            if(!batch.controller.signal.aborted)replaceMap(i,c,'AI 提取');
            return !batch.controller.signal.aborted;
        }finally{st.activeRequests.delete(requestId)}
    }
    async function cancel(){
        if(!job)return;
        status('正在停止提取…');
        const result=await MirraPBRFlow.cancelBatch(job);
        if(!result.ok)status(result.error,true);
    }

    // PNG is already compressed. Store it verbatim in a ZIP with standard CRC-32.
    const crcTable=Uint32Array.from({length:256},(_,v)=>{
        for(let j=0;j<8;j++)v=(v>>>1)^((v&1)?0xedb88320:0);
        return v;
    });
    async function zip(entries){
        const parts=[],index=[];
        let offset=0,indexLength=0;
        for(const [filename,blob] of entries){
            const name=new TextEncoder().encode(filename);
            const data=new Uint8Array(await blob.arrayBuffer());
            let crc=-1;
            for(let j=0;j<data.length;j++)crc=(crc>>>8)^crcTable[(crc^data[j])&255];
            const a=new DataView(new ArrayBuffer(30)),b=new DataView(new ArrayBuffer(46));
            a.setUint32(0,0x04034b50,true);a.setUint16(4,20,true);a.setUint16(12,33,true);
            a.setUint32(14,~crc,true);a.setUint32(18,data.length,true);a.setUint32(22,data.length,true);
            a.setUint16(26,name.length,true);
            b.setUint32(0,0x02014b50,true);b.setUint16(4,20,true);
            new Uint8Array(b.buffer,6,26).set(new Uint8Array(a.buffer,4));
            b.setUint32(42,offset,true);
            index.push(b,name);parts.push(a,name,blob);
            offset+=30+name.length+data.length;indexLength+=46+name.length;
        }
        const end=new DataView(new ArrayBuffer(22));
        end.setUint32(0,0x06054b50,true);
        for(const k of [8,10])end.setUint16(k,entries.length,true);
        end.setUint32(12,indexLength,true);end.setUint32(16,offset,true);
        return new Blob([...parts,...index,end],{type:'application/zip'});
    }
    // glTF references the PNGs in the ZIP. The sample geometry is a UV carrier,
    // not a reconstruction of the object depicted in a photograph.
    function materialExample(){
        const sphere=state.model===1, cylinder=state.model===2;
        const cols=sphere||cylinder?64:1, rows=sphere?32:1;
        const vertices=[],indices=[];
        const ratio=renderer.w/renderer.h;
        const repeat=state.model===0?1:state.tiles;
        const bounds=[sphere||cylinder?1:Math.min(1,ratio),state.model?1:Math.min(1,1/ratio),sphere||cylinder?1:0];
        for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
            const u=i/cols,v=j/rows,theta=(u-.5)*2*Math.PI,phi=v*Math.PI;
            if(sphere||cylinder){
                const sx=Math.sin(theta),cz=Math.cos(theta);
                const radius=sphere?Math.sin(phi):1,y=sphere?Math.cos(phi):1-2*v;
                vertices.push(sx*radius,y,cz*radius, sx*radius,sphere?y:0,cz*radius, cz,0,-sx,-1, u*repeat*2,v*repeat);
            }else{
                vertices.push((2*u-1)*bounds[0],(1-2*v)*bounds[1],0, 0,0,1, 1,0,0,-1, u*repeat,v*repeat);
            }
            if(j===rows||i===cols)continue;
            const a=j*(cols+1)+i,b=a+cols+1;
            if(!sphere||j!==0)indices.push(a,b,a+1);
            if(!sphere||j!==rows-1)indices.push(a+1,b,b+1);
        }
        const vert=new Float32Array(vertices),idx=new Uint16Array(indices);
        const gltf={
            asset:{version:'2.0',generator:'Mirra PBR'},scene:0,scenes:[{nodes:[0]}],
            nodes:[{mesh:0}],meshes:[{primitives:[{
                attributes:{POSITION:0,NORMAL:1,TANGENT:2,TEXCOORD_0:3},indices:4,material:0
            }]}],
            materials:[{name:'Mirra Material',alphaMode:'BLEND',doubleSided:true,
                pbrMetallicRoughness:{baseColorTexture:{index:0},metallicRoughnessTexture:{index:2}},
                normalTexture:{index:1},occlusionTexture:{index:2}}],
            textures:[{source:0},{source:1},{source:2}],
            images:['BaseColor.png','NormalGL.png','ORM.png'].map(uri=>({uri})),
            buffers:[{uri:'Mesh.bin',byteLength:vert.byteLength+idx.byteLength}],
            bufferViews:[{buffer:0,byteLength:vert.byteLength,byteStride:48,target:34962},
                {buffer:0,byteOffset:vert.byteLength,byteLength:idx.byteLength,target:34963}],
            accessors:[...['VEC3','VEC3','VEC4','VEC2'].map((type,i)=>({
                type,bufferView:0,componentType:5126,count:vert.length/12,byteOffset:[0,12,24,40][i],
                ...(i===0?{min:bounds.map(v=>-v),max:bounds}:{})
            })),{type:'SCALAR',componentType:5123,count:idx.length,bufferView:1}]
        };
        return [['Material.gltf',new Blob([JSON.stringify(gltf,null,2)])],['Mesh.bin',new Blob([vert,idx])]];
    }
    // Encode the three greyscale files and ORM from exactly the same bytes.
    // Bypass GPU filtering, dithering and lighting for authored data channels.
    function exportORM(index){
        const {w,h}=renderer;
        const output=document.createElement('canvas');
        output.width=w;output.height=h;
        const ctx=output.getContext('2d',{willReadFrequently:true});
        const present=scalarKeys.map((_,i)=>hasScalar(maps,i));
        if(!present.every(Boolean)){
            renderer.draw(state,7,w,h);
            ctx.drawImage(renderer.canvas,0,0);
        }
        const authored=maps.orm?.getContext('2d');
        const offsets=[0,Math.round((state.rough-.5)*255),Math.round((state.metal-.5)*255)];
        for(let y=0;y<h;y+=128){
            const lines=Math.min(128,h-y);
            const row=ctx.getImageData(0,y,w,lines),data=row.data;
            const raw=authored?.getImageData(0,y,w,lines).data;
            for(let j=0;j<data.length;j+=4){
                for(let ch=0;ch<3;ch++)if(present[ch])data[j+ch]=raw[j+ch]+offsets[ch];
                if(index!==7)data[j]=data[j+1]=data[j+2]=data[j+index-4];
                data[j+3]=255;
            }
            ctx.putImageData(row,0,y);
        }
        return output;
    }
    async function save(bundle){
        const entries=[],m=Math.max(renderer.w,renderer.h);
        const list=bundle?[1,2,3,4,5,6,7]:[channel];
        for(const i of list){
            status('正在导出 '+labels[i]+'…');
            const square=i===0&&state.model!==0;
            const material=i>=4&&i<=7;
            const canvas=material?exportORM(i):renderer.canvas;
            if(i===9)renderer.draw(state,i,renderer.gridW,renderer.gridH);
            else if(!material)renderer.draw(state,i,square?m:renderer.w,square?m:renderer.h);
            const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
            if(material)canvas.width=canvas.height=0;
            if(!png)throw Error('无法编码图片，请尝试较小底图');
            entries.push([files[i]+'.png',png]);
        }
        if(bundle)entries.push(...materialExample(),['Material.json',new Blob([JSON.stringify({width:renderer.w,height:renderer.h,
            colorSpace:'BaseColor: sRGB, other maps: linear',normal:'OpenGL +Y',depth:'white near',ORM:['AO','Roughness','Metallic'],
            maps:{base:'original',normal:'estimated',depth:'estimated',orm:'estimated',...sources},settings:state},null,2)])]);
        const blob=bundle?await zip(entries):entries[0][1];
        const name='Mirra-'+Date.now()+'-'+(bundle?'PBR.zip':entries[0][0]);
        if(api()?.save_pbr_export){
            const encoded=await new Promise((resolve,reject)=>{
                const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob);
            });
            const saved=await api().save_pbr_export(encoded,name);
            if(saved?.cancelled){status('已取消保存');return}
            if(!saved?.ok)throw Error(saved?.error||'保存失败');
            status('已保存到 '+saved.path);
        }else{
            const link=document.createElement('a');
            link.href=URL.createObjectURL(blob);link.download=name;link.click();
            setTimeout(()=>URL.revokeObjectURL(link.href),30000);
            status('已导出 '+name);
        }
    }
    function close(){
        if(busy==='ai'){
            if(!confirm('关闭后将停止提取，未保存的贴图和调整会丢失。继续吗？'))return;
            void cancel();
        }else if(busy)return;
        panel.close();
    }
    function bind(){
        const stage=$('.pb-stage');
        stage.ondblclick=()=>{if(!channel&&state.drag){state.orbit=[0,0];redraw()}};
        stage.onpointerdown=e=>{
            if(channel||!maps.original||e.button!==0||!e.isPrimary)return;
            stage.setPointerCapture(e.pointerId);
            drag={id:e.pointerId,x:e.clientX,y:e.clientY,orbit:state.orbit};pointer(e);
        };
        stage.onpointermove=pointer;
        stage.onlostpointercapture=()=>{
            drag=null;
            requestAnimationFrame(()=>{if(panel.open&&!channel&&renderer&&!busy)updateThumbnail(0)});
        };
        panel.onkeydown=e=>{
            e.stopPropagation();
            if($('.pb-confirm').open)return;
            if(e.key==='Escape'){e.preventDefault();close();return}
            if(e.target!==$('.pb-handle')||!e.key.startsWith('Arrow'))return;
            e.preventDefault();
            const i=['ArrowLeft','ArrowRight'].includes(e.key)?0:1;
            state.light[i]=clamp(state.light[i]+(['ArrowLeft','ArrowDown'].includes(e.key)?-.04:.04));redraw();
        };
        panel.oncancel=e=>{e.preventDefault();close()};
        panel.oninput=e=>{
            const input=e.target;
            if(input.dataset.value)state[input.dataset.value]=Number(input.value);
            else if(input.type==='color')state.color=input.value;
            else if(input.dataset.toggle)state[input.dataset.toggle]=input.checked;
            else if(input.closest('.pb-clean')){
                if(input.checked)useEstimate();
                else{maps.base=maps.rawBase||null;sources.base=maps.baseLabel||'原图'}
                refresh();return;
            }
            else return;
            if(!['rough','bump','metal'].includes(input.dataset.value)||channel===8)channel=0;
            sync();redraw();
        };
        panel.onchange=e=>{if(e.target.type!=='file'&&!busy)thumbnails()};
        panel.onclick=e=>{
            const btn=e.target.closest('button');if(!btn||btn.disabled)return;
            const d=btn.dataset;
            if(d.do==='close')return close();
            if(d.do==='load')return choose(0);
            if(d.do==='stone')return task('load',()=>load(example('stone'),'釉面砖','stone',true));
            if(d.do==='owl')return task('load',()=>load(example('photo'),'陶瓷猫头鹰','',true));
            if(d.do==='cancel')return void cancel();
            if(d.do==='compare-depth')return inspect(channel===9?3:9);
            if(d.do==='save'||d.do==='zip')return task('export',()=>save(d.do==='zip'));
            if(d.import)return choose(Number(d.import));
            if(d.do==='extract-all')return requestMaps(entireSet);
            if(d.ai)return requestMaps([Number(d.ai)]);
            if(d.remove)return replaceMap(Number(d.remove),null);
            if(d.channel||d.inspect)return inspect(Number(d.channel||d.inspect));
            if(d.do==='reset'){
                state={...defaults(),model:state.model,metal:hasScalar(maps,2) ? .5 : 0};
            }else if(d.tint)state.color=d.tint;
            else if(d.model||d.lamp||d.drag){
                for(const key of ['model','lamp','drag'])if(d[key])state[key]=Number(d[key]);
                if(d.model)state.orbit=[0,0];
            }else return;
            channel=0;sync();
            if(d.do==='reset')thumbnails();
            else if(maps.original){paint();updateThumbnail(0)}
            if(!busy)status(state.drag?(state.model?'拖动画面旋转材质或移动平铺。':'拖动旋转立体曲面，双击回正。可用「立体深度」调节起伏。'):'拖动灯光，或用方向键微调光源。');
        };
    }
    async function open(result,preset,bundle=null){
        if(!allowed()||panel?.open)return;
        if(busy){if(inApp())showToast('上一项操作还在结束，请稍后重试','info');return}
        panel=document.createElement('dialog');
        panel.className='pb-panel';panel.ariaLabel='材质打光台';panel.innerHTML=markup();
        const host=document.getElementById('widget-root')||document.body;
        const viewport=document.getElementById('pageZoomViewport');
        const previousFocus=document.activeElement;
        // Window close must still work while the main workspace is inert.
        const exitDialog=document.getElementById('closeActionModal');
        const exitSlot=document.createComment('close action');
        if(exitDialog&&viewport?.contains(exitDialog)){
            exitDialog.before(exitSlot);
            host.append(exitDialog);
        }
        const returnToApp=e=>{
            if(e.key!=='Escape'||!panel.open||$('.pb-confirm').open||(exitDialog&&!exitDialog.hidden))return;
            e.preventDefault();e.stopImmediatePropagation();close();
        };
        host.append(panel);
        if(viewport)viewport.inert=true;
        document.addEventListener('keydown',returnToApp,true);
        state=defaults();maps={};sources={};channel=0;sourceName='';drag=null;
        panel.show();
        $('[data-do=close]').focus({preventScroll:true});
        const observer=new ResizeObserver(redraw);
        observer.observe($('.pb-stage'));
        panel.onclose=()=>{
            document.removeEventListener('keydown',returnToApp,true);
            if(viewport)viewport.inert=false;
            if(exitSlot.isConnected)exitSlot.replaceWith(exitDialog);
            previousFocus?.focus?.({preventScroll:true});
            observer.disconnect();cancelAnimationFrame(frame);
            renderer?.dispose();renderer=null;panel.remove();maps={};
        };
        bind();
        try{
            renderer=new MirraMaterialRenderer($('.pb-frame canvas'));
        }catch(e){
            status(e.message,true);
            $('.pb-layout').inert=true;
            for(const btn of all('.pb-files button'))btn.disabled=true;
            return;
        }
        await task('load',async()=>{
            if(result)await load(await resultUri(result),bundle?.title||'生成图片',preset,false,bundle);
            else await load(example('photo'),'陶瓷猫头鹰','',true);
        });
    }
    function openResult(){
        const st=window.imageEditState;
        const set=st?.resultSets?.find(s=>s.setId===st.viewer?.setId);
        if(set?.pbr)MirraPBRFlow.preview(set);
        else if(st?.viewerResult)void open(st.viewerResult);
    }
    return {open,openResult,isGrayResult};
})();

