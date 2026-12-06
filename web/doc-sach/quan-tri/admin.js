(function () {
  'use strict';
  const DEMO = !!window.SACH_DEMO;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const dmy = (iso) => { if (!iso) return '–'; const d = new Date(iso); return isNaN(d) ? esc(iso) : d.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
  const ymd2dmy = (s) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s)) ? s.split('-').reverse().join('/') : '';
  let KEY = '', LIST = [];

  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove('show'), 2800); }

  // Dữ liệu mẫu cho bản xem thử
  const demoDB = [
    { code: 'SB21-DEMO', phone: '0900000000', name: 'Học viên mẫu Thu Hà', books: ['khoe-dep-tu-goc'], active: true, devices: [{ id: 'a' }], lastLogin: new Date().toISOString(), until: '' },
    { code: 'SB21483920', phone: '0912345678', name: 'Nguyễn Thị Lan (mẫu)', books: ['khoe-dep-tu-goc', 'an-thong-minh-tap-1', 'an-thong-minh-tap-2', 'an-thong-minh-tap-3', 'an-thong-minh-tap-4', 'healthy-beautiful-from-the-root-en'], active: true, devices: [{ id: 'a' }, { id: 'b' }], lastLogin: '2026-11-17T08:12:00Z', until: '' },
    { code: 'SB21729104', phone: '0987654321', name: 'Trần Minh Đức (mẫu)', books: ['khoe-dep-tu-goc'], active: false, devices: [], lastLogin: '', until: '2027-06-30', note: 'Hoàn tiền' },
  ];
  async function call(path, body) {
    if (DEMO) {
      await new Promise((r) => setTimeout(r, 200));
      if (KEY !== 'demo') return { ok: false, err: 'Sai khoá quản trị.' };
      if (path === 'danh-sach') return { ok: true, list: JSON.parse(JSON.stringify(demoDB)) };
      if (path === 'luu') {
        const saved = [];
        for (const r of body.rows) {
          const phone = String(r.phone || '').replace(/\D/g, '');
          let code = String(r.code || '').toUpperCase().replace(/\s+/g, '');
          if (!code && phone.length >= 9) { const ex = demoDB.find((d) => d.phone.slice(-9) === phone.slice(-9)); code = ex ? ex.code : 'SB' + phone; }
          if (code.length < 4 || phone.length < 9) continue;
          let x = demoDB.find((d) => d.code === code);
          if (!x) { x = { code, devices: [] }; demoDB.unshift(x); }
          Object.assign(x, { phone, name: r.name || x.name || '', books: r.books && r.books.length ? r.books : ['khoe-dep-tu-goc'], until: r.until || '', active: true });
          saved.push(code);
        }
        return { ok: true, saved };
      }
      const x = demoDB.find((d) => d.code === body.code);
      if (!x) return { ok: false, err: 'Không tìm thấy mã.' };
      if (path === 'xoa') demoDB.splice(demoDB.indexOf(x), 1);
      if (path === 'khoa') x.active = false;
      if (path === 'mo') x.active = true;
      if (path === 'go-thiet-bi') x.devices = [];
      return { ok: true };
    }
    const r = await fetch('/api/sach/admin/' + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'X-Admin-Key': KEY, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    }).catch(() => null);
    if (!r) return { ok: false, err: 'Không kết nối được.' };
    return r.json().catch(() => ({ ok: false, err: 'Lỗi hệ thống.' }));
  }

  const VI = 'khoe-dep-tu-goc', ENB = 'healthy-beautiful-from-the-root-en';
  const ATM = [1, 2, 3, 4].map((i) => 'an-thong-minh-tap-' + i), ESL = [1, 2, 3, 4].map((i) => 'eat-smart-live-long-vol-' + i);
  const M101 = '101-mon-an-tre-hoa-khang-viem', R101 = '101-youthful-anti-inflammatory-recipes-en';
  const MINI_VI = Array.from({ length: 10 }, (_, i) => 'sach-nho-' + String(i + 1).padStart(2, '0') + '-vi');   // 02/12: Bộ sách nhỏ 10 cuốn
  const MINI_EN = Array.from({ length: 10 }, (_, i) => 'mini-cookbook-' + String(i + 1).padStart(2, '0') + '-en');
  const ALLB = [VI, ...ATM, M101, ...MINI_VI, ENB, ...ESL, R101, ...MINI_EN];
  const SHORT = { [VI]: 'Khỏe đẹp từ gốc', [ENB]: 'Healthy &amp; Beautiful (Anh)', [M101]: '101 món ăn', [R101]: '101 Recipes (Anh)' };
  ATM.forEach((id, i) => (SHORT[id] = 'Ăn thông minh T' + (i + 1))); ESL.forEach((id) => (SHORT[id] = 'Eat Smart V' + id.slice(-1) + ' (Anh)'));
  const bookNames = (b) => (b && b.length ? b : [VI]).map((x) => (SHORT[x] || x).replace(/ /g, '&nbsp;')).join(', ');
  const CODES = { VI: [VI], VIET: [VI], EN: [ENB], ANH: [ENB], ATM, ESL, TATCA: ALLB, ALL: ALLB, ATM1: [ATM[0]], ATM2: [ATM[1]], ATM3: [ATM[2]], ATM4: [ATM[3]], ESL1: [ESL[0]], ESL2: [ESL[1]], ESL3: [ESL[2]], ESL4: [ESL[3]], MON101: [M101], REC101: [R101], SACHNHO: MINI_VI, MINI: MINI_EN, NAUAN: [M101, R101, ...MINI_VI, ...MINI_EN] };
  const parseBooks = (t) => {
    t = String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toUpperCase().replace(/\s+/g, '');
    if (!t) return [VI];
    const out = new Set();
    for (const k of t.split(/[+|/]+/)) (CODES[k] || (ALLB.includes(k.toLowerCase()) ? [k.toLowerCase()] : [])).forEach((x) => out.add(x));
    return ALLB.filter((x) => out.has(x));
  };
  async function load() {
    const r = await call('danh-sach');
    if (!r.ok) { $('#aErr').textContent = r.err; $('#aErr').hidden = false; $('#aMain').hidden = true; $('#aLogin').hidden = false; return false; }
    LIST = r.list.sort((a, b) => String(b.updated || b.created || '').localeCompare(String(a.updated || a.created || '')));
    draw(); return true;
  }
  function draw() {
    const q = $('#q').value.trim().toLowerCase();
    const L = LIST.filter((x) => !q || [x.code, x.name, x.phone].join(' ').toLowerCase().includes(q));
    $('#cnt').textContent = `· ${LIST.length} mã, ${LIST.filter((x) => x.active !== false).length} đang mở`;
    $('#tb').innerHTML = L.map((x) => {
      const on = x.active !== false && !(x.until && x.until < new Date().toISOString().slice(0, 10));
      return `<tr><td data-l="Mã"><div><b>${esc(x.code)}</b></div></td><td data-l="Học viên"><div>${esc(x.name || '').replace(/ (\S+)$/, '&nbsp;$1')}<br><span class="mini">${esc(x.phone || '')}</span><br><span class="mini">Sách: ${bookNames(x.books)}</span></div></td>
      <td data-l="Trạng thái"><div><span class="pill ${on ? 'on' : 'off'}">${on ? 'Đang mở' : (x.active === false ? 'Đã khoá' : 'Hết hạn')}</span>${x.until ? `<br><span class="mini">Hạn ${ymd2dmy(x.until)}</span>` : ''}${x.note ? `<br><span class="mini">${esc(x.note)}</span>` : ''}</div></td>
      <td data-l="Thiết bị"><div>${(x.devices || []).length}/3 thiết bị</div></td>
      <td data-l="Mở gần nhất"><div>${dmy(x.lastLogin)}</div></td>
      <td class="tdacts"><div class="acts">${x.active === false ? `<button data-a="mo" data-c="${esc(x.code)}">Mở lại</button>` : `<button data-a="khoa" data-c="${esc(x.code)}">Khoá</button>`}
      <button data-a="go-thiet-bi" data-c="${esc(x.code)}">Gỡ thiết bị</button><button data-a="xoa" data-c="${esc(x.code)}">Xoá</button></div></td></tr>`;
    }).join('') || '<tr><td colspan="6">Chưa có mã nào.</td></tr>';
  }

  $('#aDemo').hidden = !DEMO;
  $('#aGo').addEventListener('click', async () => {
    KEY = $('#aKey').value.trim(); $('#aErr').hidden = true;
    if (await load()) { $('#aLogin').hidden = true; $('#aMain').hidden = false; }
  });
  $('#aKey').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#aGo').click(); });
  $('#q').addEventListener('input', draw);
  $('#nAll').addEventListener('click', () => document.querySelectorAll('.nBook').forEach((x) => (x.checked = true)));
  $('#nNone').addEventListener('click', () => document.querySelectorAll('.nBook').forEach((x) => (x.checked = false)));
  $('#nSave').addEventListener('click', async () => {
    const books = [...document.querySelectorAll('.nBook:checked')].map((x) => x.value);
    if (!books.length) { toast('Vui lòng chọn ít nhất một cuốn sách.'); return; }
    const row = { code: $('#nCode').value, phone: $('#nPhone').value, name: $('#nName').value, until: $('#nUntil').value, books };
    const r = await call('luu', { rows: [row] });
    if (!r.ok || !r.saved.length) { toast(r.err || 'Kiểm tra lại mã (từ 4 ký tự) và số điện thoại.'); return; }
    toast('Đã mở quyền đọc sách cho ' + r.saved[0]);
    ['#nCode', '#nPhone', '#nName', '#nUntil'].forEach((s) => ($(s).value = ''));
    load();
  });
  $('#bulkSave').addEventListener('click', async () => {
    const rows = $('#bulk').value.split(/\r?\n/).map((l) => l.split(/\t|,|;/).map((s) => s.trim())).filter((c) => c[0])
      .filter((c) => !/^mã/i.test(c[0])).map((c) => ({ code: c[0], phone: c[1], name: c[2] || '', until: /^\d{4}-\d{2}-\d{2}$/.test(c[3] || '') ? c[3] : '', books: parseBooks(c[4]) }));
    if (!rows.length) { toast('Chưa có dòng nào.'); return; }
    const r = await call('luu', { rows });
    if (!r.ok) { toast(r.err); return; }
    toast(`Đã nhập ${r.saved.length}/${rows.length} dòng`); $('#bulk').value = ''; load();
  });
  $('#tb').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a, code = b.dataset.c;
    if (a === 'xoa' && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Bấm lần nữa để xoá'; setTimeout(() => { b.dataset.sure = ''; b.textContent = 'Xoá'; }, 4000); return; }
    const r = await call(a, { code });
    toast(r.ok ? ({ mo: 'Đã mở lại ', khoa: 'Đã khoá ', 'go-thiet-bi': 'Đã gỡ hết thiết bị của ', xoa: 'Đã xoá ' })[a] + code : r.err);
    load();
  });
  $('#csv').addEventListener('click', () => {
    const rows = [['Mã học viên', 'Số điện thoại', 'Họ tên', 'Trạng thái', 'Hạn đọc', 'Sách', 'Số thiết bị', 'Lần mở gần nhất']]
      .concat(LIST.map((x) => [x.code, x.phone, x.name, x.active === false ? 'Đã khoá' : 'Đang mở', x.until || '', bookNames(x.books).replace(/&nbsp;/g, ' '), (x.devices || []).length, x.lastLogin || '']));
    const csv = '\ufeff' + rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'ma-doc-sach-sbody.csv'; document.body.appendChild(a); a.click(); a.remove();
  });
})();
