// Determine coverage separately from height. A hole shows the backdrop even
// when a generated depth map has copied the brightness of the backdrop.
function pbrSurfaceMask(w,h,source,base,depth,normals,detect) {
    const count=w*h, cover=new Float32Array(count), rim=[];
    for(let i=0;i<count;i++)cover[i]=source[4*i+3]/255;
    // Authored alpha always wins. Don't key out a colour in a textured scene.
    if(!detect||cover.some(v=>v<.5))return cover;
    for(let x=0;x<w;x++)rim.push(x,count-1-x);
    for(let y=1;y<h-1;y++)rim.push(y*w,y*w+w-1);
    const median=(a,c)=>rim.map(i=>a[i*4+c]).sort((x,y)=>x-y)[rim.length>>1];
    const color=a=>[0,1,2].map(c=>median(a,c));
    const outside=color(source), pigment=color(base), level=depth&&median(depth,0);
    const distance=(a,j,b)=>Math.max(Math.abs(a[j]-b[0]),Math.abs(a[j+1]-b[1]),Math.abs(a[j+2]-b[2]));
    const uniform=rim.filter(i=>distance(source,i*4,outside)<18&&distance(base,i*4,pigment)<18);
    if(uniform.length<rim.length*.84)return cover;
    const mask=new Uint8Array(count), openness=new Float32Array(count);
    let solid=0;
    for(let i=0;i<count;i++){
        const j=i*4;
        // A baked contact shadow on a uniform studio backdrop can be absent
        // from the albedo. Only accept that evidence if it is flat as well.
        let delta=distance(source,j,outside);
        if(delta<140&&distance(base,j,pigment)<13&&depth&&Math.abs(depth[j]-level)<12&&
            normals&&Math.abs(normals[j]-128)<14&&Math.abs(normals[j+1]-128)<14)delta=0;
        if(delta>48)solid++;
        // Prefer the actual silhouette over sub-pixel shifts between AI maps.
        openness[i]=Math.min(1,Math.max(0,(46-delta)/30));
        if(openness[i]>.5)mask[i]=1;
    }
    if(solid<count*.06)return cover;
    const queue=new Int32Array(count);
    function visit(i,end){
        if(mask[i]===1){mask[i]=2;queue[end++]=i}
        return end;
    }
    for(let seed=0;seed<count;seed++){
        if(mask[seed]!==1)continue;
        let end=visit(seed,0),border=false,back=0;
        for(let k=0;k<end;k++){
            const i=queue[k],x=i%w,j=4*i;
            if(x===0||x===w-1||i<w||i>=count-w)border=true;
            const flat=normals&&Math.abs(normals[j]-128)<20&&Math.abs(normals[j+1]-128)<20&&normals[j+2]>227;
            const aligned=depth&&Math.abs(depth[j]-level)<22;
            if(distance(base,j,pigment)<28&&(flat||aligned))back++;
            if(x)end=visit(i-1,end);
            if(x<w-1)end=visit(i+1,end);
            if(i>=w)end=visit(i-w,end);
            if(i<count-w)end=visit(i+w,end);
        }
        // A glint or a single matching texel must not puncture the surface.
        if(!border&&(end<Math.max(6,count*.00008)||back<end*.48))continue;
        for(let k=0;k<end;k++){
            const i=queue[k];cover[i]=1-openness[i];
        }
    }
    // Subcell contour interpolation keeps smooth rims free of staircase edges.
    const raw=cover.slice();
    for(let i=w+1;i<count-w-1;i++){
        if(i%w===0||i%w===w-1)continue;
        cover[i]=(raw[i]*4+raw[i-1]+raw[i+1]+raw[i-w]+raw[i+w])*.125;
    }
    return cover;
}

// Smooth only the displacement field. Albedo, normal and ORM data stay intact.
const pbrReliefRange=stillLife=>stillLife ? .21 : .15;
function pbrReliefHeights(target,cover,w,h,stillLife=false) {
    const tmp=new Float32Array(target.length);
    // Capture denoised relief before compressing the mesh. Its local height
    // differences must survive for light rays to hit the raised edges.
    let occluders;
    // Still-life Z passes often contain thin painted highlights or AO rings.
    // Use only their broad shapes as anchors; local slopes come from normals.
    const passes=stillLife?Math.max(8,Math.round(Math.max(w,h)/16)):4;
    for(let n=0;n<passes;n++){
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
            const i=y*w+x;
            if(cover[i]<.5)continue;
            let sum=2*target[i],weight=2;
            if(x&&cover[i-1]>=.5){sum+=target[i-1];weight++}
            if(x+1<w&&cover[i+1]>=.5){sum+=target[i+1];weight++}
            if(y&&cover[i-w]>=.5){sum+=target[i-w];weight++}
            if(y+1<h&&cover[i+w]>=.5){sum+=target[i+w];weight++}
            tmp[i]=sum/weight;
        }
        target.set(tmp);
        if(n===(stillLife?5:1))occluders=target.slice();
    }
    const range=pbrReliefRange(stillLife);
    for(let i=0;i<target.length;i++)target[i]=cover[i]<.5?0:.46+(target[i]-.5)*range;
    return occluders;
}

// Bound slopes from both sides of a step. Clamping in scan order alone
// lets the background consume one side of a raised silhouette.
function pbrBoundRelief(z,cover,w,h) {
    const lo=z.slice(),hi=z.slice(),span=1.6/Math.max(w,h);
    // Solve the Eikonal equation in all four sweep directions. Using the
    // two slopes together avoids diamond-shaped ridges on curved contours.
    function limit(a,b) {
        const d=a-b;
        return Math.abs(d)>=span ? Math.min(a,b)+span :
            .5*(a+b+Math.sqrt(2*span*span-d*d));
    }
    for(const dy of [1,-1])for(const dx of [1,-1]){
        for(let y=dy>0?0:h-1;y>=0&&y<h;y+=dy){
            for(let x=dx>0?0:w-1;x>=0&&x<w;x+=dx){
                const i=y*w+x;
                if(cover[i]<.5)continue;
                const left=i-dx,up=i-dy*w;
                const a=x-dx>=0&&x-dx<w&&cover[left]>=.5;
                const b=up>=0&&up<z.length&&cover[up]>=.5;
                lo[i]=Math.min(lo[i],limit(a?lo[left]:3,b?lo[up]:3));
                hi[i]=Math.max(hi[i],-limit(a?-hi[left]:3,b?-hi[up]:3));
            }
        }
    }
    for(let i=0;i<z.length;i++)z[i]=(lo[i]+hi[i])*.5;
}

// All UVs have +Y up. Only the base color uses sRGB. Other textures are data.
window.MirraMaterialRenderer = class {
    static smoothByDefault(preset) {
        return ['photo','auto','relief'].includes(preset);
    }
    constructor(canvas) {
        this.canvas = canvas;
        const gl = this.gl = canvas.getContext('webgl2', {alpha:true, premultipliedAlpha:false, preserveDrawingBuffer:true});
        if (!gl) throw Error('打光台需要 WebGL 2，请开启图形加速并更新系统 WebView');
        const program = this.program = gl.createProgram();
        const attach = (type, source) => {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
            gl.attachShader(program, shader);
            gl.deleteShader(shader);
        };
        const rotation=`
        mat3 rotation(vec2 a){
            vec2 s=sin(a),c=cos(a);
            return mat3(c.x,0.,-s.x,0.,1.,0.,s.x,0.,c.x)*mat3(1.,0.,0.,0.,c.y,s.y,0.,-s.y,c.y);
        }`;
        attach(gl.VERTEX_SHADER, `#version 300 es
            layout(location=0) in vec3 point;
            layout(location=1) in vec2 mapped;
            layout(location=2) in vec3 edge;
            out vec3 side;
            uniform bool isMesh,farPass;
            uniform float farZ;
            uniform vec2 orbit;
            uniform float aspect, depthScale;
            out vec2 uv;
            out vec3 surface;
            ${rotation}
            void main(){
                side=edge;
                if(isMesh){
                    vec3 vertex=point;
                    if(farPass){
                        vertex=vec3(float((gl_VertexID<<1)&2),float(gl_VertexID&2),farZ);
                    }
                    uv=farPass?vertex.xy:mapped;
                    vec2 metric=vec2(min(1.,aspect),min(1.,1./aspect));
                    float z=(vertex.z-.45)*depthScale*min(metric.x,metric.y);
                    vec3 pos=vec3((vertex.xy*2.-1.)*metric,z);
                    vec3 view=rotation(vec2(orbit.x,-orbit.y))*pos;
                    // Off-axis perspective keeps the neutral view registered to the source.
                    float w=1.-(view.z-z)*.22;
                    gl_Position=vec4(view.xy/metric,-view.z*.45,w);
                    surface=view+vec3(0.,0.,.15);
                    return;
                }
                surface=vec3(0.);
                uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
                gl_Position=vec4(uv*2.0-1.0,0,1);
            }`);
        attach(gl.FRAGMENT_SHADER, `#version 300 es
        precision highp float;
        precision highp int;
        in vec2 uv;
        in vec3 surface;
        in vec3 side;
        uniform bool isMesh,farPass;
        uniform float farZ;
        uniform sampler2D backdrop;
        uniform highp sampler2D elevationMap;
        uniform float depthScale,shadowStrength,softness;
        out vec4 frag;
        uniform sampler2D original, base, normal, depth, orm;
        uniform int channel, model, lamp;
        uniform bool hasBase, hasNormal, hasDepth, hasOrm, flipY;
        uniform bool shallow;
        uniform vec3 ormMask;
        uniform vec2 lightXY, orbit, texel;
        uniform vec3 color;
        uniform float elevation, power, ambient, rough, metal, bump, tiles, aspect;
        const float PI=3.14159265;
        vec3 unit(vec3 v){return v*inversesqrt(max(1e-8,dot(v,v)));}
        float relief(vec2 p,float level){
            if(hasDepth)return textureLod(depth,p,level).r;
            vec4 c=hasBase?textureLod(base,p,level):textureLod(original,p,level);
            return c.a*dot(c.rgb,vec3(.25,.58,.17));
        }
        vec2 slope(vec2 p,float scale,float level){
            vec2 d=texel*scale;
            return vec2(relief(p-vec2(d.x,0),level)-relief(p+vec2(d.x,0),level),
                        relief(p-vec2(0,d.y),level)-relief(p+vec2(0,d.y),level));
        }
        vec3 normalAt(vec2 p){
            vec3 n;
            if(hasNormal){
                n=(texture(normal,p).rgb*255.-128.)/127.;
                n.y*=flipY?-1.:1.;
            }else{
                vec2 g=slope(p,1.,0.)*.65+slope(p,4.,2.)*.55+slope(p,14.,4.)*.5;
                n=vec3(g*(hasDepth?4.5:1.65),1.);
            }
            return unit(vec3(n.xy*bump,max(.035,n.z)));
        }
        vec3 properties(vec2 p,float h){
            vec3 packedValues=clamp(texture(orm,p).rgb+vec3(0.,rough-.5,metal-.5),0.,1.);
            if(hasOrm&&all(equal(ormMask,vec3(1.))))return packedValues;
            float cavity=max(0.,relief(p,4.)-h);
            vec3 fallback=vec3(1.-min(.6,cavity*1.25),clamp(rough+(.5-h)*.14,0.,1.),metal);
            return hasOrm?mix(fallback,packedValues,ormMask):fallback;
        }
        ${rotation}
        float visibility(float cosine,float k){return cosine/(cosine*(1.-k)+k);}
        vec3 sky(vec3 r,float a){
            vec3 studio=mix(vec3(.095,.086,.085),vec3(.46,.56,.72),smoothstep(-.4,.8,r.y));
            float shine=pow(max(0.,dot(r,unit(vec3(-.65,.48,.55)))),mix(85.,3.,a));
            float strip=pow(max(0.,dot(r,unit(vec3(.9,.1,-.4)))),mix(96.,3.,a));
            return studio+(1.-a)*vec3(shine*2.+strip);
        }
        vec3 srgb(vec3 c){return mix(12.92*c,1.055*pow(max(c,vec3(0)),vec3(1./2.4))-.055,step(.0031308,c));}
        vec3 linearRGB(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
        // Weighted mip pyramid of the visible background. Missing samples are
        // filled from progressively larger neighborhoods, never foreground UVs.
        vec4 distantColor(vec2 p){
            vec4 v=vec4(0.);
            for(int i=0;i<11;i++){
                vec4 s=textureLod(backdrop,p,float(i));
                v+=s*(1.-v.a);
                if(v.a>.985)break;
            }
            return vec4(v.rgb/max(.0001,v.a),v.a);
        }
        // Trace through the reconstructed surface in the light's direction.
        // A point/spot ray stops at the emitter. Directional rays run to the edge.
        // R holds the coarse height and G the local slope reconstruction.
        float castShadow(vec2 p,vec3 ray,float lightDistance,vec2 metric){
            if(shadowStrength<=0.)return 1.;
            vec2 across;
            float scale,curvature=0.;
            if(isMesh){
                ray=transpose(rotation(vec2(orbit.x,-orbit.y)))*ray;
                across=ray.xy/(2.*metric);
                scale=min(metric.x,metric.y)*depthScale;
            }else{
                scale=.19/tiles;
                across=ray.xy*tiles*.5;
                if(model==1){
                    float lat=max(.16,cos((fract(p.y/tiles)-.5)*PI));
                    across=ray.xy*tiles/(PI*.84*vec2(lat,1.));
                    curvature=dot(ray.xy,ray.xy)*.6;
                }
                if(model==2){
                    across=ray.xy*tiles/vec2(PI*.69,1.68);
                    curvature=ray.x*ray.x*.72;
                }
            }
            if(scale<.0001)return 1.;
            vec2 heightWeights=shallow?vec2(.62,.24*bump):vec2(1.,.16*bump);
            vec3 origin=textureLod(elevationMap,p,0.).rgb;
            if(shallow)origin.rg/=max(.5,origin.b);
            float z=farPass?farZ:dot(origin.rg-vec2(0.,.5),heightWeights);
            float travel=lamp==1?2.85:lightDistance;
            if(ray.z>.001)travel=min(travel,scale*(1.25-z)/ray.z);
            if(isMesh){
                vec2 bounds=(mix(vec2(0.),vec2(1.),step(vec2(0.),across))-p)/max(abs(across),vec2(.00001));
                travel=min(travel,min(abs(bounds.x),abs(bounds.y)));
            }
            if(travel<.0001)return 1.;
            float bias=scale*(shallow ? .003 : .0055);
            // As the blocker moves away from the receiver, sample a wider
            // footprint. Preserve sharp contact and exclude empty cutouts.
            vec2 density=vec2(textureSize(elevationMap,0))/(2.*metric);
            float cone=shallow?softness*.21*max(density.x,density.y):0.;
            float blocked=0.;
            // Quadratic spacing resolves close contact even for a distant light.
            for(int j=1;j<=44;j++){
                float f=float(j)/44.;
                float t=travel*f*(.14+.86*f);
                vec2 xy=p+t*across;
                float lod=clamp(log2(max(1.,t*cone)),0.,2.5);
                vec3 h=textureLod(elevationMap,xy,lod).rgb;
                if(shallow)h.rg/=max(.5,h.b);
                float dh=scale*(dot(h.rg-vec2(0.,.5),heightWeights)-z)-t*(ray.z+curvature*t);
                float radius=max(.0001,t*softness*(shallow ? .58 : .22));
                float occlusion=smoothstep(bias-radius*(shallow ? .72 : .3),bias+radius,dh)*h.b;
                blocked=max(blocked,occlusion);
                if(blocked>.995)break;
            }
            return 1.-blocked*shadowStrength;
        }
        void main(){
            if(farPass&&max(uv.x,uv.y)>1.)discard;
            vec2 q=uv*2.-1.,p=uv;
            vec3 N=vec3(0,0,1),T=vec3(1,0,0),B=vec3(0,1,0);
            vec3 position=vec3(q,0.);
            vec2 metric=vec2(min(1.,aspect),min(1.,1./aspect));
            if(channel==0){
                if(model==1 || model==2){
                    vec2 s=q/(model==1?vec2(.84):vec2(.69,.84));
                    if(model==1 && dot(s,s)>1. || model==2 && max(abs(s.x),abs(s.y))>1.){
                        frag=vec4(0.);return;
                    }
                    float z=sqrt(max(0.,1.-s.x*s.x-(model==1?s.y*s.y:0.)));
                    N=vec3(s.x,model==1?s.y:0.,z);
                    position.z=z*.46;
                    mat3 rot=rotation(vec2(orbit.x,model==1?orbit.y:0.));
                    vec3 n=rot*N;
                    float u=atan(n.x,n.z)/(2.*PI)+.5;
                    float v=model==1?asin(clamp(n.y,-1.,1.))/PI+.5:s.y*.5+.5+orbit.y*.15;
                    p=vec2(u*2.,v)*tiles;
                    T=transpose(rot)*unit(vec3(n.z,0.,-n.x));
                    B=cross(N,T);
                }else if(model==3){
                    p=uv*tiles+orbit*.15;
                }else if(isMesh){
                    position=surface;
                }else{
                    position.xy*=metric;
                    position.z=relief(p,1.)*.32;
                }
            }
            vec4 src=texture(original,p);
            if(channel==8){frag=src;return;}
            if(channel==9){frag=vec4(vec3(textureLod(elevationMap,p,0.).a),1.);return;}
            vec3 albedo=hasBase?texture(base,p).rgb:src.rgb;
            vec3 local=normalAt(p);
            float h=relief(p,0.);
            vec3 dat=properties(p,h);
            bool wall=isMesh&&dot(side.xy,side.xy)>.1;
            if(wall){
                // The exposed side of a cutout is lit by its own geometric normal.
                local=unit(vec3(side.xy,.12));
                albedo*=mix(.78,.44,side.z);
                dat.r*=mix(.85,.45,side.z);
                dat.g=max(dat.g,.44);
                src.a=1.;
            }
            if(isMesh&&farZ>=0.){
                vec3 farColor=distantColor(p).rgb;
                if(farPass){
                    albedo=farColor;
                    local=vec3(0.,0.,1.);
                    dat=vec3(1.,clamp(rough+.42,.12,1.),max(0.,metal-.5));
                    src.a=1.;
                }else if(h<farZ+.062){
                    discard;
                }
            }
            if(channel>0){
                vec3 c=channel==1?albedo:channel==2?local*.5+.5:channel==3?vec3(h):
                    channel==4?vec3(dat.r):channel==5?vec3(dat.g):channel==6?vec3(dat.b):dat;
                frag=vec4(c,channel==1?src.a:1.);
                return;
            }
            mat3 frame=mat3(T,B,N);
            N=unit(frame*local);
            if(isMesh)N=rotation(vec2(orbit.x,-orbit.y))*N;
            vec3 V=vec3(0.,0.,1.);
            vec3 lpos=vec3(lightXY*(model==0?metric:vec2(1.)),elevation+.48);
            vec3 dist=lamp==1?lpos:lpos-position;
            vec3 L=unit(dist),H=unit(V+L);
            float attenuation=lamp==1?1.:2.65/(.55+dot(dist,dist));
            if(lamp==2)attenuation*=smoothstep(.82,.98,dot(L,unit(vec3(lpos.xy*.28,lpos.z))));
            float nv=max(.001,dot(N,V)),nl=max(.0,dot(N,L)),nh=max(.0,dot(N,H));
            float r=clamp(dat.g,.08,1.),a=r*r,k=(r+1.)*(r+1.)*.125;
            float f=(nh*nh*(a*a-1.)+1.);
            float D=a*a/max(1e-8,PI*f*f);
            float G=visibility(nv,k)*visibility(nl,k);
            vec3 pigment=linearRGB(albedo);
            vec3 f0=mix(vec3(.04),pigment,dat.b);
            vec3 F=f0+(1.-f0)*pow(max(0.,1.-dot(H,V)),5.);
            vec3 diffuse=(1.-F)*(1.-dat.b)*pigment/PI;
            vec3 specular=D*G*F/max(4.*nv*nl,.0001);
            vec3 direct=(diffuse+specular)*nl*linearRGB(color)*power*attenuation;
            if(!wall&&nl>.001&&attenuation>.001)
                direct*=castShadow(p,isMesh?L:transpose(frame)*L,length(dist),metric);
            vec3 env=(pigment*(1.-dat.b)*(.87+.13*N.y)+sky(reflect(-V,N),r)*f0)*ambient*dat.r;
            vec3 hdr=max(vec3(0.),env+direct);
            // Shoulder for bright highlights, linear midtones.
            vec3 mapped=min(hdr,vec3(.68))+.32*(1.-exp(-max(hdr-.68,vec3(0.))/.32));
            frag=vec4(srgb(mapped),src.a);
        }`);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
        gl.useProgram(program);
        this.u = {};
        for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
            const name=gl.getActiveUniform(program,i).name;
            this.u[name]=gl.getUniformLocation(program,name);
        }
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
        this.textures=['original','base','normal','depth','orm','backdrop','elevationMap'].map((key,i)=>{
            const tex=gl.createTexture();
            gl.activeTexture(gl.TEXTURE0+i);
            gl.bindTexture(gl.TEXTURE_2D,tex);
            gl.uniform1i(this.u[key],i);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
            return {key,tex};
        });
        this.mesh=gl.createVertexArray();
        this.vertex=gl.createBuffer();
        this.index=gl.createBuffer();
        gl.bindVertexArray(this.mesh);
        gl.bindBuffer(gl.ARRAY_BUFFER,this.vertex);
        gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
        gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.index);
        this.walls=gl.createVertexArray();
        this.wallBuffer=gl.createBuffer();
        gl.bindVertexArray(this.walls);
        gl.bindBuffer(gl.ARRAY_BUFFER,this.wallBuffer);
        for(const [slot,size,offset] of [[0,3,0],[1,2,12],[2,3,20]]){
            gl.enableVertexAttribArray(slot);
            gl.vertexAttribPointer(slot,size,gl.FLOAT,false,32,offset);
        }
        gl.bindVertexArray(null);
    }
    upload(maps) {
        const {gl,u}=this;
        this.textures.forEach(({key,tex},i)=>{
            gl.activeTexture(gl.TEXTURE0+i);
            gl.bindTexture(gl.TEXTURE_2D,tex);
            if(maps[key]) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,maps[key]);
            else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
            gl.generateMipmap(gl.TEXTURE_2D);
            if(i&&i<5) gl.uniform1i(u['has'+key[0].toUpperCase()+key.slice(1)],!!maps[key]);
        });
        this.w=maps.original.width;
        this.h=maps.original.height;
        gl.uniform3fv(u.ormMask,maps.mask||[1,1,1]);
        this.maps=maps;
        this.rebuild=true;
        gl.uniform2f(u.texel,1/this.w,1/this.h);
        gl.uniform1f(u.aspect,this.w/this.h);
        if(gl.getError()!==gl.NO_ERROR)throw Error('显存不足，请使用较小的图像');
    }
    buildRelief(flipY,detectHoles,shallow) {
        // A regular grid with two independent constraints: absolute depth and
        // local slopes measured from the normal map. Never smooth across a step.
        const {gl,maps}=this;
        const scale=Math.min(1,(window.Capacitor?.isNativePlatform?.()?240:384)/Math.max(this.w,this.h));
        const w=Math.max(3,Math.round(this.w*scale)),h=Math.max(3,Math.round(this.h*scale)),length=w*h;
        this.gridW=w;this.gridH=h;
        const sample=source=>{
            const c=document.createElement('canvas');
            c.width=w;c.height=h;
            const ctx=c.getContext('2d',{willReadFrequently:true});
            ctx.imageSmoothingEnabled=true;
            ctx.imageSmoothingQuality='high';
            ctx.drawImage(source,0,0,w,h);
            return ctx.getImageData(0,0,w,h).data;
        };
        const input=sample(maps.depth||maps.base||maps.original),normals=maps.normal&&sample(maps.normal);
        const original=sample(maps.original);
        const cover=pbrSurfaceMask(w,h,original,detectHoles&&maps.base?sample(maps.base):original,
            maps.depth?input:null,normals,detectHoles);
        const cut=cover.some(v=>v<.5);
        const field=()=>new Float32Array(length);
        const target=field(),gx=field(),gy=field(),right=field(),down=field();
        const step=2/(.52*Math.min(w,h));
        const slope=v=>Math.max(-1.65,Math.min(1.65,v))*step;
        for(let i=0;i<length;i++){
            const j=4*i;
            // A luminance-only prior has little geometric confidence. Limit its range.
            target[i]=maps.depth?input[j]/255:
                .26+.38*(.25*input[j]+.58*input[j+1]+.17*input[j+2])/255;
            if(normals){
                const z=Math.max(32,normals[j+2]-128);
                gx[i]=slope((128-normals[j])/z);
                gy[i]=slope((normals[j+1]-128)/z)*(flipY?-1:1);
            }
        }
        const stillLife=shallow&&maps.preset!=='relief';
        const occluders=shallow?pbrReliefHeights(target,cover,w,h,stillLife):null;
        if(!shallow&&!maps.depth){
            const tmp=field();
            for(let n=0;n<10;n++){
                for(let y=0;y<h;y++)for(let x=0;x<w;x++){
                    const i=y*w+x;
                    tmp[i]=.25*(target[x?i-1:i]+target[x<w-1?i+1:i]+target[y?i-w:i]+target[y<h-1?i+w:i]);
                }
                target.set(tmp);
            }
        }
        // Split a distant backdrop only if a coherent depth layer is supported
        // by most border samples. Otherwise retain a continuous relief surface.
        this.farZ=-1;
        // A shallow surface has no distant plane. Preserve all its material
        // channels even at heights which happen to match the border.
        if(maps.depth&&!shallow&&!cut){
            const border=[];
            for(let x=0;x<w;x++)border.push(target[x],target[length-w+x]);
            for(let y=0;y<h;y++)border.push(target[y*w],target[y*w+w-1]);
            border.sort((a,b)=>a-b);
            const floor=border[border.length>>1];
            // Reject a false background when the border cuts through the middle
            // of the height field, e.g. a dark glossy object on a light surface.
            let behind=0;
            for(const v of target)if(v<floor-.045)behind++;
            if(floor<.6&&behind<length*.01&&border.filter(v=>Math.abs(v-floor)<.04).length>border.length*.7){
                const colors=sample(maps.base||maps.original);
                const farPixels=new Uint8Array(4*length),mask=new Uint8Array(length);
                let valid=0,front=0;
                for(let i=0;i<length;i++){
                    const j=i*4;
                    if(target[i]>floor+.062){mask[i]=1;front++;continue}
                    if(target[i]>floor+.024||colors[j+3]<245)continue;
                    if(i>=2*w&&i<length-2*w&&Math.max(target[i-2*w],target[i+2*w],target[i-2],target[i+2])>floor+.062)continue;
                    const dest=((h-1-Math.floor(i/w))*w+i%w)*4;
                    farPixels[dest]=colors[j];farPixels[dest+1]=colors[j+1];
                    farPixels[dest+2]=colors[j+2];farPixels[dest+3]=255;valid++;
                }
                if(valid>length*.12&&front>length*.04){
                    this.farZ=floor;
                    gl.activeTexture(gl.TEXTURE5);
                    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
                    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,farPixels);
                    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
                    gl.generateMipmap(gl.TEXTURE_2D);
                    // Extend depth beneath the antialiased contour. Do not pull
                    // the edge all the way down to the distant plane.
                    for(let n=0;n<3;n++){
                        const old=mask.slice();
                        for(let i=w+1;i<length-w-1;i++)if(!old[i]){
                            let t=0,k=0;
                            for(const j of [i-1,i+1,i-w,i+w])if(old[j]){t+=target[j];k++}
                            if(k){mask[i]=1;target[i]=t/k}
                        }
                    }
                    // Small depth islands (badges, eyes) need a continuous
                    // connection to their supporting surface.
                    let tmp=field();
                    for(let n=0;n<36;n++){
                        for(let i=w;i<length-w;i++)if(mask[i]){
                            const l=mask[i-1],r=mask[i+1],t=mask[i-w],b=mask[i+w];
                            tmp[i]=(2*target[i]+l*target[i-1]+r*target[i+1]+t*target[i-w]+b*target[i+w])/(2+l+r+t+b);
                        }
                        for(let i=w;i<length-w;i++)if(mask[i])target[i]=tmp[i];
                    }
                }
            }
        }
        const jump=.125;
        const weight=(a,b)=>Math.abs(a-b)>jump?0:1/(1+Math.pow((a-b)/.07,2));
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
            const i=y*w+x;
            if(cover[i]<.5)continue;
            if(x<w-1&&cover[i+1]>=.5)right[i]=weight(target[i],target[i+1]);
            if(y<h-1&&cover[i+w]>=.5)down[i]=weight(target[i],target[i+w]);
        }
        let z=target.slice(),next=field();
        const reconstruct=stillLife&&normals;
        const anchor=reconstruct ? .045 : maps.depth ? .36 : .095;
        for(let n=0;n<(reconstruct?32:normals?18:4);n++){
            for(let i=0;i<length;i++){
                let v=target[i]*anchor,k=anchor;
                const add=(j,weight,gradient)=>{v+=(z[j]+gradient)*weight;k+=weight};
                if(right[i])add(i+1,right[i],-(gx[i]+gx[i+1])*.5);
                if(i&&right[i-1])add(i-1,right[i-1],(gx[i]+gx[i-1])*.5);
                if(down[i])add(i+w,down[i],-(gy[i]+gy[i+w])*.5);
                if(i>=w&&down[i-w])add(i-w,down[i-w],(gy[i]+gy[i-w])*.5);
                next[i]=Math.min(1,Math.max(0,v/k));
            }
            [next,z]=[z,next];
        }
        // The slope cap changes the viewing mesh, not the caster's microrelief.
        const integrated=shallow&&normals?z.slice():z;
        if(shallow)pbrBoundRelief(z,cover,w,h);
        // A fixed linear visualization of the actual mesh, separate from
        // the input Z texture and the higher-frequency shadow casters.
        const range=pbrReliefRange(stillLife);
        const elevation=new Uint8Array(length*4);
        for(let i=0;i<length;i++){
            const j=4*i,dst=4*((h-1-Math.floor(i/w))*w+i%w);
            const raw=maps.depth?input[j]/255:.26+.38*(.25*input[j]+.58*input[j+1]+.17*input[j+2])/255;
            const isFar=this.farZ>=0&&raw<this.farZ+.062;
            const height=occluders?.[i]??z[i];
            const detail=normals?(integrated[i]-target[i])*3.5:(raw-(occluders?.[i]??target[i]))*1.5;
            // Premultiply height by coverage so the mip levels average only
            // the solid material around a hole, regardless of background colour.
            const weight=shallow?cover[i]:1;
            elevation[dst]=Math.round(255*weight*(isFar?this.farZ:height));
            elevation[dst+1]=isFar?128:Math.round(255*weight*Math.max(0,Math.min(1,.5+detail)));
            elevation[dst+2]=Math.round(255*cover[i]);
            elevation[dst+3]=shallow?Math.round(255*cover[i]*Math.max(0,Math.min(1,.5+(z[i]-.46)/range))):255;
        }
        gl.activeTexture(gl.TEXTURE6);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,elevation);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
        gl.generateMipmap(gl.TEXTURE_2D);
        // Use separate UVs along occlusion walls. Only the far side supplies
        // their color, so the foreground cannot be drawn twice during a drag.
        const vertex=new Float32Array(length*5),edges=[],walls=[],indices=new Uint32Array((w-1)*(h-1)*(cut?12:6));
        let count=0;
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
            const i=y*w+x,u=x/(w-1),v=1-y/(h-1);
            vertex[i*5]=u;vertex[i*5+1]=v;vertex[i*5+2]=z[i];
            vertex[i*5+3]=u;vertex[i*5+4]=v;
        }
        // Clip intersecting triangles along the coverage contour. Extrude
        // only that contour, leaving the opening clear down to the back.
        const boundary=(inside,outside)=>{
            const t=(cover[inside]-.5)/(cover[inside]-cover[outside]);
            const u=vertex[5*inside],v=vertex[5*inside+1];
            const x=u+(vertex[5*outside]-u)*t,y=v+(vertex[5*outside+1]-v)*t;
            const idx=length+edges.length/5;
            edges.push(x,y,z[inside],u,v);
            return {x,y,u,v,z:z[inside],idx};
        };
        const rim=(p,q)=>{
            const dx=(q.x-p.x)*this.w,dy=(q.y-p.y)*this.h;
            const len=Math.hypot(dx,dy);
            if(len<.001)return;
            const nx=dy/len,ny=-dx/len;
            // Move the material sample slightly inwards to avoid a white fringe.
            for(const [v,back] of [[p,0],[q,0],[p,1],[q,0],[q,1],[p,1]]){
                const base=shallow ? .365 : Math.max(0,v.z-.045);
                const ax=Math.round(v.x*(w-1)),ay=Math.round((1-v.y)*(h-1));
                const i=ay*w+ax;
                let sx=nx,sy=ny;
                if(ax>1&&ax<w-2&&ay>1&&ay<h-2){
                    const dx=cover[i-1]-cover[i+1]+cover[i-2]-cover[i+2];
                    const dy=cover[i+w]-cover[i-w]+cover[i+2*w]-cover[i-2*w];
                    const l=Math.hypot(dx,dy);
                    if(l>.1){sx=dx/l;sy=dy/l}
                }
                walls.push(v.x,v.y,back?base:v.z,v.u-sx/(w-1),v.v-sy/(h-1),sx,sy,back);
            }
        };
        const clipped=(a,b,c)=>{
            // a has the lone sign. Preserve the winding of the original face.
            if(cover[a]>=.5){
                const p=boundary(a,b),q=boundary(a,c);
                indices[count++]=a;indices[count++]=p.idx;indices[count++]=q.idx;
                rim(p,q);
            }else{
                const p=boundary(b,a),q=boundary(c,a);
                indices[count++]=b;indices[count++]=c;indices[count++]=q.idx;
                indices[count++]=b;indices[count++]=q.idx;indices[count++]=p.idx;
                rim(q,p);
            }
        };
        const triangle=(a,b,c)=>{
            if(cut){
                const A=cover[a]>=.5,B=cover[b]>=.5,C=cover[c]>=.5;
                if(!A&&!B&&!C)return;
                if(A!==B||B!==C){
                    if(B===C)clipped(a,b,c);
                    else if(A===C)clipped(b,c,a);
                    else clipped(c,a,b);
                    return;
                }
            }
            if(this.farZ>=0&&Math.min(target[a],target[b],target[c])<=this.farZ+.062)return;
            const lo=Math.min(z[a],z[b],z[c]),hi=Math.max(z[a],z[b],z[c]);
            if(hi-lo<=jump){indices[count++]=a;indices[count++]=b;indices[count++]=c;return}
            const far=z[a]===lo?a:z[b]===lo?b:c,near=z[a]===hi?a:z[b]===hi?b:c;
            const dx=far%w-near%w,dy=Math.floor(far/w)-Math.floor(near/w);
            let sample=far;
            for(let n=1;n<=3;n++){
                const x=far%w+n*dx,y=Math.floor(far/w)+n*dy;
                if(x<0||x>=w||y<0||y>=h||Math.abs(z[y*w+x]-lo)>jump)break;
                sample=y*w+x;
            }
            for(const i of [a,b,c]){
                indices[count++]=length+edges.length/5;
                edges.push(vertex[5*i],vertex[5*i+1],z[i],vertex[5*sample],vertex[5*sample+1]);
            }
        };
        for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){
            const a=y*w+x,b=a+w;
            if(Math.abs(z[a]-z[b+1])<Math.abs(z[a+1]-z[b])){
                triangle(a,b,b+1);triangle(a,b+1,a+1);
            }else{triangle(a,b,a+1);triangle(a+1,b,b+1)}
        }
        gl.bindVertexArray(this.mesh);
        gl.bindBuffer(gl.ARRAY_BUFFER,this.vertex);
        gl.bufferData(gl.ARRAY_BUFFER,vertex.byteLength+edges.length*4,gl.STATIC_DRAW);
        gl.bufferSubData(gl.ARRAY_BUFFER,0,vertex);
        if(edges.length)gl.bufferSubData(gl.ARRAY_BUFFER,vertex.byteLength,new Float32Array(edges));
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER,this.wallBuffer);
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(walls),gl.STATIC_DRAW);
        this.wallCount=walls.length/8;
        gl.bindVertexArray(null);
        this.count=count;
        this.lastY=flipY;
        this.lastCut=detectHoles;
        this.lastShallow=shallow;
        this.rebuild=false;
    }
    draw(s,channel,width,height) {
        const {gl,u,canvas}=this;
        if(gl.isContextLost())throw Error('图形上下文已中断，请重新打开打光台');
        if(canvas.width!==width)canvas.width=width;
        if(canvas.height!==height)canvas.height=height;
        gl.viewport(0,0,width,height);
        gl.uniform1i(u.channel,channel);
        const wrap=s.model===0||channel?gl.CLAMP_TO_EDGE:gl.REPEAT;
        this.textures.forEach((_,i)=>{
            gl.activeTexture(gl.TEXTURE0+i);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
        });
        for(const k of ['model','lamp','flipY'])gl.uniform1i(u[k],s[k]);
        for(const k of ['power','ambient','elevation','rough','metal','bump','tiles'])gl.uniform1f(u[k],s[k]);
        gl.uniform2fv(u.lightXY,s.light);
        gl.uniform2fv(u.orbit,s.orbit);
        gl.uniform3fv(u.color,s.color.slice(1).match(/../g).map(x=>parseInt(x,16)/255));
        const useMesh=channel===0&&s.model===0;
        const surface=useMesh||channel===9;
        const shallow=surface&&(s.shallow??MirraMaterialRenderer.smoothByDefault(this.maps.preset));
        const detectHoles=surface&&(s.cutouts??(this.maps.preset==='relief'));
        if((channel===0||channel===9)&&(this.rebuild||this.lastY!==s.flipY||this.lastCut!==detectHoles||this.lastShallow!==shallow)){
            this.buildRelief(s.flipY,detectHoles,shallow);
        }
        gl.uniform1i(u.shallow,shallow);
        gl.uniform1f(u.shadowStrength,s.shadows?s.shadowStrength:0);
        gl.uniform1f(u.softness,s.softness);
        gl.uniform1i(u.isMesh,useMesh);
        gl.uniform1i(u.farPass,false);
        if(useMesh){
            gl.uniform1f(u.depthScale,s.depthScale);
            gl.uniform1f(u.farZ,this.farZ);
            gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
            if(this.farZ>=0){
                gl.uniform1i(u.farPass,true);
                gl.drawArrays(gl.TRIANGLES,0,3);
                gl.uniform1i(u.farPass,false);
            }
            gl.enable(gl.DEPTH_TEST);
            gl.bindVertexArray(this.mesh);
            gl.drawElements(gl.TRIANGLES,this.count,gl.UNSIGNED_INT,0);
            if(this.wallCount&&s.depthScale>0){
                gl.bindVertexArray(this.walls);
                gl.drawArrays(gl.TRIANGLES,0,this.wallCount);
            }
            gl.disable(gl.DEPTH_TEST);
            gl.bindVertexArray(null);
        }else gl.drawArrays(gl.TRIANGLES,0,3);
    }
    dispose(){
        const {gl}=this;
        this.textures.forEach(({tex})=>gl.deleteTexture(tex));
        gl.deleteVertexArray(this.mesh);
        gl.deleteVertexArray(this.walls);
        gl.deleteBuffer(this.wallBuffer);
        gl.deleteBuffer(this.index);
        gl.deleteBuffer(this.vertex);
        gl.deleteProgram(this.program);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
};
