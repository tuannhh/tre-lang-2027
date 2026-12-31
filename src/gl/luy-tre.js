// "Lũy tre ánh sáng": một tấm vẽ cố định sau toàn trang. Vài nghìn đốt tre tự xếp lại thành biểu tượng của phần đang đọc.
// Mỗi phần tử có data-dang="<số dáng>" là một trạm; data-sang là độ sáng (0..1); data-vitri = phai | giua | nen.
import * as THREE from 'three'
import { DANG, xep } from './dang-tre.js'
const { clamp, lerp, smoothstep: ss } = THREE.MathUtils, D = 10, FOV = 40, CAO = Math.tan(FOV * Math.PI / 360) * D, RONG_TX = 128
const VS = /* glsl */`
precision highp float; uniform highp sampler2D uD; uniform int uA,uB,uN; uniform mat4 mA,mB; uniform float t,uE,uPx,uChon,uSoC,sA,sB,uSong; uniform vec2 uXa;
varying vec2 vQ; varying float vS,vHo,vPx,vL,vY,vR,vLa;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
void lay(int f,int i,out vec3 p,out vec3 a,out float s,out float b){int k=i*2+f*uN*2;vec4 x=texelFetch(uD,ivec2(k%${RONG_TX * 2},k/${RONG_TX * 2}),0),y=texelFetch(uD,ivec2((k+1)%${RONG_TX * 2},(k+1)/${RONG_TX * 2}),0);p=x.xyz;s=x.w;a=y.xyz;b=y.w;
  if(f==4&&a.y==.5){float R=length(p.xz);float w=.5+.5*sin(R*2.1-t*1.7);float H=.06+1.5*w*w*exp(-R*.17)+(R<.4?1.7:0.);p.y=-1.5+H;a.y=H;s*=.35+.85*w;}
  if(b<0.){vec3 g=vec3(sin(t*1.15+p.x*.9+p.y*.6),sin(t*.9+p.z*.7+float(i))*.55,cos(t*.8+p.x))*length(a)*.13;p+=g;a+=g;}}   // lá đung đưa quanh cuống
void main(){int i=gl_InstanceID;float r=h(float(i)+.5),r2=h(float(i)+7.3);vec3 p,a,q,c;float s,b,s2,b2;lay(uA,i,p,a,s,b);lay(uB,i,q,c,s2,b2);
  float e=clamp(uE*1.7-r*.7,0.,1.);e=e*e*e*(e*(e*6.-15.)+10.);
  vec3 P=(mA*vec4(p,1.)).xyz,Q=(mB*vec4(q,1.)).xyz,X=(mA*vec4(a,0.)).xyz,Y=(mB*vec4(c,0.)).xyz; if(dot(X,Y)<0.)Y=-Y;
  float cong=sin(e*3.14159);vec3 lech=vec3(h(r*31.)-.5,h(r*57.)-.5,h(r*83.)-.5);
  vec3 O=mix(P,Q,e)+lech*cong*vec3(5.,3.4,4.);vec3 A=mix(X,Y,e)+lech.zxy*cong*.35;float bk=mix(abs(b)*length(mA[0].xyz),abs(b2)*length(mB[0].xyz),e);vLa=mix(step(b,0.),step(b2,0.),e);
  vHo=mix(step(s,0.),step(s2,0.),e);vS=mix(abs(s)*sA,abs(s2)*sB,e)*(1.-.35*cong);
  if(uChon>=0.&&uB==1){float k=floor(float(i)/float(uN)*5.);vS*=mix(1.,k==uChon?1.9:.42,uSoC*e);}
  vec3 u=O-A,v=O+A;float m=position.y*.5+.5;vec3 g=mix(u,v,m);float z=max(.05,-g.z);
  float px=bk/z*uPx;float nho=max(px,.62);vS*=mix(px/nho,1.,.45);float w=nho*z/uPx;float K=min(1.+min(5.,8./nho),6.);if(vLa>.5)K=1.;
  vec3 dir=normalize(A+vec3(1e-5));vec3 ben=normalize(cross(dir,normalize(g)));g+=ben*position.x*w*K+dir*position.y*w*.5*(1.-vLa);
  vQ=vec2(position.x*K,position.y);vPx=nho;vL=length(A)/w;vR=r2;vY=O.y+(position.y)*length(A);
  vS*=smoothstep(uXa.y,uXa.x,z)*smoothstep(.35,2.6,z);gl_Position=projectionMatrix*vec4(g,1.);if(vS<.004)gl_Position=vec4(2.,2.,2.,1.);}`
const FS = /* glsl */`
precision highp float; uniform float t,uMo,uSong; uniform vec3 uKhung; varying vec2 vQ; varying float vS,vHo,vPx,vL,vY,vR,vLa;
void main(){float u=abs(vQ.x),v=abs(vQ.y);float day=smoothstep(2.,7.,vPx);
  float mep=smoothstep(1.,1.-1.4/max(vPx,1.4),u);float ong=mix(1.,.10+.9*pow(clamp(u,0.,1.),4.),day);
  float mat=exp(-(1.-v)*max(4.,vL*.35))*day;                       // vòng sáng ở mắt tre
  float quang=exp(-max(u-1.,0.)*mix(1.15,.8,day))*(1.-mep)*mix(.30,.16,day);
  float chay=pow(max(0.,1.-abs(fract(vY*.09-t*(.05+.09*vR)+vR*7.)-.5)*2.),42.)*uSong;   // tín hiệu chạy dọc thân tre
  float I=(mep*(ong+mat*1.4)+quang)*vS*(1.+chay*3.5);float cuoi=smoothstep(1.,.985,v);
  if(vLa>.5){float q=vQ.y*.5+.5,rg=pow(q,.5)*pow(1.-q,.85)/.418,aa=1.3/max(vPx,1.3);   // lá: thon, rộng nhất gần cuống, có gân giữa và mép sáng
    float tr=smoothstep(rg+aa*.5,rg-aa,u),gan=smoothstep(aa*1.1+.03,0.,u)*(1.-q*.7),me=smoothstep(rg-aa*2.6-.12,rg-aa*.3,u)*tr;float nua=vQ.x>0.?1.:.66;
    I=vS*tr*(nua*(.26+.34*q)+gan*.75+me*.4*day);cuoi=1.;mep=tr*.75;}
  vec3 lam=mix(vec3(.07,.24,.95),vec3(.38,.66,1.),smoothstep(.05,.55,vS)),c=mix(lam,vec3(.86,.94,1.),smoothstep(.45,1.15,vS*(1.+chay))*mep);
  c=mix(c,vec3(1.,.69,.25),vHo);float ngoai=smoothstep(uKhung.x,uKhung.x+uKhung.z,gl_FragCoord.y)*(1.-smoothstep(uKhung.y-uKhung.z,uKhung.y,gl_FragCoord.y));   // chỉ sáng trong khung của trạm, không lấn sang đoạn đọc chữ
  gl_FragColor=vec4(c*I*cuoi*uMo*ngoai,0.);}`

export function moLuyTre(canvas, { nhe, tinh }) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false }); r.setClearColor(0, 0)
  const N = nhe ? 5200 : 9500, F = DANG.length, cao = Math.ceil(N * 2 * F / (RONG_TX * 2)), dl = new Float32Array(RONG_TX * 2 * cao * 4), xong = new Set()
  const tx = new THREE.DataTexture(dl, RONG_TX * 2, cao, THREE.RGBAFormat, THREE.FloatType); tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.generateMipmaps = false
  const nap = d => { if (xong.has(d)) return; xong.add(d); dl.set(xep(d, N), d * N * 8); tx.needsUpdate = true }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = N
  const U = { uD: { value: tx }, uA: { value: 0 }, uB: { value: 0 }, uN: { value: N }, mA: { value: new THREE.Matrix4() }, mB: { value: new THREE.Matrix4() }, t: { value: 0 }, uE: { value: 1 }, uPx: { value: 1 }, uMo: { value: 0 }, uKhung: { value: new THREE.Vector3() }, uChon: { value: -1 }, uSoC: { value: 0 }, sA: { value: 1 }, sB: { value: 1 }, uSong: { value: tinh ? 0 : 1 }, uXa: { value: new THREE.Vector2(9, 30) } }
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide })); m.frustumCulled = false
  const s = new THREE.Scene(); s.add(m); const c = new THREE.PerspectiveCamera(FOV, 1, .05, 80)
  let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, nhe ? 1.6 : 1.5), raf = 0, T = 0, mo = 0, huy = false, chonMuc = -1, soC = 0, dem = 0, tg = 0, sach = false, yCu = -1, vao = tinh ? 1 : 0
  const tram = [...document.querySelectorAll('[data-dang]')].map(e => ({ e, d: +e.dataset.dang, sang: +(e.dataset.sang ?? 1), vt: e.dataset.vitri ?? 'phai' })), chuot = { x: 0, y: 0, tx: 0, ty: 0 }; if (!tram.length) return { huy() { r.dispose() } }
  let A = tram[0], B = tram[0], E = 1, bay = 0
  const di = e => { if (e.pointerType === 'touch') return; chuot.tx = e.clientX / innerWidth * 2 - 1; chuot.ty = e.clientY / innerHeight * 2 - 1 }; addEventListener('pointermove', di, { passive: true })
  function dat() { W = innerWidth; H = canvas.clientHeight || innerHeight; r.setPixelRatio(dpr); r.setSize(W, H, false); c.aspect = W / H; c.updateProjectionMatrix(); U.uPx.value = H * dpr / 2 / Math.tan(FOV * Math.PI / 360); sach = false }
  const M = new THREE.Matrix4(), Eu = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3()
  /** Đặt dáng vào khung nhìn: máy tính để bên phải, điện thoại để nửa trên. */
  function bay_(x, ra) {
    const k = W / H, nw = CAO * k, doc = k < 1 || W <= 820, { d, vt } = x; let q = 1, px = 0, py = 0, pz = -D, rx = 0, ry = 0, rz = 0; const lac = Math.sin(T * .22), mx = chuot.x, my = chuot.y
    const hep = doc ? clamp(k * 1.05, .42, 1) : 1
    if (d === 0) { pz = -D + bay * 17; px = -mx * .25; py = my * .12 + .3; ry = mx * .02; return ra.compose(P.set(px, py, pz), Q.setFromEuler(Eu.set(0, ry, 0)), S.set(hep, 1, 1)) }
    else if (d === 7) return ra.compose(P.set(-mx * .2, doc ? .1 : -.1, -D + 1.5), Q.identity(), S.set(hep, 1, 1))
    else if (d === 1) { const b = doc ? nw / 7.1 : (W - Math.min(W * .1, 176)) / W * nw * 2 / 5 / 3.1; return ra.compose(P.set(0, doc ? CAO * .33 : CAO * .33, -D), Q.identity(), S.set(b, doc ? CAO * 1.14 / 8.6 : CAO * 1.28 / 8.6, b)) }
    else {
      const to = { 2: 3.75, 3: 4.1, 4: 6, 5: 4, 6: 4.1 }[d]; q = doc ? Math.min(nw * .94 / to * 1.06, CAO * .5 / to * 1.05) : Math.min(CAO * .84, nw * .46) / to; px = doc ? 0 : nw * .43; py = doc ? CAO * .42 : .05; if (d === 4 && !doc) px = nw * .5
      if (vt === 'giua') { px = 0; py = 0 }
      if (d === 2) { rx = -.34 + my * .08; ry = -.42 + mx * .14 + lac * .08; rz = lac * .05 } if (d === 3) { ry = -.3 + mx * .2 + lac * .16; rx = my * .1 } if (d === 4) { rx = .52 + my * .06; ry = T * .05 + mx * .1; if (!doc) q *= 1.12 } if (d === 5) { rx = .74 + my * .08; ry = -.36 + mx * .12 + lac * .07; q *= 1.02 } if (d === 6) { ry = T * .16 + mx * .2; rx = .2 + my * .1 }
    }
    return ra.compose(P.set(px, py, pz), Q.setFromEuler(Eu.set(rx, ry, rz)), S.set(q, q, q))
  }
  function doc_() {   // trạm nào đang ở giữa màn hình, độ sáng bao nhiêu
    let tot = null, sang = 0, tren = H, duoi = 0; for (const x of tram) { const b = x.e.getBoundingClientRect(), che = Math.min(b.bottom, H) - Math.max(b.top, 0); if (che <= 0) continue; if (x.sang > 0) { tren = Math.min(tren, b.top); duoi = Math.max(duoi, b.bottom) } const v = che / Math.min(H, b.height); const f = ss(v, .06, .62) * x.sang; if (!tot || che > tot.che) tot = { x, che }; sang = Math.max(sang, f) }
    return { x: tot?.x, sang, tren, duoi }
  }
  function ve(ep) {
    const n = performance.now(), dt = ep ?? Math.min((n - (ve.c ?? n)) / 1000, .05); ve.c = n; T += tinh ? 0 : dt; const y = scrollY, k = doc_(); vao = Math.min(1, vao + dt / 2.2); if (tinh) { mo = k.sang; if (k.x) { A = B = k.x; E = 1 } } else mo += (k.sang - mo) * (1 - Math.exp(-dt * (k.sang < mo ? 7 : 3.4)))
    if (k.x && k.x.d !== B.d && E >= 1) { A = B; B = k.x; E = 0; nap(B.d) } else if (k.x && k.x.d === B.d) B = k.x
    if (E < 1) { const voi = k.x && k.x.d !== B.d ? 3 : 1; E = Math.min(1, E + dt / 1.9 * voi) }
    chuot.x += (chuot.tx - chuot.x) * (1 - Math.exp(-dt * 3)); chuot.y += (chuot.ty - chuot.y) * (1 - Math.exp(-dt * 3)); soC += ((chonMuc >= 0 ? 1 : 0) - soC) * (1 - Math.exp(-dt * 7))
    const mem = H * .12; U.uKhung.value.set((k.duoi >= H - 1 ? -mem - 2 : H - k.duoi) * dpr, (k.tren <= 1 ? H + mem + 2 : H - k.tren) * dpr, mem * dpr)
    if (mo < .012 && !(ep > 0)) { if (!sach) { r.clear(); sach = true } return } sach = false
    if (tinh && y === yCu && !ep) return; yCu = y; nap(A.d); nap(B.d)
    U.t.value = T + 20; U.uE.value = E; U.uA.value = A.d; U.uB.value = B.d; bay_(A, M); U.mA.value.copy(M); bay_(B, M); U.mB.value.copy(M); U.uMo.value = mo * (1 - (1 - vao) ** 3); U.uSoC.value = soC; const xa = d => d === 0 ? [7, 31] : d === 7 ? [12, 42] : [13, 22], a = xa(A.d), b = xa(B.d); U.uXa.value.set(lerp(a[0], b[0], E), lerp(a[1], b[1], E)); if (chonMuc >= 0) U.uChon.value = chonMuc
    r.render(s, c); if (ep == null && !tinh) { tg += dt; if (++dem === 50) { if (dem / tg < 44 && dpr > .8) { dpr = Math.max(.8, dpr * .82); dat() } dem = 0; tg = 0 } }
  }
  const lap = () => { if (huy) return; raf = requestAnimationFrame(lap); if (!document.hidden) ve() }
  const doi = () => dat(); addEventListener('resize', doi); dat(); document.documentElement.classList.add('co-gl'); lap()
  const nghi = window.requestIdleCallback ?? (f => setTimeout(f, 400)); (function truoc(i) { if (i < tram.length && !huy) nghi(() => { nap(tram[i].d); truoc(i + 1) }) })(0)
  return {
    bay(v) { bay = v }, chon(i) { chonMuc = i },
    huy() { huy = true; cancelAnimationFrame(raf); removeEventListener('pointermove', di); removeEventListener('resize', doi); g.dispose(); m.material.dispose(); tx.dispose(); r.dispose(); document.documentElement.classList.remove('co-gl') },
    /** Chỉ dùng khi kiểm thử: dừng vòng lặp, vẽ n khung bước cố định. */
    khung(n = 8, b = .5) { cancelAnimationFrame(raf); huy = true; for (let i = 0; i < n; i++) ve(b); r.getContext().finish(); return this.trangThai() },
    trangThai: () => ({ dang: DANG[B.d], E: +E.toFixed(2), mo: +mo.toFixed(2), dpr, N })
  }
}
