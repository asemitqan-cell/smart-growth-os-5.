/* ربط الموقع بـ Supabase (مفتاح عام فقط، والحماية من RLS) */
(function () {
  if (!window.supabase) return;
  var sb = supabase.createClient('https://pyliahdufrfxfuysojsp.supabase.co', 'sb_publishable_UtyXJM2eeBq7VXGo9ssorg_QC9bTb8q');
  var BUCKET = 'yaqoub-media', TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  var TABLE = { horses: 'yaqoub_horses', services: 'yaqoub_services', gallery: 'yaqoub_gallery' };
  var subs = {};
  var url = function (p) { return p ? sb.storage.from(BUCKET).getPublicUrl(p).data.publicUrl : ''; };
  var isId = function (s) { return /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(s); };
  var order = function (o) { o = +o || 0; return o > 2e9 ? Math.floor(o / 1000) : o; };
  function ok(r) { if (r.error) throw r.error; return r.data; }

  function toDoc(col, r) {
    var d = col === 'gallery'
      ? { p: r.storage_path, cap: r.caption || '', cap_en: r.caption_en || '', o: r.sort_order }
      : Object.assign({}, r.extra);
    return { id: r.id, data: function () { return Object.assign({}, d); } };
  }
  function toRow(col, d) {
    if (col === 'gallery') return { storage_path: d.p, image_url: url(d.p), caption: d.cap || '', caption_en: d.cap_en || '', sort_order: order(d.o) };
    var x = Object.assign({}, d); delete x.id;
    if (col === 'services') return { title: x.t || '', body: x.s || '', sort_order: order(x.o), published: true, extra: x };
    return { name: x.n || '', sort_order: order(x.o), published: true, image_path: x.p || null, image_url: url(x.p) || null, extra: x };
  }
  function load(col) {
    var q = sb.from(TABLE[col]).select('*').order('sort_order');
    if (col !== 'gallery') q = q.not('extra', 'is', null); /* الصفوف القديمة تفضل في القاعدة من غير عرض */
    return q.then(function (r) {
      var docs = ok(r).map(function (x) { return toDoc(col, x); });
      if (subs[col]) subs[col]({ docs: docs });
    });
  }
  function settings() {
    return sb.from('yaqoub_settings').select('value').eq('key', 'site').maybeSingle().then(function (r) {
      var row = ok(r); return row ? JSON.parse(row.value) : null;
    });
  }
  function emitSettings() {
    return settings().then(function (s) { if (subs.site) subs.site({ exists: !!s, data: function () { return s; } }); });
  }
  function removeFile(p) {
    var all = [].concat(p || []);
    if (!all.length) return Promise.resolve();
    return sb.storage.from(BUCKET).remove(all).then(function (r) {
      if (r.error || !r.data.length) console.warn('تعذّر حذف الملفات من التخزين:', all);
    });
  }
  function files(d) {
    var l = []; try { l = JSON.parse(d.media || '[]'); } catch (e) {}
    return [d.p, d.full].concat(l.map(function (m) { return m.p; })).filter(function (p, i, a) { return p && a.indexOf(p) === i; });
  }
  function pathOf(col, id) {
    if (col === 'services' || !isId(id)) return Promise.resolve([]);
    var c = col === 'gallery' ? 'storage_path' : 'image_path, extra';
    return sb.from(TABLE[col]).select(c).eq('id', id).maybeSingle().then(function (r) {
      var x = ok(r); if (!x) return [];
      return col === 'gallery' ? [x.storage_path] : files(x.extra || { p: x.image_path });
    });
  }

  var db = {
    collection: function (col) {
      return { onSnapshot: function (next, err) { subs[col] = next; load(col).catch(err); } };
    },
    doc: function (path) {
      var a = path.split('/'), col = a[0], id = a[1];
      if (col === 'settings') return {
        onSnapshot: function (next, err) { subs.site = next; emitSettings().catch(err); },
        set: function (d) {
          return settings().then(function (old) {
            return sb.from('yaqoub_settings').upsert({ key: 'site', value: JSON.stringify(d) }).then(function (r) {
              ok(r);
              var was = old && old.p2;
              return (was && was !== d.p2 ? removeFile(was) : Promise.resolve()).then(emitSettings);
            });
          });
        }
      };
      return {
        set: function (d) {
          return pathOf(col, id).then(function (was) {
            var row = toRow(col, d); if (isId(id)) row.id = id;
            return sb.from(TABLE[col]).upsert(row).then(function (r) {
              ok(r);
              var keep = files(d);
              return removeFile(was.filter(function (p) { return keep.indexOf(p) < 0; })).then(function () { return load(col); });
            });
          });
        },
        update: function (u) {
          var row = {}; if ('cap' in u) row.caption = u.cap; if ('cap_en' in u) row.caption_en = u.cap_en;
          return sb.from(TABLE[col]).update(row).eq('id', id).select('id').then(function (r) {
            if (!ok(r).length) throw new Error('لا توجد صلاحية');
            return load(col);
          });
        },
        delete: function () {
          return pathOf(col, id).then(function (p) {
            return sb.from(TABLE[col]).delete().eq('id', id).select('id').then(function (r) {
              if (!ok(r).length) throw new Error('لا توجد صلاحية');
              return removeFile(p).then(function () { return load(col); });
            });
          });
        }
      };
    }
  };

  var assets = {
    check: function (f) {
      if (!TYPES[f.type]) return 'الصيغة غير مدعومة (JPG أو PNG أو WEBP فقط)';
      if (f.size > 5 * 1024 * 1024) return 'الصورة أكبر من 5 ميجا';
    },
    video: function (f, dir) {
      if (!/^video\/(mp4|webm)$/.test(f.type)) return Promise.reject(new Error('صيغة الفيديو المدعومة: MP4 أو WEBM'));
      if (f.size > 50 * 1024 * 1024) return Promise.reject(new Error('حجم الفيديو أكبر من 50 ميجابايت'));
      var p = dir + '/' + crypto.randomUUID() + '.' + f.type.split('/')[1];
      return sb.storage.from(BUCKET).upload(p, f, { contentType: f.type }).then(function (r) {
        if (r.error) throw new Error('تعذّر رفع الفيديو');
        return { id: p };
      });
    },
    upload: function (blob, dir) {
      var p = dir + '/' + crypto.randomUUID() + '.' + TYPES[blob.type];
      return sb.storage.from(BUCKET).upload(p, blob, { contentType: blob.type }).then(function (r) {
        if (r.error) throw new Error(/security|unauthorized|policy/i.test(r.error.message) ? 'يجب تسجيل الدخول بحساب المدير' : 'تعذّر الرفع، تحقّق من الاتصال بالإنترنت');
        return { id: p };
      });
    }
  };

  /* الزر ظاهر، والدخول مطلوب عند الضغط عليه. الحماية الحقيقية من RLS */
  var user = { isOwner: function () { return Promise.resolve(true); } };
  var mail = function (n) {
    return 'u' + Array.from(new TextEncoder().encode(n.trim().toLowerCase()), function (c) { return c.toString(16).padStart(2, '0'); }).join('') + '@yaqoub.local';
  };
  function isAdmin() {
    return sb.auth.getSession().then(function (r) {
      return r.data.session ? sb.rpc('yaqoub_is_admin').then(function (a) { return a.data === true; }) : false;
    });
  }
  var MSG = { wrong_password: 'كلمة المرور الحالية غلط', long_name: 'الاسم أطول من 15 حرفًا', name_taken: 'الاسم مستخدم', short_password: 'يجب ألا تقل كلمة المرور الجديدة عن 6 خانات' };
  function dialog(title, fields, submit) {
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:110;display:grid;place-items:center;padding:20px;background:rgba(3,8,5,.8)';
    d.innerHTML = '<form class="fm" style="grid-template-columns:1fr;width:min(360px,100%)"><h3>' + title + '</h3>' +
      fields.map(function (f) { return '<label>' + f[1] + '<input name="' + f[0] + '" type="' + f[2] + '" autocomplete="off" autocapitalize="off"></label>'; }).join('') +
      '<p class="note" role="alert" style="margin:0"></p><button class="btn" type="submit" style="margin:0">تأكيد</button><button class="sm" type="button">إلغاء</button></form>';
    var form = d.firstChild, note = form.querySelector('[role=alert]'), go = form.querySelector('[type=submit]');
    form.querySelector('[type=button]').onclick = function () { d.remove(); };
    form.addEventListener('submit', function (e) {
      e.preventDefault(); e.stopPropagation(); go.disabled = true; note.textContent = 'يُرجى الانتظار...';
      submit(Object.fromEntries(new FormData(form))).then(function () { d.remove(); })
        .catch(function (x) { note.textContent = x.message; go.disabled = false; });
    });
    document.body.appendChild(d);
  }
  function login(done) {
    dialog('دخول لوحة التحكم', [['n', 'اسم المستخدم', 'text'], ['p', 'كلمة المرور', 'password']], function (v) {
      return sb.auth.signInWithPassword({ email: mail(v.n), password: v.p }).then(function (r) {
        if (r.error) throw new Error(r.error.status === 400 ? 'اسم المستخدم أو كلمة المرور غير صحيحة' : 'تعذّر الدخول، حاول مرة أخرى');
        return isAdmin().then(function (ok) { if (!ok) throw new Error('هذا الحساب لا يملك صلاحية المدير'); done(); });
      });
    });
  }
  function account() {
    dialog('تغيير الاسم وكلمة المرور', [['old', 'كلمة المرور الحالية', 'password'], ['n', 'اسم جديد (اتركه فارغًا إن لم ترد تغييره)', 'text'], ['p', 'كلمة سر جديدة (6 على الأقل)', 'password'], ['p2', 'أعد كتابة كلمة المرور الجديدة', 'password']], function (v) {
      if (v.p !== v.p2) return Promise.reject(new Error('كلمتا المرور غير متطابقتين'));
      if (!v.n.trim() && !v.p) return Promise.reject(new Error('اكتب اسم أو كلمة سر جديدة'));
      return sb.rpc('yaqoub_change_login', { current_pass: v.old, new_name: v.n, new_pass: v.p }).then(function (r) {
        if (r.error) throw new Error(MSG[r.error.message] || 'تعذّر التغيير');
        alert('تم التغيير');
      });
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'acc') return account();
    if (b.id === 'out') return sb.auth.signOut().then(function () { location.reload(); });
    if (b.dataset.act !== 'ao') return;
    if (b.dataset.pass) { delete b.dataset.pass; return; }
    e.stopImmediatePropagation();
    var open = function () { b.dataset.pass = 1; b.click(); };
    isAdmin().then(function (ok) { if (ok) open(); else login(open); });
  }, true);
  document.addEventListener('DOMContentLoaded', function () {
    var am = document.getElementById('am');
    new MutationObserver(function () {
      var t = am.querySelector('.tabs');
      if (t && !am.querySelector('#acc')) t.insertAdjacentHTML('beforeend', '<button type="button" id="acc">الحساب</button><button type="button" id="out">خروج</button>');
    }).observe(am, { childList: true });
  });

  window.MEDIA = url;
  window.SB = { client: sb, assets: assets, use: function (n) { return Promise.resolve({ db: db, user: user, assets: assets }[n]); } };
})();
