/* Illustrative microbial community with no measured abundances. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const canvas = get('field');
  const stage = get('stage');
  const controls = get('controls');
  const options = Array.from(controls.querySelectorAll('input[type="radio"]'));
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false });
  const fallback = () => {
    controls.hidden = true;
    stage.style.cursor = 'auto';
    stage.style.touchAction = 'auto';
    canvas.hidden = true;
    get('still').hidden = false;
  };
  if (!gl) return fallback();

  const { cos, sin, sqrt, PI, pow, exp, min, max } = Math;
  const tau = 2 * PI;
  const clamp = (v, a, b) => min(b, max(a, v));
  const small = matchMedia('(max-width: 760px), (max-height: 500px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stride = 8;  // position, surface normal, luminosity, colour
  const count = small.matches ? 62000 : 184000;
  let seed;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const symmetric = () => 2 * random() - 1;
  const soft = () => symmetric() + symmetric() + symmetric();
  const point = (x, y, z, nx, ny, nz, light, tint) => {
    data[index++] = x; data[index++] = y; data[index++] = z;
    data[index++] = nx; data[index++] = ny; data[index++] = nz;
    data[index++] = light; data[index++] = tint;
  };
  let data, index;

  // The annulus is an artistic arrangement, not a cell or a measured spatial map.
  function community(placement = false) {
    const u = random() * tau;
    const v = random() * tau;
    const a = u + .33;
    const c = cos(u), s = sin(u);
    const path = .68 + .078 * sin(3*a) - .034 * sin(2*a);
    const wave = 2.3*sin(3*u + v) + 3.4*sin(2*v - 3*u) + sin(6*v + u);
    const ridges = 15*v - 24*u + wave;
    const ripple = sin(ridges + 1.1*sin(4*u));
    const fibres = pow(.5 + .5*sin(65*v - 85*u + 4*wave), 5);
    const lobe = .312 + .081*cos(3*a - .8) + .056*sin(u + .3);
    const swell = .030 * cos(3*v - 5*u) + .017 * sin(5*v + 7*u) + .01*ripple;
    const haze = random() < .14;
    const thickness = haze ? .048*soft() : .006*soft();
    const r = lobe + swell + thickness;
    const x = (path + r*cos(v))*c;
    const y = (path + r*cos(v))*s;
    const z = .285*sin(2*a - .1) + .105*sin(3*a + 1) + r*sin(v);
    if (placement) return { x:x-.085, y:y+.045, z, angle:u+PI/2 };
    // Local slope of the centreline, for directional shading along the folds.
    const slope = (.57*cos(2*a - .1) + .315*cos(3*a + 1)) / path;
    const twist = .16*sin(3*v - 5*u) + .10*cos(5*v + 7*u);
    const nz = sin(v + twist);
    const nx = c*cos(v + twist) + s*nz*slope;
    const ny = s*cos(v + twist) - c*nz*slope;
    const light = (haze ? .47 : .68 + .43*fibres + .22*ripple) * (.93+.24*sin(4*u-4*v));
    const tint = .32 + .315*sin(2*u - v + .8) + .12*sin(3*v - 5*u);
    point(x-.085,y+.045,z, nx,ny,nz, light,tint);
  }

  // Distribute distinct rods, pairs and small clusters throughout the same volume.
  function mixedCells() {
    const groups = [];
    seed = 43091;
    for (let attempt = 0; attempt < 600 && groups.length < 40; attempt++) {
      const site = community(true);
      const r = .033 + .033*random();
      const rod = groups.length % 2 === 0;
      const extent = r * 2.5;
      if (groups.some(g => Math.hypot(site.x-g.x, site.y-g.y, site.z-g.z) < extent+g.extent)) continue;
      const angle = site.angle + symmetric()*.97;
      const tilt = symmetric()*.69;
      const length = rod ? r*(2.5+1.7*random()) : 0;
      const size = rod ? 1 : 2+Math.floor(4*random());
      groups.push({...site, r, extent, length, size, c:cos(angle), s:sin(angle), ct:cos(tilt), st:sin(tilt)});
    }
    const layout = [[0,0,0],[2.03,0,0],[1.08,1.76,.1],[-.66,1.03,1.66],[.71,-1.18,1.53]];
    const end = Math.floor(.89*count);
    const budget = (end-index/stride) / groups.reduce((sum,g)=>sum+g.r*g.r*(g.length ? 3 : g.size),0);
    for (const g of groups) {
      const {x,y,z,r,length,c,s,ct,st,size} = g;
      const points = Math.ceil(budget*r*r*(length ? 3 : size));
      for (let j=0; j<points && index<end*stride; j++) {
        const h = symmetric(), a = random()*tau;
        const cap = !length || random() < 2*r/(length+2*r);
        const nx = cap ? h : 0, radial = sqrt(1-nx*nx);
        const ny = radial*cos(a), nz = radial*sin(a);
        const [ox,oy,oz] = layout[j%size];
        const b = r*(1+.019*soft());
        const dx = b*nx + (length ? (cap ? Math.sign(h) : h)*length/2 : (ox-1)*r);
        const dy = b*ny + r*oy, dz = b*nz + r*oz;
        const tx = dx*ct-dz*st, tn = nx*ct-nz*st;
        point(x+c*tx-s*dy, y+s*tx+c*dy, z+st*dx+ct*dz,
          c*tn-s*ny, s*tn+c*ny, st*nx+ct*nz, 1.05+.48*random(), length ? .09 : .69);
      }
    }
  }

  function colony(which) {
    const a = random()*tau;
    const rad = .78 + random()*.60;
    const x = cos(a)*rad, y = sin(a)*rad, z = symmetric()*.68;
    const r = .01 + .039*pow(random(), 2);
    const d = random()*tau, phi = tau*random();
    const length = which === 2 || (which === 0 && random() < .48) ? 0 : .6 + random()*1.65;
    const cells = length ? 1 : 1 + Math.floor(4*random());
    const tint = random() < .6 ? 1.06 : .13;
    const n = 14 + Math.floor(100000*r*r*(length ? 1.7 : 1));
    for (let j=0; j<n && index<data.length; j++) {
      const u = tau*random(), v = symmetric(), rr = sqrt(1-v*v);
      const f = (length ? symmetric()*length : (Math.floor(random()*cells)-cells/2)*2.1);
      const nx = cos(u)*rr, ny = sin(u)*rr;
      point(x+r*(nx+cos(d)*f), y+r*(ny+sin(d)*f), z+r*(v+sin(phi)*f*.43),
        nx,ny,v, .62+random()*.8, tint);
    }
  }

  const rods = [
    // x, y, z, length of shaft, radius, orientation, camera pitch
    [-.05,.03,.19, 1.02,.301,.61,.32],
    [.45,-.48,-.04, .74,.188,.92,-.39],
    [-.39,.56,-.29, .62,.168,.18,.3]
  ];
  function bacillus() {
    const t = random();
    const [x,y,z,len,r,dir,tilt] = rods[t < .64 ? 0 : t < .84 ? 1 : 2];
    const c = cos(dir), s = sin(dir), ct = cos(tilt), st = sin(tilt);
    const u = symmetric(), v = tau*random();
    let dx, dy, dz, nx, ny, nz, light, tint;
    if (random() < .105) {
      // Finespun, curved filaments extend from one pole.
      const k = Math.floor(random()*13);
      const phase = k*2.4;
      const p = random();
      const lenTail = .45 + .36*sin(phase+1);
      dx = -len/2 - r*.83 - lenTail*p;
      dy = r*cos(phase)*.54 + (.06+.045*sin(phase))*sin(p*8+phase)*p + .18*p*p*sin(phase) + soft()*.002;
      dz = r*sin(phase)*.54 + .10*p*cos(phase+p*7) + soft()*.002;
      nx = 0; ny = cos(v); nz = sin(v);
      light = .79 - p*.55; tint = .65;
    } else {
      const cap = random() < (2*r)/(2*r+len);
      nx = cap ? u : 0;
      ny = sqrt(1-nx*nx)*cos(v);
      nz = sqrt(1-nx*nx)*sin(v);
      const concentric = .5+.5*cos(32*(cap ? Math.sign(u) : u) + 2*sin(v*3+u*4));
      const radius = r*(1 + .021*concentric + .017*sin(4*v+6*u) + .022*soft() + (random()<.06 ? .21*random():0));
      dx = (cap ? Math.sign(u) : u)*len*.5 + radius*nx;
      dy = radius*ny; dz = radius*nz;
      light = .54+.32*concentric+.24*sin(v*8+u*4);
      tint = .38+.28*cos(v*2+u*3);
    }
    dy += .10*dx*dx;
    const h = dx*ct-dz*st, hn = nx*ct-nz*st;
    point(x+c*h-s*dy, y+s*h+c*dy, z+st*dx+ct*dz,
      c*hn-s*ny, s*hn+c*ny, st*nx+ct*nz, light,tint);
  }

  const cells = [
    [-.03,.03,.45,.32],[-.53,.26,.14,.298],[.28,.52,.32,.30],
    [.49,-.16,.19,.30],[-.36,-.43,.25,.269],[.15,-.57,.02,.25],
    [-.225,.68,.03,.22],[-.66,-.18,-.18,.237],[.7,.28,-.22,.236],
    [.07,.1,-.03,.33],[-.29,.24,-.39,.259],[.27,-.22,-.48,.295],
    [-.06,-.43,-.27,.22],[.246,.46,-.27,.28],[-.7,.64,-.25,.167],
    [.62,-.60,-.27,.194],[-.67,-.575,-.06,.166],[.60,.76,-.09,.137]
  ];
  function coccus() {
    const j = Math.floor(pow(random(), 1.29)*cells.length);
    const [x,y,z,r] = cells[j];
    const v = symmetric(), u = random()*tau;
    const nx = cos(u)*sqrt(1-v*v), ny = sin(u)*sqrt(1-v*v);
    const band = nx*cos(j*2.7) + ny*sin(j*2.7) + v*.33;
    const cleft = exp(-band*band*125);
    const noise = .023*cos(u*8+v*4)*sin(v*12) + .015*cos(17*u-8*v);
    const size = r*(1-.105*cleft+noise+.026*soft()+(random()<.09 ? .14*random() : 0));
    point(x+nx*size,y+ny*size,z+v*size, nx,ny,v,
          .79-.43*cleft+.23*sin(u*6+v*3),.32+.31*sin(j*5.3+v));
  }

  function shape(which) {
    index = 0;
    data = new Float32Array(count*stride);
    seed = 985429 + which*251;
    if (which === 0) {
      while (index < .58*data.length) community();
      mixedCells();
    } else {
      const make = which === 1 ? bacillus : coccus;
      while (index < .89*data.length) make();
    }
    while (index < .95*data.length) colony(which);
    while (index < data.length) {
      const a = tau*random(), h = symmetric(), r = .78 + pow(random(),2)*1.16;
      point(r*cos(a)*sqrt(1-h*h), r*sin(a)*sqrt(1-h*h), r*h,
        cos(a), sin(a), h, .15+pow(random(),3)*.85, random());
    }
    if (which !== 0) return data;
    // Incline the ring before interaction so drag directions stay screen-aligned.
    const c = cos(-.28), s = sin(-.28), ct = cos(-.54), st = sin(-.54);
    for (let i=0; i<data.length; i+=stride) {
      for (let j=i; j<=i+3; j+=3) {
        const x=data[j], y=data[j+1], z=data[j+2];
        const yr=ct*y-st*z;
        data[j]=c*x-s*yr;
        data[j+1]=s*x+c*yr;
        data[j+2]=st*y+ct*z;
      }
    }
    return data;
  }

  const vertex = `#version 300 es
    precision highp float;
    layout(location=0) in vec4 pos0;
    layout(location=1) in vec4 prop0;
    layout(location=2) in vec4 pos1;
    layout(location=3) in vec4 prop1;
    uniform vec2 scale, angles;
    uniform float clock, progress, dotScale, power, portrait, opening, dive;
    uniform sampler2D flow;
    out vec3 color;
    out float sparkle;
    mat2 rot(float a) {
      float s = sin(a), c = cos(a);
      return mat2(c,s,-s,c);
    }
    vec3 orient(vec3 p) {
      p.xz = rot(angles.x)*p.xz;
      p.yz = rot(angles.y)*p.yz;
      return p;
    }
    float hash(float a) {
      return fract(sin(a)*43758.5453123);
    }
    void main() {
      float id = float(gl_VertexID);
      float rand = hash(id*.117);
      float other = hash(id*.399+1.3);
      float w = smoothstep(0.,1.,clamp((progress - rand*.22)/.78,0.,1.));
      vec4 pos = mix(pos0,pos1,w);
      vec4 prop = mix(prop0,prop1,w);
      vec3 p = pos.xyz;
      float dust = step(.5, float(gl_VertexID >= ${Math.floor(count*.95)}));
      vec3 swirl = sin(3.1*p.yzx + clock*.52 + 1.2*sin(2.1*p.zxy - clock*.41));
      p += (.011+dust*.064)*swirl;
      p += opening*other*other*other*(swirl*.32 + .12*sin(id*vec3(.31,.22,.63)));
      p += sin(p.zxy*9. + p.yzx*2.3 + clock*.72)*.004;
      p += 1.65*w*(1.-w)*vec3(sin(id), cos(id*.13), sin(id*.71));
      p = orient(p);
      vec3 n = orient(normalize(vec3(pos.w,prop.xy)+vec3(.00001)));
      // Dolly along the current viewing axis. Nearer particles pass the
      // camera first, rather than scaling the whole drawing as one image.
      float camera = 4.7 * exp(-3. * pow(dive, 1.4)) - 1.3 * pow(dive, 4.);
      float depth = camera - p.z;
      if (depth < .16) {
        gl_Position = vec4(2., 2., 0., 1.);
        gl_PointSize = 1.;
        return;
      }
      float perspective = 4.7 / depth;
      vec2 at = p.xy*perspective;
      vec2 uv = at / 3.2 + .5;
      vec2 stir = texture(flow,clamp(uv,0.,1.)).xy*255./127.-128./127.;
      at += stir * (.42+rand*.51);
      at += length(stir)*.099*vec2(cos(id),sin(id));
      float light = max(0., dot(n, normalize(vec3(-.52,.76,.50))));
      float rim = pow(1.-abs(n.z),2.0);
      float front = smoothstep(-.44,.36,n.z);
      float shade = (.18+.82*front)*(.29+.94*light+.48*rim);
      shade *= .25 + 1.03*smoothstep(-.82,.84,p.z);
      float flicker = .96+.17*sin(clock*(.48+rand)+other*124.);
      float separation = mix(smoothstep(-1.55,-1.10,at.x), smoothstep(-1.36,-1.06,at.y), portrait);
      separation = mix(separation, 1., smoothstep(0.,.3,dive)) * smoothstep(.16,.62,depth);
      float intensity = prop.z*power*shade*flicker*(.58+.90*rand)*separation;
      float violet = clamp(prop.w + .34*pow(other,8.) + .14*(1.-light),0.,1.);
      vec3 ink = mix(vec3(.91,.95,1.),vec3(.51,.356,.96),violet);
      sparkle = pow(rand,26.);
      color = ink * intensity;
      gl_PointSize = max(1., dotScale * (.66+.75*other+.91*sparkle)*min(6.,perspective));
      gl_Position = vec4(at*scale, 0., 1.);
    }`;
  const fragment = `#version 300 es
    precision highp float;
    in vec3 color;
    in float sparkle;
    out vec4 result;
    void main() {
      vec2 p = gl_PointCoord*2.-1.;
      float r2 = dot(p,p);
      if (r2 > 1.) discard;
      float glow = (1.-r2)*(.76+.24*exp(-r2*4.));
      vec3 ink = color * glow*(1.+sparkle*.27);
      result = vec4(ink, max(ink.r, max(ink.g, ink.b)));
    }`;

  function programFor(vs, fs) {
    const program = gl.createProgram();
    for (const [kind, code] of [[gl.VERTEX_SHADER, vs],[gl.FRAGMENT_SHADER, fs]]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    return program;
  }

  // A small, local flow map. Advect the cursor impulse, project out divergence
  // and relax to rest. The original particle positions never change.
  function flowField() {
    const size = 88, area = size*size;
    const plane = () => new Float32Array(area);
    let vx = plane(), vy = plane(), nextX = plane(), nextY = plane();
    let p = plane(), nextP = plane();
    const div = plane();
    const bytes = new Uint8Array(2*area).fill(128);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,size,size,0,gl.RG,gl.UNSIGNED_BYTE,bytes);
    let life = 0;

    function push(x, y, dx, dy) {
      const a = size*(x/3.2+.5), b = size*(y/3.2+.5);
      const speed = max(.003,Math.hypot(dx,dy)), gain = min(3.8,.51/speed);
      const radius = 4 + min(3,speed*22);
      for (let j=max(1,Math.floor(b-17)); j<min(size-1,b+17); j++) {
        for (let i=max(1,Math.floor(a-17)); i<min(size-1,a+17); i++) {
          const u = (i-a)/radius, v = (j-b)/radius;
          const f = exp(-(u*u+v*v))*gain;
          vx[j*size+i] += f*(dx-.42*speed*v);
          vy[j*size+i] += f*(dy+.42*speed*u);
        }
      }
      life = 1.85;
    }
    function step(dt) {
      if (!life) return;
      const rate = min(2,dt*60), decay = exp(-dt*2.85);
      life = max(0,life-dt);
      for (let j=1; j<size-1; j++) for (let i=1; i<size-1; i++) {
        const k = j*size+i;
        const x = clamp(i-vx[k]*rate*3.6,0,size-1.01);
        const y = clamp(j-vy[k]*rate*3.6,0,size-1.01);
        const l = Math.floor(y)*size+Math.floor(x);
        const f=x%1, g=y%1;
        const a=(1-f)*(1-g), b=f*(1-g), c=(1-f)*g, d=f*g;
        nextX[k] = decay*(a*vx[l]+b*vx[l+1]+c*vx[l+size]+d*vx[l+size+1]);
        nextY[k] = decay*(a*vy[l]+b*vy[l+1]+c*vy[l+size]+d*vy[l+size+1]);
      }
      [vx,nextX] = [nextX,vx]; [vy,nextY] = [nextY,vy];
      p.fill(0);
      for (let k=size+1; k<area-size-1; k++)
        div[k] = .5*(vx[k+1]-vx[k-1]+vy[k+size]-vy[k-size]);
      for (let iteration=0; iteration<6; iteration++) {
        for (let k=size+1; k<area-size-1; k++)
          nextP[k] = .25*(p[k-1]+p[k+1]+p[k-size]+p[k+size]-div[k]);
        [p,nextP] = [nextP,p];
      }
      for (let k=size+1; k<area-size-1; k++) {
        vx[k] -= .5*(p[k+1]-p[k-1]);
        vy[k] -= .5*(p[k+size]-p[k-size]);
        bytes[2*k] = Math.round(128+127*clamp(vx[k],-1,1));
        bytes[2*k+1] = Math.round(128+127*clamp(vy[k],-1,1));
      }
      if (!life) { bytes.fill(128); vx.fill(0); vy.fill(0); }
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,size,size,gl.RG,gl.UNSIGNED_BYTE,bytes);
    }
    return { push,step };
  }

  function run() {
    const program = programFor(vertex,fragment);
    const uniform = id => gl.getUniformLocation(program,id);
    const opening = uniform('opening'), time = uniform('clock'), tilt = uniform('angles');
    const unit = uniform('scale'), dot = uniform('dotScale'), power = uniform('power');
    const phase = uniform('progress'), travel = uniform('dive');
    // Only generate and transfer a collection of points when first selected.
    const buffers = [];
    function bindShape(slot, which) {
      if (!buffers[which]) {
        buffers[which] = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[which]);
        gl.bufferData(gl.ARRAY_BUFFER, shape(which), gl.STATIC_DRAW);
        data = null;
      } else {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[which]);
      }
      for (let i=0; i<2; i++) {
        gl.enableVertexAttribArray(slot*2+i);
        gl.vertexAttribPointer(slot*2+i,4,gl.FLOAT,false,stride*4,i*16);
      }
    }
    let scene = Number(controls.querySelector('input:checked').value);
    bindShape(0,scene); bindShape(1,scene);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE);
    const flow = flowField();
    let cx, cy, radius;
    let paused = reduced.matches, frame = 0;
    let morph = 1, spin = 0, basePitch = 0;
    let settled = paused;
    let seconds = 0, last = 0, yaw = 0, pitch = 0, vx = 0, vy = 0;
    let drag = null, lastPoint = null, gazeX = 0, gazeY = 0, lookX = 0, lookY = 0;
    function resize() {
      const rect = stage.getBoundingClientRect();
      const { width:w, height:h } = canvas.getBoundingClientRect();
      const ratio = min(devicePixelRatio || 1, 2, sqrt(5800000/(w*h)));
      canvas.width = Math.round(w*ratio);
      canvas.height = Math.round(h*ratio);
      gl.uniform1f(uniform('portrait'), h > w ? 1 : 0);
      radius = min(rect.width,rect.height)*.391;
      cx = rect.x+rect.width/2; cy = rect.y+rect.height/2;
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(unit,2*radius/w,2*radius/h);
      const density = radius/sqrt(count);
      const diameter = clamp(2.0*density,.92,2.75);
      gl.uniform1f(dot,diameter*ratio);
      gl.uniform1f(power,1.10*pow(2*density/diameter,1.7));
      draw();
    }

    function draw() {
      const drift = sin(seconds*.29)*.072;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(tilt,spin+yaw+lookX+drift,basePitch+pitch+lookY+.045*sin(seconds*.38));
      if (seconds>1.55 || paused) settled=true;
      gl.uniform1f(opening,settled ? 0 : pow(1-seconds/1.55,2));
      gl.uniform1f(time,seconds);
      gl.uniform1f(phase,morph);
      gl.uniform1f(travel, typeof passage === 'undefined' ? 0 : passage.progress);
      gl.drawArrays(gl.POINTS,0,count);
    }

    function animate(now) {
      frame = 0;
      if (paused || document.hidden) return;
      const dt = last ? min((now-last)/1000,.05) : 1/60;
      last = now;
      seconds += dt;
      const smooth = 1-exp(-dt*4.2);
      lookX += (gazeX-lookX)*smooth;
      lookY += (gazeY-lookY)*smooth;
      if (!drag) {
        yaw += vx*dt; pitch = clamp(pitch+vy*dt,-1.3,1.3);
        vx *= exp(-dt*4.8); vy *= exp(-dt*4.8);
      }
      if (morph<1) {
        morph = min(1,morph+dt/.93);
        spin *= (1-smooth);
        basePitch *= (1-smooth);
      }
      flow.step(dt);
      draw();
      frame = requestAnimationFrame(animate);
    }
    function playback() {
      if (frame) cancelAnimationFrame(frame);
      frame = last = 0;
      if (!paused && !document.hidden) frame = requestAnimationFrame(animate);
      stage.style.touchAction = paused ? 'auto' : 'none';
      stage.style.cursor = paused ? 'auto' : '';
    }
    function selectScene() {
      const selected = options.find(option => option.checked);
      if (!selected || Number(selected.value) === scene || canvas.hidden) return;
      bindShape(0,scene);
      scene = Number(selected.value);
      bindShape(1,scene);
      morph = paused ? 1 : 0;
      spin = (spin+yaw)%tau;
      if (spin>PI) spin -= tau;
      if (spin<-PI) spin += tau;
      basePitch += pitch;
      yaw=pitch=vx=vy=0;
      if (paused) spin = basePitch = 0;
      draw();
    }
    controls.addEventListener('change', selectScene);
    window.addEventListener('pageshow', selectScene);
    window.addEventListener('keydown',e=>{
      // Focused radios handle arrow keys natively.
      if (stage.parentElement.inert || controls.hidden || controls.contains(e.target) || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
        e.preventDefault();
        const step = e.key==='ArrowLeft' ? -1 : 1;
        options[(scene + options.length + step) % options.length].click();
      }
    });
    stage.addEventListener('pointerdown', e=>{
      if (paused || e.button!==0 || !e.isPrimary) return;
      stage.setPointerCapture(e.pointerId);
      vx=vy=0;
      drag = lastPoint = {x:e.clientX,y:e.clientY,t:e.timeStamp};
    });
    stage.addEventListener('pointermove', e=>{
      if (paused || !e.isPrimary) return;
      const now = {x:e.clientX,y:e.clientY,t:e.timeStamp};
      const x=(now.x-cx)/radius, y=(cy-now.y)/radius;
      if (drag) {
        const dx=(now.x-drag.x)*1.25/radius, dy=(now.y-drag.y)*1.25/radius;
        const step=max(.009,(now.t-drag.t)/1000);
        yaw-=dx; pitch=clamp(pitch+dy,-1.3,1.3);
        vx=clamp(-dx/step,-2.4,2.4); vy=clamp(dy/step,-1.8,1.8);
        drag=now;
      }
      if (lastPoint && now.t-lastPoint.t<150) {
        const dx=(now.x-lastPoint.x)/radius, dy=(lastPoint.y-now.y)/radius;
        const times=min(8,Math.ceil(Math.hypot(dx,dy)/.09));
        const force=drag ? .42 : 1;
        for (let j=0;j<times;j++) flow.push(x-dx*j/times,y-dy*j/times,force*dx/times,force*dy/times);
      }
      lastPoint=now;
      gazeX=-x*.085; gazeY=-y*.065;
    });
    stage.addEventListener('lostpointercapture', e=>{
      if (drag && e.timeStamp-drag.t>80) vx=vy=0;
      drag=null; lastPoint=null;
    });
    stage.addEventListener('pointerleave',()=>{lastPoint=null; gazeX=gazeY=0;});
    reduced.addEventListener('change',()=>{
      paused = reduced.matches;
      if (paused && (morph<1 || !settled)) {
        morph=1;
        spin = basePitch = 0;
        draw();
      }
      playback();
    });
    document.addEventListener('visibilitychange',playback);
    canvas.addEventListener('webglcontextlost',()=>{
      paused = true;
      playback();
      fallback();
    });
    controls.hidden=false;
    resize();
    new ResizeObserver(resize).observe(stage);
    window.addEventListener('resize',resize);
    get('still').hidden=true;
    playback();
  }

  try { run(); } catch (e) {
    console.error('Particle renderer unavailable', e);
    fallback();
  }
})();
