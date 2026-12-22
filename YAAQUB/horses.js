/* المقاصير: رقبة الحصان خارج المقصورة، ووسائط متعددة لكل حصان */
(function () {
  TX.ar.st = 'مقصورة'; TX.ar.cl = 'أغلق باب المقصورة'; TX.ar.open = 'افتح مقصورة '; TX.ar.mr = 'معرفة المزيد'; TX.en.mr = 'Learn more';
  document.head.insertAdjacentHTML('beforeend', '<style>#grid{row-gap:60px;padding-top:30px}.door{transition:height .5s}.door .leaf.t{display:none}.door.lower-open{height:600px}' +
    '.door .stall{border:10px solid #3B2415;border-radius:150px 150px 8px 8px;background-color:#07100b}.door .leaf.b{z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;border-top:8px solid #7a522f}.door .leaf.b svg{width:52px}' +
    '.neck{position:absolute;left:8%;right:8%;bottom:45%;height:62%;z-index:2;pointer-events:none;border-radius:50% 50% 0 0;object-fit:cover;object-position:50% 15%;width:84%;background-size:cover;background-position:center top;filter:drop-shadow(0 10px 14px rgba(0,0,0,.65));transition:opacity .4s}' +
    'div.neck{background-size:230%;background-position:82% 22%}.neck.cut{border-radius:0;object-fit:contain;object-position:bottom}.door.lower-open .neck{opacity:0}' +
    '.full{position:absolute;top:0;left:0;width:100%;height:52%;object-fit:contain;background:center/contain no-repeat;opacity:0;transition:opacity .5s .3s}.door.lower-open .full{opacity:1}.door .info{max-height:47%;overflow:auto;z-index:1}' +
    '.med{display:flex;flex-wrap:wrap;gap:8px}.med figure{position:relative;margin:0}.med img,.med video{width:96px;height:96px;object-fit:cover;border-radius:12px}.med button{position:absolute;top:2px;inset-inline-end:2px;background:#000c;border-radius:8px;width:26px}' +
    '#sc .gal{display:grid;gap:10px;margin-top:12px}#sc .gal img,#sc .gal video{width:100%;border-radius:14px}</style>');
  var list = function (x) { try { return JSON.parse(x.media || '[]'); } catch (e) { return []; } };
  var horse = function (id) { return HS().filter(function (h) { return h.id == id; })[0]; };

  var baseDraw = draw;
  draw = function () {
    baseDraw();
    document.querySelectorAll('#grid .door').forEach(function (d) {
      var x = horse(d.id.slice(1)), stall = d.querySelector('.stall'), leaf = d.querySelector('.leaf.b'), art = stall.style.backgroundImage;
      var neck = document.createElement(x.p ? 'img' : 'div'), full = document.createElement(x.p ? 'img' : 'div');
      neck.className = 'neck' + (x.cut === '1' ? ' cut' : ''); full.className = 'full';
      if (x.p) { neck.src = MEDIA(x.p); full.src = MEDIA(x.full || x.p); neck.alt = full.alt = TR(x, 'n'); }
      else { neck.style.backgroundImage = full.style.backgroundImage = art; }
      stall.style.backgroundImage = ''; stall.prepend(full); d.appendChild(neck);
      leaf.prepend(d.querySelector('.plate'));
      var more = document.createElement('button'); more.className = 'go'; more.dataset.more = x.id; more.textContent = X('mr');
      d.querySelector('.act').appendChild(more);
      if (OP[x.id]) d.classList.add('lower-open');
    });
  };

  var M;
  function thumbs() {
    return M.list.map(function (m, i) {
      var u = esc(MEDIA(m.p));
      return '<figure>' + (m.v ? '<video src="' + u + '" muted></video>' : '<img src="' + u + '" alt="">') + '<button type="button" data-rm="' + i + '" aria-label="حذف">✕</button>' + (m.v ? '' : '<figcaption><button type="button" class="sm" data-main="' + i + '">رئيسية</button><label class="sm" style="cursor:pointer">استبدال<input type="file" data-sw="' + i + '" accept="image/jpeg,image/png,image/webp" hidden></label></figcaption>') + '</figure>';
    }).join('');
  }
  function sync() {
    var f = document.getElementById('fm'); A.ph = M.p;
    f.media.value = JSON.stringify(M.list); f.full.value = M.full; f.cut.value = M.cut;
    document.getElementById('phv').innerHTML = thumbs();
  }
  var baseForm = form;
  form = function () {
    var h = baseForm(); if (A.tab != 'h') return h;
    var o = cur();
    M = { p: o.p || '', full: o.full || o.p || '', cut: o.cut || '', list: list(o) };
    if (!M.list.length && M.p) M.list = [{ p: M.p }];
    var ui = '<label class="w">صور الحصان ومقاطع الفيديو (أول صورة تظهر خارج المقصورة، ويُفضَّل أن تكون للرأس والرقبة من الجانب)<input type="file" id="md" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" multiple></label><div class="w med" id="phv">' + thumbs() + '</div>' +
      '<label class="w">قصة الحصان<textarea name="story">' + esc(o.story) + '</textarea></label><label class="w">القصة بالإنجليزية<textarea name="story_en" dir="ltr">' + esc(o.story_en) + '</textarea></label>' +
      ['media', 'full', 'cut'].map(function (n) { return '<input type="hidden" name="' + n + '" value="' + esc(n == 'media' ? JSON.stringify(M.list) : M[n]) + '">'; }).join('');
    return h.replace(/<label class="w">الصورة<input type="file" id="ph"[\s\S]*?id="phv">[\s\S]*?<\/div>/, function () { return ui; });
  };

  /* إزالة الخلفية، ثم قص الرأس والرقبة إن كانت الصورة للحصان كاملًا */
  function makeHead(blob) {
    return import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/+esm')
      .then(function (m) { return (m.removeBackground || m.default)(blob); })
      .then(createImageBitmap).then(function (im) {
        var c = document.createElement('canvas'), W = c.width = im.width, H = c.height = im.height, g = c.getContext('2d');
        g.drawImage(im, 0, 0);
        var a = g.getImageData(0, 0, W, H).data, l = W, r = 0, t = H, b = 0, sum = 0, n = 0, x, y;
        for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (a[(y * W + x) * 4 + 3] > 128) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
        if (r <= l) throw new Error('empty');
        var bw = r - l, bh = b - t;
        if (bw > bh) { /* أعلى نقطة هي الأذنان غالبًا */
          for (y = t; y < t + bh * .05; y++) for (x = l; x <= r; x++) if (a[(y * W + x) * 4 + 3] > 128) { sum += x; n++; }
          bw = bh * .62; l = Math.max(l, Math.min(sum / n - bw / 2, r - bw)); bh *= .62;
        }
        var o = document.createElement('canvas'); o.width = bw; o.height = bh; o.getContext('2d').drawImage(c, l, t, bw, bh, 0, 0, bw, bh);
        return new Promise(function (res) { o.toBlob(res, 'image/png'); });
      }).then(function (png) { return up(new File([png], 'h.png', { type: 'image/png' }), 'horses'); });
  }
  function setHead() {
    var first = M.list.filter(function (m) { return !m.v; })[0];
    if (!first) { M.p = M.full = M.cut = ''; sync(); return Promise.resolve(); }
    M.p = M.full = first.p; M.cut = ''; sync();
    var form0 = document.getElementById('fm');
    toast('جارٍ تجهيز صورة الرأس والرقبة، وقد يستغرق ذلك دقيقة');
    return fetch(MEDIA(first.p)).then(function (r) { return r.blob(); }).then(makeHead).then(function (r) {
      if (form0.isConnected && M.full === first.p) { M.p = r.id; M.cut = '1'; sync(); toast('الصورة جاهزة، اضغط «حفظ»'); }
    }).catch(function () { toast('تعذّرت إزالة الخلفية، وستظهر الصورة داخل إطار. اضغط «حفظ»'); });
  }
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'md') return;
    var files = Array.from(e.target.files), go = document.querySelector('#fm [type=submit]');
    go.disabled = true; toast('جارٍ الرفع...');
    files.reduce(function (p, f) {
      return p.then(function () {
        var v = /^video\//.test(f.type);
        return (v ? SB.assets.video(f, 'horses') : up(f, 'horses')).then(function (r) { M.list.push(v ? { p: r.id, v: 1 } : { p: r.id }); sync(); });
      });
    }, Promise.resolve()).then(function () { return M.full ? toast('تم الرفع، اضغط «حفظ»') : setHead(); })
      .catch(function (x) { toast(x.message || 'تعذّر الرفع'); }).then(function () { go.disabled = false; });
  });
  document.addEventListener('click', function (e) {
    if (e.target.id === 'sm' || e.target.closest('[data-sx]')) document.querySelectorAll('#sc video').forEach(function (v) { v.pause(); });
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.rm !== undefined) {
      var gone = M.list.splice(+b.dataset.rm, 1)[0];
      if (gone.p === M.full) setHead(); else sync();
    }
    if (b.dataset.more) {
      var x = horse(b.dataset.more), l = list(x), s = TR(x, 'story');
      if (!l.length && x.p) l = [{ p: x.full || x.p }];
      $('sc').innerHTML = '<div class="mh"><h2>' + esc(TR(x, 'n')) + '</h2><button class="x" data-sx="1" aria-label="' + X('cx') + '">✕</button></div>' +
        String(s || '').split('\n').filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
        '<div class="gal">' + l.map(function (m) { var u = esc(MEDIA(m.p)); return m.v ? '<video src="' + u + '" controls playsinline preload="metadata"></video>' : '<img src="' + u + '" alt="" loading="lazy">'; }).join('') + '</div>';
      $('sm').classList.add('on');
    }
  });
  /* ضوء هادئ أعلى اليسار لا يغطي الحصان */
  document.head.insertAdjacentHTML('beforeend', '<style>.door .ss{left:4%!important;top:2%!important;width:90px;height:90px;transform:none!important;z-index:1;pointer-events:none}.door.lower-open .ss{opacity:.3!important}' +
    '.mark{position:absolute;left:50%;top:40%;width:min(80vw,56svh,520px);transform:translate(-50%,-50%);opacity:0;transition:opacity 1.2s;pointer-events:none;filter:drop-shadow(0 0 18px rgba(212,174,86,.55))}.mark.on{opacity:1;transition-delay:1.1s}.med figcaption{display:flex;gap:4px;margin-top:4px}.med figcaption button{position:static;width:auto;padding:0 6px;font-size:13px}</style>');

  /* الشعار الحقيقي يظهر بوضوح فوق النقاط، وبدون صهيل عند تبدل الحركة */
  var mark = new Image(); mark.src = IMG.LOGO; mark.className = 'mark'; mark.alt = '';
  document.querySelector('.hero').insertBefore(mark, document.querySelector('.hero .ov'));
  var baseGo = go;
  go = function (i, m) { var s = SOUND; SOUND = false; baseGo(i, m); SOUND = s; mark.classList.toggle('on', i === 2); };

  /* صهيل الدخول: إن منعه المتصفح يُشغَّل مع أول لمسة */
  var baseNeigh = neigh, waiting = false, first = true;
  neigh = function (cb) {
    var entry = first; first = false;
    baseNeigh(function (ok) { if (!ok && entry) waiting = true; if (cb) cb(ok); });
  };

  /* خبطة حافر قصيرة مع كل لمسة */
  var ac, down;
  function hoof() {
    var C = window.AudioContext || window.webkitAudioContext; if (!SOUND || !C) return;
    ac = ac || new C(); if (ac.state === 'suspended') ac.resume();
    var t = ac.currentTime, n = Math.floor(ac.sampleRate * .09), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0), i;
    for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6);
    var src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), og = ac.createGain();
    src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = .5; src.connect(f); f.connect(g); g.connect(ac.destination);
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(55, t + .08);
    og.gain.setValueAtTime(.45, t); og.gain.exponentialRampToValueAtTime(.001, t + .09); o.connect(og); og.connect(ac.destination);
    src.start(t); o.start(t); o.stop(t + .1);
  }
  document.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; }, true);
  document.addEventListener('pointerup', function (e) {
    if (!down || Math.abs(e.clientX - down[0]) + Math.abs(e.clientY - down[1]) > 12) return; /* تمرير وليس لمسة */
    var door = e.target.closest('.leaf.b');
    if (waiting && !door) { waiting = false; neigh(); }
    hoof();
  }, true);
  document.addEventListener('click', function (e) {
    var door = e.target.closest('.leaf.b');
    if (door && door.parentNode.classList.contains('lower-open')) { waiting = false; neigh(); }
  });

  /* استبدال صور قسم اللحظات */
  var baseList = window.list;
  window.list = function () {
    var h = baseList(); if (A.tab != 'g') return h;
    return h.replace(/<button class="sm d" data-act="del:g:([^"]+)">/g, function (b, id) {
      return '<label class="sm" style="cursor:pointer">استبدال الصورة<input type="file" data-grep="' + id + '" accept="image/jpeg,image/png,image/webp" hidden></label>' + b;
    });
  };
  document.addEventListener('change', function (e) {
    var id = e.target.dataset && e.target.dataset.grep, file = e.target.files && e.target.files[0];
    if (!id || !file) return;
    var g = S.gallery.filter(function (x) { return x.id == id; })[0];
    toast('جارٍ استبدال الصورة...');
    up(file, 'gallery').then(function (r) { return db.doc('gallery/' + id).set({ p: r.id, cap: g.cap, cap_en: g.cap_en, o: g.o }); })
      .then(function () { toast('تم استبدال الصورة'); adm(); }).catch(function (x) { toast(x.message || 'تعذّر الاستبدال'); });
  });

  /* استبدال صور الحصان واختيار الرئيسية */
  document.addEventListener('change', function (e) {
    var i = e.target.dataset && e.target.dataset.sw, file = e.target.files && e.target.files[0];
    if (i === undefined || !file) return;
    toast('جارٍ استبدال الصورة...');
    up(file, 'horses').then(function (r) {
      var old = M.list[+i].p; M.list[+i] = { p: r.id };
      if (old === M.full) return pick(r.id);
      sync(); toast('تم، اضغط «حفظ»');
    }).catch(function (x) { toast(x.message || 'تعذّر الاستبدال'); });
  });
  function pick(p) {
    var i = M.list.map(function (m) { return m.p; }).indexOf(p);
    M.list.unshift(M.list.splice(i, 1)[0]); return setHead();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-main]'); if (b) pick(M.list[+b.dataset.main].p);
  });

  draw();
})();
