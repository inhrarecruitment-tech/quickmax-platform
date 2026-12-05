
const SUPABASE_URL = "https://grhmrrewetlfreidkxen.supabase.co";
const SUPABASE_KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";

const APP_NAME = "QuickMax";
const SUPPORT_NUMBER = "16146989575";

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

      if (path === "/manifest.webmanifest") {
        return new Response(JSON.stringify({
          id: "/",
          name: "QuickMax Smart Digital Services",
          short_name: "QuickMax",
          description: "Airtime, data and customer care made simple",
          start_url: "/",
          scope: "/",
          display: "standalone",
          background_color: "#071321",
          theme_color: "#071321",
          orientation: "portrait",
          icons: [{
            src: "/icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable"
          }]
        }), {
          headers: {
            "Content-Type": "application/manifest+json",
            "Cache-Control": "no-cache"
          }
        });
      }

      if (path === "/icon.svg") {
        return new Response(iconSvg(), {
          headers: {
            "Content-Type": "image/svg+xml",
            "Cache-Control": "public, max-age=86400"
          }
        });
      }

      if (path === "/sw.js") {
        return new Response(`
          const CACHE = "quickmax-v2";

          self.addEventListener("install", event => {
            self.skipWaiting();
          });

          self.addEventListener("activate", event => {
            event.waitUntil(
              caches.keys().then(keys =>
                Promise.all(keys.map(key => caches.delete(key)))
              ).then(() => self.clients.claim())
            );
          });

          self.addEventListener("fetch", event => {
            if (event.request.method !== "GET") return;
            event.respondWith(
              fetch(event.request).catch(() =>
                caches.match(event.request)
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
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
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

function iconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
    <defs>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffe8a3"/>
        <stop offset="50%" stop-color="#e8bd65"/>
        <stop offset="100%" stop-color="#a96d19"/>
      </linearGradient>
      <linearGradient id="navy" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#183d69"/>
        <stop offset="100%" stop-color="#071321"/>
      </linearGradient>
    </defs>
    <rect width="512" height="512" rx="110" fill="url(#navy)"/>
    <rect x="12" y="12" width="488" height="488" rx="100"
      fill="none" stroke="url(#gold)" stroke-width="12"/>
    <path d="M160 120 L195 65 L230 120 L265 65 L300 120"
      fill="none" stroke="url(#gold)" stroke-width="18"
      stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M256 135 C165 135 105 190 105 270
      C105 350 165 405 256 405
      C345 405 405 350 405 270
      C405 190 345 135 256 135Z"
      fill="none" stroke="url(#gold)" stroke-width="42"/>
    <path d="M275 175 L205 285 L260 285 L235 365 L325 245 L270 245Z"
      fill="#ffffff"/>
  </svg>`;
}

function pageHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#071321">
<meta name="description" content="QuickMax airtime, data and customer care">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon.svg">
<title>QuickMax | Top Up • Stay Connected</title>

<style>
:root {
  --bg:#071321;
  --panel:#10243a;
  --gold:#e8bd65;
  --gold-light:#ffe6a2;
  --white:#ffffff;
  --muted:#a8b9cb;
  --line:#29435f;
}
* { box-sizing:border-box; }
body {
  margin:0;
  background:radial-gradient(ellipse at top,#183a5c,var(--bg) 65%);
  color:var(--white);
  font-family:Arial,system-ui,sans-serif;
  min-height:100vh;
}
button,input,select { font:inherit; }
button { cursor:pointer; }
.shell { max-width:520px;margin:auto;padding:20px 17px 100px; }
header { display:flex;align-items:center;gap:13px;margin:12px 0 28px; }
.logo {
  width:51px;height:51px;border-radius:15px;
  background:linear-gradient(135deg,#ffe6a2,#bd8524);
  display:grid;place-items:center;color:#071321;
  font-size:30px;font-weight:1000;
}
.brand { font-size:22px;font-weight:950;letter-spacing:2px; }
.tag { font-size:9px;color:var(--gold);letter-spacing:1px; }
h1 { font-size:31px;line-height:1.2; }
h2 { font-size:22px; }
p { line-height:1.6; }
.muted { color:var(--muted); }
.card {
  background:linear-gradient(145deg,#142b44,#0c1b2d);
  border:1px solid var(--line);border-radius:21px;
  padding:20px;margin:17px 0;
  box-shadow:0 15px 40px #0003;
}
.field { display:block;margin:15px 0; }
.field span { display:block;font-size:12px;color:#bdcde0;margin-bottom:7px; }
.field input,.field select {
  width:100%;padding:14px;background:#071523;
  color:white;border:1px solid #34516d;
  border-radius:12px;outline:none;
}
.field input:focus,.field select:focus { border-color:var(--gold); }
.btn {
  width:100%;padding:15px;border:0;border-radius:13px;
  margin-top:12px;background:linear-gradient(110deg,#ffe5a0,#d39a37);
  font-weight:900;color:#071321;
}
.btn.secondary { background:#173451;color:white;border:1px solid #34516d; }
.link { display:block;border:0;background:none;color:#8bc5ff;padding:13px 0; }
.notice { padding:12px;border-radius:12px;background:#173451;margin:12px 0;font-size:13px;line-height:1.5; }
.error { background:#48202c;color:#ffd2d8; }
.success { background:#123b30;color:#b6f4dc; }
.hidden { display:none!important; }
.grid { display:grid;grid-template-columns:1fr 1fr;gap:13px; }
.tile {
  background:linear-gradient(145deg,#183653,#0e2034);
  border:1px solid #b68c43;border-radius:19px;
  padding:19px 13px;text-align:left;color:white;min-height:150px;
}
.tile .symbol {
  width:52px;height:52px;border-radius:15px;
  display:grid;place-items:center;
  background:linear-gradient(135deg,#ffe6a2,#bd8524);
  color:#10243a;font-size:27px;margin-bottom:14px;
}
.tile b { display:block;font-size:16px; }
.tile small { display:block;color:var(--muted);margin-top:6px; }
.section-title { font-size:19px;font-weight:800;margin:25px 0 12px; }
.pill { display:inline-block;padding:6px 12px;border:1px solid #34516d;border-radius:30px;color:#a9d5ff;font-size:11px; }
.nav {
  position:fixed;bottom:0;left:0;right:0;
  display:flex;justify-content:center;gap:8px;
  padding:10px 8px calc(10px + env(safe-area-inset-bottom));
  background:#071321f5;border-top:1px solid #29435f;
}
.nav button { flex:1;max-width:150px;border:0;background:none;color:#b6c6d8;padding:8px;font-size:12px; }
.nav strong { display:block;font-size:20px;color:var(--gold); }
.footer { text-align:center;color:#8497ad;font-size:11px;margin:35px 0; }
#installBtn {
  position:fixed;right:14px;bottom:85px;z-index:10;
  background:linear-gradient(110deg,#ffe5a0,#d39a37);
  border:0;border-radius:30px;padding:13px 17px;
  color:#071321;font-weight:900;box-shadow:0 6px 25px #0008;
}
#splash {
  position:fixed;inset:0;z-index:1000;
  background:radial-gradient(ellipse at center,#183a5c,#071321 72%);
  display:flex;align-items:center;justify-content:center;
  flex-direction:column;text-align:center;
  transition:opacity .6s ease;
}
.splash-logo {
  width:115px;height:115px;border-radius:30px;
  background:linear-gradient(135deg,#ffe6a2,#bd8524);
  display:grid;place-items:center;
  color:#071321;font-size:76px;font-weight:1000;
  box-shadow:0 0 50px #e8bd6555;
  animation:shine 1.8s infinite alternate;
}
@keyframes shine {
  from { transform:scale(.96); }
  to { transform:scale(1.04); }
}
.splash-name { font-size:32px;font-weight:950;letter-spacing:4px;margin-top:25px; }
.splash-tag { color:var(--gold);font-size:11px;letter-spacing:2px;margin-top:10px; }
/* QuickMax automatic welcome screen exit */
#splash {
  animation: quickmaxSplashHide 0.5s ease 4s forwards;
}

@keyframes quickmaxSplashHide {
  to {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
  }
}
</style>
</head>

<body>

<div id="splash">
  <div class="splash-logo">Q</div>
  <div class="splash-name">QUICKMAX</div>
  <div class="splash-tag">TOP UP • STAY CONNECTED</div>
</div>

<div class="shell">
<header>
  <div class="logo">Q</div>
  <div>
    <div class="brand">QUICKMAX</div>
    <div class="tag">TOP UP • STAY CONNECTED</div>
  </div>
</header>

<main>

<section id="authView">
  <p style="color:var(--gold);font-weight:bold">WELCOME TO QUICKMAX</p>
  <h1>Everyday digital services.<br>Made simple.</h1>
  <p class="muted">Your trusted digital services platform.</p>

  <div class="card">
    <div id="authNotice" class="notice hidden"></div>

    <div id="loginForm">
      <h2>Welcome back</h2>
      <label class="field"><span>Email address</span>
        <input id="loginEmail" type="email" autocomplete="email" placeholder="Your email">
      </label>
      <label class="field"><span>Password</span>
        <input id="loginPassword" type="password" autocomplete="current-password" placeholder="Your password">
      </label>
      <button class="btn" id="loginBtn">LOG IN SECURELY</button>
      <button class="link" id="showRegister">Create a new account</button>
      <button class="link" id="forgotBtn">Forgot password?</button>
    </div>

    <div id="registerForm" class="hidden">
      <h2>Create customer account</h2>
      <label class="field"><span>Full name</span>
        <input id="regName" autocomplete="name" placeholder="Full name">
      </label>
      <label class="field"><span>Email address</span>
        <input id="regEmail" type="email" autocomplete="email" placeholder="Email address">
      </label>
      <label class="field"><span>Password (minimum 8 characters)</span>
        <input id="regPassword" type="password" minlength="8" autocomplete="new-password" placeholder="Create password">
      </label>
      <button class="btn" id="registerBtn">CREATE ACCOUNT</button>
      <button class="link" id="showLogin">Already registered? Log in</button>
    </div>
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
      <div class="symbol">▣</div>
      <b>Buy Airtime</b>
      <small>Recharge any Ghana number</small>
    </button>
    <button class="tile" id="dataTile">
      <div class="symbol">◉</div>
      <b>Buy Data</b>
      <small>Internet bundles for any number</small>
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
        </select>
      </label>
      <label class="field"><span>Recipient phone number</span>
        <input id="recipient" type="tel" inputmode="tel" placeholder="0241234567">
      </label>
      <label class="field"><span>Amount in Ghana cedis</span>
        <input id="amount" type="number" min="1" placeholder="Enter amount">
      </label>
      <div id="reviewNotice" class="notice hidden"></div>
      <button class="btn" id="reviewBtn">REVIEW DETAILS</button>
      <p class="muted" style="font-size:12px">Payment and supplier delivery will be enabled after integration.</p>
    </div>
  </div>

  <div class="section-title">Customer Care</div>
  <div class="card">
    <h2>We're here to help</h2>
    <p class="muted">Contact QuickMax for assistance with your account or purchases.</p>
    <button class="btn" id="supportBtn">WHATSAPP CUSTOMER CARE</button>
    <button class="btn secondary" id="complaintBtn">REPORT A TRANSACTION ISSUE</button>
  </div>

  <div class="section-title">Account</div>
  <div class="card">
    <p>Signed in as <b id="accountEmail"></b></p>
    <button class="btn secondary" id="historyBtn">ORDER HISTORY</button>
    <button class="btn secondary" id="profileBtn">MY PROFILE</button>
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
  <button id="navSupport"><strong>♡</strong>Support</button>
</nav>
<script>
const SUPABASE_URL = "${SUPABASE_URL}";
const SUPABASE_KEY = "${SUPABASE_KEY}";
const SUPPORT_NUMBER = "${SUPPORT_NUMBER}";

let currentSession = null;
let currentUser = null;
let selectedService = "";

const $ = id => document.getElementById(id);

function showNotice(message, type = "") {
  const box = $("authNotice");
  box.textContent = message;
  box.className = "notice " + type;
  box.classList.remove("hidden");
}

function showReview(message, type = "") {
  const box = $("reviewNotice");
  box.textContent = message;
  box.className = "notice " + type;
  box.classList.remove("hidden");
}

function setBusy(button, busy, text) {
  button.disabled = busy;
  button.textContent = busy ? "PLEASE WAIT..." : text;
}

async function supabaseRequest(path, body, token = null) {
  const headers = {
    "Content-Type": "application/json",
    "apikey": SUPABASE_KEY
  };

  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  const response = await fetch(SUPABASE_URL + path, {
    method: "POST",
    headers,
    body: JSON.stringify(body || {})
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.msg ||
      data.message ||
      data.error_description ||
      data.error ||
      "Request failed. Please try again."
    );
  }

  return data;
}

async function getCurrentUser(token) {
  const response = await fetch(SUPABASE_URL + "/auth/v1/user", {
    headers: {
      "apikey": SUPABASE_KEY,
      "Authorization": "Bearer " + token
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error("Your session has expired. Please log in again.");
  }

  return data;
}

function saveSession(session) {
  currentSession = session;
  localStorage.setItem("qm_session", JSON.stringify(session));
}

function clearSession() {
  currentSession = null;
  currentUser = null;
  localStorage.removeItem("qm_session");
}

function showLoginScreen() {
  $("authView").classList.remove("hidden");
  $("appView").classList.add("hidden");
  $("bottomNav").classList.add("hidden");
}

function showDashboard() {
  $("authView").classList.add("hidden");
  $("appView").classList.remove("hidden");
  $("bottomNav").classList.remove("hidden");

  const email = currentUser?.email || "";
  $("customerEmail").textContent = email;
  $("accountEmail").textContent = email;
}

async function enterDashboard(session) {
  saveSession(session);
  currentUser = await getCurrentUser(session.access_token);
  showDashboard();
}

$("showRegister").addEventListener("click", () => {
  $("loginForm").classList.add("hidden");
  $("registerForm").classList.remove("hidden");
  $("authNotice").classList.add("hidden");
});

$("showLogin").addEventListener("click", () => {
  $("registerForm").classList.add("hidden");
  $("loginForm").classList.remove("hidden");
  $("authNotice").classList.add("hidden");
});

$("registerBtn").addEventListener("click", async () => {
  const button = $("registerBtn");
  const name = $("regName").value.trim();
  const email = $("regEmail").value.trim();
  const password = $("regPassword").value;

  if (!name || !email || !password) {
    showNotice("Please complete all the fields.", "error");
    return;
  }

  if (password.length < 8) {
    showNotice("Your password must contain at least 8 characters.", "error");
    return;
  }

  setBusy(button, true, "CREATE ACCOUNT");

  try {
    const result = await supabaseRequest("/auth/v1/signup", {
      email,
      password,
      data: {
        full_name: name
      }
    });

    if (result.access_token) {
      await enterDashboard(result);
      showNotice("Your account has been created successfully.", "success");
    } else {
      showNotice(
        "Account created! Please open the verification link sent to your email. Then return here and log in.",
        "success"
      );
      $("registerForm").classList.add("hidden");
      $("loginForm").classList.remove("hidden");
      $("loginEmail").value = email;
    }
  } catch (error) {
    showNotice(error.message, "error");
  } finally {
    setBusy(button, false, "CREATE ACCOUNT");
  }
});

$("loginBtn").addEventListener("click", async () => {
  const button = $("loginBtn");
  const email = $("loginEmail").value.trim();
  const password = $("loginPassword").value;

  if (!email || !password) {
    showNotice("Enter your email address and password.", "error");
    return;
  }

  setBusy(button, true, "LOG IN SECURELY");

  try {
    const session = await supabaseRequest(
      "/auth/v1/token?grant_type=password",
      { email, password }
    );

    await enterDashboard(session);
  } catch (error) {
    showNotice(error.message, "error");
  } finally {
    setBusy(button, false, "LOG IN SECURELY");
  }
});

$("forgotBtn").addEventListener("click", async () => {
  const email = $("loginEmail").value.trim();

  if (!email) {
    showNotice("Enter your email address first.", "error");
    return;
  }

  try {
    await supabaseRequest("/auth/v1/recover", { email });
    showNotice(
      "If an account exists for this email, a password reset link will be sent.",
      "success"
    );
  } catch (error) {
    showNotice(error.message, "error");
  }
});

async function restoreSession() {
  const saved = localStorage.getItem("qm_session");

  if (!saved) {
    showLoginScreen();
    return;
  }

  try {
    let session = JSON.parse(saved);

    if (!session.access_token) {
      throw new Error("Invalid session.");
    }

    if (
      session.expires_at &&
      Date.now() / 1000 >= session.expires_at - 60 &&
      session.refresh_token
    ) {
      session = await supabaseRequest(
        "/auth/v1/token?grant_type=refresh_token",
        { refresh_token: session.refresh_token }
      );
      saveSession(session);
    }

    await enterDashboard(session);
  } catch (error) {
    clearSession();
    showLoginScreen();
  }
}

$("logoutBtn").addEventListener("click", async () => {
  try {
    if (currentSession?.access_token) {
      await fetch(SUPABASE_URL + "/auth/v1/logout", {
        method: "POST",
        headers: {
          "apikey": SUPABASE_KEY,
          "Authorization": "Bearer " + currentSession.access_token
        }
      });
    }
  } catch (error) {
    // Local logout still continues if the network is unavailable.
  }

  clearSession();
  showLoginScreen();
  showNotice("You have been logged out successfully.", "success");
});

function chooseService(service) {
  selectedService = service;

  $("serviceForm").classList.remove("hidden");
  $("serviceTitle").textContent =
    service === "airtime" ? "Buy Airtime" : "Buy Data";

  $("serviceDescription").textContent =
    service === "airtime"
      ? "Enter the recipient's number and recharge amount."
      : "Enter the recipient's number and data purchase amount.";

  $("reviewNotice").classList.add("hidden");

  $("servicePanel").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

$("airtimeTile").addEventListener("click", () => {
  chooseService("airtime");
});

$("dataTile").addEventListener("click", () => {
  chooseService("data");
});

$("navAirtime").addEventListener("click", () => {
  chooseService("airtime");
});

$("navData").addEventListener("click", () => {
  chooseService("data");
});

$("navHome").addEventListener("click", () => {
  $("servicePanel").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

$("reviewBtn").addEventListener("click", () => {
  const network = $("network").value;
  const recipient = $("recipient").value.trim();
  const amount = Number($("amount").value);

  if (!selectedService) {
    showReview("Please select Airtime or Data first.", "error");
    return;
  }

  if (!network || !recipient || !amount) {
    showReview("Please complete all purchase details.", "error");
    return;
  }

  if (!/^[0-9+ ]{9,16}$/.test(recipient)) {
    showReview("Please enter a valid recipient phone number.", "error");
    return;
  }

  if (amount <= 0 || !Number.isFinite(amount)) {
    showReview("Enter a valid amount greater than zero.", "error");
    return;
  }

  const serviceName =
    selectedService === "airtime" ? "Airtime" : "Data";

  showReview(
    "REVIEW YOUR DETAILS\n" +
    "Service: " + serviceName + "\n" +
    "Network: " + network + "\n" +
    "Recipient: " + recipient + "\n" +
    "Amount: GHS " + amount.toFixed(2) +
    "\n\nPayment and delivery are not yet connected. No payment has been taken and no order has been placed.",
    "success"
  );
});

$("supportBtn").addEventListener("click", () => {
  window.open(
    "https://wa.me/" + SUPPORT_NUMBER,
    "_blank",
    "noopener,noreferrer"
  );
});

$("complaintBtn").addEventListener("click", () => {
  const message = encodeURIComponent(
    "Hello QuickMax Customer Care, I need help with a transaction."
  );

  window.open(
    "https://wa.me/" + SUPPORT_NUMBER + "?text=" + message,
    "_blank",
    "noopener,noreferrer"
  );
});

$("navSupport").addEventListener("click", () => {
  $("supportBtn").click();
});

$("historyBtn").addEventListener("click", () => {
  $("extraTitle").textContent = "Order History";
  $("extraContent").textContent =
    "Order history will be available after the payment and supplier systems are connected.";
  $("extraPanel").classList.remove("hidden");
  $("extraPanel").scrollIntoView({ behavior: "smooth" });
});

$("profileBtn").addEventListener("click", () => {
  $("extraTitle").textContent = "My Profile";
  $("extraContent").textContent =
    "Signed in email: " + (currentUser?.email || "Not available");
  $("extraPanel").classList.remove("hidden");
  $("extraPanel").scrollIntoView({ behavior: "smooth" });
});

$("closeExtra").addEventListener("click", () => {
  $("extraPanel").classList.add("hidden");
});

let installPrompt = null;

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  $("installBtn").classList.remove("hidden");
});

$("installBtn").addEventListener("click", async () => {
  if (!installPrompt) {
    alert(
      "To install QuickMax, open this website in Chrome, tap the three dots, and choose Add to Home screen or Install app."
    );
    return;
  }

  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  $("installBtn").classList.add("hidden");
});

window.addEventListener("appinstalled", () => {
  $("installBtn").classList.add("hidden");
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

const splashScreen = $("splash");

if (splashScreen) {
  setTimeout(() => {
    splashScreen.style.opacity = "0";
    splashScreen.style.visibility = "hidden";

    setTimeout(() => {
      splashScreen.remove();
    }, 500);
  }, 4000);
}
restoreSession();
</script>
</body>
</html>`;
}