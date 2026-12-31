import * as THREE from 'three'

// Đường nét logo NVIDIA: biểu tượng (khung 24x24) và chữ (khung 630x118), dùng đúng hình gốc, không vẽ lại.
const NV_MAT='M8.948 8.798v-1.43a6.7 6.7 0 0 1 .424-.018c3.922-.124 6.493 3.374 6.493 3.374s-2.774 3.851-5.75 3.851c-.398 0-.787-.062-1.158-.185v-4.346c1.528.185 1.837.857 2.747 2.385l2.04-1.714s-1.492-1.952-4-1.952a6.016 6.016 0 0 0-.796.035m0-4.735v2.138l.424-.027c5.45-.185 9.01 4.47 9.01 4.47s-4.08 4.964-8.33 4.964c-.37 0-.733-.035-1.095-.097v1.325c.3.035.61.062.91.062 3.957 0 6.82-2.023 9.593-4.408.459.371 2.34 1.263 2.73 1.652-2.633 2.208-8.772 3.984-12.253 3.984-.335 0-.653-.018-.971-.053v1.864H24V4.063zm0 10.326v1.131c-3.657-.654-4.673-4.46-4.673-4.46s1.758-1.944 4.673-2.262v1.237H8.94c-1.528-.186-2.73 1.245-2.73 1.245s.68 2.412 2.739 3.11M2.456 10.9s2.164-3.197 6.5-3.533V6.201C4.153 6.59 0 10.653 0 10.653s2.35 6.802 8.948 7.42v-1.237c-4.84-.6-6.492-5.936-6.492-5.936z'
const NV_CHU='M578.2 34v118h33.3V34h-33.3zm-262-.2v118.1h33.6V60.2l26.2.1c8.6 0 14.6 2.1 18.7 6.5 5.3 5.6 7.4 14.7 7.4 31.2v53.9h32.6V86.7c0-46.6-29.7-52.9-58.7-52.9h-59.8zm315.7.2v118h54c28.8 0 38.2-4.8 48.3-15.5 7.2-7.5 11.8-24.1 11.8-42.2 0-16.6-3.9-31.4-10.8-40.6C723 37.2 705.2 34 678.6 34h-46.7zm33 25.6h14.3c20.8 0 34.2 9.3 34.2 33.5s-13.4 33.6-34.2 33.6h-14.3V59.6zM530.2 34l-27.8 93.5L475.8 34h-36l38 118h48l38.4-118h-34zm231.4 118h33.3V34h-33.3v118zM855 34l-46.5 117.9h32.8l7.4-20.9h55l7 20.8h35.7L899.5 34H855zm21.6 21.5l20.2 55.2h-41l20.8-55.2z'

// All dimensions are in model space. Batch parts in layer-local coordinates.
export function taoGPU({ chatLuong = 'cao' } = {}) {
  const low = chatLuong === 'thap'
  const group = new THREE.Group(), neo = {}
  const resources = new Set(), batches = new Map()
  function own(item) { resources.add(item); return item }
  function layer(name, y, open, delay) {
    const g = new THREE.Group()
    g.name = name
    g.userData = { y, open, delay }
    group.add(g)
    return g
  }
  const lid = layer('Cold plate', .38, 2.70, 0)
  const contact = layer('Thermal interface', .085, 1.51, .06)
  const silicon = layer('Compute + HBM', -.042, .46, .12)
  const base = layer('Substrate', -.17, -.42, .14)
  const pcb = layer('PCB', -.30, -1.49, .08)
  const frame = layer('Socket', -.495, -2.60, .02)
  function anchor(parent, key, x, y, z) {
    const a = neo[key] = new THREE.Object3D()
    a.name = key
    a.position.set(x,y,z)
    parent.add(a)
  }
  anchor(lid,'tanNhiet',1.84,.24,-1.3)
  anchor(silicon,'chipLet',.48,.07,.38)
  anchor(silicon,'boNho',-1.31,.07,.84)
  anchor(pcb,'bangMach',2.22,.16,1.62)
  anchor(frame,'dauNoi',-.85,-.1,2.44)

  function metal(color, metalness=.85, roughness=.31, options={}) {
    return own(new THREE.MeshStandardMaterial({color,metalness,roughness,...options}))
  }
  function paint(size, draw, data=false) {
    const c = document.createElement('canvas')
    c.width = c.height = size
    const ctx = c.getContext('2d')
    ctx.scale(size/1024,size/1024)
    draw(ctx)
    const t = own(new THREE.CanvasTexture(c))
    if (!data) t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = low ? 2 : 8
    return t
  }
  const gold = metal(0xe7cb8f,.91,.27), edge = metal(0xffe5ab,.89,.21)
  const copper = metal(0xc88549), nickel = metal(0xb8c1cd)
  const black = metal(0x151a23,.55), ceramic = metal(0x303948,.34,.43)
  const pins = metal(0xffc055,.78), mask = metal(0x0c403a,.32)
  const blue = metal(0x123771,.45,.23,{emissive:0x2d8bff,emissiveIntensity:1.6})
  const violet = metal(0x221956,.45,.25,{emissive:0x7a5cff,emissiveIntensity:1.25})
  const cube = own(new THREE.BoxGeometry())
  const cylinder = own(new THREE.CylinderGeometry(.5,.5,1,low?12:24))
  const matrix = new THREE.Matrix4()
  function batch(parent, mat, x,y,z,w,h,d, angle=0, geo=cube) {
    const key = parent.id+'-'+mat.id+'-'+geo.id
    if (!batches.has(key)) batches.set(key,{parent,mat,geo,parts:[]})
    matrix.makeRotationY(angle).scale(new THREE.Vector3(w,h,d)).setPosition(x,y,z)
    batches.get(key).parts.push(matrix.clone())
  }
  function mesh(parent,geo,mat,x,y,z) {
    const m = new THREE.Mesh(geo,mat)
    m.position.set(x,y,z)
    parent.add(m)
    return m
  }
  // Remap the outer strips of a subdivided box onto quarter cylinders and spheres.
  const shapes = new Map()
  function box(parent,mat,x,y,z,w,h,d,r=.02) {
    const key = [w,h,d,r].join('/')
    if (!shapes.has(key)) {
      const n = low ? 3 : 7, half = [w/2,h/2,d/2]
      const geo = own(new THREE.BoxGeometry(2,2,2,n,n,n))
      const {position:p,normal} = geo.attributes
      const v = new THREE.Vector3(), center = v.clone()
      for (let i=0;i<p.count;i++) {
        v.fromBufferAttribute(p,i)
        for (let k=0;k<3;k++) {
          const s = v.getComponent(k), c = Math.sign(s)*(half[k]-r)
          center.setComponent(k,c)
          v.setComponent(k,Math.sign(s)*Math.max(0,(Math.abs(s)*n-1)/(n-1)))
        }
        v.normalize()
        normal.setXYZ(i,v.x,v.y,v.z)
        v.multiplyScalar(r).add(center)
        p.setXYZ(i,v.x,v.y,v.z)
      }
      shapes.set(key,geo)
    }
    batch(parent,mat,x,y,z,1,1,1,0,shapes.get(key))
  }
  function top(parent,mat,y,w,d,x=0,z=0) {
    const m = mesh(parent,own(new THREE.PlaneGeometry(w,d)),mat,x,y,z)
    m.rotation.x = -Math.PI/2
  }
  const bolt = own(cylinder.clone().rotateX(Math.PI/2))
  // Mặt nắp là tấm bọt kim loại: hạt sần vàng, bạc, đen lẫn vào nhau như ảnh chụp thiết bị thật
  let hatBot=77
  const ngau=()=>{ hatBot=(Math.imul(hatBot,1664525)+1013904223)>>>0; return hatBot/4294967296 }
  const weave = paint(1024,c=>{
    c.fillStyle='#4d4636'; c.fillRect(0,0,1024,1024)
    for(let i=0;i<26000;i++) { const x=ngau()*1024,y=ngau()*1024,r=1.4+ngau()*3.4,k=ngau()
      c.fillStyle=k<.42?'#1b1813':k<.7?'#8b7c5b':k<.9?'#c4b48c':'#fff4d2'; c.globalAlpha=.55+ngau()*.45
      c.beginPath(); c.ellipse(x,y,r,r*(.35+ngau()*.6),ngau()*3.14,0,7); c.fill() }
    c.globalAlpha=1
  })
  weave.wrapS=weave.wrapT=THREE.RepeatWrapping
  weave.repeat.set(2.6,2.35)
  const outline = paint(512,c=>{
    c.fillStyle='black'; c.fillRect(0,0,1024,1024)
    c.fillStyle='white'
    c.beginPath()
    c.roundRect(0,0,1024,1024,52)
    c.fill()
  },true)
  const grille = metal(0xf2e6cb,.62,.5,{alphaMap:outline,alphaTest:.5,map:weave,bumpMap:weave,bumpScale:.9})
  box(lid,gold,0,.02,0,5.48,.426,4.94,.088)
  box(lid,black,0,-.202,0,5.33,.04,4.79,.016)
  box(lid,edge,0,-.229,0,5.42,.044,4.88,.02)
  top(lid,grille,.2345,5.2,4.66)
  // Logo NVIDIA (đường nét chính thức) in nhỏ, màu bạc ánh vàng, nằm sát góc mặt nắp như thiết bị thật
  const bang = paint(low?512:1024,c=>{
    c.setTransform(1,0,0,1,0,0); const W=c.canvas.width, k=W/1024
    c.clearRect(0,0,W,W); c.scale(k,k*1024/190)   // mặt chữ tỉ lệ 1024:190
    c.fillStyle='#fff6dc'
    c.save(); c.translate(4,-14); c.scale(9.1,9.1); c.fill(new Path2D(NV_MAT)); c.restore()
    c.save(); c.translate(252,42); c.scale(1.2,.92); c.translate(-316.2,-33.8); c.fill(new Path2D(NV_CHU),'evenodd'); c.restore()
  })
  const tenNV = own(new THREE.MeshStandardMaterial({map:bang,transparent:true,metalness:.35,roughness:.35,emissive:0xfff0c8,emissiveMap:bang,emissiveIntensity:.55,polygonOffset:true,polygonOffsetFactor:-2}))
  top(lid,tenNV,.2395,2.05,.38,1.36,2.02)
  for (const s of [-1,1]) {
    box(lid,black,0,-.538,s*2.411,5.38,.156,.076,.025)
    box(lid,black,s*2.657,-.538,0,.076,.156,4.76,.026)
    box(lid,gold,0,-.354,s*2.409,5.46,.25,.105,.036)
    box(lid,gold,s*2.676,-.354,0,.103,.25,4.74,.035)
    // Khe tay cầm dài dọc cạnh, trong khe thấy các lá tản nhiệt
    box(lid,black,0,-.01,s*2.466,4.62,.17,.014,.005)
    box(lid,edge,0,.082,s*2.472,4.66,.016,.014,.004)
    for(let i=-64;i<=64;i++) batch(lid,copper,i*.035,-.012,s*2.472,.009,.15,.004)
    box(lid,black,s*2.741,.02,0,.008,.07,4.47,.003)
    box(lid,edge,s*2.746,.011,0,.006,.021,4.37,.002)
    for(const t of [-1,1]) {
      batch(lid,black,t*2.56,.003,s*2.473,.105,.105,.005,0,bolt)
      batch(lid,gold,t*2.56,.003,s*2.478,.076,.076,.008,0,bolt)
      batch(lid,black,t*2.56,.003,s*2.483,.049,.012,.004)
    }
  }
  box(contact,copper,0,0,0,3.92,.084,2.99,.036)
  box(contact,nickel,0,.04,0,3.73,.016,2.8,.007)
  box(contact,ceramic,0,-.052,0,3.46,.022,2.53,.009)

  let seed=300
  function rand() { seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296 }
  const finish = paint(512,c=>{
    const grad=c.createLinearGradient(0,0,1024,520)
    for(const [pos,col] of [[0,'#858585'],[.28,'#fcfcfc'],[.6,'#999999'],[1,'#dddddd']]) grad.addColorStop(pos,col)
    c.fillStyle=grad; c.fillRect(0,0,1024,1024)
    c.fillStyle='rgba(0,0,0,.09)'
    for(let i=0;i<1800;i++) c.fillRect(rand()*1024,rand()*1024,rand()*340,1)
  })
  top(contact,metal(0xe4e6e8,.87,.28,{map:finish}),.049,3.69,2.76)
  const dieMap = paint(low?512:1024,c=>{
    c.fillStyle='#101736'; c.fillRect(0,0,1024,1024)
    for(let i=0;i<8;i++) for(let j=0;j<16;j++) {
      const x=i*128,y=j*64
      c.fillStyle=['#19549b','#3845a4','#187aa3','#474194'][Math.floor(rand()*4)]
      c.fillRect(x+4,y+2,120,60)
      c.fillStyle='#98dfff'
      for(let k=0;k<12;k++) c.fillRect(x+7+k*10,y+5,2,52)
      c.fillStyle='#10295c'; c.fillRect(x+6,y+22,116,6)
    }
  })
  const die = metal(0xa9c5ff,.78,.22,{map:dieMap,emissive:0x2d8bff,emissiveMap:dieMap,emissiveIntensity:.53})
  box(silicon,black,0,-.052,0,3.42,.03,2.48,.012)
  for(const s of [-1,1]) {
    const x=s*.487
    box(silicon,nickel,x,.009,0,.934,.095,2.22,.022)
    for(const side of [-1,1]) {
      batch(silicon,violet,x+side*.451,.059,0,.014,.006,2.17)
      batch(silicon,blue,x,.059,side*1.092,.90,.006,.012)
    }
    top(silicon,die,.058,.892,2.17,x)
    batch(silicon,blue,x,.059,0,.012,.004,2.15)
    for(let j=0;j<4;j++) {
      const z=(j-1.5)*.572
      box(silicon,ceramic,s*1.315,.008,z,.584,.092,.508,.018)
      for(let k=0;k<4;k++) batch(silicon,k>=2?violet:copper,s*1.315,k*.021-.024,z,.592,.006,.515)
      batch(silicon,black,s*1.315,.056,z,.54,.009,.463)
      for(let k=0;k<7;k++) batch(silicon,nickel,s*1.315,.062,z-.15+k*.024,.25,.003,.007)
    }
  }
  box(base,mask,0,0,0,3.86,.125,2.94,.035)
  box(base,black,0,.064,0,3.44,.01,2.49,.004)
  for(let s of [-1,1]) for(let i=-23;i<=23;i++) {
    batch(base,pins,i*.076,.068,s*1.36,.044,.013,.115)
    if(Math.abs(i)<17) batch(base,pins,s*1.81,.068,i*.076,.114,.013,.044)
  }
  // Split contact fields leave narrow channels between banks.
  for(let i=-21;i<=21;i++) for(let j=-15;j<=15;j++) {
    if(i%11 && j%8) batch(base,pins,i*.077,.071,j*.076,.034,.006,.033)
  }
  const clock={value:0}
  const routes = paint(low?1024:2048,c=>{
    c.fillStyle='black'; c.fillRect(0,0,1024,1024)
    for(let j=0;j<4;j++) {
      c.translate(1024,0); c.rotate(Math.PI/2)
      for(let i=-38;i<=38;i++) {
        const x=512+i*8, y=45+rand()*95, shift=Math.sign(i)*65
        c.strokeStyle=i%6===0?'#ffffff':i%3?'#324856':'#788ab4'
        c.lineWidth=i%6===0?2.7:1.4
        c.beginPath(); c.moveTo(x,370); c.lineTo(x,225+Math.abs(i)*1.4)
        c.lineTo(x+shift,160+Math.abs(i)*1.4); c.lineTo(x+shift,y); c.stroke()
        c.fillStyle=c.strokeStyle; c.beginPath(); c.arc(x+shift,y,3,0,7); c.fill()
      }
    }
  })
  const landing = paint(512,c=>{
    c.fillStyle='#0e1e26'; c.fillRect(0,0,1024,1024)
    for(let i=0;i<24;i++) for(let j=0;j<24;j++){
      c.fillStyle=i%6 && j%6?'#d5b374':'#597589'
      c.fillRect(i*42+12,j*42+12,20,20)
    }
  })
  top(pcb,metal(0xffffff,.68,.36,{map:landing}),.068,1.55,1.42)
  const circuit = metal(0x092d29,.35,.38,{emissive:0x2d8bff,emissiveMap:routes})
  circuit.onBeforeCompile = shader=>{
    shader.uniforms.uSeconds=clock
    shader.fragmentShader='uniform float uSeconds;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      float wave = fract(length(vEmissiveMapUv - .5)*4. - uSeconds*.72);
      totalEmissiveRadiance *= .55 + 4. * exp(-180.*pow(abs(wave-.5),2.));
    `)
  }
  box(pcb,mask,0,0,0,5.45,.13,4.9,.047)
  top(pcb,circuit,.066,5.36,4.81)
  for(const s of [-1,1]) {
    for(let i=-8;i<=8;i++) {
      const z=i*.22
      box(pcb,ceramic,s*2.34,.158,z,.322,.18,.188,.021)
      batch(pcb,black,s*2.055,.114,z,.165,.09,.175)
      batch(pcb,nickel,s*2.34,.25,z,.155,.005,.019)
      for(let k=-2;k<=2;k++) batch(pcb,pins,s*2.15,.084,z+k*.034,.046,.028,.016)
    }
    for(let i=-12;i<=12;i++) {
      const x=i*.174
      batch(pcb,black,x,.12,s*1.986,.139,.102,.279)
      for(let k=-2;k<=2;k++) batch(pcb,nickel,x+k*.027,.084,s*2.14,.015,.035,.062)
    }
    for(let row=0;row<3;row++) for(let i=-31;i<=31;i++) {
      if(i%9===0) continue
      const x=i*.073,z=s*[1.61,1.748,2.29][row]
      batch(pcb,rand()<.5?ceramic:copper,x,.099,z,.047,.058,.102)
      for(let side of [-1,1]) batch(pcb,nickel,x,.099,z+side*.045,.05,.062,.023)
    }
    for(const t of [-1,1]) {
      for(const [m,y,w,h] of [[pins,.074,.32,.014],[nickel,.1,.227,.052],[black,.128,.123,.008]])
        batch(pcb,m,s*2.456,y,t*2.156,w,h,w,0,cylinder)
    }
    box(frame,nickel,0,.071,s*2.23,5.35,.106,.28,.039)
    box(frame,nickel,s*2.49,.071,0,.365,.106,4.15,.039)
    for(const side of [-1,1]) {
      batch(frame,black,s*2.48,.127,side*2.21,.205,.012,.205,0,cylinder)
      batch(frame,nickel,s*2.48,.135,side*2.21,.128,.01,.128,0,cylinder)
    }
    for(let j=-1;j<=1;j++) {
      const x=j*1.48
      box(frame,black,x,-.021,s*2.21,1.39,.164,.452,.029)
      for(let i=-23;i<=23;i++) for(const side of [-1,1])
        batch(frame,pins,x+i*.028,-.067,s*2.21+side*.229,.014,.112,.033)
    }
  }
  for(const {parent,geo,mat,parts} of batches.values()) {
    const m = new THREE.InstancedMesh(geo,mat,parts.length)
    parts.forEach((p,i)=>m.setMatrixAt(i,p))
    parent.add(own(m))
  }
  batches.clear()
  function capNhat(bung=0,giay=0) {
    clock.value=giay
    for(const g of [lid,contact,silicon,base,pcb,frame]) {
      const {y,open,delay}=g.userData
      g.position.y=THREE.MathUtils.lerp(y,open,THREE.MathUtils.smoothstep(bung,delay,delay+.84))
    }
    group.updateMatrixWorld(true)
  }
  function huy() {
    group.removeFromParent()
    for(const r of resources) r.dispose()
    resources.clear()
    group.clear()
  }
  capNhat()
  return {group,capNhat,neo,huy}
}
