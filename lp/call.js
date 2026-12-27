// Shared by /thank-you, /confirmed and /add-to-calendar: what iClosed sends about the booked call, and the ways to open it.
// Nothing here is sent anywhere: the email address is only used to pick the right inbox when they press the button.
window.BSCall = (function(){
  var ua = navigator.userAgent || '';
  var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var android = /Android/i.test(ua);
  var inApp = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|Threads|LinkedInApp|TikTok|musical_ly|Bytedance/i.test(ua);
  var TITLE = 'Growth Call with BuildSignals (Leo Melaye)';

  function when(v){
    if (!v) return null;
    v = String(v).trim().replace(/ (\d{2}:?\d{2})$/, '+$1');           // a "+" in the address arrives as a space
    if (!/^\d{10}(\d{3})?$/.test(v) && !/(Z|[+-]\d{2}:?\d{2}|GMT|UTC)/i.test(v.slice(10))) return null;   // no time zone in it: show no time rather than a wrong one
    var d = /^\d{10}$/.test(v) ? new Date(v * 1000) : /^\d{13}$/.test(v) ? new Date(+v) : new Date(v);
    return isNaN(d) || d < new Date(2026, 0, 1) || d > new Date(2036, 0, 1) ? null : d;
  }
  function zone(z){ try { new Intl.DateTimeFormat('en-US', {timeZone: z}); return z || undefined; } catch (e) { return undefined; } }
  function read(query){
    var q = {}; try { new URLSearchParams(query || '').forEach(function(v, k){ q[k.toLowerCase().replace(/[^a-z]/g, '')] = v; }); } catch (e) {}
    var get = function(){ for (var i = 0; i < arguments.length; i++) if (q[arguments[i]]) return q[arguments[i]]; return ''; };
    var start = when(get('eventstarttime', 'starttime', 'eventstart', 'start')), end = when(get('eventendtime', 'endtime', 'eventend', 'end'));
    var email = get('inviteeemail', 'iclosedemail', 'email').replace(/ /g, '+');
    var id = get('previewid', 'callid', 'callpreviewid');
    return { start: start, end: start && end && end > start && end - start < 4 * 36e5 ? end : start ? new Date(+start + 18e5) : null,
      tz: zone(get('timezone', 'inviteetimezone')), email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? email : '', id: /^call_[\w-]+$/.test(id) ? id : '' };
  }
  function fmt(d, tz, o){ o.timeZone = tz; return new Intl.DateTimeFormat('en-US', o).format(d); }
  function time(d, tz){ return fmt(d, tz, {hour: 'numeric', minute: '2-digit'}).replace(/[\u202f\u00a0]/g, ' '); }
  function keep(c){ try { if (c.start) sessionStorage.setItem('bsCall', JSON.stringify({s: +c.start, e: +c.end, z: c.tz || '', i: c.id})); } catch (e) {} }
  function kept(){ try { var k = JSON.parse(sessionStorage.getItem('bsCall') || 'null'); return k ? {start: new Date(k.s), end: new Date(k.e), tz: zone(k.z), id: k.i || ''} : {}; } catch (e) { return {}; } }

  // ── Their inbox ──
  function tab(url){ return function(){ window.open(url, '_blank', 'noopener'); }; }
  var BOX = {
    gmail: function(mail){ return {label: 'Open my invite in Gmail', open: function(){ window.open('https://mail.google.com/mail/' + (mail ? '?authuser=' + encodeURIComponent(mail) : 'u/0/') + '#search/' + encodeURIComponent('in:anywhere subject:(Invitation Growth Call)'), '_blank', 'noopener'); }}; },
    office: function(){ return {label: 'Open my Outlook inbox', open: tab('https://outlook.office.com/mail/')}; },
    live: function(){ return {label: 'Open my Outlook inbox', open: tab('https://outlook.live.com/mail/0/')}; },
    yahoo: function(){ return {label: 'Open my Yahoo inbox', open: tab('https://mail.yahoo.com/')}; },
    aol: function(){ return {label: 'Open my AOL inbox', open: tab('https://mail.aol.com/')}; },
    icloud: function(){ return {label: 'Open my iCloud Mail', open: tab('https://www.icloud.com/mail')}; }
  };
  function inbox(mail, show){
    var dom = (mail.split('@')[1] || '').toLowerCase();
    var known = /^(gmail|googlemail)\./.test(dom) ? 'gmail' : /^(outlook|hotmail|live|msn)\./.test(dom) ? 'live' : /^(yahoo|ymail|rocketmail)\./.test(dom) ? 'yahoo' : /^aol\./.test(dom) ? 'aol' : /^(icloud|me|mac)\.com$/.test(dom) ? 'icloud' : '';
    if (known) return show([BOX[known](mail)]);
    var both = [BOX.gmail(''), BOX.office()]; both[0].label = 'Open Gmail'; both[1].label = 'Open Outlook';
    show(both);
    if (!dom || !window.fetch) return;
    // A company's own address: look up who runs its mail (only the domain name, the same lookup every mail server does)
    fetch('https://dns.google/resolve?type=MX&name=' + encodeURIComponent(dom)).then(function(r){ return r.json(); }).then(function(j){
      var mx = (j.Answer || []).map(function(a){ return a.data; }).join(' ').toLowerCase();
      if (/google|googlemail/.test(mx)) show([BOX.gmail(mail)]); else if (/outlook\.com|office365|microsoft/.test(mx)) show([BOX.office()]);
    }).catch(function(){});
  }

  // ── Their calendar, with everything filled in ──
  function stamp(d){ return d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''); }
  function words(c){ return 'Your growth call with BuildSignals, on Google Meet.' + (c.id ? ' Join here: ' + meet(c) : ' The link to join is in the calendar invite and email from Leo Melaye.'); }
  function meet(c){ return c.id ? 'https://app.api.iclosed.io/eventCalls/google-meet/' + c.id + '/redirect' : 'Google Meet'; }
  function outside(url){ return ios ? url.replace(/^https:/, 'x-safari-https:') : android ? 'intent://' + url.replace(/^https:\/\//, '') + '#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=' + encodeURIComponent(url) + ';end' : url; }
  // Facebook's and Instagram's own browser can't open a calendar or a contact card: hand it to the phone's real browser
  function go(url, failed){
    if (!inApp) { window.open(url, '_blank', 'noopener'); return; }
    var left = false, gone = function(){ if (document.visibilityState === 'hidden') left = true; };
    document.addEventListener('visibilitychange', gone); window.addEventListener('pagehide', function(){ left = true; });
    location.href = outside(url);
    setTimeout(function(){ document.removeEventListener('visibilitychange', gone); if (!left && failed) failed(); }, 1600);
  }
  function ics(c){
    var e = function(s){ return s.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;'); };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BuildSignals//Growth Call//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', 'UID:growth-call-' + (+c.start) + '@buildsignals.com', 'DTSTAMP:' + stamp(new Date()), 'DTSTART:' + stamp(c.start), 'DTEND:' + stamp(c.end),
      'SUMMARY:' + e(TITLE), 'DESCRIPTION:' + e(words(c)), 'LOCATION:' + e(meet(c)), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + e(TITLE), 'TRIGGER:-PT30M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  function file(c){ // the .ics: iPhones and Macs show their own "Add to Calendar" sheet for it
    var a = document.createElement('a');
    if (ios) a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics(c));
    else { a.href = URL.createObjectURL(new Blob([ics(c)], {type: 'text/calendar;charset=utf-8'})); a.download = 'BuildSignals call.ics'; }
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }
  function calendars(c){
    var t = encodeURIComponent(TITLE), d = encodeURIComponent(words(c)), l = encodeURIComponent(meet(c)), iso = function(x){ return x.toISOString().replace(/\.\d+/, ''); };
    var g = {label: 'Google', open: function(f){ go('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + t + '&dates=' + stamp(c.start) + '/' + stamp(c.end) + '&details=' + d + '&location=' + l, f); }};
    var a = {label: 'Apple', open: function(f){ inApp ? go('https://apply.buildsignals.com/add-to-calendar?start=' + (+c.start) + '&end=' + (+c.end), f) : file(c); }};
    var o = {label: 'Outlook', open: function(f){ go('https://outlook.' + (/@(outlook|hotmail|live|msn)\./i.test(c.email || '') ? 'live.com/calendar/0' : 'office.com/calendar') + '/action/compose?subject=' + t + '&startdt=' + iso(c.start) + '&enddt=' + iso(c.end) + '&body=' + d + '&location=' + l, f); }};
    return android ? [g, o] : ios ? [a, g, o] : [g, a, o];
  }
  return { phone: ios || android, ios: ios, android: android, inApp: inApp, read: read, fmt: fmt, time: time, keep: keep, kept: kept, inbox: inbox, calendars: calendars, file: file, go: go };
})();
