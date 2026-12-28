'use strict';

/* Myanmar Exchange Rates
 * Official rates: Central Bank of Myanmar public API (forex.cbm.gov.mm)
 * Market rate: USDT/MMK P2P market (Bybit P2P public ads), USD ≈ USDT.
 * Non-USD market rates are derived with the official cross rate.
 */

var CBM_LATEST_URL = 'https://forex.cbm.gov.mm/api/latest';
var CBM_HISTORY_URL = 'https://forex.cbm.gov.mm/api/history/'; // + dd-mm-yyyy
var BYBIT_P2P_URL = 'https://api2.bybit.com/fiat/otc/item/online';
var GOLD_URL = 'https://api.gold-api.com/price/XAU'; // world spot, USD per troy oz
var GRAMS_PER_TICAL = 16.329;   // 1 ကျပ်သား
var GRAMS_PER_OZ = 31.1035;     // 1 troy ounce

/* CBM quotes these per 100 units; everything else per 1 unit. */
var PER100 = { JPY: 1, KHR: 1, IDR: 1, KRW: 1, LAK: 1, VND: 1 };

var NAMES = {
  USD: 'အမေရိကန်ဒေါ်လာ', EUR: 'ယူရို', SGD: 'စင်ကာပူဒေါ်လာ', GBP: 'ဗြိတိသျှပေါင်',
  CHF: 'ဆွစ်ဖရန့်', JPY: 'ဂျပန်ယန်း', AUD: 'ဩစတြေးလျဒေါ်လာ', BDT: 'ဘင်္ဂလားဒက်ရှ် တာကာ',
  BRL: 'ဘရာဇီး ရီယယ်', BND: 'ဘရူနိုင်း ဒေါ်လာ', KHR: 'ကမ္ဘောဒီးယား ရီယယ်', CAD: 'ကနေဒါဒေါ်လာ',
  CNY: 'တရုတ်ယွမ်', CZK: 'ချက်ခ် ခရိုနာ', DKK: 'ဒိန်းမတ် ခရိုနာ', EGP: 'အီဂျစ် ပေါင်',
  HKD: 'ဟောင်ကောင် ဒေါ်လာ', INR: 'အိန္ဒိယ ရူပီး', IDR: 'အင်ဒိုနီးရှား ရူပီးယား', ILS: 'အစ္စရေး ရှီကယ်',
  KES: 'ကင်ညာ ရှီလင်', KRW: 'တောင်ကိုရီးယား ဝမ်', KWD: 'ကူဝိတ် ဒီနာ', LAK: 'လာအို ကစ်',
  MYR: 'မလေးရှား ရင်းဂစ်', NPR: 'နီပေါ ရူပီး', NZD: 'နယူးဇီလန် ဒေါ်လာ', NOK: 'နော်ဝေ ခရိုနာ',
  PKR: 'ပါကစ္စတန် ရူပီး', PHP: 'ဖိလစ်ပိုင် ပီဆို', RUB: 'ရုရှား ရူဘယ်', SAR: 'ဆော်ဒီ ရီယယ်',
  RSD: 'ဆားဘီးယား ဒီနာ', ZAR: 'တောင်အာဖရိက ရန်း', LKR: 'သီရိလင်္ကာ ရူပီး', SEK: 'ဆွီဒင် ခရိုနာ',
  THB: 'ထိုင်းဘတ်', VND: 'ဗီယက်နမ် ဒေါင်', MMK: 'မြန်မာကျပ်'
};

var LS_KEY = 'mm-exchange-rates-v1';

var state = {
  mode: 'market',            // 'market' | 'official'
  heroCode: 'USD',
  favorites: [],             // ordered currency codes
  convFrom: 'USD',
  convTo: 'MMK',
  official: null,            // { dateISO, rates: {CODE: mmkPerUnit}, prevRates: {...} }
  trend: [],                 // [{dateISO, rates}] oldest -> newest, official
  market: null,              // { buy, sell, mid, atISO } MMK per 1 USD
  gold: null,                // { usdPerOz, atISO } world spot price
  lastError: ''
};

/* ---------- persistence ---------- */
function saveLocal() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify({
      mode: state.mode,
      heroCode: state.heroCode,
      favorites: state.favorites,
      convFrom: state.convFrom,
      convTo: state.convTo,
      official: state.official,
      trend: state.trend,
      market: state.market,
      gold: state.gold
    }));
  } catch (e) { /* storage full/blocked: app still works in-memory */ }
}
function loadLocal() {
  try {
    var raw = localStorage.getItem(LS_KEY);
    if (!raw) return;
    var d = JSON.parse(raw);
    if (d.mode) state.mode = d.mode;
    if (d.heroCode) state.heroCode = d.heroCode;
    if (Array.isArray(d.favorites)) state.favorites = d.favorites;
    if (d.convFrom) state.convFrom = d.convFrom;
    if (d.convTo) state.convTo = d.convTo;
    if (d.official) state.official = d.official;
    if (Array.isArray(d.trend)) state.trend = d.trend;
    if (d.market) state.market = d.market;
    if (d.gold) state.gold = d.gold;
  } catch (e) { /* ignore corrupt cache */ }
}

/* ---------- HTTP (CapacitorHttp on device bypasses CORS; fetch in browser) ---------- */
function capHttp() {
  var c = window.Capacitor;
  return (c && c.Plugins && c.Plugins.CapacitorHttp) ? c.Plugins.CapacitorHttp : null;
}
function httpGetJson(url) {
  var ch = capHttp();
  if (ch) {
    return ch.get({ url: url, headers: { Accept: 'application/json' } }).then(function (res) {
      if (res.status < 200 || res.status >= 300) throw new Error('HTTP ' + res.status);
      return typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
    });
  }
  return fetch(url, { headers: { Accept: 'application/json' } }).then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  });
}
function httpPostJson(url, body) {
  var ch = capHttp();
  if (ch) {
    return ch.post({
      url: url,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      data: body
    }).then(function (res) {
      if (res.status < 200 || res.status >= 300) throw new Error('HTTP ' + res.status);
      return typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
    });
  }
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body)
  }).then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  });
}

/* ---------- data fetching ---------- */
function parseRate(v) {
  var n = parseFloat(String(v).replace(/,/g, ''));
  return isFinite(n) ? n : null;
}
function normalizeRates(rawRates) {
  var out = {};
  Object.keys(rawRates || {}).forEach(function (code) {
    var n = parseRate(rawRates[code]);
    if (n !== null && n > 0) out[code] = PER100[code] ? n / 100 : n; // MMK per 1 unit
  });
  return out;
}
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function cbmDateParam(d) {
  return pad2(d.getDate()) + '-' + pad2(d.getMonth() + 1) + '-' + d.getFullYear();
}

function fetchOfficial() {
  return httpGetJson(CBM_LATEST_URL).then(function (latest) {
    var rates = normalizeRates(latest.rates);
    var dateISO = new Date(latest.timestamp * 1000).toISOString().slice(0, 10);
    /* Walk back day by day to build the trend + previous-day rates.
       Weekends/holidays repeat the same table, so dedupe by timestamp. */
    var series = [{ ts: latest.timestamp, dateISO: dateISO, rates: rates }];
    var seen = {};
    seen[latest.timestamp] = true;
    var chain = Promise.resolve();
    var daysBack = [];
    for (var i = 1; i <= 14; i++) daysBack.push(i);
    daysBack.forEach(function (i) {
      chain = chain.then(function () {
        if (series.length >= 8) return null;
        var d = new Date(Date.now() - i * 86400000);
        return httpGetJson(CBM_HISTORY_URL + cbmDateParam(d)).then(function (h) {
          if (h && h.timestamp && !seen[h.timestamp]) {
            seen[h.timestamp] = true;
            series.push({
              ts: h.timestamp,
              dateISO: new Date(h.timestamp * 1000).toISOString().slice(0, 10),
              rates: normalizeRates(h.rates)
            });
          }
        }).catch(function () { /* a missing day must not break the rest */ });
      });
    });
    return chain.then(function () {
      series.sort(function (a, b) { return a.ts - b.ts; });
      state.trend = series.slice(-8).map(function (s) {
        return { dateISO: s.dateISO, rates: s.rates };
      });
      var prev = series.length > 1 ? series[series.length - 2] : null;
      state.official = {
        dateISO: dateISO,
        rates: rates,
        prevRates: prev ? prev.rates : {}
      };
    });
  });
}

function median(nums) {
  var s = nums.slice().sort(function (a, b) { return a - b; });
  var m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function p2pSidePrice(side) {
  return httpPostJson(BYBIT_P2P_URL, {
    userId: '', tokenId: 'USDT', currencyId: 'MMK', payment: [],
    side: side, size: '10', page: '1', amount: '',
    authMaker: false, canTrade: false
  }).then(function (res) {
    var items = res && res.result && res.result.items;
    if (!items || !items.length) throw new Error('no ads');
    var prices = items.map(function (it) { return parseRate(it.price); })
      .filter(function (n) { return n !== null && n > 0; });
    if (prices.length < 3) throw new Error('too few ads');
    var med = median(prices);
    var sane = prices.filter(function (n) { return n > med * 0.7 && n < med * 1.4; });
    return median(sane.length ? sane : prices);
  });
}
function fetchMarket() {
  /* side '1' = ads where you BUY USDT  -> the price you pay  (sell price)
     side '0' = ads where you SELL USDT -> the price you get  (buy price)  */
  return Promise.all([p2pSidePrice('0'), p2pSidePrice('1')]).then(function (r) {
    var buy = r[0], sell = r[1];
    if (buy > sell) { var t = buy; buy = sell; sell = t; }
    state.market = {
      buy: buy, sell: sell, mid: (buy + sell) / 2,
      atISO: new Date().toISOString()
    };
  });
}

function fetchGold() {
  return httpGetJson(GOLD_URL).then(function (res) {
    var price = res && parseRate(res.price);
    if (!price || price <= 0) throw new Error('no gold price');
    state.gold = { usdPerOz: price, atISO: res.updatedAt || new Date().toISOString() };
  });
}

function refresh() {
  var btn = document.getElementById('refreshBtn');
  btn.classList.add('spinning');
  var jobs = [
    fetchOfficial().then(function () { return 'official-ok'; }, function () { return 'official-fail'; }),
    fetchMarket().then(function () { return 'market-ok'; }, function () { return 'market-fail'; }),
    fetchGold().then(function () { return 'gold-ok'; }, function () { return 'gold-fail'; })
  ];
  return Promise.all(jobs).then(function (results) {
    btn.classList.remove('spinning');
    var failed = results.filter(function (r) { return r.indexOf('fail') > -1; }).length;
    if (failed === 3 && !state.official && !state.market && !state.gold) {
      state.lastError = 'အင်တာနက် ချိတ်ဆက်မှု မရပါ။ အင်တာနက် စစ်ပြီး ⟳ ခလုတ် ပြန်နှိပ်ပါ။';
    } else if (failed > 0) {
      state.lastError = 'နှုန်းအချို့ အသစ်မရသေးပါ — နောက်ဆုံးရထားတဲ့ နှုန်းများ ပြထားပါသည်။';
    } else {
      state.lastError = '';
    }
    saveLocal();
    render();
  });
}

/* ---------- rate math ---------- */
function officialPerUnit(code) {
  if (code === 'MMK') return 1;
  return state.official && state.official.rates[code] ? state.official.rates[code] : null;
}
function marketPerUnit(code) {
  if (code === 'MMK') return 1;
  if (!state.market) return null;
  if (code === 'USD') return state.market.mid;
  var off = officialPerUnit(code), offUsd = officialPerUnit('USD');
  if (!off || !offUsd) return null;
  return state.market.mid * off / offUsd; // official cross rate
}
function marketBuySell(code) {
  if (!state.market || code === 'MMK') return null;
  if (code === 'USD') return { buy: state.market.buy, sell: state.market.sell };
  var off = officialPerUnit(code), offUsd = officialPerUnit('USD');
  if (!off || !offUsd) return null;
  var k = off / offUsd;
  return { buy: state.market.buy * k, sell: state.market.sell * k };
}
function perUnit(code, mode) {
  return mode === 'market' ? marketPerUnit(code) : officialPerUnit(code);
}
function displayUnits(code) { return PER100[code] ? 100 : 1; }
function displayValue(code, mode) {
  var v = perUnit(code, mode);
  return v === null ? null : v * displayUnits(code);
}
function changeVsPrev(code) {
  if (!state.official) return null;
  var cur = state.official.rates[code];
  var prev = state.official.prevRates[code];
  if (!cur || !prev) return null;
  return cur - prev;
}
function allCodes() {
  if (!state.official) return ['USD', 'EUR', 'THB', 'CNY', 'SGD', 'JPY'];
  return Object.keys(state.official.rates).sort(function (a, b) {
    var order = ['USD', 'EUR', 'SGD', 'GBP', 'THB', 'CNY', 'JPY', 'MYR', 'INR', 'KRW'];
    var ia = order.indexOf(a), ib = order.indexOf(b);
    if (ia > -1 || ib > -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    return a < b ? -1 : 1;
  });
}

/* ---------- formatting ---------- */
function fmt(n, decimals) {
  if (n === null || n === undefined || !isFinite(n)) return '—';
  var d = decimals;
  if (d === undefined) d = Math.abs(n) >= 1000 ? 0 : (Math.abs(n) >= 10 ? 2 : 4);
  return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}
function fmtDate(iso) {
  if (!iso) return '';
  var p = iso.slice(0, 10).split('-');
  var months = ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်',
    'ဇူလိုင်', 'ဩဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'];
  return months[parseInt(p[1], 10) - 1] + ' ' + parseInt(p[2], 10) + ', ' + p[0];
}
function fmtTime(iso) {
  if (!iso) return '';
  var d = new Date(iso);
  return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}
function el(id) { return document.getElementById(id); }
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* ---------- rendering ---------- */
function fillCurrencySelect(select, includeMMK, selected) {
  var codes = allCodes().slice();
  if (includeMMK) codes = ['MMK'].concat(codes);
  select.innerHTML = codes.map(function (code) {
    return '<option value="' + code + '"' + (code === selected ? ' selected' : '') + '>' +
      code + ' · ' + esc(NAMES[code] || code) + '</option>';
  }).join('');
}

function renderHero() {
  var code = state.heroCode;
  var mode = state.mode;
  var units = displayUnits(code);
  el('heroUnit').textContent = units + ' ' + code;
  el('heroCaption').textContent = mode === 'market'
    ? 'အပြင်ဈေးကွက် ပေါက်ဈေး' + (state.market ? ' · ' + fmtTime(state.market.atISO) : '')
    : 'ဗဟိုဘဏ် တရားဝင်နှုန်း';
  el('heroValue').textContent = fmt(displayValue(code, mode));

  var bsRow = el('buySellRow');
  if (mode === 'market') {
    var bs = marketBuySell(code);
    bsRow.style.display = '';
    el('buyValue').textContent = bs ? fmt(bs.buy * units) + ' ကျပ်' : '—';
    el('sellValue').textContent = bs ? fmt(bs.sell * units) + ' ကျပ်' : '—';
  } else {
    bsRow.style.display = 'none';
  }

  var otherMode = mode === 'market' ? 'official' : 'market';
  var otherVal = displayValue(code, otherMode);
  var otherLabel = otherMode === 'official' ? 'ဗဟိုဘဏ် တရားဝင်နှုန်း' : 'အပြင်ဈေးကွက် နှုန်း';
  var otherExtra = '';
  if (otherMode === 'official' && state.official) {
    otherExtra = ' (' + fmtDate(state.official.dateISO) + ')';
  }
  if (otherMode === 'market') {
    var mbs = marketBuySell(code);
    if (mbs) otherExtra = ' (ဝယ် ' + fmt(mbs.buy * units) + ' / ရောင်း ' + fmt(mbs.sell * units) + ')';
  }
  el('heroOtherRate').textContent = otherVal === null
    ? ''
    : otherLabel + otherExtra + ' — ' + units + ' ' + code + ' = ' + fmt(otherVal) + ' ကျပ်';

  var mkt = marketPerUnit(code), off = officialPerUnit(code);
  el('heroGap').textContent = (mkt && off)
    ? 'ကွာဟချက် · အပြင်ဈေးက တရားဝင်ထက် ' +
      (mkt >= off ? '+' : '') + ((mkt / off - 1) * 100).toFixed(0) + '% ' + (mkt >= off ? 'ပိုမြင့်' : 'နိမ့်')
    : '';

  el('heroUpdated').textContent =
    (state.official ? 'တရားဝင်နှုန်း ရက်စွဲ — ' + fmtDate(state.official.dateISO) : '') +
    (state.market ? ' · အပြင်နှုန်း အချိန် — ' + fmtTime(state.market.atISO) : '');

  renderTrend(code);
  renderFavChips();
}

function renderTrend(code) {
  var svg = el('trendSvg');
  var pts = state.trend
    .filter(function (t) { return t.rates[code]; })
    .map(function (t) { return { dateISO: t.dateISO, v: t.rates[code] * displayUnits(code) }; });
  el('trendTitle').textContent = code + ' ဗဟိုဘဏ်နှုန်း နောက်ဆုံးရက်များ';
  if (pts.length < 2) {
    svg.innerHTML = '';
    el('trendChange').textContent = '';
    el('trendFrom').textContent = '';
    el('trendTo').textContent = '';
    return;
  }
  var vals = pts.map(function (p) { return p.v; });
  var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
  if (max === min) { max += 1; min -= 1; }
  var W = 320, H = 72, pad = 6;
  var coords = pts.map(function (p, i) {
    var x = pad + (W - pad * 2) * i / (pts.length - 1);
    var y = H - pad - (H - pad * 2) * (p.v - min) / (max - min);
    return [x, y];
  });
  var line = coords.map(function (c) { return c[0].toFixed(1) + ',' + c[1].toFixed(1); }).join(' ');
  var area = pad + ',' + (H - pad) + ' ' + line + ' ' + (W - pad) + ',' + (H - pad);
  var last = coords[coords.length - 1];
  svg.innerHTML =
    '<polygon points="' + area + '" fill="rgba(11,93,59,0.12)"></polygon>' +
    '<polyline points="' + line + '" fill="none" stroke="#0b5d3b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"></polyline>' +
    '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="4" fill="#0b5d3b"></circle>';
  var diff = pts[pts.length - 1].v - pts[0].v;
  var pct = pts[0].v ? (diff / pts[0].v * 100) : 0;
  var tc = el('trendChange');
  tc.textContent = (diff > 0 ? '▲ ' : diff < 0 ? '▼ ' : '— ') +
    fmt(Math.abs(diff), 2) + ' (' + (pct >= 0 ? '+' : '') + pct.toFixed(2) + '%)';
  tc.className = 'trend-change ' + (diff > 0 ? 'change-up' : diff < 0 ? 'change-down' : 'change-flat');
  el('trendFrom').textContent = fmtDate(pts[0].dateISO);
  el('trendTo').textContent = fmtDate(pts[pts.length - 1].dateISO);
}

function renderFavChips() {
  var wrap = el('heroFavChips');
  wrap.innerHTML = state.favorites.map(function (code) {
    return '<button type="button" class="chip' + (code === state.heroCode ? ' active' : '') +
      '" data-hero="' + code + '">★ ' + code + '</button>';
  }).join('');
  Array.prototype.forEach.call(wrap.querySelectorAll('[data-hero]'), function (b) {
    b.addEventListener('click', function () {
      state.heroCode = b.getAttribute('data-hero');
      saveLocal();
      render();
    });
  });
}

function convert(amount, from, to, mode) {
  var f = perUnit(from, mode), t = perUnit(to, mode);
  if (!f || !t || !isFinite(amount)) return null;
  return amount * f / t;
}
function renderConverter(fromResult) {
  el('converterTitle').textContent =
    'ငွေလဲတွက်စက် (' + (state.mode === 'market' ? 'အပြင်ဈေးဖြင့်' : 'တရားဝင်နှုန်းဖြင့်') + ')';
  var amountEl = el('convAmount'), resultEl = el('convResult');
  if (fromResult) {
    var back = convert(parseFloat(resultEl.value), state.convTo, state.convFrom, state.mode);
    amountEl.value = back === null ? '' : trimNum(back);
  } else {
    var fwd = convert(parseFloat(amountEl.value), state.convFrom, state.convTo, state.mode);
    resultEl.value = fwd === null ? '' : trimNum(fwd);
  }
  var one = convert(1, state.convFrom, state.convTo, state.mode);
  el('convUnitRate').textContent = one === null ? '' :
    '1 ' + state.convFrom + ' = ' + fmt(one) + ' ' + state.convTo;
}
function trimNum(n) {
  var d = Math.abs(n) >= 1000 ? 0 : (Math.abs(n) >= 1 ? 2 : 4);
  return String(Math.round(n * Math.pow(10, d)) / Math.pow(10, d));
}

function rowHtml(code, inFavorites, idx, favCount) {
  var mode = state.mode;
  var units = displayUnits(code);
  var main = displayValue(code, mode);
  var other = displayValue(code, mode === 'market' ? 'official' : 'market');
  var change = changeVsPrev(code);
  var changeHtml;
  if (change === null || Math.abs(change) < 0.005) {
    changeHtml = '<span class="rate-change change-flat">မပြောင်း</span>';
  } else if (change > 0) {
    changeHtml = '<span class="rate-change change-up">▲ ' + fmt(change * units, 2) + '</span>';
  } else {
    changeHtml = '<span class="rate-change change-down">▼ ' + fmt(Math.abs(change) * units, 2) + '</span>';
  }
  var pinned = state.favorites.indexOf(code) > -1;
  var moveBtns = '';
  if (inFavorites) {
    moveBtns =
      '<button type="button" class="move-btn" data-move="-1" data-code="' + code + '"' +
      (idx === 0 ? ' disabled style="opacity:.25"' : '') + ' aria-label="အပေါ်ရွှေ့ရန်">↑</button>' +
      '<button type="button" class="move-btn" data-move="1" data-code="' + code + '"' +
      (idx === favCount - 1 ? ' disabled style="opacity:.25"' : '') + ' aria-label="အောက်ရွှေ့ရန်">↓</button>';
  }
  return '<div class="rate-row">' +
    '<div class="rate-code">' + code + '</div>' +
    '<div class="rate-names">' +
      '<div class="rate-name">' + esc(NAMES[code] || code) + '</div>' +
      '<div class="rate-sub">' + units + ' ယူနစ်လျှင်' +
        (other === null ? '' : ' · ' + (mode === 'market' ? 'တရားဝင် ' : 'အပြင် ') + fmt(other)) +
      '</div>' +
    '</div>' +
    '<div class="rate-values">' +
      '<div class="rate-main">' + fmt(main) + '</div>' +
      changeHtml +
    '</div>' +
    moveBtns +
    '<button type="button" class="star-btn' + (pinned ? ' pinned' : '') +
      '" data-star="' + code + '" aria-label="ကြိုက်နှစ်သက်ရာ အပေါ်တင်ရန်">' +
      (pinned ? '★' : '☆') + '</button>' +
  '</div>';
}

function renderList() {
  el('listTitle').textContent = state.mode === 'market'
    ? 'ငွေကြေးအလိုက် အပြင်ဈေးကွက်နှုန်း'
    : 'ငွေကြေးအလိုက် တရားဝင်နှုန်း';
  var q = el('searchInput').value.trim().toLowerCase();
  function matches(code) {
    if (!q) return true;
    return code.toLowerCase().indexOf(q) > -1 ||
      (NAMES[code] || '').indexOf(q) > -1;
  }
  var codes = allCodes();
  var favs = state.favorites.filter(function (c) { return codes.indexOf(c) > -1 && matches(c); });
  var rest = codes.filter(function (c) {
    return state.favorites.indexOf(c) === -1 && matches(c);
  });

  el('favSection').innerHTML = favs.length
    ? '<div class="section-title">★ ကြိုက်နှစ်သက်ရာများ</div>' +
      favs.map(function (c, i) { return rowHtml(c, true, i, favs.length); }).join('')
    : '';
  el('ratesList').innerHTML = rest.map(function (c) { return rowHtml(c, false, 0, 0); }).join('');
  el('listEmpty').hidden = (favs.length + rest.length) > 0;

  Array.prototype.forEach.call(document.querySelectorAll('[data-star]'), function (b) {
    b.addEventListener('click', function () {
      var code = b.getAttribute('data-star');
      var i = state.favorites.indexOf(code);
      if (i > -1) state.favorites.splice(i, 1);
      else state.favorites.push(code);
      saveLocal();
      render();
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-move]'), function (b) {
    b.addEventListener('click', function () {
      var code = b.getAttribute('data-code');
      var dir = parseInt(b.getAttribute('data-move'), 10);
      var i = state.favorites.indexOf(code);
      var j = i + dir;
      if (i < 0 || j < 0 || j >= state.favorites.length) return;
      var tmp = state.favorites[i];
      state.favorites[i] = state.favorites[j];
      state.favorites[j] = tmp;
      saveLocal();
      render();
    });
  });
}

/* ---------- gold ---------- */
function goldPerTical(usdRate) {
  if (!state.gold || !usdRate) return null;
  return state.gold.usdPerOz * (GRAMS_PER_TICAL / GRAMS_PER_OZ) * usdRate;
}
function renderGold() {
  var marketUsd = state.market ? state.market.mid : null;
  var officialUsd = officialPerUnit('USD');
  var tical = goldPerTical(marketUsd);
  el('goldTical').textContent = tical === null ? '—' : fmt(tical);
  el('gold15pe').textContent = tical === null ? '—' : fmt(tical * 15 / 16) + ' ကျပ်';
  el('goldGram').textContent = tical === null ? '—' : fmt(tical / GRAMS_PER_TICAL) + ' ကျပ်';
  el('goldWorld').textContent = state.gold
    ? 'ကမ္ဘာ့ရွှေဈေး — ၁ အောင်စ = $' + fmt(state.gold.usdPerOz, 2)
    : '';
  var offTical = goldPerTical(officialUsd);
  el('goldOfficial').textContent = offTical === null ? ''
    : 'ဗဟိုဘဏ်နှုန်းဖြင့် တွက်လျှင် အခေါက် ၁ ကျပ်သား = ' + fmt(offTical) + ' ကျပ်';
  el('goldUpdated').textContent = state.gold
    ? 'ရွှေဈေး အချိန် — ' + fmtDate(state.gold.atISO) + ' ' + fmtTime(state.gold.atISO) +
      ' · ဆိုင်ဈေးနှင့် အနည်းငယ် ကွာနိုင်ပါသည်'
    : '';
  // calculator
  var w = parseFloat(el('goldWeight').value);
  var unit = el('goldUnit').value;
  var purity = parseFloat(el('goldPurity').value);
  var grams = unit === 'tical' ? w * GRAMS_PER_TICAL
    : unit === 'pe' ? w * GRAMS_PER_TICAL / 16 : w;
  var result = (tical === null || !isFinite(w) || w < 0) ? null
    : grams / GRAMS_PER_TICAL * tical * purity;
  el('goldResult').textContent = result === null ? '—' : '≈ ' + fmt(result) + ' ကျပ်';
}

function render() {
  el('modeMarket').classList.toggle('active', state.mode === 'market');
  el('modeOfficial').classList.toggle('active', state.mode === 'official');
  fillCurrencySelect(el('heroSelect'), false, state.heroCode);
  fillCurrencySelect(el('convFrom'), true, state.convFrom);
  fillCurrencySelect(el('convTo'), true, state.convTo);
  renderHero();
  renderConverter(false);
  renderGold();
  renderList();
  el('statusNote').textContent = state.lastError || '';
}

/* ---------- events ---------- */
function bindEvents() {
  el('modeMarket').addEventListener('click', function () {
    state.mode = 'market'; saveLocal(); render();
  });
  el('modeOfficial').addEventListener('click', function () {
    state.mode = 'official'; saveLocal(); render();
  });
  el('heroSelect').addEventListener('change', function (e) {
    state.heroCode = e.target.value; saveLocal(); render();
  });
  el('refreshBtn').addEventListener('click', refresh);
  el('searchInput').addEventListener('input', renderList);
  el('convAmount').addEventListener('input', function () { renderConverter(false); });
  el('convResult').addEventListener('input', function () { renderConverter(true); });
  el('convFrom').addEventListener('change', function (e) {
    state.convFrom = e.target.value; saveLocal(); renderConverter(false);
  });
  el('convTo').addEventListener('change', function (e) {
    state.convTo = e.target.value; saveLocal(); renderConverter(false);
  });
  el('goldWeight').addEventListener('input', renderGold);
  el('goldUnit').addEventListener('change', renderGold);
  el('goldPurity').addEventListener('change', renderGold);
  el('swapBtn').addEventListener('click', function () {
    var t = state.convFrom;
    state.convFrom = state.convTo;
    state.convTo = t;
    saveLocal();
    render();
  });
}

/* ---------- init ---------- */
loadLocal();
bindEvents();
render();
refresh();
