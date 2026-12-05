
const SUPABASE_URL = "https://grhmrrewetlfreidkxen.supabase.co";
const SUPABASE_KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";

const APP_NAME = "QUICKMAX";
const PIN_ITERATIONS = 310000;
const MAX_PIN_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    if (method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(request)
      });
    }

    try {
      if (path === "/api/health") {
        return json({ ok: true, app: APP_NAME }, 200, request);
      }

      if (path.startsWith("/api/pin/")) {
        const auth = await authenticate(request);
        if (!auth.ok) return json({ error: auth.error }, 401, request);

        const userId = auth.user.id;

        if (path === "/api/pin/status" && method === "GET") {
          const record = await getPin(userId, env);
          return json({
            pinSet: !!record,
            pinRequired: true
          }, 200, request);
        }

        if (path === "/api/pin/set" && method === "POST") {
          const body = await request.json();
          const pin = String(body.pin || "");

          if (!/^\d{4}$/.test(pin)) {
            return json({ error: "Enter exactly four digits." }, 400, request);
          }

          if (await getPin(userId, env)) {
            return json({ error: "PIN already exists. Contact support for a reset." }, 409, request);
          }

          const salt = randomHex(16);
          const hash = await hashPin(pin, salt);

          const result = await db(env,
            "/rest/v1/customer_pins",
            {
              method: "POST",
              headers: { Prefer: "return=minimal" },
              body: JSON.stringify({
                user_id: userId,
                salt,
                pin_hash: hash,
                failed_attempts: 0,
                locked_until: null
              })
            }
          );

          if (!result.ok) {
            return json({ error: "Could not save PIN. Check database setup." }, 500, request);
          }

          return json({ ok: true }, 200, request);
        }

        if (path === "/api/pin/verify" && method === "POST") {
          const body = await request.json();
          const pin = String(body.pin || "");

          if (!/^\d{4}$/.test(pin)) {
            return json({ error: "Enter your four-digit PIN." }, 400, request);
          }

          const record = await getPin(userId, env);
          if (!record) return json({ error: "PIN_NOT_SET" }, 404, request);

          if (record.locked_until &&
              new Date(record.locked_until).getTime() > Date.now()) {
            return json({ error: "Too many attempts. Please wait before trying again." }, 423, request);
          }

          const candidate = await hashPin(pin, record.salt);

          if (!constantTimeEqual(candidate, record.pin_hash)) {
            const failures = Number(record.failed_attempts || 0) + 1;
            const locked = failures >= MAX_PIN_ATTEMPTS
              ? new Date(Date.now() + LOCK_MINUTES * 60000).toISOString()
              : null;

            await db(env,
              "/rest/v1/customer_pins?user_id=eq." + encodeURIComponent(userId),
              {
                method: "PATCH",
                body: JSON.stringify({
                  failed_attempts: locked ? 0 : failures,
                  locked_until: locked
                })
              }
            );

            return json({
              error: locked
                ? "Too many incorrect attempts. Your PIN is temporarily locked."
                : "Incorrect PIN. Please try again."
            }, 401, request);
          }

          await db(env,
            "/rest/v1/customer_pins?user_id=eq." + encodeURIComponent(userId),
            {
              method: "PATCH",
              body: JSON.stringify({
                failed_attempts: 0,
                locked_until: null
              })
            }
          );

          return json({ ok: true }, 200, request);
        }
      }

      if (path === "/manifest.webmanifest") {
        return new Response(JSON.stringify({
          id: "/",
          name: "QuickMax Smart Digital Services",
          short_name: "QuickMax",
          description: "QuickMax customer services",
          start_url: "/",
          scope: "/",
          display: "standalone",
          background_color: "#071321",
          theme_color: "#071321",
          orientation: "portrait",
          icons: [
            {
              src: "/icon.svg",
              sizes: "any",
              type: "image/svg+xml",
              purpose: "any maskable"
            }
          ]
        }), {
          headers: {
            "Content-Type": "application/manifest+json"
          }
        });
      }

      if (path === "/icon.svg") {
        return new Response(iconSvg(), {
          headers: { "Content-Type": "image/svg+xml" }
        });
      }

      if (path === "/sw.js") {
        return new Response(`
          const CACHE = "quickmax-v1";
          self.addEventListener("install", event => {
            event.waitUntil(
              caches.open(CACHE).then(cache => cache.addAll(["/"]))
            );
            self.skipWaiting();
          });
          self.addEventListener("activate", event => {
            event.waitUntil(self.clients.claim());
          });
          self.addEventListener("fetch", event => {
            if (event.request.method !== "GET") return;
            event.respondWith(
              fetch(event.request).catch(() =>
                caches.match(event.request).then(
                  cached => cached || caches.match("/")
                )
              )
            );
          });
        `, {
          headers: {
            "Content-Type": "application/javascript",
            "Cache-Control": "no-cache"
          }
        });
      }

      if (path.startsWith("/api/")) {
        return json({ error: "API route not found." }, 404, request);
      }

      return new Response(pageHtml(), {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "strict-origin-when-cross-origin"
        }
      });

    } catch (error) {
      return json({
        error: "QuickMax server error.",
        detail: String(error.message || error)
      }, 500, request);
    }
  }
};

function corsHeaders(request) {
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, apikey"
  };
  const origin = request.headers.get("Origin");
  if (origin) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(data, status, request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(request)
    }
  });
}

async function db(env, endpoint, options = {}) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Supabase service role secret is missing.");
  }

  const headers = new Headers(options.headers || {});
  headers.set("apikey", env.SUPABASE_SERVICE_ROLE_KEY);
  headers.set("Authorization", "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY);
  headers.set("Content-Type", "application/json");

  return fetch(SUPABASE_URL + endpoint, {
    ...options,
    headers
  });
}

async function authenticate(request) {
  const header = request.headers.get("Authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";

  if (!token) {
    return { ok: false, error: "Please log in again." };
  }

  const response = await fetch(SUPABASE_URL + "/auth/v1/user", {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: "Bearer " + token
    }
  });

  if (!response.ok) {
    return { ok: false, error: "Your session has expired. Please log in again." };
  }

  return { ok: true, user: await response.json() };
}

async function getPin(userId, env) {
  const response = await db(env,
    "/rest/v1/customer_pins?user_id=eq." +
    encodeURIComponent(userId) +
    "&select=user_id,salt,pin_hash,failed_attempts,locked_until&limit=1"
  );

  if (!response.ok) throw new Error("Could not read customer PIN.");
  const rows = await response.json();
  return rows[0] || null;
}

function randomHex(length) {
  return Array.from(
    crypto.getRandomValues(new Uint8Array(length)),
    b => b.toString(16).padStart(2, "0")
  ).join("");
}

async function hashPin(pin, saltHex) {
  const salt = new Uint8Array(
    saltHex.match(/.{1,2}/g).map(x => parseInt(x, 16))
  );

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pin),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const result = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt,
    iterations: PIN_ITERATIONS,
    hash: "SHA-256"
  }, key, 256);

  return Array.from(new Uint8Array(result),
    b => b.toString(16).padStart(2, "0")
  ).join("");
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

function iconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="17" fill="#071321"/>
  <path d="M8 48V16h10l14 18 14-18h10v32H45V31L32 47 19 31v17z" fill="#e8bd65"/>
  </svg>`;
}

function pageHtml() {
return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#071321">
<meta name="description" content="QuickMax digital services">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/icon.svg">
<title>QuickMax | Smart Digital Services</title>

<style>
:root{--bg:#071321;--panel:#10243a;--gold:#e8bd65;--blue:#268cff;--white:#fff;--muted:#a8b9cb;--line:#29435f}
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(ellipse at top,#183a5c,var(--bg) 65%);color:var(--white);font-family:Arial,system-ui,sans-serif;min-height:100vh}
button,input,select{font:inherit}
button{cursor:pointer}
.shell{max-width:520px;margin:auto;padding:22px 17px 100px}
header{display:flex;align-items:center;gap:13px;margin:12px 0 35px}
.logo{width:51px;height:51px;border-radius:15px;background:linear-gradient(135deg,#ffe6a2,#bd8524);display:grid;place-items:center;color:#071321;font-size:30px;font-weight:1000}
.brand{font-size:22px;font-weight:950;letter-spacing:2px}
.tag{font-size:9px;color:var(--gold);letter-spacing:1px}
h1{font-size:32px;line-height:1.15}
h2{font-size:23px}
p{line-height:1.6}
.muted{color:var(--muted)}
.card{background:linear-gradient(145deg,#142b44,#0c1b2d);border:1px solid var(--line);border-radius:21px;padding:21px;margin:18px 0;box-shadow:0 15px 40px #0003}
.field{display:block;margin:15px 0}
.field span{display:block;font-size:12px;color:#bdcde0;margin-bottom:7px}
.field input,.field select{width:100%;padding:14px;background:#071523;color:white;border:1px solid #34516d;border-radius:12px;outline:none}
.field input:focus,.field select:focus{border-color:var(--blue)}
.btn{width:100%;padding:15px;border:0;border-radius:13px;margin-top:12px;background:linear-gradient(110deg,#ffe5a0,#d39a37);font-weight:900;color:#071321}
.btn.secondary{background:#173451;color:white;border:1px solid #34516d}
.link{display:block;border:0;background:none;color:#8bc5ff;padding:13px 0}
.notice{padding:12px;border-radius:12px;background:#173451;margin:12px 0;font-size:13px;line-height:1.5}
.error{background:#48202c;color:#ffd2d8}
.success{background:#123b30;color:#b6f4dc}
.hidden{display:none!important}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}
.tile{background:linear-gradient(145deg,#183653,#0e2034);border:1px solid #34516d;border-radius:19px;padding:19px 13px;text-align:left;color:white;min-height:140px}
.tile .symbol{font-size:30px;margin-bottom:13px}
.tile b{display:block;font-size:16px}
.tile small{display:block;color:var(--muted);margin-top:6px}
.section-title{font-size:19px;font-weight:800;margin:25px 0 12px}
.pin{font-size:30px;text-align:center;letter-spacing:12px}
.pill{display:inline-block;padding:6px 12px;border:1px solid #34516d;border-radius:30px;color:#a9d5ff;font-size:11px}
.nav{position:fixed;bottom:0;left:0;right:0;display:flex;justify-content:center;gap:8px;padding:10px 8px calc(10px + env(safe-area-inset-bottom));background:#071321f5;border-top:1px solid #29435f}
.nav button{flex:1;max-width:150px;border:0;background:none;color:#b6c6d8;padding:8px;font-size:12px}
.nav strong{display:block;font-size:20px;color:var(--gold)}
.footer{text-align:center;color:#8497ad;font-size:11px;margin:35px 0}
#installBtn{position:fixed;right:14px;bottom:85px;z-index:10;background:linear-gradient(110deg,#ffe5a0,#d39a37);border:0;border-radius:30px;padding:13px 17px;color:#071321;font-weight:900;box-shadow:0 6px 25px #0008}
</style>
</head>

<body>
<div class="shell">

<header>
<div class="logo">Q</div>
<div>
<div class="brand">QUICKMAX</div>
<div class="tag">SMART DIGITAL SERVICES · GLOBAL STANDARD</div>
</div>
</header>

<main>

<section id="authView">
<p style="color:var(--gold);font-weight:bold">WELCOME TO QUICKMAX</p>
<h1>Everyday digital services.<br>Made simple.</h1>
<p class="muted">Your digital services platform. Sign in or create your customer account.</p>

<div class="card">
<div id="authNotice" class="notice hidden"></div>

<div id="loginForm">
<h2>Welcome back</h2>
<label class="field"><span>Email address</span>
<input id="loginEmail" type="email" autocomplete="email" placeholder="Your email"></label>
<label class="field"><span>Password</span>
<input id="loginPassword" type="password" autocomplete="current-password" placeholder="Your password"></label>
<button class="btn" id="loginBtn">LOG IN SECURELY</button>
<button class="link" id="showRegister">Create a new account</button>
<button class="link" id="forgotBtn">Forgot password?</button>
</div>

<div id="registerForm" class="hidden">
<h2>Create customer account</h2>
<label class="field"><span>Full name</span>
<input id="regName" autocomplete="name" placeholder="Full name"></label>
<label class="field"><span>Email address</span>
<input id="regEmail" type="email" autocomplete="email" placeholder="Email address"></label>
<label class="field"><span>Password (minimum 8 characters)</span>
<input id="regPassword" type="password" minlength="8" autocomplete="new-password" placeholder="Create password"></label>
<button class="btn" id="registerBtn">CREATE ACCOUNT</button>
<button class="link" id="showLogin">Already registered? Log in</button>
</div>
</div>
</section>

<section id="pinView" class="hidden">
<p style="color:var(--gold)">ACCOUNT SECURITY</p>
<h1 id="pinHeading">Create your app PIN</h1>
<p class="muted" id="pinHelp">Create a separate four-digit PIN to protect your account.</p>
<div class="card">
<div id="pinNotice" class="notice hidden"></div>
<label class="field"><span>Four-digit app PIN</span>
<input id="pinInput" class="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••"></label>
<button class="btn" id="pinBtn">SET MY PIN</button>
<p class="muted" style="font-size:12px">Never use your Mobile Money PIN here.</p>
</div>
</section>

<section id="appView" class="hidden">
<p style="color:var(--gold)">CUSTOMER DASHBOARD</p>
<h1>Welcome to QuickMax</h1>
<p class="muted" id="customerEmail"></p>
<span class="pill">CUSTOMER ACCOUNT</span>

<div class="section-title">Choose a service</div>
<div class="grid">
<button class="tile" id="airtimeTile">
<div class="symbol">📱</div>
<b>Buy Airtime</b>
<small>Top up any Ghana number</small>
</button>
<button class="tile" id="dataTile">
<div class="symbol">🌐</div>
<b>Buy Data</b>
<small>Bundles for any number</small>
</button>
</div>

<div class="card" id="servicePanel">
<h2 id="serviceTitle">QuickMax Services</h2>
<p class="muted" id="serviceDescription">Select a service to continue.</p>
<div id="serviceForm" class="hidden">
<label class="field"><span>Recipient network</span>
<select id="network">
<option value="">Choose network</option>
<option value="MTN">MTN</option>
<option value="Telecel">Telecel</option>
<option value="AT">AT</option>
</select></label>
<label class="field"><span>Recipient phone number</span>
<input id="recipient" type="tel" inputmode="tel" placeholder="0241234567"></label>
<div id="amountField" class="hidden">
<label class="field"><span>Amount in Ghana cedis</span>
<input id="amount" type="number" min="1" placeholder="Enter amount"></label>
</div>
<div id="reviewNotice" class="notice hidden"></div>
<button class="btn" id="reviewBtn">REVIEW DETAILS</button>
<p class="muted" style="font-size:12px">Payment and supplier delivery must be connected before purchases can be completed.</p>
</div>
</div>

<div class="section-title">Account</div>
<div class="card">
<p>Signed in as <b id="accountEmail"></b></p>
<button class="btn secondary" id="historyBtn">ORDER HISTORY</button>
<button class="btn secondary" id="profileBtn">MY PROFILE</button>
<button class="btn secondary" id="supportBtn">CUSTOMER SUPPORT</button>
<button class="btn secondary" id="logoutBtn">LOG OUT</button>
</div>

<div class="card hidden" id="extraPanel">
<h2 id="extraTitle"></h2>
<div id="extraContent" class="muted"></div>
<button class="btn secondary" id="closeExtra">CLOSE</button>
</div>
</section>

</main>
<div class="footer">QUICKMAX · SMART DIGITAL SERVICES</div>
</div>

<button id="installBtn" type="button">⬇ INSTALL QUICKMAX</button>

<nav class="nav hidden" id="bottomNav">
<button id="navHome"><strong>⌂</strong>Home</button>
<button id="navAirtime"><strong>▣</strong>Airtime</button>
<button id="navData"><strong>◉</strong>Data</button>
</nav>

<script>
const URL = "https://grhmrrewetlfreidkxen.supabase.co";
const KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";

let session = null;
let currentUser = null;
let pinMode = "set";
let selectedService = "";
let installPrompt = null;

const $ = id => document.getElementById(id);

function show(id){$(id).classList.remove("hidden")}
function hide(id){$(id).classList.add("hidden")}

function notice(id,message,type){
  const el=$(id);
  el.textContent=message;
  el.className="notice"+(type?" "+type:"");
}

function busy(id,value,label){
  $(id).disabled=value;
  if(label)$(id).textContent=label;
}

async function authRequest(path,body){
  const r=await fetch(URL+path,{
    method:"POST",
    headers:{"Content-Type":"application/json","apikey":KEY},
    body:JSON.stringify(body)
  });
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(d.msg||d.message||d.error_description||d.error||"Authentication failed.");
  return d;
}

function authHeaders(){
  return {
    "apikey":KEY,
    "Authorization":"Bearer "+session.access_token,
    "Content-Type":"application/json"
  };
}

async function api(path,options){
  options=options||{};
  const r=await fetch(path,{
    ...options,
    headers:{...authHeaders(),...(options.headers||{})}
  });
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(d.error||"Request failed.");
  return d;
}

function saveSession(data){
  session=data;
  currentUser=data.user;
  localStorage.setItem("qm_session",JSON.stringify(data));
}

function clearSession(){
  session=null;
  currentUser=null;
  localStorage.removeItem("qm_session");
  showAuth();
}

function showAuth(){
  show("authView");
  hide("pinView");
  hide("appView");
  hide("bottomNav");
}

function showPin(mode){
  pinMode=mode;
  hide("authView");
  hide("appView");
  hide("bottomNav");
  show("pinView");
  $("pinInput").value="";
  $("pinHeading").textContent=mode==="set"?"Create your app PIN":"Unlock QuickMax";
  $("pinHelp").textContent=mode==="set"?"Create a separate four-digit PIN.":"Enter your four-digit PIN to continue.";
  $("pinBtn").textContent=mode==="set"?"SET MY PIN":"UNLOCK APP";
}

function showApp(){
  hide("authView");
  hide("pinView");
  show("appView");
  show("bottomNav");
  $("customerEmail").textContent=currentUser.email||"";
  $("accountEmail").textContent=currentUser.email||"";
}

async function afterLogin(){
  const status=await api("/api/pin/status",{method:"GET"});
  showPin(status.pinSet?"verify":"set");
}

$("showRegister").onclick=()=>{
  hide("loginForm");
  show("registerForm");
  hide("authNotice");
};

$("showLogin").onclick=()=>{
  show("loginForm");
  hide("registerForm");
  hide("authNotice");
};

$("registerBtn").onclick=async()=>{
  const name=$("regName").value.trim();
  const email=$("regEmail").value.trim();
  const password=$("regPassword").value;

  if(!name||!email||password.length<8){
    notice("authNotice","Enter your full name, valid email and password of at least 8 characters.","error");
    return;
  }

  try{
    busy("registerBtn",true,"CREATING ACCOUNT...");
    const d=await authRequest("/auth/v1/signup",{
      email:email,
      password:password,
      data:{full_name:name}
    });

    if(!d.access_token){
      notice("authNotice","Account created. Verify your email, then log in.","success");
      show("loginForm");
      hide("registerForm");
    }else{
      saveSession(d);
      await afterLogin();
    }
  }catch(e){
    notice("authNotice",e.message,"error");
  }finally{
    busy("registerBtn",false,"CREATE ACCOUNT");
  }
};

$("loginBtn").onclick=async()=>{
  try{
    busy("loginBtn",true,"SIGNING IN...");
    const d=await authRequest("/auth/v1/token?grant_type=password",{
      email:$("loginEmail").value.trim(),
      password:$("loginPassword").value
    });
    saveSession(d);
    await afterLogin();
  }catch(e){
    notice("authNotice",e.message,"error");
  }finally{
    busy("loginBtn",false,"LOG IN SECURELY");
  }
};

$("forgotBtn").onclick=async()=>{
  const email=$("loginEmail").value.trim();
  if(!email){
    notice("authNotice","Enter your email address first.","error");
    return;
  }
  try{
    const r=await fetch(URL+"/auth/v1/recover",{
      method:"POST",
      headers:{"Content-Type":"application/json","apikey":KEY},
      body:JSON.stringify({email:email})
    });
    if(!r.ok)throw new Error("Could not send recovery email.");
    notice("authNotice","If the account exists, a recovery email has been sent.","success");
  }catch(e){
    notice("authNotice",e.message,"error");
  }
};

function cleanPin(value){
  return String(value||"").replace(/[^0-9]/g,"").slice(0,4);
}

$("pinInput").addEventListener("input",()=>{
  $("pinInput").value=cleanPin($("pinInput").value);
});

$("pinBtn").onclick=async()=>{
  const pin=cleanPin($("pinInput").value);
  if(pin.length!==4){
    notice("pinNotice","Enter exactly four digits.","error");
    return;
  }
  try{
    busy("pinBtn",true,"PLEASE WAIT...");
    if(pinMode==="set"){
      await api("/api/pin/set",{
        method:"POST",
        body:JSON.stringify({pin:pin})
      });
    }else{
      await api("/api/pin/verify",{
        method:"POST",
        body:JSON.stringify({pin:pin})
      });
    }
    showApp();
  }catch(e){
    notice("pinNotice",e.message,"error");
  }finally{
    busy("pinBtn",false,pinMode==="set"?"SET MY PIN":"UNLOCK APP");
  }
};

function chooseService(service){
  selectedService=service;
  $("serviceTitle").textContent=service==="airtime"?"Buy Airtime":"Buy Data";
  $("serviceDescription").textContent="Enter the recipient details.";
  $("network").value="";
  $("recipient").value="";
  $("amount").value="";
  hide("reviewNotice");
  show("serviceForm");
  show("amountField");
  $("servicePanel").scrollIntoView({behavior:"smooth"});
}

$("airtimeTile").onclick=()=>chooseService("airtime");
$("dataTile").onclick=()=>chooseService("data");
$("navAirtime").onclick=()=>chooseService("airtime");
$("navData").onclick=()=>chooseService("data");

$("navHome").onclick=()=>{
  hide("serviceForm");
  $("serviceTitle").textContent="QuickMax Services";
  $("serviceDescription").textContent="Select a service to continue.";
};

$("reviewBtn").onclick=()=>{
  const network=$("network").value;
  const number=$("recipient").value.trim();
  const amount=Number($("amount").value);

  if(!network||!number||!/^[+0-9\\s-]{9,16}$/.test(number)||!amount||amount<=0){
    notice("reviewNotice","Check the network, recipient number and amount.","error");
    show("reviewNotice");
    return;
  }

  notice("reviewNotice",
    "Please confirm: "+network+" | "+number+" | GHS "+amount.toFixed(2)+
    " | "+selectedService+". Payment and supplier processing are not yet enabled.",
    "success"
  );
  show("reviewNotice");
};

function extra(title,content){
  $("extraTitle").textContent=title;
  $("extraContent").textContent=content;
  show("extraPanel");
  $("extraPanel").scrollIntoView({behavior:"smooth"});
}

$("historyBtn").onclick=()=>extra("Order history","Your completed and pending orders will appear here when the order and supplier services are connected.");
$("profileBtn").onclick=()=>extra("My profile","Customer email: "+(currentUser.email||"")+". Profile editing will be enabled in the next backend integration.");
$("supportBtn").onclick=()=>extra("Customer support","Please contact QuickMax support using the official support contact supplied by the administrator.");
$("closeExtra").onclick=()=>hide("extraPanel");

$("logoutBtn").onclick=async()=>{
  try{
    if(session&&session.access_token){
      await fetch(URL+"/auth/v1/logout",{
        method:"POST",
        headers:authHeaders()
      });
    }
  }catch(e){}
  clearSession();
};

async function init(){
  if("serviceWorker" in navigator){
    navigator.serviceWorker.register("/sw.js").catch(()=>{});
  }

  const raw=localStorage.getItem("qm_session");
  if(!raw){
    showAuth();
    return;
  }

  try{
    session=JSON.parse(raw);
    const r=await fetch(URL+"/auth/v1/user",{
      headers:authHeaders()
    });
    if(!r.ok)throw new Error("Session expired.");
    currentUser=await r.json();
    await afterLogin();
  }catch(e){
    clearSession();
  }
}

window.addEventListener("beforeinstallprompt",event=>{
  event.preventDefault();
  installPrompt=event;
});

$("installBtn").onclick=async()=>{
  if(window.matchMedia("(display-mode: standalone)").matches){
    alert("QuickMax is already installed.");
    return;
  }

  if(installPrompt){
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt=null;
    return;
  }

  alert(
    "To install QuickMax:\\n\\n"+
    "Android: Open Chrome menu and choose Install app or Add to Home screen.\\n\\n"+
    "iPhone: Open this website in Safari, tap Share, then Add to Home Screen."
  );
};

window.addEventListener("appinstalled",()=>{
  $("installBtn").textContent="✓ QUICKMAX INSTALLED";
});

init();
</script>
</body>
</html>`;
}
