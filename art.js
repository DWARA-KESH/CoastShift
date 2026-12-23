'use strict';

// The distant coast is cached. The road, palms, shadows and cars move through
// a shared perspective camera. See vehicles.js for the car geometry.
const scenery = (() => {
  const canvas = document.querySelector('#road');
  const background = document.createElement('canvas');
  const screen = canvas.getContext('2d');
  let pen = screen;
  const height = 660, horizon = 308;
  let width, middle, pixelRatio;
  const view = {h:height, horizon};
  const focalScale = d => view.f / (view.z + d);
  const roadY = (d,y=0) => horizon + (view.y-y) * focalScale(d);
  const roadX = (x,d) => middle + (x-view.x) * focalScale(d);

  function box(color, x, y, w, h) {
    pen.fillStyle = color;
    pen.fillRect(x, y, w, h);
  }
  function polygon(color, ...points) {
    pen.beginPath();
    for (let i = 0; i < points.length; i += 2) pen.lineTo(points[i], points[i + 1]);
    pen.closePath();
    pen.fillStyle = color;
    pen.fill();
  }
  function gradient(y1, y2, colors) {
    const paint = pen.createLinearGradient(0, y1, 0, y2);
    colors.forEach(([stop, color]) => paint.addColorStop(stop, color));
    return paint;
  }
  // A repeatable number sequence keeps the skyline still across resizes.
  let seed;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }

  function palm(x, y, size, flip) {
    pen.save();
    pen.translate(x, y);
    pen.scale(size * flip, size);
    const ink = '#1b1239';
    // A low patch of land under each palm separates the coast from the water.
    polygon(ink,-29,2,-20,0,-12,-2,0,-3,17,-1,23,1,31,2);
    polygon(ink, -4,0, -9,-36, -7,-66, 3,-97, 6,-96, -2,-64, -3,-35, 5,0);
    pen.translate(4,-96);
    for (let n = 0; n < 9; n++) {
      pen.save();
      pen.scale(n % 2 ? -1 : 1, 1);
      pen.rotate(-1.15 + Math.floor(n/2) * .5);
      const length = n < 3 ? .68 : n < 7 ? 1 : .73;
      pen.scale(length, length);
      polygon(ink, 0,0, 9,-8, 19,-12, 31,-11, 43,-5, 54,8, 44,2, 39,-4, 41,0,
        35,-2, 30,-7, 32,-3, 27,-4, 23,-8, 24,-4, 15,-5);
      pen.restore();
    }
    pen.restore();
  }

  function paintSky() {
    seed = 8025;
    box(gradient(0,horizon,[[0,'#100d37'],[.36,'#552674'],[.62,'#dc467e'],[.86,'#ff815f'],[1,'#ffd174']]),0,0,width,height);
    for (let i=0; i<105; i++) {
      const x = random()*width, y = random()*184;
      box('#fffadb99',x,y,1.5,1.5);
      if (i%8===0) {
        box('#fffbd4ac',x-2,y,6,1.2);
        box('#fffbd4ac',x,y-2,1.2,6);
      }
    }
    const glow = pen.createRadialGradient(middle,288,10,middle,288,264);
    glow.addColorStop(0,'#ffbf66bf');
    glow.addColorStop(1,'#ff8a5400');
    box(glow,0,0,width,310);
    // Draw the striped sun by clipping strips of light to a circle.
    const radius = Math.min(97, width*.234);
    pen.save();
    pen.beginPath();
    pen.arc(middle,293,radius,0,Math.PI*2);
    pen.clip();
    const sun = gradient(185,307,[[0,'#fffdd1'],[.6,'#ffe576'],[1,'#ffb653']]);
    box(sun,0,170,width,82);
    for (let y=254; y<=308; y+=10) box(sun,0,y,width,8-(y-254)*.09);
    pen.restore();

    // Thin sunset clouds and two overlapping mountain ranges.
    for (let i=0; i<24; i++) {
      const x = random()*width, y = 156+random()*128, w=25+random()*120;
      if (Math.abs(x-middle)<radius+30) continue;
      polygon('#ffd59b46', x-w,y, x-w*.3,y-2, x-w*.1,y-5, x+w*.32,y-4, x+w*.45,y-1, x+w,y);
    }
    for (const side of [-1,1]) {
      pen.save();
      pen.translate(middle,0);
      pen.scale(side*middle/500,1);
      polygon('#b55078',0,308, 47,293, 80,294, 140,263, 168,269, 220,237, 243,241, 269,231, 369,264, 500,197, 500,316);
      polygon('#733976',22,310, 109,288, 132,289, 225,255, 294,269, 376,243, 412,251, 500,221, 500,314);
      pen.restore();
    }
    // Windows, rooftop masts and neon strips along the waterfront.
    for (let x=0; x<width; ) {
      const w = 11+random()*27;
      const distance = Math.abs(x - middle) / middle;
      let h = (13+random()*94)*distance + 7;
      if (x > middle) h *= .38;
      if (Math.abs(x+w*.5-middle) > w*.5 + radius*.62) {
        const y = horizon - h;
        box('#322057',x,y,w,h);
        box('#512969',x,y,w*.23,h);
        box('#322057',x+w*.2,y-5,w*.65,6);
        if (h>65) {
          box('#28184a',x+w*.5,y-23,2,23);
          box('#ff98a5',x+w*.5,y-24,2,2);
          box('#f3699a',x,y,w,2);
        }
        for (let a=x+4; a<x+w-2; a+=5) {
          for (let b=y+6; b<305; b+=8) {
            if (random()>.64) box(random()>.52?'#ff9967':'#b577dd',a,b,2.4,3);
          }
        }
      }
      x+=w+1;
    }
    box(gradient(308,430,[[0,'#fa758d'],[.4,'#a44d91'],[1,'#331f5a']]),0,horizon,width,360);
    for (let i=0; i<235; i++) {
      box(i%2?'#48257266':'#ffc67a88',random()*width,308+random()*90,4+random()*69,1+random()*2);
    }
    for (const side of [-1,1]) {
      const edge = side>0 ? width : 0;
      polygon('#241644',middle,308,edge,421,edge,660,middle,660);
      // Low islands anchor the distant palms to the shore.
      const island = Math.min(195,width*.18);
      const shore = side>0 ? 349 : 334;
      polygon('#321c50',edge,shore,edge-side*island,shore,edge-side*island*.85,shore-4,
        edge-side*island*.58,shore-6,edge-side*island*.31,shore-14,edge,shore-12);
      for (const [x,y,s] of [[.82,3,.28],[.53,6,.43],[.24,9,.62]]) {
        palm(edge-side*island*x, shore-y, s*Math.min(1,width/750),-side);
      }
      for (let j=0; j<6; j++) {
        box('#40235b85',edge-side*island*(.77-j*.07),shore+2+j*3,side*island*.7,1.6);
      }
    }
  }

  function resize() {
    if (!canvas.clientHeight || !canvas.clientWidth) return;
    width = Math.round(height * canvas.clientWidth / canvas.clientHeight);
    middle = width / 2;
    pixelRatio = Math.min(3, canvas.clientHeight / height * (window.devicePixelRatio || 1));
    background.width = canvas.width = Math.round(width * pixelRatio);
    background.height = canvas.height = Math.round(height * pixelRatio);
    pen = background.getContext('2d');
    pen.scale(pixelRatio,pixelRatio);
    paintSky();
    pen = screen;
    pen.setTransform(pixelRatio,0,0,pixelRatio,0,0);
    view.w = width;
    view.cx = middle;
    view.ratio = pixelRatio;
  }

  function positionCamera(race, reduced) {
    const narrow = Math.max(0, 1-width/900);
    const boost = reduced ? 0 : race.boost;
    const magnification = Math.min(83, width * (.081 + narrow*.027));
    view.z = 9.5 + 9*narrow;
    view.f = view.z * magnification * (1 - .085*boost);
    view.y = (245 - narrow*29) / magnification;
    view.x = reduced ? 0 : race.cameraLane * Race.laneWidth;
  }

  function stripe(color, left, right, near, far, y=0) {
    polygon(color,roadX(left,near),roadY(near,y),roadX(left,far),roadY(far,y),
      roadX(right,far),roadY(far,y),roadX(right,near),roadY(near,y));
  }
  function rail(color,x,y1,y2,near,far) {
    polygon(color, roadX(x,near),roadY(near,y1), roadX(x,far),roadY(far,y1),
      roadX(x,far),roadY(far,y2), roadX(x,near),roadY(near,y2));
  }
  function highway(travel) {
    screen.drawImage(background,0,0,width,height);
    const near = 1 - view.z;
    const pavement = gradient(horizon,660,[[0,'#de7782'],[.16,'#6c3b69'],[.45,'#392752'],[1,'#14132d']]);
    stripe('#150f2c',-6.66,6.66,near,2000);
    stripe(pavement,-5.85,5.85,near,2000);
    stripe('#ffa17016',-1.77,1.77,near,2000);
    for (const side of [-1,1]) {
      stripe('#eb385c',side*5.54,side*6.03,near,2000);
      stripe('#fff2c4',side*5.32,side*5.42,near,2000);
      stripe('#ff48762e',side*4.95,side*5.32,near,2000);
      for (const x of [.9,2.68,4.53]) {
        stripe('#160f251c',side*(x-.29),side*(x+.29),near,2000);
      }
      // Long shoulder blocks and short lane markings slide past the camera.
      for (let i=32; i>=-2; i--) {
        const d = i * 7 - travel % 7;
        if (d+3.5 <= near) continue;
        stripe('#fff2d5', side*5.54,side*6.03,Math.max(near,d),d+3.5);
        if (d+2.92 > near) stripe('#fff3e8', side*1.75,side*1.85,Math.max(near,d),d+2.92);
      }
      // Taller objects are drawn from back to front on each shoulder.
      for (let i=8; i>=0; i--) {
        const d = 7.8 + i*33 - ((travel + (side>0 ? 1.3 : 0)) % 33);
        if (d < near) continue;
        const x = roadX(side*9.25,d), size = focalScale(d);
        if (Math.abs(x-middle) < middle + size*4) {
          palm(x,roadY(d),size*.064,-side);
        }
      }
      rail('#1e1439',side*6.3,.26,.58,near,800);
      rail('#7e4278',side*6.3,.51,.57,near,800);
      rail('#ff708c',side*6.3,.58,.64,near,800);
      for (let i=22; i>=-1; i--) {
        const d = i * 8 - travel % 8;
        if (d<near) continue;
        const x = roadX(side*6.28,d), y = roadY(d), s = focalScale(d);
        box('#17102c',x-.11*s,y-.94*s,.22*s,.95*s);
        box('#613165',x-.09*s,y-.9*s,.18*s,.44*s);
        box('#70f6ff',x-.08*s,y-.86*s,.16*s,.24*s);
        box('#ccffff',x-.08*s,y-.86*s,.16*s,.06*s);
      }
    }
  }

  function glow(x,y,w,h,color) {
    pen.save();
    pen.translate(x,y);
    pen.scale(w,h);
    const light = pen.createRadialGradient(0,0,0,0,0,1);
    light.addColorStop(0,color);
    light.addColorStop(1,'#00000000');
    box(light,-1,-1,2,2);
    pen.restore();
  }

  function shadow(car) {
    const x = roadX(car.x,car.distance), y = roadY(car.distance);
    const s = focalScale(car.distance);
    const far = car.distance+4.3;
    const ahead = roadX(car.x+car.turn*.37,far), t = focalScale(far);
    polygon('#090719a6', x-1.16*s,y+.04*s, x+1.16*s,y+.04*s,
      ahead+1.2*t,roadY(far),ahead-1.2*t,roadY(far));
    glow(x,y,s*1.72,s*.23,'#080415e6');
    for (const side of [-1,1]) glow(x+side*.68*s,y-.02*s,s*.6,s*.19,'#ff234595');
  }

  function flame(race, reduced) {
    const power = race.boost;
    const flicker = reduced ? 0 : .1*Math.sin(52*race.time);
    const scale = focalScale(0);
    const y = roadY(0,.18);
    for (const side of [-1,1]) {
      const x = roadX(race.lane*Race.laneWidth + side*.726 - race.turn*.34,0);
      const end = x - race.turn*scale*.34;
      const length = (1+side*flicker)*scale*power*.96;
      const w = scale*.15;
      glow(x,y+length*.5,scale*.52,scale*power*1.18,'#2cefffdb');
      polygon('#3979ffe0',x-w,y,x+w,y,end,y+length);
      polygon('#55ffff',x-.8*w,y,x+.8*w,y,end,y+length*.81);
      polygon('#f2ffff',x-.45*w,y,x+.45*w,y,(end+x)/2,y+length*.5);
    }
  }

  function speedLines(race) {
    pen.save();
    pen.globalAlpha = race.boost*.55;
    for (let i=0; i<40; i++) {
      const angle = (i*2.435) % (2*Math.PI);
      const dx = Math.cos(angle)*middle, dy = Math.sin(angle)*height*.6;
      const f = .57 + ((race.travel*.031 + i*.73) % .81);
      polygon(i%3 ? '#fffbe494' : '#67faff', middle+dx*f,horizon+dy*f,
        middle+dx*(f+.37),horizon+dy*(f+.37),
        middle+dx*(f+.37)-dy*.007,horizon+dy*(f+.37)+dx*.007);
    }
    pen.restore();
  }

  function draw(race,mode,reduced) {
    if (!width) return;
    positionCamera(race,reduced);
    highway(race.travel);
    const traffic = mode === 'ready'
      ? [{lane:-1,distance:5.4,color:'aqua'},{lane:1,distance:3.5,color:'gold'}]
      : race.traffic;
    const cars = [{x:race.lane*Race.laneWidth, distance:0, color:'red', turn:race.turn}];
    for (const car of traffic) {
      if (car.distance < -view.z + 1.3) continue;
      cars.push({x:car.lane*Race.laneWidth, distance:car.distance, color:car.color, turn:0});
    }
    cars.sort((a,b) => b.distance-a.distance);
    for (const car of cars) shadow(car);
    if (race.boost > .015 && mode !== 'over') {
      if (!reduced) speedLines(race);
      flame(race,reduced);
    }
    Vehicles.draw(screen,view,cars);
  }
  return {resize, draw};
})();
