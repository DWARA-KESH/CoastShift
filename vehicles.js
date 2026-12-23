'use strict';

// Low-poly cars. A face is a flat polygon in 3D, measured from the centre
// of the rear bumper. The nose points along -Z and the roof toward +Y.
const Vehicles = (() => {
  const paints = {
    red:  ['#ff343b','#ff8860','#bc102e','#790e37'],
    gold: ['#ffb119','#fff496','#ed5719','#912333'],
    aqua: ['#10aeef','#91ffff','#1755c1','#272572'],
    plum: ['#ac63f8','#ffabfa','#7935b8','#3d1a63'],
    ice:  ['#fff7de','#ffffff','#ad99cd','#604576']
  };
  function build(color) {
    const [body, light, shade, dark] = paints[color];
    const ink = '#110e22', glass = '#221a46', metal = '#766480';
    const player = color === 'red';
    const faces = [];
    function face(fill, ...points) { faces.push({fill, points}); }
    function panel(fill, x1, x2, y1, y2, z) {
      face(fill, [x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z]);
    }
    function deck(fill, width, y1, z1, y2, z2, rearWidth = width) {
      face(fill, [-width,y1,z1],[width,y1,z1],[rearWidth,y2,z2],[-rearWidth,y2,z2]);
    }
    // Faceted doors, skirts, side glass and wheel arches on both sides.
    for (const side of [-1,1]) {
      function sideFace(fill,...points) {
        face(fill,...points.map(([x,y,z]) => [side*x,y,z]));
      }
      sideFace(dark,[.94,.15,-4.2],[1.07,.17,-.12],[1.08,.66,-.12],[.95,.62,-4.2]);
      sideFace(shade,[.95,.62,-4.2],[1.08,.66,-.12],[.99,.83,-.12],[.93,.71,-3.26]);
      sideFace(light,[.95,.62,-4.2],[1.08,.66,-.12],[1.075,.7,-.12],[.95,.65,-4.2]);
      sideFace(ink,[1.055,.34,-1.98],[1.08,.31,-1.16],[1.08,.61,-1.08]);
      sideFace(body,[.93,.71,-3.26],[.72,1.28,-2.3],[.72,1.26,-1.47],[.99,.83,-.12]);
      sideFace(glass,[.93,.79,-3.04],[.741,1.23,-2.29],[.743,1.22,-1.55],[.9,.85,-.78]);
      sideFace(ink,[.91,.74,-2.9],[1.19,.78,-2.84],[1.19,.91,-2.84],[.98,.91,-2.89]);
      sideFace(body,[.97,.89,-2.88],[1.19,.87,-2.84],[1.14,.95,-2.84],[1,.95,-2.88]);
      for (const z of [-3.38,-.75]) {
        for (const [radius,x,paint] of [[.365,1.084,ink],[.238,1.09,metal],[.174,1.095,glass],[.08,1.1,light]]) {
          const rim = [];
          for (let i=0; i<12; i++) {
            const a = i*Math.PI/6;
            rim.push([x,.365+radius*Math.cos(a),z+radius*Math.sin(a)]);
          }
          sideFace(paint,...rim);
        }
        panel(ink, side*.73, side*1.084, .01, .44, z+.23);
      }
    }
    deck(body,.94,.62,-4.2,.71,-3.26,.93);
    deck(glass,.93,.71,-3.26,1.28,-2.3,.72);
    deck(light,.72,1.28,-2.3,1.32,-2.18,.74);
    deck(body,.74,1.32,-2.18,1.26,-1.47,.74);
    deck(light,.74,1.28,-1.57,1.26,-1.47,.74);
    deck(body,.74,1.26,-1.47,.82,-.35,1.01);
    deck(ink,.704,1.25,-1.42,.86,-.4,.902);
    deck(glass,.655,1.236,-1.36,.91,-.49,.824);
    face('#725187',[-.655,1.239,-1.36],[.25,1.239,-1.36],[-.17,.916,-.49],[-.824,.916,-.49]);
    face('#a16790',[.32,1.239,-1.36],[.39,1.239,-1.36],[-.03,.916,-.49],[-.1,.916,-.49]);
    if (player) {
      for (let i=0; i<4; i++) {
        const y = 1.18 - i*.073, z = -1.19 + i*.19;
        deck(ink,.715+i*.04,y,z,y-.027,z+.078,.725+i*.04);
      }
    }
    deck(body,1.01,.83,-.35,.81,0,1.034);
    deck(light,1.02,.824,-.11,.81,0,1.034);
    // Rear fascia, diffuser, paired segmented tail lamps and exhaust tips.
    face(ink,[-1.08,.69,-.12],[-1.034,.81,0],[1.034,.81,0],[1.08,.69,-.12],
      [1.035,.16,0],[.86,.09,0],[-.86,.09,0],[-1.035,.16,0]);
    panel(body,-1.035,1.035,.34,.79,.008);
    panel(shade,-1.025,1.025,.21,.37,.012);
    panel(light,-1.02,1.02,.365,.398,.014);
    panel(dark,-.97,.97,.187,.255,.015);
    panel(ink,-.99,.99,.454,.754,.02);
    panel('#4b1d36',-.95,.95,.507,.7,.022);
    for (const s of [-1,1]) {
      const lampCount = player ? 3 : 2;
      for (let i=0; i<lampCount; i++) {
        const a = .335 + i*.609/lampCount, b = a + .609/lampCount - .028;
        panel('#ff282e',s*a,s*b,.51,.70,.027);
        panel('#ff8557',s*(a+.015),s*(b-.015),.55,.685,.03);
        panel('#fff6c2',s*(a+.018),s*(b-.018),.606,.684,.034);
      }
      panel(metal,s*.576,s*.876,.133,.264,.039);
      panel(ink,s*.611,s*.844,.146,.231,.042);
      panel('#ee423c',s*.644,s*.815,.155,.18,.044);
      for (let i=1; i<4; i++) panel('#4b365d',s*.14*i,s*(.14*i+.028),.09,.2,.04);
    }
    panel('#fff0c7',-.202,.202,.331,.47,.049);
    panel(ink,-.135,.135,.37,.406,.05);
    if (player) {
      // Raised wing, endplates and centre brake light.
      for (const s of [-1,1]) {
        panel(ink,s*.72,s*.812,.795,1.01,-.11);
        panel(ink,s*.989,s*1.046,.961,1.079,-.019);
      }
      deck(light,1.02,1.044,-.29,1.035,-.023);
      panel(ink,-1.021,1.021,.961,1.035,-.02);
      panel(body,-.97,.97,1.013,1.04,-.015);
      panel('#ff4641',-.23,.23,.967,1,-.01);
    }
    return faces;
  }
  const models = Object.fromEntries(Object.keys(paints).map(name => [name,build(name)]));

  // The offline renderer projects the same vertices as the GPU. Faces within
  // a car are built from nose to tail, which is also the painting order.
  function paint(ctx, camera, car) {
    const yaw = -car.turn * .21, roll = car.turn * .055;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const u = Math.cos(roll), v = Math.sin(roll);
    const dx = car.x - camera.x, depth = car.distance + camera.z;
    ctx.lineWidth = .58;
    ctx.lineJoin = 'round';
    for (const face of models[car.color]) {
      ctx.beginPath();
      for (const [x,y,z] of face.points) {
        const rx = x*u - y*v;
        const scale = camera.f / Math.max(.05, depth + 1.65 + rx*s - (z+1.65)*c);
        ctx.lineTo(camera.cx + (dx + rx*c + (z+1.65)*s)*scale,
          camera.horizon + (camera.y - x*v - y*u)*scale);
      }
      ctx.closePath();
      ctx.strokeStyle = ctx.fillStyle = face.fill;
      ctx.stroke();
      ctx.fill();
    }
  }
  // Optional WebGL acceleration. Geometry is uploaded once per paint colour,
  // and the few meshes needed for visible traffic are reused for each frame.
  function makeRenderer(THREE, canvas) {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera();
    const material = new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.DoubleSide});
    const geometries = {};
    for (const [name, faces] of Object.entries(models)) {
      const positions = [], colors = [];
      for (const {fill,points} of faces) {
        const tint = new THREE.Color(fill);
        for (let i=2; i<points.length; i++) {
          for (const [x,y,z] of [points[0],points[i-1],points[i]]) {
            positions.push(x,y,z+1.65);
            colors.push(tint.r,tint.g,tint.b);
          }
        }
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
      geometries[name] = geometry;
    }
    const meshes = [];
    return (view,cars) => {
      const {w,h,f,cx,horizon,x,y,z,ratio} = view;
      const width = Math.round(w * ratio), height = Math.round(h * ratio);
      if (canvas.width !== width || canvas.height !== height) renderer.setSize(width,height,false);
      camera.position.set(x,y,z);
      camera.projectionMatrix.makePerspective(-cx/f,(w-cx)/f,horizon/f,(horizon-h)/f,1,180);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      for (const mesh of meshes) mesh.visible = false;
      cars.forEach((car,i) => {
        if (!meshes[i]) {
          meshes[i] = new THREE.Mesh(geometries[car.color],material);
          scene.add(meshes[i]);
        }
        const mesh = meshes[i];
        mesh.geometry = geometries[car.color];
        mesh.position.set(car.x,0,-car.distance-1.65);
        mesh.rotation.set(0,-car.turn*.21,car.turn*.055,'YXZ');
        mesh.visible = true;
      });
      renderer.render(scene,camera);
    };
  }

  const layer = document.getElementById('vehicles');
  let render3D;
  async function enable3D(redraw) {
    try {
      const THREE = await import('https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.1/three.module.min.js');
      render3D = makeRenderer(THREE,layer);
      layer.addEventListener('webglcontextlost', () => {
        render3D = null;
        layer.hidden = true;
        redraw();
      });
      redraw();
    } catch {
      // Offline, restricted network, or no WebGL. Canvas is already running.
      render3D = null;
      layer.hidden = true;
    }
  }
  function draw(ctx, view, cars) {
    if (render3D) {
      try {
        render3D(view,cars);
        layer.hidden = false;
        return;
      } catch {
        render3D = null;
        layer.hidden = true;
      }
    }
    for (const car of cars) paint(ctx,view,car);
  }
  return {draw, enable3D};
})();
