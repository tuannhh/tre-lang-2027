// "Làng số": bìa 3D. Cảnh 1 là sân khấu với chữ Tre Làng dựng khối; cảnh 2 là thành phố số có những tòa tháp hình tre, máy quay bay xuyên qua theo cuộn trang.
import * as THREE from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { DO, TRANG, W as RL, H as CL } from './net-tre-lang.js'
const { clamp, lerp, smoothstep: ss } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z)
const ngau = h => () => (h = (h * 16807) % 2147483647) / 2147483647
const RA = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n'
const RB = '\ngl_FragColor.rgb=pow(max(gl_FragColor.rgb,0.),vec3(2.15));' + RA   // màu trong thành phố viết theo mắt nhìn, đổi sang ánh sáng tuyến tính
const BAM = 'float bam(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'
const SUONG = 'vec3 suong(vec3 c,float d,float y){float f=1.-exp(-d*d*uSuong*uSuong);vec3 s=mix(vec3(.02,.17,.74),vec3(.008,.05,.34),clamp(y*.02+.25,0.,1.));return mix(c,s,f);}'

/* ---------- cảnh 1: chữ khối trên sân khấu ---------- */
function khoiChu(net, day, vat) {
  return net.map(h => {
    const d = c => { const r = []; for (let i = 0; i < c.length; i += 2) r.push(new THREE.Vector2((c[i] - RL / 2) / RL, (CL / 2 - c[i + 1]) / RL)); return r }
    const s = new THREE.Shape(d(h[0])); for (const l of h.slice(1)) s.holes.push(new THREE.Path(d(l)))
    const g = new THREE.ExtrudeGeometry(s, { depth: day, bevelEnabled: true, bevelThickness: vat, bevelSize: vat * .8, bevelOffset: -vat * .8, bevelSegments: 3, curveSegments: 1 }); g.translate(0, 0, -day)
    g.computeBoundingBox(); const t = g.boundingBox.getCenter(V()); g.translate(-t.x, -t.y, 0); const n = toCreasedNormals(g, .5); n.userData.tam = t; return n
  })
}
function anhSang(r) {   // phòng chụp riêng: dải đèn trắng xanh để mặt chữ bắt sáng
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); s.background = new THREE.Color(.012, .05, .3)
  const den = (x, y, z, w, h, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m) }
  den(0, 6, 2, 9, 1.6, '#ffffff', 9); den(-6, 1.5, 3, 1.1, 7, '#bfe2ff', 8); den(6, 1.5, 3, 1.1, 7, '#8fc4ff', 7); den(0, -5, 3, 12, 1.4, '#2f7bff', 5); den(2.4, 3, 6, .5, 5, '#ffffff', 5); den(-3.4, 2, 6, .35, 4, '#ffffff', 4); den(0, 0, -7, 14, 7, '#1d5cff', 1.6)
  const t = pm.fromScene(s, .015).texture; pm.dispose(); return t
}
function sanKhau(r, { nhe }) {
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(30, 1, .1, 60); c.position.z = 10; s.environment = anhSang(r); s.environmentIntensity = 1.05
  const uN = { tSk: { value: null }, co: { value: 0 }, khung: { value: new THREE.Vector4(1, 1, 0, 0) }, t: { value: 0 }, doi: { value: new THREE.Vector2() }, phong: { value: 1 }, tam: { value: new THREE.Vector2(.5, .5) }, sang: { value: 1 } }
  const nen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: uN, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D tSk;uniform vec4 khung;uniform vec2 doi,tam;uniform float t,co,phong,sang;${BAM}
      void main(){vec2 p=(u-tam)/phong+tam;vec2 q=(p-khung.zw)/khung.xy+doi;vec3 a=texture2D(tSk,clamp(q,.001,.999)).rgb;
        float dai=exp(-pow((q.x*.8+q.y*.55-fract(t*.045)*2.4+.5)*5.,2.));a+=a*dai*.38;                              // vệt đèn quét qua sân khấu
        float nut=smoothstep(.62,1.,max(a.g,a.b));a+=a*nut*(.12+.12*sin(t*1.7+q.x*9.));
        a*=1.+.10*sin(t*.6);float v=smoothstep(1.25,.35,length((u-vec2(.5,.52))*vec2(1.05,1.)));
        gl_FragColor=vec4(a*mix(.62,1.04,v)*sang*co,1.);${RA}}` })); nen.frustumCulled = false; nen.renderOrder = -5; s.add(nen)
  const nhom = new THREE.Group(); s.add(nhom)
  const mat = new THREE.MeshPhysicalMaterial({ color: '#d00010', metalness: .5, roughness: .3, clearcoat: .55, clearcoatRoughness: .12, emissive: '#b00010', emissiveIntensity: .42, envMapIntensity: .75 })
  const canh = new THREE.MeshPhysicalMaterial({ color: '#ff7a70', metalness: .9, roughness: .16, clearcoat: 1, clearcoatRoughness: .05, emissive: '#7c0410', emissiveIntensity: .35 })
  const tr = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: .1, roughness: .25, emissive: '#cfe4ff', emissiveIntensity: .42 })
  const chu = khoiChu(DO, .055, .0062).map((g, i) => { const m = new THREE.Mesh(g, [mat, canh]); m.position.set(g.userData.tam.x, g.userData.tam.y, 0); m.userData = { x: m.position.x, y: m.position.y, k: [0, 1, 2, 3, 4, 4, 5, 6][i] }; return m })
  const btin = khoiChu(TRANG, .012, .0016).map((g, i) => { const m = new THREE.Mesh(g, tr); m.position.set(g.userData.tam.x, g.userData.tam.y, .012); m.userData = { x: m.position.x, y: m.position.y, k: 1 + i * .3 }; return m })
  nhom.add(...chu, ...btin)
  const d1 = new THREE.DirectionalLight('#ffffff', 1.5); d1.position.set(-2.5, 4, 6); const d2 = new THREE.PointLight('#5aa8ff', 26, 20); d2.position.set(3, -1.4, 3); const d3 = new THREE.PointLight('#ffffff', 14, 14); s.add(d1, d2, d3)
  return { s, c, uN, nhom, chu, btin, d3, mat }
}

/* ---------- cảnh 2: thành phố số ---------- */
const DUONG = new THREE.CatmullRomCurve3([V(0, 58, 60), V(0, 34, 50), V(0, 11, 39), V(.4, 4.2, 28), V(0, 3.4, 18), V(-5.6, 4.4, 7), V(-8.6, 6, -3), V(-4.6, 5.4, -13), V(.6, 4.4, -23), V(0, 6.6, -34), V(0, 9.4, -46)], false, 'centripetal')
const NHIN = new THREE.CatmullRomCurve3([V(0, 0, -4), V(0, 2, -2), V(0, 5, 0), V(0, 6.4, 0), V(0, 8, 0), V(0, 8, 0), V(0, 6.6, -12), V(1.6, 6.5, -26), V(0, 8.6, -40), V(0, 9.4, -52), V(0, 9.6, -70)], false, 'centripetal')
function thanhPho({ nhe }) {
  const s = new THREE.Scene(), U = { t: { value: 0 }, uSuong: { value: .0125 }, moc: { value: 0 } }, r = ngau(2027), O = 3.1, BK = 44
  const duong = Array.from({ length: 90 }, (_, i) => DUONG.getPoint(i / 89)), xaDuong = (x, z) => Math.min(...duong.filter(p => p.y < 16).map(p => Math.hypot(p.x - x, p.z - z)))
  // trời và chân trời sáng
  const troi = new THREE.Mesh(new THREE.SphereGeometry(190, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform float t;${BAM}void main(){float y=v.y;vec3 c=mix(vec3(.02,.2,.8),vec3(.006,.03,.2),smoothstep(-.02,.42,y));c+=vec3(.05,.3,.6)*exp(-abs(y-.01)*18.)*.6;float bac=smoothstep(.55,1.,-v.z);c+=vec3(.12,.42,.55)*bac*exp(-abs(y-.06)*9.)*.7;gl_FragColor=vec4(c,1.);${RB}}` })); s.add(troi)
  // mặt đất: đường phố phát sáng, tín hiệu chạy, vành đĩa
  const dat = new THREE.Mesh(new THREE.CircleGeometry(170, 64), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 w;varying float d;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 m=viewMatrix*p;d=length(m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 w;varying float d;uniform float t,uSuong;${BAM}${SUONG}
      float vach(float x,float o){float f=abs(fract(x/o+.5)-.5)*o;float a=fwidth(x)*1.2;return smoothstep(.055+a,.055,f)*min(1.,.07/max(a,.02));}
      float xe(float doc,float ngang,float o){float l=floor(ngang/o+.5);float f=abs(ngang-l*o);float v=(bam(vec2(l,3.))>.5?1.:-1.)*(3.+5.*bam(vec2(l,9.)));float k=fract((doc+t*v)/14.+bam(vec2(l,1.)));if(v<0.)k=1.-k;return pow(k,9.)*smoothstep(.13+fwidth(ngang),.04,f);}
      void main(){float R=length(w.xz);float trong_=smoothstep(${BK}.6,${BK}.,R);vec3 c=vec3(.004,.02,.13);
        float l=max(vach(w.x+${O / 2},${O}),vach(w.z+${O / 2},${O}));c+=vec3(.04,.26,.95)*l*trong_*.75;c+=(vec3(.55,.85,1.)*xe(w.z,w.x+${O / 2},${O})+vec3(.5,.8,1.)*xe(w.x,w.z+${O / 2},${O}))*trong_*2.6;
        float bl=smoothstep(2.5,.0,abs(w.x))*step(0.,w.z)*trong_;c+=vec3(.05,.3,1.)*bl*.35;
        float vg=exp(-abs(R-${BK}.8)*3.)*2.2+exp(-abs(R-${BK + 3}.)*4.)*.9+exp(-abs(R-${BK + 8}.)*2.4)*.35;float q=atan(w.z,w.x);vg*=.65+.6*pow(.5+.5*sin(q*3.-t*.7),6.);c+=vec3(.25,.68,1.)*vg;
        c+=vec3(.06,.3,.95)*exp(-abs(R-mod(t*9.,70.))*.55)*.5*trong_;vec3 h=vec3(.02,.1,.5)*(1.-trong_)*exp(-(R-${BK}.)*.045);gl_FragColor=vec4(suong(c+h,d,w.y),1.);${RB}}` })); dat.rotation.x = -Math.PI / 2; s.add(dat)
  // nhà cao tầng
  const o = []; for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) for (let k = 0; k < (nhe ? 1 : 2); k++) {
    const x = i * O + (k ? (r() - .5) * 1.1 : 0), z = j * O + (k ? (r() - .5) * 1.1 : 0), R = Math.hypot(x, z); if (R > BK - 2 || R < 6.5 || Math.abs(x) < 2.4 && z > 0 || xaDuong(x, z) < 2.9) continue; if (k && r() < .45) continue
    const kt = Math.exp(-(((x - 13) ** 2 + (z + 4) ** 2) / 190)), kt2 = Math.exp(-(((x + 17) ** 2 + (z + 15) ** 2) / 120)); let h = .7 + r() ** 2.2 * 3.2 + (kt * 12 + kt2 * 7) * (.35 + r() * .8); if (R > 32) h *= .55; const w = (k ? .55 : 1) * (1.25 + r() * .75), dd = (k ? .55 : 1) * (1.25 + r() * .75); o.push([x, z, w, h * (k ? 1.35 : 1), dd, r()])
  }
  const gn = new THREE.BoxGeometry(1, 1, 1); gn.translate(0, .5, 0); const nha = new THREE.InstancedMesh(gn, new THREE.ShaderMaterial({ uniforms: U, vertexShader: `attribute float aH;uniform float moc;varying vec3 vN,vP,vC;flat varying float vH;varying float d,vY;void main(){vC=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vec3 q=position;float m=clamp(moc*1.6-aH*.6,0.,1.);m=1.-pow(1.-m,3.);vC.y*=m;vP=q*vC;vN=normal;vH=aH;vec4 p=instanceMatrix*vec4(q.x,q.y*m,q.z,1.);vY=p.y;vec4 v=viewMatrix*p;d=length(v.xyz);gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec3 vN,vP,vC;flat varying float vH;varying float d,vY;uniform float t,uSuong;${BAM}${SUONG}
      void main(){vec3 c;float cao=clamp(vP.y/max(vC.y,.01),0.,1.);vec2 e;if(vN.y>.5){e=vec2(vC.x,vC.z)*.5-abs(vP.xz);c=vec3(.01,.06,.3);float m=min(e.x,e.y);c+=vec3(.3,.72,1.)*smoothstep(.07+fwidth(m),.0,m)*1.3;}
        else{float n=abs(vN.x)>.5?vP.z+vC.z*.5:vP.x+vC.x*.5,W=abs(vN.x)>.5?vC.z:vC.x;vec2 g=vec2(n*4.6,vP.y*3.4),k=floor(g),f=fract(g);vec2 a=fwidth(g);float xa=smoothstep(.9,.25,max(a.x,a.y));
          float h=bam(k+vH*91.);float den=step(.56,h)*(.35+.9*bam(k*1.7+vH*13.))*(.8+.2*sin(t*(.5+h)+h*50.));float o=smoothstep(.12,.2,f.x)*smoothstep(.92,.82,f.x)*smoothstep(.2,.3,f.y)*smoothstep(.88,.78,f.y);float cs=mix(.2,den*o,xa);
          vec3 kinh=mix(vec3(.006,.04,.24),vec3(.03,.2,.74),cao*cao);c=kinh*(abs(vN.x)>.5?.75:1.15);vec3 mau=mix(vec3(.22,.62,1.),vec3(.85,.95,1.),h);if(vH>.93)mau=vec3(1.,.72,.34);c+=mau*cs*1.15;
          float me=min(n,W-n);c+=vec3(.12,.5,1.)*smoothstep(.045+fwidth(n),.0,me)*(.25+.9*cao);float len=exp(-abs(fract(vP.y*.09-t*(.12+vH*.12)+vH)-.5)*46.);c+=vec3(.5,.85,1.)*len*step(.72,vH)*.9;c+=vec3(.1,.4,1.)*smoothstep(.22,0.,vC.y-vP.y)*.9;}
        c+=vec3(.02,.14,.6)*exp(-vY*.9)*.9;gl_FragColor=vec4(suong(c,d,vY),1.);${RB}}` }), o.length)
  const M = new THREE.Matrix4(), aH = new Float32Array(o.length); o.forEach(([x, z, w, h, dd, k], i) => { M.makeScale(w, h, dd); M.setPosition(x, 0, z); nha.setMatrixAt(i, M); aH[i] = k }); gn.setAttribute('aH', new THREE.InstancedBufferAttribute(aH, 1)); nha.frustumCulled = false; s.add(nha)
  // tháp tre: ống kính có đốt sáng, hai hàng dọc đại lộ và vài tháp lớn trong phố
  const ong = [], n = nhe ? 26 : 30; { const p = [], dot = 9; for (let i = 0; i <= dot; i++) { const y = i / dot, y1 = Math.min(1, y + 1 / dot); p.push([.98, y], [1.13, y + .002], [1.13, y + .006], [.98, y + .009]); if (i < dot) for (const q of [.25, .5, .75]) p.push([.965, lerp(y, y1, q)]) } ong.push(new THREE.LatheGeometry(p.filter(q => q[1] <= 1.012).map(q => new THREE.Vector2(...q)), n)) }
  const th = []; for (let i = 0; i < 9; i++) for (const b of [-1, 1]) th.push([b * (3.5 + (i % 2) * .5), 36 - i * 3.6, .3 + r() * .1, 10 + r() * 8]); for (let i = 0; i < 6; i++) for (const b of [-1, 1]) th.push([b * (4 + (i % 2) * .7), -18 - i * 4, .34 + r() * .12, 13 + r() * 9]); for (const [x, z, k, h] of [[-13, 12, .7, 24], [15, 9, .8, 28], [18, -14, .9, 32], [-17, -10, .8, 27], [9, -24, .7, 24], [-24, 6, .7, 22], [26, 2, .8, 25]]) th.push([x, z, k, h]); th.push([0, 0, 1.7, 40])
  const kinh = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: true, side: THREE.FrontSide, vertexShader: `uniform float moc;varying vec3 vN,vW;varying float vL,d,vR;void main(){vec4 p=instanceMatrix*vec4(position.x,position.y*moc,position.z,1.);vL=position.y;vR=length(position.xz);vN=normalize(mat3(instanceMatrix)*vec3(normal.x,0.,normal.z));vW=p.xyz;vec4 v=viewMatrix*p;d=length(v.xyz);gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec3 vN,vW;varying float vL,d,vR;uniform float t,uSuong;${SUONG}void main(){vec3 v=normalize(cameraPosition-vW);float k=1.-abs(dot(normalize(vN),normalize(vec3(v.x,0.,v.z))));float ria=pow(k,2.4);float dot_=smoothstep(1.03,1.1,vR);float loi=exp(-k*k*9.)*.35;float chay=exp(-abs(fract(vL*1.4-t*.22+vW.x*.13)-.5)*22.);
      vec3 c=vec3(.03,.2,.85)*(.35+loi)+vec3(.4,.78,1.)*ria*1.15+vec3(.62,.88,1.)*dot_*.95+vec3(.6,.9,1.)*chay*1.1;c*=.55+.6*smoothstep(0.,.5,vL);float a=clamp(.34+ria*.7+dot_+chay*.6,0.,1.);gl_FragColor=vec4(suong(c,d,vW.y),a);${RB}}` })
  const thap = new THREE.InstancedMesh(ong[0], kinh, th.length); th.forEach(([x, z, k, h], i) => { M.makeScale(k, h, k); M.setPosition(x, 0, z); thap.setMatrixAt(i, M) }); thap.frustumCulled = false; thap.renderOrder = 2; s.add(thap)
  // ba khu theo hình chủ đạo của bìa: Chính phủ số (hàng cột), Kinh tế số (cao tầng), Xã hội số (vòng kết nối)
  const sang = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vN,vW;varying float d;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;vec4 v=viewMatrix*p;d=length(v.xyz);gl_Position=projectionMatrix*v;}', fragmentShader: `varying vec3 vN,vW;varying float d;uniform float t,uSuong;${SUONG}void main(){vec3 v=normalize(cameraPosition-vW);float k=pow(1.-abs(dot(vN,v)),1.6);vec3 c=mix(vec3(.05,.25,.9),vec3(.72,.92,1.),k)*(.7+.9*k);gl_FragColor=vec4(suong(c,d,vW.y),1.);${RB}}` })
  { const g = []; for (let i = 0; i < 8; i++) { const c = new THREE.CylinderGeometry(.24, .28, 4.2, 14); c.translate(-4.9 + i * 1.4, 2.7, 0); g.push(c); const d = new THREE.BoxGeometry(.72, .16, .72); d.translate(-4.9 + i * 1.4, 4.85, 0); g.push(d) } for (const [w, h, d, y] of [[12, .3, 4, .15], [11.4, .3, 3.4, .45], [11.6, .5, 3.4, 5.2]]) { const b = new THREE.BoxGeometry(w, h, d); b.translate(0, y, 0); g.push(b) } { const m = new THREE.Shape([new THREE.Vector2(-6, 0), new THREE.Vector2(6, 0), new THREE.Vector2(0, 2)]), e = new THREE.ExtrudeGeometry(m, { depth: 3.2, bevelEnabled: false }); e.translate(0, 5.45, -1.6); g.push(e) }
    const m = new THREE.Mesh(mergeGeometries(g.map(x => x.index ? x.toNonIndexed() : x)), sang); m.position.set(-16, 0, 1.5); m.rotation.y = 1.15; m.scale.setScalar(1.05); s.add(m) }
  // cổng vòng cuối đường bay
  const cong = []; for (const [R, k, z] of [[8.2, .13, -40], [6.9, .06, -40.6], [9.8, .05, -43], [11.6, .04, -47]]) { const m = new THREE.Mesh(new THREE.TorusGeometry(R, k, 10, nhe ? 90 : 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(.75, 1.5, 2.6) })); m.position.set(0, 8.6, z); s.add(m); cong.push(m) }
  // cung dữ liệu bay giữa các tòa nhà: dải mỏng, vệt sáng chạy dọc
  { const v = [], uu = [], ix = []; let k = 0; for (let i = 0, m = nhe ? 22 : 46; i < m; i++) { const a = o[r() * o.length | 0], b = o[r() * o.length | 0], A = V(a[0], a[3], a[1]), B = V(b[0], b[3], b[1]), L = A.distanceTo(B); if (L < 8) continue; const C = A.clone().lerp(B, .5); C.y += 4 + L * .32; const q = new THREE.QuadraticBezierCurve3(A, C, B), N = 40, ph = r(); for (let j = 0; j <= N; j++) { const p = q.getPoint(j / N); for (const y of [-.035, .035]) { v.push(p.x, p.y + y, p.z); uu.push(j / N, ph) } if (j < N) ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); k += 2 } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uu, 2)); g.setIndex(ix)
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u;varying float d;void main(){u=uv;vec4 v=modelViewMatrix*vec4(position,1.);d=length(v.xyz);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying vec2 u;varying float d;uniform float t,moc;void main(){float k=fract(u.x-t*.16-u.y*7.);float a=pow(k,16.)*1.6+.10;a*=smoothstep(0.,.06,u.x)*smoothstep(1.,.94,u.x)*moc*exp(-d*.012);vec3 c=u.y>.86?vec3(1.,.74,.36):vec3(.5,.86,1.);gl_FragColor=vec4(c*a,a);}' })); m.frustumCulled = false; m.renderOrder = 4; s.add(m) }
  // bụi sáng
  { const m = nhe ? 500 : 1400, p = new Float32Array(m * 3); for (let i = 0; i < m; i++) { p[i * 3] = (r() - .5) * 70; p[i * 3 + 1] = r() * 26; p[i * 3 + 2] = 42 - r() * 100 } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    U.px = { value: 900 }; const q = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float t,px;varying float a;void main(){vec3 p=position;p.y=mod(p.y+t*.35+p.x,26.);p.x+=sin(t*.4+p.z)*.6;vec4 v=modelViewMatrix*vec4(p,1.);float z=-v.z;a=smoothstep(.6,3.,z)*smoothstep(60.,18.,z)*(.4+.6*fract(position.x*7.3));gl_PointSize=clamp(px*.055/z,1.,22.);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5);float k=smoothstep(.5,0.,r);gl_FragColor=vec4(vec3(.5,.8,1.)*k*k*a,k*a);}' })); q.frustumCulled = false; q.renderOrder = 5; s.add(q) }
  return { s, U, c: new THREE.PerspectiveCamera(46, 1, .1, 420), cong }
}

export const NAC = { chu: .17, pho: .235, cuoi: 1 }   // mốc theo tiến độ cuộn: chữ tách xong, bắt đầu bay trong phố
/** Bìa 3D. neo: phần tử giữ chỗ cho chữ Tre Làng; anhNen: ảnh sân khấu. */
export function moLangSo(cv, { nhe, tinh, neo, anhNen, sanSang }) {
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: nhe, powerPreference: 'high-performance', stencil: false }); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02
  let dpr = Math.min(devicePixelRatio || 1, nhe ? 1.6 : 1.5), W = 0, H = 0, p = 0, pM = 0, T = 0, vao = tinh ? 1 : 0, raf = 0, huy = false, chay = true, tg = 0, dem = 0, co = 1, kh = null
  const sk = sanKhau(r, { nhe }); let tp = null; const c2 = nhe ? null : new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })), rp = c2 && new RenderPass(sk.s, sk.c), bl = c2 && new UnrealBloomPass(new THREE.Vector2(256, 256), .3, .6, .72); if (c2) { c2.addPass(rp); c2.addPass(bl); c2.addPass(new OutputPass()) }
  const chuot = { x: 0, y: 0, tx: 0, ty: 0 }, di = e => { if (e.pointerType === 'touch') return; chuot.tx = e.clientX / innerWidth * 2 - 1; chuot.ty = 1 - e.clientY / innerHeight * 2 }; if (!tinh) addEventListener('pointermove', di, { passive: true })
  let anhR = 1.5; const tx = new THREE.TextureLoader().load(anhNen, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; anhR = t.image.width / t.image.height; sk.uN.tSk.value = t; sk.uN.co.value = 1; dat(); if (!huy) { ve(0); sanSang?.() } })
  function dat() {
    W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; r.setPixelRatio(dpr); r.setSize(W, H, false); if (c2) { c2.setPixelRatio(dpr); c2.setSize(W, H); bl.resolution.set(W / 2, H / 2) } sk.c.aspect = W / H; sk.c.updateProjectionMatrix(); if (tp) { tp.c.aspect = W / H; tp.c.fov = W / H < .8 ? 62 : 46; tp.c.updateProjectionMatrix(); tp.U.px.value = H * dpr }
    const b = neo.getBoundingClientRect(), g = cv.getBoundingClientRect(), hh = 2 * Math.tan(sk.c.fov * Math.PI / 360) * 10, q = hh / H, w = b.width; kh = { k: w * q, x: (b.left - g.left + w / 2 - W / 2) * q, y: (H / 2 - (b.top - g.top + b.height / 2)) * q }
    // ảnh sân khấu: mặt bục (0,54 từ trên) nằm ở --buc của khung nhìn
    const buc = parseFloat(getComputedStyle(cv).getPropertyValue('--buc')) || .62, cw = Math.max(W, H * anhR * (W / H < 1 ? .86 : 1), H * buc / .54 * anhR, H * (1 - buc) / .46 * anhR), ch = cw / anhR; sk.uN.khung.value.set(cw / W, ch / H, (W - cw) / 2 / W, 1 - (H * buc - ch * .54 + ch) / H); sk.uN.tam.value.set(.5, 1 - buc)
  }
  const moPho = () => { if (tp) return; tp = thanhPho({ nhe }); dat() }
  const Cq = V(), Cn = V()
  function ve(dt, that = dt) {   // that: thời gian thật, để chữ hiện xong đúng hẹn cả khi máy chậm
    T += dt; vao = Math.min(1, vao + that / 1.9); chuot.x += (chuot.tx - chuot.x) * (1 - Math.exp(-dt * 3.2)); chuot.y += (chuot.ty - chuot.y) * (1 - Math.exp(-dt * 3.2)); pM += (p - pM) * (tinh ? 1 : 1 - Math.exp(-dt * 9)); const q = pM
    if (q < NAC.pho - .012 || !tp) {
      const e = ss(q, .008, NAC.pho), E = e * e; sk.uN.t.value = T; sk.uN.doi.value.set(chuot.x * .006, -chuot.y * .004); sk.uN.phong.value = 1 + E * 1.5; sk.uN.sang.value = 1 + E * .8
      if (kh) { sk.nhom.scale.setScalar(kh.k); sk.nhom.position.set(kh.x, kh.y + E * .9, 0); sk.nhom.rotation.set(-chuot.y * .07, chuot.x * .13 + Math.sin(T * .45) * .03, 0) }
      const ne = (m, i) => { const { x, y, k } = m.userData, v = 1 - (1 - clamp(vao * 1.7 - k * .11, 0, 1)) ** 4; m.position.set(x * (1 + E * 1.7), y + (1 - v) * -.16, (m.material === undefined ? 0 : i) + (1 - v) * -.5 + E * 1.35 * (1 + (k % 3) * .16)); m.rotation.set((1 - v) * -1.1, E * (x < 0 ? -.95 : .95) + (1 - v) * .5, 0); m.visible = v > .01 }
      for (const m of sk.chu) ne(m, 0); for (const m of sk.btin) ne(m, .012); sk.d3.position.set(Math.sin(T * .55) * 4.6, 1.6, 2.6)
      if (rp) { rp.scene = sk.s; rp.camera = sk.c; bl.strength = .08 + E * .7; bl.threshold = .9 }
      c2 ? c2.render() : r.render(sk.s, sk.c); return
    }
    const v = clamp((q - NAC.pho) / (1 - NAC.pho), 0, 1), u = v * .985; tp.U.t.value = T; tp.U.moc.value = tinh ? 1 : ss(v, -.12, .2); DUONG.getPoint(u, Cq); NHIN.getPoint(u, Cn); const lac = 1 - ss(v, .9, 1)
    tp.c.position.copy(Cq); tp.c.position.x += chuot.x * .5 * lac; tp.c.position.y += chuot.y * .3 * lac + Math.sin(T * .5) * .05; tp.c.up.set(Math.sin(v * Math.PI * 3.2) * -.09 * ss(v, .2, .4) * lac, 1, 0); tp.c.lookAt(Cn); tp.cong.forEach((m, i) => { m.rotation.z = T * (.1 + i * .05) * (i % 2 ? -1 : 1); m.scale.setScalar(1 + .012 * Math.sin(T * 1.6 + i)) })
    tp.U.uSuong.value = lerp(.0065, .0135, ss(v, .05, .4)); if (rp) { rp.scene = tp.s; rp.camera = tp.c; bl.strength = .26 + ss(v, .84, 1) * .7; bl.threshold = .82 } c2 ? c2.render() : r.render(tp.s, tp.c)
  }
  let cu = 0; const lap = t => { if (huy) return; raf = requestAnimationFrame(lap); const that = Math.min(.4, (t - cu) / 1000), dt = Math.min(.05, that); cu = t; if (!chay || document.hidden || !kh || !sk.uN.co.value) return; if (tinh && Math.abs(pM - p) < 1e-4 && dem) return; ve(dt, that); dem++; tg += dt; if (dem >= 45) { if (dem / tg < 45 && dpr > .75) { dpr = Math.max(.75, dpr * .84); dat() } dem = 0; tg = 0 } }
  const doi = () => dat(); addEventListener('resize', doi); dat(); raf = requestAnimationFrame(lap)
  const io = new IntersectionObserver(([e]) => { chay = e.isIntersecting }); io.observe(cv.parentElement)
  const nghi = window.requestIdleCallback ?? (f => setTimeout(f, 600)), h = setTimeout(() => nghi(() => { if (!huy) { moPho(); r.compile(tp.s, tp.c) } }), 900)
  return { tien(v) { p = v; if (v > .06) moPho() }, dat, trangThai: () => ({ p: +pM.toFixed(3), dpr: +dpr.toFixed(2) }),
    huy() { huy = true; clearTimeout(h); cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', doi); removeEventListener('pointermove', di); for (const g of [sk.s, tp?.s]) g?.traverse(m => { m.geometry?.dispose(); [].concat(m.material ?? []).forEach(x => x.dispose()) }); tx.dispose(); c2?.dispose(); r.dispose(); r.forceContextLoss() } }
}
