(function () {
  var $ = function (s) { return document.querySelector(s); };
  // Where this visit came from (?ref= or ?utm_source=), kept for the visit and sent with checkout.
  // The thank-you page's ?ref= is the order number, not a source.
  try {
    var q0 = new URLSearchParams(location.search);
    var src = (q0.get('ref') || q0.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
    if (src && !$('#key-status')) sessionStorage.setItem('cc_ref', src);
  } catch (e) {}

  // The live prices from the shop catalog (what checkout charges); Coming soon until buyable.
  // data-cc-price="<catalog id>" shows that product's price; data-buy="<catalog id>" is its Buy button.
  var buys = document.querySelectorAll('[data-buy]'), prices = document.querySelectorAll('[data-cc-price]');
  var fmt = function (n) { return '$' + (n % 1 ? n.toFixed(2) : n.toFixed(0)); };
  if (buys.length || prices.length) fetch('/api/catalog').then(function (r) { return r.json(); }).then(function (d) {
    var by = {};
    (d.products || []).forEach(function (x) { by[x.sku] = x; });
    var live = function (sku) { var p = by[sku]; return p ? +(p.sale_price || p.price) : 0; };
    prices.forEach(function (e) { var n = live(e.getAttribute('data-cc-price') || 'cleancut-lifetime'); if (n > 0) e.textContent = fmt(n); });
    // "Launch prices" is only true while both prices are still the launch prices.
    var launch = {"cleancut-lifetime": 5.99, "cleancut-cleaner": 2.99};
    var still = Object.keys(launch).every(function (k) { return Math.abs(live(k) - launch[k]) < 0.001; });
    document.querySelectorAll('[data-launch]').forEach(function (e) { e.hidden = !still; });
    var closed = 0;
    buys.forEach(function (b) {
      var p = by[b.getAttribute('data-buy') || 'cleancut-lifetime'];
      if (p && p.buyable) return;
      closed++;
      b.setAttribute('aria-disabled', 'true'); b.textContent = 'Coming soon';
    });
    if (closed) document.querySelectorAll('[data-soon]').forEach(function (e) { e.hidden = false; });
  }).catch(function () {});

  // Copy buttons on the command boxes in the guides.
  if (navigator.clipboard) document.querySelectorAll('.codebox .copy').forEach(function (b) {
    b.hidden = false;
    b.onclick = function () {
      var t = b.parentNode.querySelector('pre').innerText.replace(/\n+$/, '');
      navigator.clipboard.writeText(t).then(function () {
        b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 2000);
      }, function () { b.textContent = 'Select it to copy'; });
    };
  });

  var source = function () { try { return sessionStorage.getItem('cc_ref') || ''; } catch (e) { return ''; } };
  var names = { cleaner: 'CleanCut Cleaner', suite: 'CleanCut Suite' };

  // /cleancut/buy/?edition=cleaner|suite: start checkout straight away. No edition: let them choose.
  if ($('#buy-status')) {
    var edition = (new URLSearchParams(location.search).get('edition') || '').toLowerCase();
    if (!names[edition]) {
      $('#buy-status').hidden = true; $('#buy-choose').hidden = false;
    } else {
      var ref = source(), body = { edition: edition };
      if (ref) body.ref = ref;
      fetch('/api/cleancut/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
        .then(function (x) {
          if (x.s === 200 && x.j.url) { location.href = x.j.url; return; }
          $('#buy-status').innerHTML = x.s === 503
            ? '<h1>Almost ready</h1><p class="lede">' + names[edition] + ' goes on sale very soon. Install it now and the free trial cleans 3 movies and 10 TV episodes with every feature.</p><p class="cta"><a class="btn" href="/cleancut/install/">Install the free trial</a> <a class="btn ghost" href="/cleancut/">Back</a></p>'
            : x.s === 429 ? '<h1>One moment</h1><p class="lede">Too many tries from this connection. Please try again in a few minutes.</p>'
            : '<h1>Checkout is unavailable</h1><p class="lede">The payment page couldn\'t be opened. Please try again in a minute.</p><p class="cta"><a class="btn" href="/cleancut/buy/?edition=' + edition + '">Try again</a></p>';
        }).catch(function () { $('#buy-status').innerHTML = '<h1>No connection</h1><p class="lede">Check your internet connection and <a href="/cleancut/buy/?edition=' + edition + '">try again</a>.</p>'; });
    }
  }

  // /cleancut/upgrade/: the shop checks the Cleaner key (or its order number), then opens checkout.
  var u = $('#upgrade-form');
  if (u) u.onsubmit = function (e) {
    e.preventDefault();
    var v = u.key.value.trim(), btn = u.querySelector('button'), out = $('#up-status');
    if (!v) return;
    var body = /^[a-z]{2}-[a-z0-9]{5}$/i.test(v) ? { reference: v } : { key: v }, ref = source();
    if (ref) body.ref = ref;
    btn.disabled = true; out.className = ''; out.textContent = 'Checking your key…';
    fetch('/api/cleancut/upgrade', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }, function () { return { s: r.status, j: {} }; }); })
      .then(function (x) {
        if (x.s === 200 && x.j.url) { location.href = x.j.url; return; }
        btn.disabled = false; out.className = 'note';
        out.textContent = x.s === 503 ? 'Upgrades open very soon. Your CleanCut Cleaner keeps working in the meantime.'
          : x.s === 429 ? 'Too many tries from this connection. Please try again in a few minutes.'
          : x.s === 502 ? 'The payment page couldn\'t be opened. Please try again in a minute.'
          : (typeof x.j.detail === 'string' ? x.j.detail : 'That didn\'t work. Please check your key and try again.');
      }).catch(function () { btn.disabled = false; out.className = 'note'; out.textContent = 'No connection. Check your internet connection and try again.'; });
  };

  // /cleancut/thanks/: show the key as soon as the payment is confirmed.
  if ($('#key-status')) {
    var q = new URLSearchParams(location.search), oref = q.get('ref') || '', sid = q.get('sid') || '', tries = 0;
    var show = function (h) { $('#key-status').innerHTML = h; };
    var poll = function () {
      fetch('/api/cleancut/license?ref=' + encodeURIComponent(oref) + '&sid=' + encodeURIComponent(sid), { cache: 'no-store' })
        .then(function (r) { return r.status === 200 ? r.json() : { status: r.status === 404 ? 'missing' : 'retry' }; })
        .then(function (j) {
          var also = j.upgrade ? '<li>Under <b>Settings → General</b>, choose <b>Also find and download new ones</b>. The setup guide takes you through the rest.</li>' : '';
          if (j.status === 'ready') {
            show('<p>Your lifetime <span id="ed"></span> license for <b id="em"></b>. We\'ve emailed it too.</p><textarea class="key" id="k" readonly aria-label="Your license key"></textarea>' +
                 '<p class="cta"><button class="btn" id="copy">Copy key</button></p>' +
                 '<h2 style="margin-top:28px">Activate it</h2><ol><li>Open your CleanCut dashboard (<code>http://your-server:8585</code>).</li>' +
                 '<li>Go to <b>Settings → Account → License</b>, paste the key and press <b>Activate</b>.</li>' + also + '</ol>' +
                 '<p class="small">Keep the email. The key works forever, on this server and any future one.</p>');
            $('#ed').textContent = names[j.edition] || names.suite; $('#em').textContent = j.email; $('#k').value = j.license;
            $('#copy').onclick = function () { navigator.clipboard.writeText(j.license).then(function () { $('#copy').textContent = 'Copied'; }); };
          } else if (j.status === 'emailed') {
            show('<p>Your CleanCut Suite key is on its way to <b id="em"></b>, the address you bought CleanCut Cleaner with. Check spam too.</p>' +
                 '<h2 style="margin-top:28px">Activate it</h2><ol><li>Open your CleanCut dashboard (<code>http://your-server:8585</code>).</li>' +
                 '<li>Go to <b>Settings → Account → License</b>, paste the new key and press <b>Activate</b>.</li>' + also + '</ol>');
            $('#em').textContent = j.email;
          } else if (j.status === 'missing') {
            show('<div class="note">This link doesn\'t match an order. Your key is in the email we sent after payment, or <a href="/cleancut/lost-key/">have it sent again</a>.</div>');
          } else if (j.status === 'failed' || tries > 90) {
            show('<div class="note">Your payment went through, but the key is taking longer than usual. It will arrive by email; if it hasn\'t within the hour, reply to your receipt and we\'ll sort it out straight away.</div>');
          } else { tries++; setTimeout(poll, 2000); }
        }).catch(function () { tries++; setTimeout(poll, 3000); });
    };
    if (oref && sid) poll(); else show('<div class="note">Your key is in the email we sent after payment. <a href="/cleancut/lost-key/">Lost it?</a></div>');
  }

  // /cleancut/lost-key/
  var f = $('#lost-form');
  if (f) f.onsubmit = function (e) {
    e.preventDefault();
    var email = f.email.value.trim(); f.querySelector('button').disabled = true;
    fetch('/api/cleancut/lost-key', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email }) })
      .then(function (r) {
        f.outerHTML = r.status === 429
          ? '<div class="note">Too many requests from this connection. Please try again later.</div>'
          : '<div class="note">If <b id="em"></b> bought CleanCut Suite, the key is on its way. Check spam too. Nothing after 10 minutes? Write to <a href="mailto:ethen@harrelsons.org">ethen@harrelsons.org</a>.</div>';
        var em = $('#em'); if (em) em.textContent = email;
      });
  };
})();
