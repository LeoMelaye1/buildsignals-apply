// Step-by-step booking form for the ad landing pages, in the format of book.smartcoremedia.com/roofing-leads
// (Leo, Dec 18 2026): one question per screen, the first three are one tap, then iClosed opens on the time slots
// with every answer already filled in, so the "Call booked" pixel event and the GHL sync stay exactly as they were.
// iClosed reads the answers from URL parameters: iclosedName / iclosedPhone / iclosedEmail, and each custom
// question's Identifier. Choice answers must match iClosed's choices word for word, or iClosed drops them.
// "Pre-qualified form skipping" (Event > Invitee Questions) sends a fully prefilled visitor straight to the slots.
(function(){
  var mount = document.getElementById('calmount');
  if (!mount || mount.querySelector('.sf')) return;

  // Under $40K a month is stopped, the same as the calendar on buildsignals.com (Leo, Dec 19 2026; it was $80K for a day).
  var SMALL = ["We're not the right fit just yet.",
    'Our program works best for companies doing more than $40K a month. Come back when you get there, and we will be glad to talk.'];

  var STEPS = [
    { id: 'role', kind: 'choice', q: 'What is your role in the business?',
      choices: [
        { label: 'Owner' },
        { label: 'Manager (any department)' },
        { label: 'Sales rep / W2 / 1099', stop: ['These calls are for owners and managers.',
          'Send this page to the owner of your company so they can pick a time.'] }
      ] },
    { id: 'revenue', kind: 'choice', q: 'What is the size of your business?', hint: 'Average monthly revenue',
      param: 'yearly-revenue',
      // iClosed has no "$40K to $80K" answer of its own, so it is sent as the one that covers it, "$20K to $80K".
      choices: [ { label: 'Under $40K', stop: SMALL }, { label: '$40K to $80K', value: '$20K to $80K' }, { label: '$80K to $250K' }, { label: '$250K+' } ] },
    { id: 'speed', kind: 'choice', q: 'How fast do you want to start booking more jobs?',
      hint: 'Limited spots per market. We only work with companies serious about scaling.',
      param: 'how-fast-do-you-want-to-start-booking-more-jobs-limited-spots-per-market-we-only-work-with-companies-serious-about-scaling',
      choices: [
        { label: 'I need jobs on my calendar ASAP' },
        { label: 'Within the next 30 days' },
        { label: 'Just looking, not ready to scale yet', value: 'Just looking - Not ready to scale yet',
          stop: ['No rush.', 'These calls are for companies ready to take on more jobs now. Come back to this page when you are ready and pick a time.'] }
      ] },
    { id: 'name', kind: 'text', q: "What's your name?", placeholder: 'First and last name', param: 'iclosedName', auto: 'name',
      check: function(v){ return v.length >= 2 ? '' : 'Please enter your name.'; } },
    { id: 'phone', kind: 'tel', q: 'Best phone number?', placeholder: '(555) 555-5555', param: 'iclosedPhone', auto: 'tel',
      check: function(v){ var d = v.replace(/\D/g, ''); return (d.length === 10 || (d.length === 11 && d[0] === '1')) ? '' : 'Please enter a 10-digit phone number.'; },
      out: function(v){ var d = v.replace(/\D/g, ''); return d.length === 10 ? '1' + d : d; } },
    { id: 'email', kind: 'email', q: 'Email', placeholder: 'you@company.com', param: 'iclosedEmail', auto: 'email',
      check: function(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email.'; } },
    { id: 'company', kind: 'text', q: 'Company name', placeholder: 'Your company', auto: 'organization',
      param: 'company-name-only-apply-if-you-ownrun-your-window-company',
      check: function(v){ return v.length >= 2 ? '' : 'Please enter your company name.'; } }
  ];

  var css = [
    '.sf{max-width:640px;margin:6px auto 0;border:1px solid var(--line,#E4E0D6);border-radius:14px;background:#fff;box-shadow:0 12px 32px rgba(14,20,22,.08);overflow:hidden;text-align:left}',
    '.sf-bar{height:4px;background:#F1EEE6}.sf-bar span{display:block;height:100%;width:0;background:var(--accent,#E0322B);transition:width .35s ease}',
    '.sf-body{padding:30px 28px 8px;min-height:292px}',
    '.sf-step{animation:sfin .28s ease both}@keyframes sfin{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}',
    '.sf-q{font-family:Poppins,system-ui,sans-serif;font-weight:600;font-size:clamp(19px,2.4vw,24px);line-height:1.35;margin:0;color:var(--ink,#111)}',
    '.sf-n{color:var(--accent,#E0322B);font-size:.78em;margin-right:8px;white-space:nowrap}.sf-req{color:var(--accent,#E0322B)}',
    '.sf-hint{color:var(--muted,#6B675C);font-size:15px;line-height:1.45;margin:8px 0 0}',
    '.sf-choices{display:grid;gap:10px;margin-top:20px;max-width:460px}',
    '.sf-c{display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:600 17px/1.3 Barlow,system-ui,sans-serif;padding:12px 14px;border:1.5px solid var(--line,#E4E0D6);border-radius:10px;background:#fff;color:var(--ink,#111);cursor:pointer;transition:border-color .15s,background .15s}',
    '.sf-c:hover,.sf-c:focus-visible{border-color:var(--accent,#E0322B);background:#FDF4F3;outline:none}.sf-c.on{border-color:var(--accent,#E0322B);background:#FCE9E8}',
    '.sf-k{flex:none;display:inline-grid;place-items:center;width:26px;height:26px;border-radius:6px;border:1.5px solid var(--accent,#E0322B);color:var(--accent,#E0322B);font:700 13px Poppins,system-ui,sans-serif}.sf-c.on .sf-k{background:var(--accent,#E0322B);color:#fff}',
    '.sf-in{display:block;width:100%;max-width:470px;box-sizing:border-box;font:500 22px Barlow,system-ui,sans-serif;padding:10px 2px;border:0;border-bottom:2px solid var(--line,#E4E0D6);border-radius:0;outline:none;background:transparent;color:var(--ink,#111);margin-top:18px}',
    '.sf-in:focus{border-bottom-color:var(--accent,#E0322B)}.sf-in::placeholder{color:#B9B4A8}',
    '.sf-err{color:var(--accent,#E0322B);font-size:14px;min-height:20px;margin-top:8px}',
    '.sf-row{display:flex;align-items:center;gap:14px;margin-top:4px}',
    '.sf-ok{font:700 17px Poppins,system-ui,sans-serif;padding:11px 24px;border-radius:10px;border:0;background:var(--accent,#E0322B);color:#fff;cursor:pointer}',
    '.sf-enter{font-size:13px;color:var(--muted,#6B675C)}@media (hover:none){.sf-enter{display:none}}',
    '.sf-nav{display:flex;justify-content:space-between;align-items:center;min-height:24px;padding:10px 28px 18px}',
    '.sf-back{background:none;border:0;color:var(--muted,#6B675C);font:600 14px Barlow,system-ui,sans-serif;cursor:pointer;padding:6px 0}.sf-back[hidden]{display:none}',
    '.sf-count{font:12px "Courier New",monospace;letter-spacing:.2em;color:var(--muted,#6B675C);text-transform:uppercase}',
    '.sf-end{text-align:center;padding:8px 0 12px}.sf-end .sf-q{text-align:center}.sf-end .sf-hint{max-width:440px;margin:10px auto 0}',
    '.sf-calhead{text-align:center;padding:24px 22px 4px}.sf-calhead .sf-hint{margin-top:6px}',
    '.sf-cal{padding:0 4px 6px}',
    '@media (max-width:560px){.sf-body{padding:24px 18px 6px;min-height:280px}.sf-nav{padding:10px 18px 16px}.sf-in{font-size:20px}}'
  ].join('');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var answers = {};
  var idx = 0;
  var ended = false; // true while a "not a fit" message is showing; Back returns to the same question

  var box = document.createElement('div');
  box.className = 'sf';
  box.setAttribute('role', 'form');
  box.setAttribute('aria-label', 'Book your call');
  box.innerHTML = '<div class="sf-bar"><span></span></div><div class="sf-body" aria-live="polite"></div>' +
    '<div class="sf-nav"><button type="button" class="sf-back">&larr; Back</button><span class="sf-count"></span></div>';
  mount.appendChild(box);
  var bar = box.querySelector('.sf-bar span');
  var body = box.querySelector('.sf-body');
  var back = box.querySelector('.sf-back');
  var count = box.querySelector('.sf-count');

  back.addEventListener('click', function(){ if (ended) { ended = false; render(); } else if (idx > 0) { idx--; render(); } });

  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function progress(n){ bar.style.width = Math.round(n / STEPS.length * 100) + '%'; }

  function question(step, i){
    var p = el('p', 'sf-q');
    var n = el('span', 'sf-n', (i + 1) + ' \u2192');
    p.appendChild(n);
    p.appendChild(document.createTextNode(step.q + ' '));
    p.appendChild(el('span', 'sf-req', '*'));
    return p;
  }

  function render(){
    var step = STEPS[idx];
    progress(idx);
    back.hidden = idx === 0;
    count.textContent = (idx + 1) + ' of ' + STEPS.length;
    body.innerHTML = '';
    var wrap = el('div', 'sf-step');
    wrap.appendChild(question(step, idx));
    if (step.hint) wrap.appendChild(el('p', 'sf-hint', step.hint));

    if (step.kind === 'choice') {
      var list = el('div', 'sf-choices');
      step.choices.forEach(function(c, k){
        var b = el('button', 'sf-c');
        b.type = 'button';
        b.appendChild(el('span', 'sf-k', String(k + 1)));
        b.appendChild(document.createTextNode(c.label));
        if (answers[step.id] === c) b.classList.add('on');
        b.addEventListener('click', function(){ pick(step, c, b); });
        list.appendChild(b);
      });
      wrap.appendChild(list);
      body.appendChild(wrap);
    } else {
      var input = el('input', 'sf-in');
      input.type = step.kind;
      input.name = step.id;
      input.placeholder = step.placeholder || '';
      input.autocomplete = step.auto || 'on';
      if (step.kind === 'tel') input.inputMode = 'tel';
      input.value = answers[step.id] || '';
      input.setAttribute('aria-label', step.q);
      var err = el('div', 'sf-err');
      var row = el('div', 'sf-row');
      var ok = el('button', 'sf-ok', 'OK \u2713');
      ok.type = 'button';
      row.appendChild(ok);
      row.appendChild(el('span', 'sf-enter', 'press Enter \u21B5'));
      var submit = function(){
        var v = input.value.trim();
        var problem = step.check ? step.check(v) : '';
        if (problem) { err.textContent = problem; input.focus(); return; }
        answers[step.id] = v;
        next();
      };
      ok.addEventListener('click', submit);
      input.addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); submit(); } });
      input.addEventListener('input', function(){ err.textContent = ''; });
      wrap.appendChild(input);
      wrap.appendChild(err);
      wrap.appendChild(row);
      body.appendChild(wrap);
      // Focus only once the visitor has started, so the page doesn't jump to the form on load.
      if (idx > 0) setTimeout(function(){ try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } }, 60);
    }
  }

  function pick(step, c, b){
    answers[step.id] = c;
    var all = body.querySelectorAll('.sf-c');
    for (var i = 0; i < all.length; i++) all[i].classList.remove('on');
    b.classList.add('on');
    setTimeout(function(){ if (c.stop) return notFit(c.stop); next(); }, 220);
  }

  function next(){
    if (idx < STEPS.length - 1) { idx++; render(); } else { done(); }
  }

  // Number keys pick a choice, like Typeform.
  document.addEventListener('keydown', function(e){
    var step = STEPS[idx];
    if (!step || step.kind !== 'choice' || !box.isConnected || body.querySelector('.sf-end, .sf-calhead')) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= step.choices.length) {
      var btn = body.querySelectorAll('.sf-c')[n - 1];
      if (btn) btn.click();
    }
  });

  function notFit(msg){
    ended = true;
    progress(STEPS.length);
    back.hidden = false;
    count.textContent = '';
    body.innerHTML = '';
    var w = el('div', 'sf-step sf-end');
    w.appendChild(el('p', 'sf-q', msg[0]));
    w.appendChild(el('p', 'sf-hint', msg[1]));
    body.appendChild(w);
  }

  function done(){
    var extra = {};
    STEPS.forEach(function(s){
      if (!s.param) return;
      var a = answers[s.id];
      if (a == null) return;
      var v = typeof a === 'object' ? (a.value || a.label) : (s.out ? s.out(a) : a);
      extra[s.param] = v;
    });
    progress(STEPS.length);
    box.querySelector('.sf-nav').style.display = 'none';
    body.style.padding = '0';
    body.style.minHeight = '0';
    body.innerHTML = '';
    var first = String(answers.name || '').split(/\s+/)[0];
    var head = el('div', 'sf-calhead sf-step');
    head.appendChild(el('p', 'sf-q', (first ? 'Thanks, ' + first + '. ' : '') + 'Last step: pick a time.'));
    head.appendChild(el('p', 'sf-hint', 'Choose a day and time for your call below.'));
    var cal = el('div', 'sf-cal');
    body.appendChild(head);
    body.appendChild(cal);
    try { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
    loadCalendar(cal, extra);
  }

  // Same calendar as lp/lp.js, plus the answers. The ad's UTM tags (and fbclid) still pass through.
  // Answers go only into iClosed's own address, never this page's, so the pixel never sees them.
  function loadCalendar(target, extra){
    var parts = location.search.replace(/^\?/, '').split('&').filter(function(x){ return x && !/^steps=/.test(x); });
    Object.keys(extra).forEach(function(k){ parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(extra[k])); });
    var url = 'https://app.iclosed.io/e/buildsignals/strategy-call' + (parts.length ? '?' + parts.join('&') : '');
    var w = document.createElement('div');
    w.className = 'iclosed-widget';
    w.setAttribute('data-url', url);
    w.setAttribute('title', 'Strategy call');
    w.style.width = '100%';
    w.style.height = '620px';
    target.appendChild(w);
    var s = document.createElement('script');
    s.type = 'text/javascript';
    s.async = true;
    s.src = 'https://app.iclosed.io/assets/widget.js';
    document.body.appendChild(s);
  }

  render();
})();
