
const SUPABASE_URL = "https://grhmrrewetlfreidkxen.supabase.co";
const SUPABASE_KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";
const APP_NAME = "QUICKMAX";
const PIN_ITERATIONS = 310000;
const MAX_PIN_ATTEMPTS = 5;
const PIN_LOCK_MINUTES = 15;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const method = request.method;

    if (method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    try {
      if (path === "/api/health" && method === "GET") {
        return json({ ok: true, app: APP_NAME, message: "QuickMax Worker is running." }, 200, request);
      }

      if (path === "/api/pin/status" && method === "GET") {
        const auth = await authenticate(request);
        if (!auth.ok) return json({ error: auth.error }, auth.status, request);
        if (await isAdmin(auth.user.id, env)) {
          return json({ authenticated: true, isAdmin: true, pinRequired: false, pinSet: true }, 200, request);
        }
        const pin = await getPinRecord(auth.user.id, env);
        return json({
          authenticated: true,
          isAdmin: false,
          pinSet: Boolean(pin),
          pinRequired: true,
          lockedUntil: pin?.locked_until || null,
          failedAttempts: Number(pin?.failed_attempts || 0)
        }, 200, request);
      }

      if (path === "/api/pin/set" && method === "POST") {
        const auth = await authenticate(request);
        if (!auth.ok) return json({ error: auth.error }, auth.status, request);
        if (await isAdmin(auth.user.id, env)) return json({ ok: true, isAdmin: true }, 200, request);

        const body = await request.json().catch(() => ({}));
        const pin = String(body.pin || "");
        if (!/^\d{4}$/.test(pin)) return json({ error: "Your app PIN must contain exactly four digits." }, 400, request);

        const existing = await getPinRecord(auth.user.id, env);
        if (existing) return json({ error: "A PIN is already set. Use account recovery to reset it." }, 409, request);

        const salt = randomHex(16);
        const pinHash = await hashPin(pin, salt);
        const result = await supabaseRequest(env, "/rest/v1/customer_pins", {
          method: "POST",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify({ user_id: auth.user.id, salt, pin_hash: pinHash, failed_attempts: 0, locked_until: null })
        });
        if (!result.ok) return json({ error: "Could not save your PIN. Please try again." }, 500, request);
        return json({ ok: true }, 200, request);
      }

      if (path === "/api/pin/verify" && method === "POST") {
        const auth = await authenticate(request);
        if (!auth.ok) return json({ error: auth.error }, auth.status, request);
        if (await isAdmin(auth.user.id, env)) return json({ ok: true, isAdmin: true }, 200, request);

        const body = await request.json().catch(() => ({}));
        const pin = String(body.pin || "");
        if (!/^\d{4}$/.test(pin)) return json({ error: "Enter your four-digit app PIN." }, 400, request);

        const record = await getPinRecord(auth.user.id, env);
        if (!record) return json({ error: "PIN_NOT_SET" }, 404, request);

        if (record.locked_until && new Date(record.locked_until).getTime() > Date.now()) {
          return json({ error: "Too many incorrect attempts. Try again after " + new Date(record.locked_until).toLocaleTimeString() + "." }, 423, request);
        }

        const candidate = await hashPin(pin, record.salt);
        if (!constantTimeEqual(candidate, record.pin_hash)) {
          const failure = await supabaseRequest(env, "/rest/v1/rpc/record_customer_pin_failure", {
            method: "POST",
            body: JSON.stringify({
              p_user_id: auth.user.id,
              p_max_attempts: MAX_PIN_ATTEMPTS,
              p_lock_minutes: PIN_LOCK_MINUTES
            })
          });
          if (!failure.ok) {
            return json({ error: "PIN verification failed. The PIN security database function may not be installed yet." }, 500, request);
          }
          return json({ error: "Incorrect PIN. Please try again." }, 401, request);
        }

        const reset = await supabaseRequest(env,
          "/rest/v1/customer_pins?user_id=eq." + encodeURIComponent(auth.user.id),
          { method: "PATCH", headers: { Prefer: "return=minimal" },
            body: JSON.stringify({ failed_attempts: 0, locked_until: null, updated_at: new Date().toISOString() }) }
        );
        if (!reset.ok) return json({ error: "PIN was correct, but the security record could not be updated. Try again." }, 500, request);
        return json({ ok: true }, 200, request);
      }

      if (path.startsWith("/api/")) {
        return json({ error: "API route not found." }, 404, request);
      }

      if (path === "/manifest.webmanifest") {
        return new Response(JSON.stringify({
          name: "QuickMax", short_name: "QuickMax", start_url: "/", display: "standalone",
          background_color: "#07111f", theme_color: "#07111f",
          icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }]
        }), { headers: { "content-type": "application/manifest+json; charset=utf-8" } });
      }

      if (path === "/icon.svg") {
        return new Response(iconSvg(), { headers: { "content-type": "image/svg+xml; charset=utf-8" } });
      }

      if (path === "/sw.js") {
        return new Response("self.addEventListener('install',e=>self.skipWaiting());self.addEventListener('activate',e=>self.clients.claim());", {
          headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "no-cache" }
        });
      }

      return new Response(pageHtml(), {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
          "referrer-policy": "strict-origin-when-cross-origin"
        }
      });
    } catch (error) {
      return json({ error: "Server error. Please try again.", detail: String(error?.message || error) }, 500, request);
    }
  }
};

function corsHeaders(request) {
  const origin = request.headers.get("Origin");
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, apikey",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
  if (origin) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(data, status, request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...corsHeaders(request) }
  });
}

async function supabaseRequest(env, endpoint, options = {}) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY Worker secret.");
  const headers = new Headers(options.headers || {});
  headers.set("apikey", env.SUPABASE_SERVICE_ROLE_KEY);
  headers.set("Authorization", "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY);
  headers.set("Content-Type", "application/json");
  return fetch(SUPABASE_URL + endpoint, { ...options, headers });
}

async function authenticate(request) {
  const authHeader = request.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return { ok: false, status: 401, error: "Please log in again." };

  const response = await fetch(SUPABASE_URL + "/auth/v1/user", {
    headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + token }
  });
  if (!response.ok) return { ok: false, status: 401, error: "Your login session is invalid or expired. Please log in again." };
  return { ok: true, user: await response.json() };
}

async function isAdmin(userId, env) {
  const response = await supabaseRequest(env,
    "/rest/v1/profiles?id=eq." + encodeURIComponent(userId) + "&select=role,account_type&limit=1",
    { method: "GET" }
  );
  if (!response.ok) return false;
  const rows = await response.json();
  const profile = rows?.[0] || {};
  return String(profile.role || "").toLowerCase() === "admin" ||
         String(profile.account_type || "").toLowerCase() === "admin";
}

async function getPinRecord(userId, env) {
  const response = await supabaseRequest(env,
    "/rest/v1/customer_pins?user_id=eq." + encodeURIComponent(userId) +
    "&select=user_id,salt,pin_hash,failed_attempts,locked_until&limit=1",
    { method: "GET" }
  );
  if (!response.ok) throw new Error("Unable to read PIN security record.");
  const rows = await response.json();
  return rows?.[0] || null;
}

function randomHex(bytes) {
  const data = crypto.getRandomValues(new Uint8Array(bytes));
  return Array.from(data, b => b.toString(16).padStart(2, "0")).join("");
}

async function hashPin(pin, saltHex) {
  const salt = new Uint8Array(saltHex.match(/.{1,2}/g).map(x => parseInt(x, 16)));
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PIN_ITERATIONS, hash: "SHA-256" },
    material, 256
  );
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return result === 0;
}

function iconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe7a0"/><stop offset="1" stop-color="#c58b25"/></linearGradient></defs><rect width="64" height="64" rx="18" fill="#07111f"/><path d="M8 47V17h9l15 19 15-19h9v30H46V31L32 48 18 31v16z" fill="url(#g)"/></svg>`;
}

function pageHtml() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#07111f"><meta name="description" content="QuickMax — smart digital services. Global standard.">
<link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon.svg" type="image/svg+xml">
<title>QuickMax | Smart Digital Services</title>
<style>
:root{color-scheme:dark;--bg:#07111f;--panel:#0d1b2d;--panel2:#10233a;--gold:#e8bd65;--blue:#3d9cff;--muted:#9aacc2;--white:#f5f8fc;--line:#20364f}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 80% 0%,#16365a 0,transparent 36%),radial-gradient(ellipse at 0% 60%,#122b45 0,transparent 32%),var(--bg);color:var(--white);font:15px/1.5 Inter,system-ui,-apple-system,Segoe UI,sans-serif;min-height:100vh}
button,input,select{font:inherit}button{cursor:pointer}.shell{width:min(100%,520px);margin:auto;min-height:100vh;padding:22px 18px 96px}.top{display:flex;align-items:center;gap:12px;margin:8px 0 30px}.mark{width:48px;height:48px;border-radius:15px;background:linear-gradient(145deg,#ffe9ae,#b77b19);display:grid;place-items:center;color:#081321;font-size:25px;font-weight:950;box-shadow:0 8px 28px #d39b3b35}.brand{font-size:21px;font-weight:900;letter-spacing:2px}.tag{color:var(--gold);font-size:9px;letter-spacing:1.8px;font-weight:800}.eyebrow{color:var(--gold);font-size:11px;letter-spacing:2px;font-weight:800;text-transform:uppercase}.hero h1{font-size:34px;line-height:1.1;margin:8px 0 10px;letter-spacing:-1px}.muted{color:var(--muted)}.card{background:linear-gradient(145deg,#10243aee,#0b1929f2);border:1px solid var(--line);border-radius:23px;padding:22px;box-shadow:0 18px 50px #0004;margin:18px 0}.field{display:block;margin:14px 0}.field span{display:block;color:#b9c9dc;font-size:12px;margin-bottom:7px}.field input,.field select{width:100%;border:1px solid #29435f;background:#081523;color:white;border-radius:13px;padding:14px;outline:none}.field input:focus,.field select:focus{border-color:var(--blue);box-shadow:0 0 0 3px #3d9cff20}.btn{width:100%;border:0;border-radius:14px;padding:14px 16px;font-weight:850;color:#071321;background:linear-gradient(110deg,#ffe5a0,#d39a37);margin-top:12px}.btn.secondary{background:#142b44;color:#e8f2ff;border:1px solid #2b4867}.btn:disabled{opacity:.45;cursor:not-allowed}.switch{border:0;background:none;color:#79bdff;padding:12px 0}.notice{padding:12px 14px;border-radius:12px;background:#122a43;color:#c8d9ed;margin:12px 0;font-size:13px}.error{background:#3a1c28;color:#ffc4ce}.success{background:#12372e;color:#a7f1d1}.hidden{display:none!important}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.tile{border:1px solid #29435f;background:linear-gradient(145deg,#142d48,#0c1b2c);border-radius:18px;padding:18px 14px;text-align:left;color:white;min-height:132px}.tile .symbol{font-size:27px;margin-bottom:12px}.tile b{display:block;font-size:16px}.tile small{color:var(--muted)}.section-title{font-size:18px;margin:24px 0 10px}.nav{position:fixed;bottom:0;left:0;right:0;background:#07111fee;border-top:1px solid #20364f;display:flex;justify-content:center;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));backdrop-filter:blur(18px)}.nav button{width:min(30%,150px);border:0;background:transparent;color:#9aacc2;padding:7px;font-size:11px}.nav button.active{color:var(--gold)}.nav strong{display:block;font-size:19px}.pinbox{font-size:28px;letter-spacing:12px;text-align:center}.foot{text-align:center;color:#71869e;font-size:11px;margin:28px 0}.pill{display:inline-block;border:1px solid #3b5874;border-radius:30px;padding:5px 10px;color:#9fcfff;font-size:11px}
</style>
</head>
<body>
<div class="shell">
<header class="top"><div class="mark">Q</div><div><div class="brand">QUICKMAX</div><div class="tag">SMART DIGITAL SERVICES. GLOBAL STANDARD.</div></div></header>
<main>
<section id="authView">
<div class="hero"><div class="eyebrow">Welcome to QuickMax</div><h1>Everyday digital services.<br><span style="color:var(--gold)">Made simple.</span></h1><p class="muted">Sign in or create your customer account to continue.</p></div>
<div class="card">
<div id="authNotice" class="notice hidden"></div>
<div id="loginForm"><h2>Welcome back</h2>
<label class="field"><span>Email address</span><input id="loginEmail" type="email" autocomplete="email" placeholder="you@example.com"></label>
<label class="field"><span>Password</span><input id="loginPassword" type="password" autocomplete="current-password" placeholder="Your password"></label>
<button class="btn" id="loginBtn">Log in securely</button>
<button class="switch" id="showRegister">Create a new account</button>
<button class="switch" id="forgotBtn">Forgot password?</button></div>
<div id="registerForm" class="hidden"><h2>Create your account</h2>
<label class="field"><span>Full name</span><input id="regName" autocomplete="name" placeholder="Your full name"></label>
<label class="field"><span>Email address</span><input id="regEmail" type="email" autocomplete="email" placeholder="you@example.com"></label>
<label class="field"><span>Password</span><input id="regPassword" type="password" autocomplete="new-password" minlength="8" placeholder="At least 8 characters"></label>
<button class="btn" id="registerBtn">Create customer account</button><button class="switch" id="showLogin">Already registered? Log in</button></div>
</div>
</section>
<section id="pinView" class="hidden"><div class="hero"><div class="eyebrow">Account security</div><h1 id="pinHeading">Set your app PIN</h1><p class="muted" id="pinHelp">Create a separate four-digit PIN to protect access to your QuickMax app.</p></div><div class="card"><div id="pinNotice" class="notice hidden"></div><label class="field"><span>Four-digit app PIN</span><input id="pinInput" class="pinbox" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••"></label><button class="btn" id="pinBtn">Continue securely</button><p class="muted" style="font-size:12px">This is not your email password or your Mobile Money PIN.</p></div></section>
<section id="appView" class="hidden">
<div class="hero"><div class="eyebrow">Customer dashboard</div><h1>Good to see you.</h1><p class="muted" id="customerEmail"></p><span class="pill">CUSTOMER ACCOUNT</span></div>
<div class="section-title">Choose a service</div><div class="grid">
<button class="tile" id="airtimeTile"><div class="symbol">📱</div><b>Buy Airtime</b><small>Top up any Ghana number</small></button>
<button class="tile" id="dataTile"><div class="symbol">🌐</div><b>Buy Data</b><small>Data bundles for any number</small></button>
</div>
<div class="card" id="servicePanel"><h3 id="serviceTitle">QuickMax services</h3><p class="muted" id="serviceDescription">Select Buy Airtime or Buy Data to begin.</p><div id="serviceForm" class="hidden">
<label class="field"><span>Recipient network</span><select id="network"><option value="">Choose network</option><option>MTN</option><option>Telecel</option><option>AT</option></select></label>
<label class="field"><span>Recipient phone number</span><input id="recipient" type="tel" inputmode="tel" placeholder="e.g. 0241234567"></label>
<div id="confirmDetails" class="notice hidden"></div>
<button class="btn secondary" id="confirmRecipient">Review recipient</button>
<div id="comingSoon" class="notice hidden">Payments and supplier delivery are being connected. This service is not accepting orders yet. Please check back soon.</div>
</div></div>
<div class="section-title">Account</div><div class="card"><p class="muted">Signed in as <strong id="accountEmail"></strong></p><button class="btn secondary" id="logoutBtn">Log out</button></div>
</section>
</main><div class="foot">QUICKMAX · SMART DIGITAL SERVICES. GLOBAL STANDARD.</div>
</div>
<nav id="bottomNav" class="nav hidden"><button class="active" id="navHome"><strong>⌂</strong>Home</button><button id="navAirtime"><strong>▣</strong>Airtime</button><button id="navData"><strong>◉</strong>Data</button></nav>
<script>
const SUPABASE_URL = "https://grhmrrewetlfreidkxen.supabase.co";
const SUPABASE_KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";
let session = null, currentUser = null, pinMode = "set", selectedService = "";
const $ = id => document.getElementById(id);
function notice(id, text, type="") { const el=$(id); el.textContent=text; el.className="notice"+(type?" "+type:""); }
function hide(id){$(id).classList.add("hidden")} function show(id){$(id).classList.remove("hidden")}
function setBusy(id,busy,label){const b=$(id);b.disabled=busy;if(label)b.textContent=label}
async function authRequest(path,body){const r=await fetch(SUPABASE_URL+path,{method:"POST",headers:{"Content-Type":"application/json","apikey":SUPABASE_KEY},body:JSON.stringify(body)});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.msg||d.message||d.error_description||d.error||"Request failed.");return d}
function authHeaders(){return {"Authorization":"Bearer "+session.access_token,"Content-Type":"application/json"}}
async function api(path,options={}){const r=await fetch(path,{...options,headers:{...authHeaders(),...(options.headers||{})}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Request failed.");return d}
function showAuth(){show("authView");hide("pinView");hide("appView");hide("bottomNav")}
function showPin(mode){pinMode=mode;hide("authView");show("pinView");hide("appView");hide("bottomNav");$("pinInput").value="";$("pinHeading").textContent=mode==="set"?"Create your app PIN":"Unlock QuickMax";$("pinHelp").textContent=mode==="set"?"Create a separate four-digit PIN to protect access to your QuickMax app.":"Enter your four-digit app PIN to continue."; $("pinBtn").textContent=mode==="set"?"Set my PIN":"Unlock app"}
function showApp(){hide("authView");hide("pinView");show("appView");show("bottomNav");$("customerEmail").textContent=currentUser.email||"";$("accountEmail").textContent=currentUser.email||""}
async function afterLogin(){const status=await api("/api/pin/status",{method:"GET"});if(status.isAdmin){showApp();return}showPin(status.pinSet?"verify":"set")}
function saveSession(data){session=data;currentUser=data.user;localStorage.setItem("qm_session",JSON.stringify(data))}
function clearSession(){session=null;currentUser=null;localStorage.removeItem("qm_session");showAuth()}
$("showRegister").onclick=()=>{hide("loginForm");show("registerForm");hide("authNotice")};
$("showLogin").onclick=()=>{show("loginForm");hide("registerForm");hide("authNotice")};
$("loginBtn").onclick=async()=>{try{setBusy("loginBtn",true,"Signing in...");const d=await authRequest("/auth/v1/token?grant_type=password",{email:$("loginEmail").value.trim(),password:$("loginPassword").value});saveSession(d);await afterLogin()}catch(e){notice("authNotice",e.message,"error")}finally{setBusy("loginBtn",false,"Log in securely")}};
$("registerBtn").onclick=async()=>{try{setBusy("registerBtn",true,"Creating account...");const d=await authRequest("/auth/v1/signup",{email:$("regEmail").value.trim(),password:$("regPassword").value,data:{full_name:$("regName").value.trim()}});if(!d.access_token){notice("authNotice","Account created. Check your email to verify your address, then return here to log in.","success");show("loginForm");hide("registerForm")}else{saveSession(d);await afterLogin()}}catch(e){notice("authNotice",e.message,"error")}finally{setBusy("registerBtn",false,"Create customer account")}};
$("forgotBtn").onclick=async()=>{const email=$("loginEmail").value.trim();if(!email){notice("authNotice","Enter your email address first.");return}try{const r=await fetch(SUPABASE_URL+"/auth/v1/recover",{method:"POST",headers:{"Content-Type":"application/json","apikey":SUPABASE_KEY},body:JSON.stringify({email})});if(!r.ok)throw new Error("Could not send recovery email.");notice("authNotice","If the account exists, a password recovery email has been sent.","success")}catch(e){notice("authNotice",e.message,"error")}};
$("pinBtn").onclick=async()=>{const pin=$("pinInput").value;if(!/^\d{4}$/.test(pin)){notice("pinNotice","Enter exactly four digits.","error");return}try{setBusy("pinBtn",true,"Please wait...");if(pinMode==="set")await api("/api/pin/set",{method:"POST",body:JSON.stringify({pin})});else await api("/api/pin/verify",{method:"POST",body:JSON.stringify({pin})});showApp()}catch(e){notice("pinNotice",e.message,"error")}finally{setBusy("pinBtn",false,pinMode==="set"?"Set my PIN":"Unlock app")}};
function chooseService(service){selectedService=service;$("serviceTitle").textContent=service==="airtime"?"Buy Airtime":"Buy Data";$("serviceDescription").textContent="Enter the recipient details. You can buy for your own number or someone else.";show("serviceForm");hide("confirmDetails");hide("comingSoon");$("network").value="";$("recipient").value="";$("servicePanel").scrollIntoView({behavior:"smooth",block:"start"})}
$("airtimeTile").onclick=()=>chooseService("airtime");$("dataTile").onclick=()=>chooseService("data");$("navAirtime").onclick=()=>chooseService("airtime");$("navData").onclick=()=>chooseService("data");$("navHome").onclick=()=>{hide("serviceForm");$("serviceTitle").textContent="QuickMax services";$("serviceDescription").textContent="Select Buy Airtime or Buy Data to begin.";hide("confirmDetails");hide("comingSoon")};
$("confirmRecipient").onclick=()=>{const network=$("network").value;const number=$("recipient").value.trim();if(!network||!number){notice("confirmDetails","Choose a network and enter the recipient phone number.","error");show("confirmDetails");return}if(!/^[+0-9\\s-]{9,16}$/.test(number)){notice("confirmDetails","Check the recipient phone number and try again.","error");show("confirmDetails");return}notice("confirmDetails","Please confirm: "+network+" · "+number+" · "+(selectedService==="airtime"?"Airtime":"Data")+". Orders and payments are not available yet.","success");show("confirmDetails");show("comingSoon")};
$("logoutBtn").onclick=async()=>{try{if(session?.access_token)await fetch(SUPABASE_URL+"/auth/v1/logout",{method:"POST",headers:{"apikey":SUPABASE_KEY,"Authorization":"Bearer "+session.access_token}})}catch(e){}clearSession()};
async function init(){if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});const raw=localStorage.getItem("qm_session");if(!raw){showAuth();return}try{session=JSON.parse(raw);if(!session.access_token)throw new Error("No token");const r=await fetch(SUPABASE_URL+"/auth/v1/user",{headers:{"apikey":SUPABASE_KEY,"Authorization":"Bearer "+session.access_token}});if(!r.ok)throw new Error("Expired");currentUser=await r.json();await afterLogin()}catch(e){clearSession()}}
init();

// QUICKMAX PERMANENT APP INSTALL BUTTON
(() => {
  let installPrompt = null;

  const style = document.createElement("style");
  style.textContent = `
    #quickmaxInstall {
      position: fixed;
      bottom: 88px;
      right: 16px;
      z-index: 9999;
      border: 1px solid #ffe5a0;
      border-radius: 30px;
      padding: 13px 19px;
      background: linear-gradient(110deg,#ffe5a0,#d39a37);
      color: #071321;
      font-weight: 900;
      font-size: 12px;
      letter-spacing: .5px;
      box-shadow: 0 8px 28px #0008;
      cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  const button = document.createElement("button");
  button.id = "quickmaxInstall";
  button.textContent = "⬇ INSTALL QUICKMAX APP";
  button.type = "button";
  document.body.appendChild(button);

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
  });

  button.addEventListener("click", async () => {
    if (window.matchMedia("(display-mode: standalone)").matches) {
      alert("QuickMax is already installed on your device.");
      return;
    }

    if (installPrompt) {
      installPrompt.prompt();
      const result = await installPrompt.userChoice;

      if (result.outcome === "accepted") {
        button.textContent = "QUICKMAX INSTALLING...";
      }

      installPrompt = null;
    } else {
      alert(
        "To install QuickMax:\n\n" +
        "1. Open this website in Google Chrome.\n" +
        "2. Tap the three dots at the top right.\n" +
        "3. Select Install app or Add to Home screen.\n" +
        "4. Confirm installation."
      );
    }
  });

  window.addEventListener("appinstalled", () => {
    button.textContent = "✓ QUICKMAX APP INSTALLED";
  });
})();

</script>
</body></html>`;
}

(() => {
  function cleanPin(value) {
    return Array.from(String(value || "").normalize("NFKC"), ch => {
      const code = ch.codePointAt(0);

      if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660);
      if (code >= 0x06F0 && code <= 0x06F9) return String(code - 0x06F0);

      return ch;
    }).join("").replace(/[^0-9]/g, "").slice(0, 4);
  }

  $("pinInput").addEventListener("input", () => {
    $("pinInput").value = cleanPin($("pinInput").value);
  });

  $("pinBtn").onclick = async () => {
    const pin = cleanPin($("pinInput").value);
    $("pinInput").value = pin;

    if (pin.length !== 4) {
      notice("pinNotice", "Enter exactly four digits.", "error");
      return;
    }

    try {
      setBusy("pinBtn", true, "Please wait...");

      if (pinMode === "set") {
        await api("/api/pin/set", {
          method: "POST",
          body: JSON.stringify({ pin })
        });
      } else {
        await api("/api/pin/verify", {
          method: "POST",
          body: JSON.stringify({ pin })
        });
      }

      showApp();
    } catch (e) {
      notice("pinNotice", e.message, "error");
    } finally {
      setBusy(
        "pinBtn",
        false,
        pinMode === "set" ? "Set my PIN" : "Unlock app"
      );
    }
  };
})();
