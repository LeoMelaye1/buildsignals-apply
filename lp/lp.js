// Every landing page loads the iClosed calendar from here.
// iClosed asks all the questions itself and stops companies under $40K a month (was $80K from Dec 20 to Dec 26 2026), sales reps and "Just looking"
// (event > Invitee Questions and Disqualification; Business plan; Leo, Dec 19 2026: iClosed only). It sends them to /not-a-fit.
// The ad's UTM tags (and fbclid) are passed through, so iClosed records where each booking came from.
// iClosed fires the pixel's "Call booked" event (invitee_meeting_scheduled) that the campaign optimizes on,
// and posts each booking to GHL (BuildSignals sub-account inbound webhook).
(function(){
  var mount = document.getElementById('calmount');
  if (!mount || mount.querySelector('.iclosed-widget')) return;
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
