// Every landing page loads the iClosed calendar from here. There are two calendars (iClosed events), the same in everything
// except who may book (Leo, Dec 28 2026):
//   strategy-call-80k   people from the pay per lead ads ($87 a lead): $80K a month and up. Everybody it stops goes to /not-a-fit-80k.
//   strategy-call       everybody else (pay per appointment): $40K a month and up. Everybody it stops goes to /not-a-fit.
// iClosed asks all the questions itself and also stops sales reps and "Just looking"
// (event > Invitee Questions and Disqualification; Business plan; Leo, Dec 19 2026: iClosed only).
// A change to one event (questions, days, hours) has to be made in the other one too.
// The ad's UTM tags (and fbclid) are passed through, so iClosed records where each booking came from.
// iClosed fires the pixel's "Call booked" event (invitee_meeting_scheduled) that the campaign optimizes on, for both events,
// and posts each booking to GHL (BuildSignals sub-account inbound webhook).
(function(){
  var mount = document.getElementById('calmount');
  if (!mount || mount.querySelector('.iclosed-widget')) return;
  // Pay per lead = one of its four pages, or an ad link whose utm_campaign has ppl and the price in it (ppl87-dec26)
  var payPerLead = /^\/(per-lead|under-10-percent|new-way|beat-them)(\.html)?\/?$/i.test(location.pathname) ||
    /[?&]utm_campaign=[^&]*ppl\d/i.test(location.search);
  var url = 'https://app.iclosed.io/e/buildsignals/' + (payPerLead ? 'strategy-call-80k' : 'strategy-call');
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
