"use strict";
/* CekToken — pre-swap Solana token safety check in plain language.
   Data: GeckoTerminal (CoinGecko onchain API, keyless) + Solana JSON-RPC.
   Optional: CoinGecko API key (Analyst/Pro) pasted by the user, kept in
   localStorage only. No key is ever committed to this repo. */

const GT_BASE = "https://api.geckoterminal.com/api/v2";
const RPC_ENDPOINTS = [
  "https://api.mainnet-beta.solana.com",
  "https://solana-rpc.publicnode.com",
  "https://solana.api.onfinality.io/public",
];

/* ---------------- i18n ---------------- */
const STR = {
  id: {
    settingsLabel: "Kunci API CoinGecko (opsional)",
    settingsHint: "Tanpa kunci pun CekToken berfungsi penuh. Jika kamu punya kunci CoinGecko Analyst/Pro, tempel di sini untuk data pasar tambahan. Kunci hanya tersimpan di browser kamu.",
    save: "Simpan", saved: "Kunci tersimpan di browser ini. ✓", cleared: "Kunci dihapus.",
    heroTitle: "Sebelum beli token, cek dulu.",
    heroSub: "Tempel alamat token Solana. Kami periksa tanda-tanda bahayanya dan jelaskan dengan bahasa sederhana — tanpa istilah ribet.",
    inputPlaceholder: "Tempel alamat token Solana…", checkBtn: "Cek Token", checking: "Memeriksa…",
    tryExample: "Coba contoh:", exSafe: "🟢 BONK (terkenal)", exMid: "🟡 WIF (menengah)", exRisky: "🔴 Token baru (berisiko)",
    onchainBy: "data on-chain dari Solana", checksTitle: "Hasil pemeriksaan",
    copyLink: "🔗 Salin tautan hasil", copied: "Tautan tersalin ✓",
    disclaimer: "CekToken adalah alat bantu informasi, bukan nasihat keuangan. Skor bagus tidak menjamin token aman; selalu lakukan riset sendiri dan jangan investasikan uang yang tidak sanggup kamu relakan.",
    howTitle: "Apa yang kami periksa?",
    how1t: "Bisa dicetak ulang?", how1p: "Jika pembuat token masih memegang otoritas mint, jumlah token bisa ditambah kapan saja dan nilaimu terdilusi.",
    how2t: "Bisa dibekukan?", how2p: "Otoritas freeze memungkinkan token di dompetmu dibekukan sehingga tidak bisa dijual.",
    how3t: "Likuiditas cukup?", how3p: "Likuiditas kecil berarti harga mudah dimanipulasi dan kamu bisa kesulitan menjual.",
    how4t: "Dikuasai segelintir orang?", how4p: "Jika 10 dompet terbesar memegang sebagian besar token, satu penjualan besar bisa menjatuhkan harga.",
    footerBuilt: "dibangun untuk Long Tail hackathon",
    loading: "Mengambil data token dari CoinGecko & Solana…",
    errInvalid: "Alamat itu tidak terlihat seperti alamat token Solana. Periksa lagi — alamat token biasanya 32–44 karakter huruf dan angka.",
    errNotMint: "Alamat ini bukan token (mint) Solana. Pastikan kamu menyalin alamat kontrak tokennya, bukan alamat dompet.",
    errNotFound: "Token tidak ditemukan. Mungkin alamatnya salah, atau token ini belum punya pasar sama sekali.",
    errNetwork: "Gagal mengambil data. Periksa koneksimu lalu coba lagi sebentar lagi.",
    errRate: "Server data sedang sibuk (batas permintaan). Tunggu beberapa detik lalu coba lagi.",
    verdictGreen: "Relatif Aman", verdictYellow: "Hati-hati", verdictRed: "Berisiko Tinggi",
    summaryGreen: "Pemeriksaan utama lolos: token ini tidak menunjukkan tanda bahaya besar. Tetap ingat, harga token tetap bisa turun.",
    summaryYellow: "Ada beberapa hal yang perlu diwaspadai pada token ini. Baca penjelasan di bawah sebelum memutuskan.",
    summaryRed: "Token ini menunjukkan tanda-tanda bahaya serius. Sangat berisiko — kemungkinan besar kamu bisa kehilangan uang.",
    price: "Harga", mcap: "Kapitalisasi pasar", fdv: "FDV", vol24: "Volume 24 jam",
    liquidity: "Likuiditas", age: "Umur pool tertua", change24: "24 jam",
    unknown: "Tidak diketahui", noData: "Data tidak tersedia",
    cMint: "Bisa dicetak ulang? (otoritas mint)",
    cMintPass: "Tidak bisa", cMintFail: "Bisa!",
    cMintPassX: "Otoritas mint sudah dilepas. Jumlah token tidak bisa ditambah lagi oleh siapa pun.",
    cMintFailX: "Pembuatnya masih bisa mencetak token baru kapan saja. Jika jumlahnya membengkak, nilai tokenmu bisa anjlok.",
    cFreeze: "Bisa dibekukan? (otoritas freeze)",
    cFreezePass: "Tidak bisa", cFreezeFail: "Bisa!",
    cFreezePassX: "Tidak ada yang bisa membekukan token di dompetmu. Kamu bebas menjual kapan saja.",
    cFreezeFailX: "Pembuatnya bisa membekukan token di dompetmu sehingga tidak bisa dijual. Ini pola umum penipuan.",
    cLiq: "Likuiditas (pool terbesar)",
    cLiqGoodX: "Likuiditas besar: kamu bisa membeli dan menjual dalam jumlah wajar tanpa menggerakkan harga terlalu jauh.",
    cLiqMidX: "Likuiditas menengah. Transaksi besar bisa menggerakkan harga cukup jauh.",
    cLiqLowX: "Likuiditas kecil. Harga mudah dimanipulasi dan menjual dalam jumlah besar bisa sulit.",
    cLiqTinyX: "Likuiditas sangat kecil. Hampir tidak ada uang di pool ini — menjual bisa sangat sulit atau mustahil.",
    cLiqNoneX: "Token ini belum punya pool likuiditas yang terdeteksi. Artinya belum ada pasar untuk membelinya secara normal.",
    cAge: "Umur pool tertua",
    cAgeOldX: "Pool ini sudah lama berjalan — token yang bertahan lama umumnya lebih teruji.",
    cAgeMidX: "Pool ini masih tergolong muda. Token muda lebih sering gagal atau ditinggalkan pembuatnya.",
    cAgeNewX: "Pool ini baru saja dibuat. Token yang sangat baru adalah yang paling berisiko — banyak yang hilang dalam hitungan jam.",
    cHolders: "Dikuasai segelintir dompet?",
    cHoldersVal: (p) => `10 dompet terbesar: ${p}%`,
    cHoldersGoodX: "Kepemilikan tersebar cukup merata, jadi satu orang sulit menjatuhkan harga sendirian. (Angka ini termasuk dompet pool likuiditas.)",
    cHoldersMidX: "Sebagian besar token dipegang segelintir dompet. Jika mereka menjual bersamaan, harga bisa jatuh tajam. (Termasuk dompet pool likuiditas.)",
    cHoldersBadX: "Hampir semua token dipegang segelintir dompet. Mereka bisa menjual dan mengosongkan likuiditas kapan saja. (Termasuk dompet pool likuiditas.)",
    cHoldersNaX: "Data holder sedang tidak bisa diambil dari jaringan Solana saat ini. Coba lagi nanti untuk melihat bagian ini.",
    cPressure: "Tekanan beli vs jual (24 jam)",
    cPressureVal: (b, s) => `${b} beli · ${s} jual`,
    cPressureGoodX: "Pembeli dan penjual relatif seimbang dalam 24 jam terakhir.",
    cPressureMidX: "Penjual mulai mendominasi. Harga bisa tertekan jika ini berlanjut.",
    cPressureBadX: "Penjual jauh lebih banyak daripada pembeli. Banyak orang sedang keluar — waspadai.",
    cPressureNaX: "Belum cukup transaksi untuk menilai tekanan beli/jual.",
    cMcap: "Ukuran pasar",
    cMcapBigX: "Token besar yang sudah mapan. Bukan jaminan aman, tapi jauh lebih sulit dimanipulasi.",
    cMcapMidX: "Token berukuran menengah. Harganya masih bisa bergerak sangat liar.",
    cMcapSmallX: "Token sangat kecil. Harga bisa naik-turun ekstrem dan risiko hilang total itu nyata.",
    poolOn: (dex) => `pool di ${dex}`,
    years: "tahun", months: "bulan", days: "hari", hours: "jam", minutes: "menit",
  },
  en: {
    settingsLabel: "CoinGecko API key (optional)",
    settingsHint: "CekToken works fully without a key. If you have a CoinGecko Analyst/Pro key, paste it here for extra market data. The key is stored only in your browser.",
    save: "Save", saved: "Key saved in this browser. ✓", cleared: "Key removed.",
    heroTitle: "Before you buy a token, check it.",
    heroSub: "Paste a Solana token address. We check the danger signs and explain them in plain language — no jargon.",
    inputPlaceholder: "Paste a Solana token address…", checkBtn: "Check Token", checking: "Checking…",
    tryExample: "Try an example:", exSafe: "🟢 BONK (well-known)", exMid: "🟡 WIF (mid-size)", exRisky: "🔴 New token (risky)",
    onchainBy: "on-chain data from Solana", checksTitle: "Check results",
    copyLink: "🔗 Copy result link", copied: "Link copied ✓",
    disclaimer: "CekToken is an information tool, not financial advice. A good score does not guarantee a token is safe; always do your own research and never invest money you cannot afford to lose.",
    howTitle: "What do we check?",
    how1t: "Can it be printed again?", how1p: "If the creator still holds mint authority, supply can be inflated anytime and your share diluted.",
    how2t: "Can it be frozen?", how2p: "Freeze authority lets someone freeze tokens in your wallet so you cannot sell.",
    how3t: "Enough liquidity?", how3p: "Low liquidity means the price is easy to manipulate and selling can be hard.",
    how4t: "Controlled by a few wallets?", how4p: "If the 10 biggest wallets hold most of the supply, one big sell can crash the price.",
    footerBuilt: "built for the Long Tail hackathon",
    loading: "Fetching token data from CoinGecko & Solana…",
    errInvalid: "That doesn't look like a Solana token address. Addresses are usually 32–44 letters and numbers.",
    errNotMint: "This address is not a Solana token (mint). Make sure you copied the token contract address, not a wallet address.",
    errNotFound: "Token not found. The address may be wrong, or this token has no market at all yet.",
    errNetwork: "Could not fetch data. Check your connection and try again shortly.",
    errRate: "The data server is busy (rate limit). Wait a few seconds and try again.",
    verdictGreen: "Relatively Safe", verdictYellow: "Be Careful", verdictRed: "High Risk",
    summaryGreen: "The main checks pass: this token shows no major danger signs. Prices can still fall, though.",
    summaryYellow: "A few things about this token need caution. Read the explanations below before deciding.",
    summaryRed: "This token shows serious danger signs. It is very risky — you could easily lose your money.",
    price: "Price", mcap: "Market cap", fdv: "FDV", vol24: "24h volume",
    liquidity: "Liquidity", age: "Oldest pool age", change24: "24h",
    unknown: "Unknown", noData: "No data",
    cMint: "Can supply be inflated? (mint authority)",
    cMintPass: "No", cMintFail: "Yes!",
    cMintPassX: "Mint authority has been renounced. Nobody can create more of this token.",
    cMintFailX: "The creator can still mint new tokens anytime. If supply balloons, your tokens can lose most of their value.",
    cFreeze: "Can it be frozen? (freeze authority)",
    cFreezePass: "No", cFreezeFail: "Yes!",
    cFreezePassX: "Nobody can freeze tokens in your wallet. You are free to sell anytime.",
    cFreezeFailX: "The creator can freeze tokens in your wallet so they cannot be sold. This is a common scam pattern.",
    cLiq: "Liquidity (largest pool)",
    cLiqGoodX: "Deep liquidity: you can buy and sell reasonable amounts without moving the price much.",
    cLiqMidX: "Moderate liquidity. Large trades can move the price a lot.",
    cLiqLowX: "Low liquidity. The price is easy to manipulate and selling a large amount may be hard.",
    cLiqTinyX: "Very low liquidity. There is almost no money in this pool — selling may be very hard or impossible.",
    cLiqNoneX: "No liquidity pool detected for this token. There is no normal market to buy it on yet.",
    cAge: "Oldest pool age",
    cAgeOldX: "This pool has been running a long time — long-lived tokens are generally more battle-tested.",
    cAgeMidX: "This pool is still fairly young. Young tokens fail or get abandoned more often.",
    cAgeNewX: "This pool was just created. Brand-new tokens are the riskiest — many vanish within hours.",
    cHolders: "Controlled by a few wallets?",
    cHoldersVal: (p) => `Top 10 wallets: ${p}%`,
    cHoldersGoodX: "Ownership is fairly spread out, so one person can hardly crash the price alone. (Includes liquidity pool wallets.)",
    cHoldersMidX: "A large share sits in a few wallets. If they sell together, the price can drop sharply. (Includes liquidity pool wallets.)",
    cHoldersBadX: "Almost all tokens sit in a few wallets. They can sell and drain the liquidity anytime. (Includes liquidity pool wallets.)",
    cHoldersNaX: "Holder data could not be fetched from the Solana network right now. Try again later for this check.",
    cPressure: "Buy vs sell pressure (24h)",
    cPressureVal: (b, s) => `${b} buys · ${s} sells`,
    cPressureGoodX: "Buyers and sellers are fairly balanced over the last 24 hours.",
    cPressureMidX: "Sellers are starting to dominate. The price may stay under pressure if this continues.",
    cPressureBadX: "Sellers far outnumber buyers. Many people are exiting — be wary.",
    cPressureNaX: "Not enough trades yet to judge buy/sell pressure.",
    cMcap: "Market size",
    cMcapBigX: "A large, established token. Not a guarantee of safety, but much harder to manipulate.",
    cMcapMidX: "A mid-size token. Its price can still move extremely wildly.",
    cMcapSmallX: "A very small token. Prices can swing to extremes and total loss is a real risk.",
    poolOn: (dex) => `pool on ${dex}`,
    years: "years", months: "months", days: "days", hours: "hours", minutes: "minutes",
  },
};

/* ---------------- pure helpers (unit-tested in Node) ---------------- */
function isValidSolanaAddress(a) {
  return typeof a === "string" && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a.trim());
}
function num(v) { const n = parseFloat(v); return Number.isFinite(n) ? n : null; }
function fmtUSD(v) {
  if (v == null || !Number.isFinite(v)) return "—";
  const abs = Math.abs(v);
  if (abs >= 1e9) return "$" + (v / 1e9).toFixed(2) + "B";
  if (abs >= 1e6) return "$" + (v / 1e6).toFixed(2) + "M";
  if (abs >= 1e3) return "$" + (v / 1e3).toFixed(1) + "K";
  if (abs >= 1) return "$" + v.toFixed(2);
  return "$" + v.toFixed(2);
}
function fmtPrice(v) {
  if (v == null || !Number.isFinite(v) || v <= 0) return "—";
  if (v >= 1) return "$" + v.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (v >= 0.01) return "$" + v.toFixed(4);
  return "$" + Number(v.toPrecision(3)).toString();
}
function fmtInt(v) {
  if (v == null || !Number.isFinite(v)) return "—";
  return Math.round(v).toLocaleString("en-US");
}
function ageParts(createdAtIso, nowMs) {
  const t = Date.parse(createdAtIso);
  if (!Number.isFinite(t)) return null;
  const sec = Math.max(0, (nowMs - t) / 1000);
  return { days: sec / 86400, hours: sec / 3600, minutes: sec / 60 };
}
function fmtAge(age, t) {
  if (!age) return t.unknown;
  if (age.days >= 365) return (age.days / 365).toFixed(1).replace(/\.0$/, "") + " " + t.years;
  if (age.days >= 30) return Math.floor(age.days / 30) + " " + t.months;
  if (age.days >= 1) return Math.floor(age.days) + " " + t.days;
  if (age.hours >= 1) return Math.floor(age.hours) + " " + t.hours;
  return Math.max(1, Math.floor(age.minutes)) + " " + t.minutes;
}

/* Score a normalized token snapshot. Returns checks + 0..100 score.
   snapshot: { mintAuthority, freezeAuthority, largestPoolReserveUsd,
     oldestPoolCreatedAt, top10Pct (null if unavailable), buys24, sells24,
     marketCapUsd, nowMs } */
function scoreToken(s) {
  const checks = [];
  const add = (id, status, points, max, value, explainKey, meterPct) =>
    checks.push({ id, status, points, max, value, explainKey, meterPct });

  // Mint authority (20)
  if (s.mintAuthority === null) add("mint", "pass", 20, 20, "cMintPass", "cMintPassX");
  else if (s.mintAuthority) add("mint", "fail", 0, 20, "cMintFail", "cMintFailX");
  else add("mint", "na", 0, 20, "noData", "cHoldersNaX");

  // Freeze authority (15)
  if (s.freezeAuthority === null) add("freeze", "pass", 15, 15, "cFreezePass", "cFreezePassX");
  else if (s.freezeAuthority) add("freeze", "fail", 0, 15, "cFreezeFail", "cFreezeFailX");
  else add("freeze", "na", 0, 15, "noData", "cHoldersNaX");

  // Liquidity, largest pool (20)
  const liq = s.largestPoolReserveUsd;
  if (liq == null || liq <= 0) add("liq", "fail", 0, 20, "$0", "cLiqNoneX", 0);
  else if (liq >= 250000) add("liq", "pass", 20, 20, fmtUSD(liq), "cLiqGoodX", 100);
  else if (liq >= 100000) add("liq", "pass", 17, 20, fmtUSD(liq), "cLiqGoodX", 85);
  else if (liq >= 25000) add("liq", "warn", 12, 20, fmtUSD(liq), "cLiqMidX", 55);
  else if (liq >= 5000) add("liq", "warn", 6, 20, fmtUSD(liq), "cLiqLowX", 28);
  else add("liq", "fail", 2, 20, fmtUSD(liq), "cLiqTinyX", 8);

  // Pool age (10)
  const age = s.oldestPoolCreatedAt ? ageParts(s.oldestPoolCreatedAt, s.nowMs || Date.now()) : null;
  if (!age) add("age", "na", 0, 10, "noData", "cLiqNoneX");
  else if (age.days >= 180) add("age", "pass", 10, 10, { age }, "cAgeOldX", 100);
  else if (age.days >= 30) add("age", "pass", 8, 10, { age }, "cAgeOldX", 75);
  else if (age.days >= 7) add("age", "warn", 5, 10, { age }, "cAgeMidX", 45);
  else if (age.days >= 1) add("age", "warn", 2, 10, { age }, "cAgeNewX", 18);
  else add("age", "fail", 0, 10, { age }, "cAgeNewX", 4);

  // Holder concentration (15)
  const pct = s.top10Pct;
  if (pct == null) add("holders", "na", 0, 15, "noData", "cHoldersNaX");
  else if (pct < 20) add("holders", "pass", 15, 15, { pct }, "cHoldersGoodX", pct);
  else if (pct < 35) add("holders", "warn", 11, 15, { pct }, "cHoldersMidX", pct);
  else if (pct < 50) add("holders", "warn", 6, 15, { pct }, "cHoldersMidX", pct);
  else add("holders", "fail", 0, 15, { pct }, "cHoldersBadX", pct);

  // Buy/sell pressure 24h (10) — tiny samples earn at most partial credit
  const b = s.buys24, sl = s.sells24;
  if (b == null || sl == null || b + sl < 10) add("pressure", "na", 0, 10, "noData", "cPressureNaX");
  else {
    const share = b / (b + sl);
    const val = { buys: b, sells: sl };
    const thin = b + sl < 50;
    if (share >= 0.45) add("pressure", thin ? "warn" : "pass", thin ? 4 : 10, 10, val, "cPressureGoodX", share * 100);
    else if (share >= 0.38) add("pressure", "warn", thin ? 3 : 7, 10, val, "cPressureMidX", share * 100);
    else if (share >= 0.3) add("pressure", "warn", thin ? 2 : 4, 10, val, "cPressureBadX", share * 100);
    else add("pressure", "fail", 0, 10, val, "cPressureBadX", share * 100);
  }

  // Market size (10) — FDV stands in when market cap is not reported
  const mc = s.marketCapUsd != null && s.marketCapUsd > 0 ? s.marketCapUsd : s.fdvUsd;
  if (mc == null || mc <= 0) add("mcap", "warn", 2, 10, "noData", "cMcapSmallX", 5);
  else if (mc >= 1e7) add("mcap", "pass", 10, 10, fmtUSD(mc), "cMcapBigX", 100);
  else if (mc >= 1e6) add("mcap", "pass", 7, 10, fmtUSD(mc), "cMcapMidX", 65);
  else if (mc >= 1e5) add("mcap", "warn", 4, 10, fmtUSD(mc), "cMcapSmallX", 35);
  else add("mcap", "fail", 1, 10, fmtUSD(mc), "cMcapSmallX", 10);

  const scored = checks.filter((c) => c.status !== "na");
  const got = scored.reduce((a, c) => a + c.points, 0);
  const max = scored.reduce((a, c) => a + c.max, 0);
  let score = max > 0 ? Math.round((got / max) * 100) : 0;
  // Hard caps: some danger signs must dominate the verdict for newcomers.
  if (s.freezeAuthority) score = Math.min(score, 44);        // can be frozen = honeypot pattern
  if (liq == null || liq < 5000) score = Math.min(score, 44); // almost no exit liquidity
  if (s.mintAuthority) score = Math.min(score, 64);           // supply can be inflated
  const verdict = score >= 75 ? "green" : score >= 45 ? "yellow" : "red";
  return { checks, score, verdict };
}

/* ---------------- data fetching ---------------- */
async function fetchJSON(url, opts) {
  const res = await fetch(url, opts);
  if (res.status === 429) { const e = new Error("rate"); e.code = "rate"; throw e; }
  if (!res.ok) { const e = new Error("http " + res.status); e.status = res.status; throw e; }
  return res.json();
}
async function rpcCall(method, params, endpoints) {
  let lastErr = null;
  for (const endpoint of endpoints || RPC_ENDPOINTS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 7000) : null;
        let data;
        try {
          data = await fetchJSON(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
            signal: ctrl ? ctrl.signal : undefined,
          });
        } finally { if (timer) clearTimeout(timer); }
        if (data.error) {
          lastErr = new Error(data.error.message || "rpc error");
          if (data.error.code === 429 && attempt === 0) {
            await new Promise((r) => setTimeout(r, 1300));
            continue;
          }
          break; // try next endpoint
        }
        return data.result;
      } catch (e) {
        lastErr = e;
        if (e.code === "rate" && attempt === 0) {
          await new Promise((r) => setTimeout(r, 1300));
          continue;
        }
        break;
      }
    }
  }
  throw lastErr || new Error("rpc failed");
}

async function loadToken(address, cgKey) {
  const [gtToken, gtPools, mintInfo, largest] = await Promise.allSettled([
    fetchJSON(`${GT_BASE}/networks/solana/tokens/${address}`, { headers: { Accept: "application/json" } }),
    fetchJSON(`${GT_BASE}/networks/solana/tokens/${address}/pools?page=1`, { headers: { Accept: "application/json" } }),
    rpcCall("getAccountInfo", [address, { encoding: "jsonParsed" }]),
    // Largest-accounts is blocked on most free RPCs; mainnet-beta only,
    // with one retry. Failure degrades gracefully (check shows "no data").
    rpcCall("getTokenLargestAccounts", [address], [RPC_ENDPOINTS[0]]),
  ]);

  // Mint account is the ground truth for "is this a token?"
  let mint = null;
  if (mintInfo.status === "fulfilled" && mintInfo.value && mintInfo.value.value) {
    const v = mintInfo.value.value;
    if (v.data && v.data.parsed && v.data.parsed.type === "mint") mint = v.data.parsed.info;
  }
  const token = gtToken.status === "fulfilled" ? gtToken.value.data.attributes : null;
  const accountExists = mintInfo.status === "fulfilled" && mintInfo.value && mintInfo.value.value;
  if (accountExists && !mint && !token) {
    const e = new Error("notmint"); e.code = "notmint"; throw e;
  }
  if (!mint && !token) {
    const rateLimited = [gtToken, mintInfo].some(
      (r) => r.status === "rejected" && r.reason && r.reason.code === "rate");
    const e = new Error(rateLimited ? "rate" : "notfound");
    e.code = rateLimited ? "rate" : "notfound";
    throw e;
  }

  const pools = gtPools.status === "fulfilled" && Array.isArray(gtPools.value.data)
    ? gtPools.value.data : [];
  const sortedPools = pools.slice().sort((a, b) =>
    (num(b.attributes.reserve_in_usd) || 0) - (num(a.attributes.reserve_in_usd) || 0));
  const largestPool = sortedPools[0] || null;
  const oldestPool = pools.slice().sort((a, b) =>
    Date.parse(a.attributes.pool_created_at) - Date.parse(b.attributes.pool_created_at))[0] || null;

  // Holder concentration: top-10 uiAmount / total supply (ui)
  let top10Pct = null;
  if (largest.status === "fulfilled" && largest.value && Array.isArray(largest.value.value) && mint) {
    const supplyUi = Number(mint.supply) / Math.pow(10, mint.decimals);
    if (supplyUi > 0) {
      const top10 = largest.value.value.slice(0, 10)
        .reduce((a, x) => a + (x.uiAmount || 0), 0);
      top10Pct = Math.min(100, (top10 / supplyUi) * 100);
    }
  }

  const tx24 = largestPool ? largestPool.attributes.transactions.h24 : null;
  const snapshot = {
    address,
    name: token ? token.name : null,
    symbol: token ? token.symbol : null,
    image: token ? token.image_url : null,
    priceUsd: token ? num(token.price_usd) : null,
    marketCapUsd: token ? num(token.market_cap_usd) : null,
    fdvUsd: token ? num(token.fdv_usd) : null,
    volume24Usd: token && token.volume_usd ? num(token.volume_usd.h24) : null,
    totalReserveUsd: token ? num(token.total_reserve_in_usd) : null,
    change24: largestPool && largestPool.attributes.price_change_percentage
      ? num(largestPool.attributes.price_change_percentage.h24) : null,
    mintAuthority: mint ? mint.mintAuthority : undefined,
    freezeAuthority: mint ? mint.freezeAuthority : undefined,
    largestPoolReserveUsd: largestPool ? num(largestPool.attributes.reserve_in_usd) : null,
    largestPoolName: largestPool ? largestPool.attributes.name : null,
    largestPoolDex: largestPool && largestPool.relationships.dex
      ? largestPool.relationships.dex.data.id : null,
    oldestPoolCreatedAt: oldestPool ? oldestPool.attributes.pool_created_at : null,
    top10Pct,
    buys24: tx24 ? tx24.buys : null,
    sells24: tx24 ? tx24.sells : null,
    nowMs: Date.now(),
  };

  // Optional CoinGecko API enrichment (user's own Analyst/Pro key)
  if (cgKey) {
    try {
      const cg = await fetchJSON(
        `https://pro-api.coingecko.com/api/v3/coins/solana/contract/${address}`,
        { headers: { "x-cg-pro-api-key": cgKey, Accept: "application/json" } });
      const md = cg.market_data || {};
      if (md.current_price && md.current_price.usd) snapshot.priceUsd = md.current_price.usd;
      if (md.market_cap && md.market_cap.usd) snapshot.marketCapUsd = md.market_cap.usd;
      if (md.fully_diluted_valuation && md.fully_diluted_valuation.usd)
        snapshot.fdvUsd = md.fully_diluted_valuation.usd;
      if (md.total_volume && md.total_volume.usd) snapshot.volume24Usd = md.total_volume.usd;
      if (typeof md.price_change_percentage_24h === "number")
        snapshot.change24 = md.price_change_percentage_24h;
      if (cg.image && cg.image.large) snapshot.image = cg.image.large;
      if (cg.name) snapshot.name = cg.name;
      if (cg.symbol) snapshot.symbol = cg.symbol.toUpperCase();
      snapshot.cgEnriched = true;
    } catch (_) { /* enrichment is optional; keyless data already loaded */ }
  }
  return snapshot;
}

/* ---------------- browser UI ---------------- */
if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  let lang = localStorage.getItem("cektoken-lang") || "id";
  let lastSnapshot = null, lastResult = null, lastAddress = null;
  const t = () => STR[lang];

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const v = t()[el.dataset.i18n];
      if (typeof v === "string") el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      el.placeholder = t()[el.dataset.i18nPh];
    });
    $("langToggle").textContent = lang === "id" ? "EN" : "ID";
    if (lastSnapshot) render(lastSnapshot, lastResult);
  }

  function showStatus(html, isError) {
    const box = $("statusBox");
    box.innerHTML = html;
    box.className = "status" + (isError ? " error" : "");
  }
  function hideStatus() { $("statusBox").className = "status hidden"; }

  const CHECK_TITLES = { mint: "cMint", freeze: "cFreeze", liq: "cLiq", age: "cAge",
    holders: "cHolders", pressure: "cPressure", mcap: "cMcap" };
  const ICONS = { pass: "✓", warn: "!", fail: "✕", na: "?" };

  function checkValueText(check) {
    const v = check.value, s = t();
    if (typeof v === "string") return s[v] || v;
    if (v && v.age) return fmtAge(v.age, s);
    if (v && typeof v.pct === "number") return s.cHoldersVal(v.pct.toFixed(1));
    if (v && typeof v.buys === "number") return s.cPressureVal(fmtInt(v.buys), fmtInt(v.sells));
    return "—";
  }

  function render(snap, result) {
    const s = t();
    $("result").classList.remove("hidden");
    const img = $("tokenImg");
    if (snap.image) { img.src = snap.image; img.classList.remove("hidden"); }
    else img.classList.add("hidden");
    $("tokenName").textContent =
      (snap.name || s.unknown) + (snap.symbol ? ` (${snap.symbol})` : "");
    $("tokenAddr").textContent = snap.address;

    const colors = { green: "var(--green)", yellow: "#f5b301", red: "var(--red)" };
    $("scoreNum").textContent = result.score;
    const ring = $("ringFg");
    ring.style.stroke = colors[result.verdict];
    ring.style.strokeDashoffset = String(213.6 * (1 - result.score / 100));
    $("verdictDot").style.background = colors[result.verdict];
    $("verdictText").textContent =
      result.verdict === "green" ? s.verdictGreen :
      result.verdict === "yellow" ? s.verdictYellow : s.verdictRed;
    $("verdictSummary").textContent =
      result.verdict === "green" ? s.summaryGreen :
      result.verdict === "yellow" ? s.summaryYellow : s.summaryRed;

    const age = snap.oldestPoolCreatedAt ? ageParts(snap.oldestPoolCreatedAt, snap.nowMs) : null;
    const chg = snap.change24;
    const chgHtml = chg == null ? "" :
      ` <span class="chg ${chg >= 0 ? "up" : "down"}">${chg >= 0 ? "▲" : "▼"} ${Math.abs(chg).toFixed(1)}%</span>`;
    const cells = [
      [s.price, fmtPrice(snap.priceUsd) + chgHtml],
      [s.mcap, fmtUSD(snap.marketCapUsd)],
      [s.liquidity, fmtUSD(snap.totalReserveUsd != null ? snap.totalReserveUsd : snap.largestPoolReserveUsd)],
      [s.vol24, fmtUSD(snap.volume24Usd)],
      [s.fdv, fmtUSD(snap.fdvUsd)],
      [s.age, fmtAge(age, s)],
    ];
    $("marketGrid").innerHTML = cells.map(([k, v]) =>
      `<div class="market-cell"><div class="k">${k}</div><div class="v">${v}</div></div>`).join("");

    $("checksList").innerHTML = result.checks.map((c) => {
      const meter = typeof c.meterPct === "number"
        ? `<div class="meter"><i class="fill-${c.status === "pass" ? "green" : c.status === "warn" ? "yellow" : "red"}" style="width:${Math.max(2, Math.min(100, c.meterPct))}%"></i></div>`
        : "";
      return `<div class="check ${c.status}">
        <div class="check-icon">${ICONS[c.status]}</div>
        <div class="check-body">
          <div class="check-top">
            <span class="check-title">${s[CHECK_TITLES[c.id]]}</span>
            <span class="check-value">${checkValueText(c)}</span>
          </div>
          <p class="check-explain">${s[c.explainKey]}</p>
          ${meter}
        </div>
      </div>`;
    }).join("");
  }

  async function runCheck(address) {
    const s = t();
    address = (address || "").trim();
    if (!isValidSolanaAddress(address)) {
      $("result").classList.add("hidden");
      showStatus(s.errInvalid, true);
      return;
    }
    lastAddress = address;
    $("checkBtn").disabled = true;
    $("checkBtn").textContent = s.checking;
    $("result").classList.add("hidden");
    showStatus(`<div class="spinner"></div>${s.loading}`, false);
    try {
      const key = localStorage.getItem("cektoken-cg-key") || "";
      lastSnapshot = await loadToken(address, key);
      lastResult = scoreToken(lastSnapshot);
      hideStatus();
      render(lastSnapshot, lastResult);
      const url = new URL(location.href);
      url.searchParams.set("token", address);
      history.replaceState(null, "", url);
      $("result").scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      const msg = e.code === "rate" ? s.errRate
        : e.code === "notmint" ? s.errNotMint
        : e.code === "notfound" ? s.errNotFound : s.errNetwork;
      showStatus(msg, true);
    } finally {
      $("checkBtn").disabled = false;
      $("checkBtn").textContent = s.checkBtn;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyLang();
    $("checkForm").addEventListener("submit", (ev) => {
      ev.preventDefault();
      runCheck($("addressInput").value);
    });
    document.querySelectorAll(".example-btn").forEach((btn) =>
      btn.addEventListener("click", () => {
        $("addressInput").value = btn.dataset.mint;
        runCheck(btn.dataset.mint);
      }));
    $("langToggle").addEventListener("click", () => {
      lang = lang === "id" ? "en" : "id";
      localStorage.setItem("cektoken-lang", lang);
      applyLang();
    });
    $("settingsToggle").addEventListener("click", () =>
      $("settingsPanel").classList.toggle("hidden"));
    const savedKey = localStorage.getItem("cektoken-cg-key") || "";
    if (savedKey) $("apiKeyInput").value = savedKey;
    $("apiKeySave").addEventListener("click", () => {
      const v = $("apiKeyInput").value.trim();
      if (v) { localStorage.setItem("cektoken-cg-key", v); $("apiKeyStatus").textContent = t().saved; }
      else { localStorage.removeItem("cektoken-cg-key"); $("apiKeyStatus").textContent = t().cleared; }
    });
    $("copyLinkBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        $("copyLinkBtn").textContent = t().copied;
        setTimeout(() => { $("copyLinkBtn").textContent = t().copyLink; }, 2000);
      } catch (_) { /* clipboard unavailable */ }
    });
    const preset = new URLSearchParams(location.search).get("token");
    if (preset && isValidSolanaAddress(preset)) {
      $("addressInput").value = preset;
      runCheck(preset);
    }
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { isValidSolanaAddress, fmtUSD, fmtPrice, fmtAge, ageParts, scoreToken, loadToken, STR };
}
