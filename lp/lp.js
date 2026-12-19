// Ad landing pages: load the same iClosed calendar as apply.buildsignals.com.
// The ad's UTM tags (and fbclid) are passed through, so iClosed records where each booking came from.
// iClosed fires the pixel's "Call booked" event (invitee_meeting_scheduled) that the campaign optimizes on,
// and posts each booking to GHL (BuildSignals sub-account inbound webhook), same as the main page.
(function(){
  var mount = document.getElementById('calmount');
  if (!mount || mount.querySelector('.iclosed-widget')) return;
  // Step-by-step form in front of the calendar (lp/steps.js, Smartcore format). Preview only for now: ?steps=1.
  if (/(^|[?&])steps=1(&|$)/.test(location.search.slice(1))) {
    var sf = document.createElement('script');
    sf.src = '/lp/steps.js';
    document.body.appendChild(sf);
    return;
  }
  var url = 'https://app.iclosed.io/e/buildsignals/strategy-call';
  if (location.search && location.search.length > 1) url += '?' + location.search.slice(1);
  var w = document.createElement('div');
  w.className = 'iclosed-widget';
  w.setAttribute('data-url', url);
  w.setAttribute('title', 'Strategy call');
  w.style.width = '100%';
  w.style.height = '620px';
  mount.appendChild(w);
  var s = document.createElement('script');
  s.type = 'text/javascript';
  s.async = true;
  s.src = 'https://app.iclosed.io/assets/widget.js';
  document.body.appendChild(s);
})();
