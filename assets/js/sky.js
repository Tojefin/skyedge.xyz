// Render at one sample per pixel block. The browser scales the canvas without smoothing.
(() => {
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  const motionOff = matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)');
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const { sin, exp, pow, max, min } = Math;
  const bell = x => exp(-x * x);
  let frame, width, height, mobile, visible, timer;
  let target = 0, offset = 0, time = 0;

  function draw() {
    const data = frame.data;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const t = time + offset;
      const jitter = .004 * sin(130*u + t) + .002 * sin(298*u);
      // Three overlapping ridges, with a valley around the wordmark.
      const valley = .16*bell((u-.31)/.22);
      const red = .77 + valley - .22*bell((u+.03)/.15) - .21*bell((u-.49)/.12) + .026*sin(14*u+t);
      const green = .88 + valley - .45*bell((u-.69)/.17) + .04*sin(17*u-t);
      const blue = .96 + valley - .51*bell((u-.955)/.21) + .046*sin(18*u+t);
      const ridges = [red, green, blue].map(y => (mobile ? .47 + .53*y : y) + jitter);
      const strength = [1, bell((u-.68)/.31), bell((u-.91)/.31)];
      const start = Math.floor(height * (min(...ridges) - .26));
      for (let y = max(0, start); y < height; y++) {
        const v = y / height;
        const threshold = (bayer[(y%4)*4 + x%4] + .5)/16;
        let r = 0, g = 0, b = 0;
        for (let layer = 0; layer < 3; layer++) {
          const d = (v - ridges[layer]) * (mobile ? 1.65 : 1);
          if (d < -.25) continue;
          if (d >= 0) r = g = b = 0;
          const light = d < 0 ? strength[layer] * .16 * bell(d/.112) :
            strength[layer] * pow(max(0, 1 - d/.36), 2) * (.85 + .15*sin(52*d + 19*u + t));
          const value = min(1, light * .38 + (light*1.15 > threshold ? .62 : 0));
          if (layer === 0) r = value;
          if (layer === 1) g = value;
          if (layer === 2) b = value;
        }
        const fade = min(1, (1-v)*7) * 246;
        const i = (y*width+x)*4;
        data[i] = 9 + fade*(r + .13*g + .18*b);
        data[i+1] = 9 + fade*(.16*r + g + .38*b);
        data[i+2] = 9 + fade*(.12*r + .25*g + b);
      }
    }
    ctx.putImageData(frame, 0, 0);
    // Sparse, fixed pixel stars.
    for (let i = 1; i < width/5; i++) {
      const x = Math.floor(width * ((i*.618034)%1));
      const y = Math.floor(height * (.2 + .44*((i*.414214)%1)));
      if (x < width*(mobile ? .72 : .41) || y > height*(mobile ? .61 : .37)) continue;
      ctx.fillStyle = i%9 ? '#686868' : '#ccc';
      ctx.fillRect(x,y,1,1);
      if (!(i%9)) {
        ctx.fillRect(x-1,y,3,1);
        ctx.fillRect(x,y-1,1,3);
      }
    }
  }

  function refresh() {
    clearInterval(timer);
    if (!frame || !visible || document.hidden) return;
    draw();
    if (!motionOff.matches) {
      timer = setInterval(() => {
        offset += (target - offset) * .09;
        time += .012;
        draw();
      }, 80);
    }
  }

  new ResizeObserver(() => {
    mobile = canvas.clientWidth <= 700;
    const pixel = mobile ? 2 : max(3, canvas.clientWidth/640);
    width = canvas.width = Math.round(canvas.clientWidth/pixel);
    height = canvas.height = Math.round(canvas.clientHeight/pixel);
    frame = ctx.createImageData(width, height);
    frame.data.fill(9);
    for (let i = 3; i < frame.data.length; i += 4) frame.data[i] = 255;
    refresh();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
  document.addEventListener('pointermove', e => { target = e.clientX / innerWidth - .5; });
  document.addEventListener('visibilitychange', refresh);
  motionOff.addEventListener('change', refresh);
})();
