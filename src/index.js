
const SUPABASE_URL = "https://grhmrrewetlfreidkxen.supabase.co";
const SUPABASE_KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";

const APP_NAME = "QuickMax";
const SUPPORT_NUMBER = "16146989575";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(request)
      });
    }

    try {
      if (path === "/api/health") {
        return json({ ok: true, app: APP_NAME }, 200, request);
      }

      if (path === "/api/paystack/status") {
        return json({
          configured: Boolean(env.PAYSTACK_SECRET_KEY),
          provider: "Paystack"
        }, 200, request);
      }

      if (path === "/api/paystack/initialize" && request.method === "POST") {
        if (!env.PAYSTACK_SECRET_KEY) {
          return json({ error: "Paystack is not configured." }, 500, request);
        }

        const authHeader = request.headers.get("Authorization") || "";
        const token = authHeader.replace(/^Bearer\s+/i, "");

        if (!token) {
          return json({ error: "Please log in again." }, 401, request);
        }

        const userResponse = await fetch(SUPABASE_URL + "/auth/v1/user", {
          headers: {
            "apikey": SUPABASE_KEY,
            "Authorization": "Bearer " + token
          }
        });

        if (!userResponse.ok) {
          return json({ error: "Your login session is invalid." }, 401, request);
        }

        const user = await userResponse.json();

        if (!user.email) {
          return json({ error: "Customer email is missing." }, 400, request);
        }

        let details;
        try {
          details = await request.json();
        } catch {
          return json({ error: "Invalid purchase details." }, 400, request);
        }

        const amount = Number(details.amount);
        const network = String(details.network || "");
        const recipient = String(details.recipient || "").trim();
        const service = String(details.service || "");

        if (
          !Number.isFinite(amount) ||
          amount < 1 ||
          amount > 5000 ||
          !["MTN", "Telecel", "AT"].includes(network) ||
          !["airtime", "data"].includes(service) ||
          !/^[0-9+ ]{9,16}$/.test(recipient)
        ) {
          return json({ error: "Please check your purchase details." }, 400, request);
        }

        const payment = await fetch(
          "https://api.paystack.co/transaction/initialize",
          {
            method: "POST",
            headers: {
              "Authorization": "Bearer " + env.PAYSTACK_SECRET_KEY,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              email: user.email,
              amount: Math.round(amount * 100),
              currency: "GHS",
              channels: ["mobile_money", "card"],
              callback_url: url.origin + "/?payment=return",
              metadata: {
                app: "QuickMax",
                service: service,
                network: network,
                recipient: recipient,
                amount_ghs: amount,
                customer_id: user.id
              }
            })
          }
        );

        const result = await payment.json();

        if (!payment.ok || !result.status || !result.data?.authorization_url) {
          return json({
            error: result.message || "Could not start Paystack checkout."
          }, 400, request);
        }

        return json({
          success: true,
          authorization_url: result.data.authorization_url,
          reference: result.data.reference
        }, 200, request);
      }

      if (path === "/api/paystack/verify" && request.method === "POST") {
        if (!env.PAYSTACK_SECRET_KEY) {
          return json({ error: "Paystack is not configured." }, 500, request);
        }

        const authHeader = request.headers.get("Authorization") || "";
        const token = authHeader.replace(/^Bearer\s+/i, "");

        if (!token) {
          return json({ error: "Please log in again." }, 401, request);
        }

        const userResponse = await fetch(SUPABASE_URL + "/auth/v1/user", {
          headers: {
            "apikey": SUPABASE_KEY,
            "Authorization": "Bearer " + token
          }
        });

        if (!userResponse.ok) {
          return json({ error: "Your login session is invalid." }, 401, request);
        }

        const user = await userResponse.json();

        let details;
        try {
          details = await request.json();
        } catch {
          return json({ error: "Invalid verification request." }, 400, request);
        }

        const reference = String(details.reference || "").trim();

        if (!reference || reference.length > 100) {
          return json({ error: "Payment reference is missing." }, 400, request);
        }

        const paymentResponse = await fetch(
          "https://api.paystack.co/transaction/verify/" +
            encodeURIComponent(reference),
          {
            headers: {
              "Authorization": "Bearer " + env.PAYSTACK_SECRET_KEY
            }
          }
        );

        const result = await paymentResponse.json();

        if (!paymentResponse.ok || !result.status || !result.data) {
          return json({ error: "Could not verify this payment." }, 400, request);
        }

        const transaction = result.data;
        const metadata = transaction.metadata || {};
        const expectedAmount = Number(metadata.amount_ghs);

        if (
          transaction.status !== "success" ||
          transaction.currency !== "GHS" ||
          !transaction.customer ||
          transaction.customer.email !== user.email ||
          metadata.app !== "QuickMax" ||
          metadata.customer_id !== user.id ||
          !Number.isFinite(expectedAmount) ||
          transaction.amount !== Math.round(expectedAmount * 100)
        ) {
          return json({
            success: false,
            error: "Payment is not confirmed for this account."
          }, 400, request);
        }

        return json({
          success: true,
          payment_status: "successful",
          delivery_status: "pending",
          amount: transaction.amount / 100,
          currency: transaction.currency,
          reference: transaction.reference,
          message: "Payment successful. Airtime/data delivery is pending."
        }, 200, request);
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
        return new Response(serviceWorkerCode(), {
          headers: {
            "Content-Type": "application/javascript; charset=utf-8",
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
    status: status,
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

function serviceWorkerCode() {
  return `
    const CACHE_NAME = "quickmax-shell-v3";

    self.addEventListener("install", function(event) {
      self.skipWaiting();
    });

    self.addEventListener("activate", function(event) {
      event.waitUntil(self.clients.claim());
    });

    self.addEventListener("fetch", function(event) {
      if (event.request.method !== "GET") return;

      const requestUrl = new URL(event.request.url);

      if (requestUrl.origin !== self.location.origin) return;
      if (requestUrl.pathname.startsWith("/api/")) return;

      event.respondWith(
        fetch(event.request).catch(function() {
          return caches.match(event.request);
        })
      );
    });
  `;
}

function pageHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#071321">
<meta name="description" content="QuickMax airtime, data and customer care">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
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
  --danger:#ffb8c1;
  --success:#b6f4dc;
}
* { box-sizing:border-box; }
html { scroll-behavior:smooth; }
body {
  margin:0;
  background:radial-gradient(ellipse at top,#183a5c,var(--bg) 65%);
  color:var(--white);
  font-family:Arial,system-ui,sans-serif;
  min-height:100vh;
}
button,input,select { font:inherit; }
button { cursor:pointer; touch-action:manipulation; }
button:disabled { opacity:.65;cursor:wait; }
.shell { max-width:520px;margin:auto;padding:16px 17px 115px; }
header { display:flex;align-items:center;gap:13px;margin:12px 0 28px; }
.logo {
  width:51px;height:51px;border-radius:15px;
  background:linear-gradient(135deg,#ffe6a2,#bd8524);
  display:grid;place-items:center;color:#071321;
  font-size:30px;font-weight:1000;
}
.brand { font-size:22px;font-weight:950;letter-spacing:2px; }
.tag { font-size:9px;color:var(--gold);letter-spacing:1px; }
h1 { font-size:30px;line-height:1.2;margin:12px 0; }
h2 { font-size:21px;margin:8px 0 15px; }
p { line-height:1.6; }
.muted { color:var(--muted); }
.card {
  background:linear-gradient(145deg,#142b44,#0c1b2d);
  border:1px solid var(--line);border-radius:21px;
  padding:19px;margin:17px 0;
  box-shadow:0 15px 40px #0003;
}
.field { display:block;margin:15px 0; }
.field span { display:block;font-size:12px;color:#bdcde0;margin-bottom:7px; }
.field input,.field select {
  width:100%;padding:14px;background:#071523;
  color:white;border:1px solid #34516d;
  border-radius:12px;outline:none;min-height:48px;
}
.field input:focus,.field select:focus { border-color:var(--gold); }
.btn {
  width:100%;min-height:48px;padding:14px;border:0;
  border-radius:13px;margin-top:11px;
  background:linear-gradient(110deg,#ffe5a0,#d39a37);
  font-weight:900;color:#071321;
}
.btn.secondary { background:#173451;color:white;border:1px solid #34516d; }
.link {
  display:block;width:100%;border:0;background:none;
  color:#8bc5ff;padding:14px 8px;min-height:44px;
}
.notice {
  padding:12px;border-radius:12px;background:#173451;
  margin:12px 0;font-size:13px;line-height:1.5;
  white-space:pre-line;overflow-wrap:anywhere;
}
.error { background:#48202c;color:var(--danger); }
.success { background:#123b30;color:var(--success); }
.hidden { display:none!important; }
.grid { display:grid;grid-template-columns:1fr 1fr;gap:13px; }
.tile {
  background:linear-gradient(145deg,#183653,#0e2034);
  border:1px solid #b68c43;border-radius:19px;
  padding:17px 13px;text-align:left;color:white;min-height:145px;
}
.tile .symbol {
  width:50px;height:50px;border-radius:15px;
  display:grid;place-items:center;
  background:linear-gradient(135deg,#ffe6a2,#bd8524);
  color:#10243a;font-size:26px;margin-bottom:13px;
}
.tile b { display:block;font-size:16px; }
.tile small { display:block;color:var(--muted);margin-top:6px; }
.section-title { font-size:19px;font-weight:800;margin:25px 0 12px; }
.pill {
  display:inline-block;padding:6px 12px;
  border:1px solid #34516d;border-radius:30px;
  color:#a9d5ff;font-size:11px;
}
.nav {
  position:fixed;bottom:0;left:0;right:0;z-index:20;
  display:flex;justify-content:center;gap:5px;
  padding:9px 8px calc(9px + env(safe-area-inset-bottom));
  background:#071321f5;border-top:1px solid #29435f;
}
.nav button {
  flex:1;max-width:150px;border:0;background:none;
  color:#b6c6d8;padding:8px 3px;font-size:12px;min-height:48px;
}
.nav strong { display:block;font-size:20px;color:var(--gold); }
.footer { text-align:center;color:#8497ad;font-size:11px;margin:35px 0; }
#installBtn {
  position:fixed;right:14px;bottom:85px;z-index:15;
  background:linear-gradient(110deg,#ffe5a0,#d39a37);
  border:0;border-radius:30px;padding:13px 17px;
  color:#071321;font-weight:900;box-shadow:0 6px 25px #0008;
}
#splash {
  position:fixed;inset:0;z-index:1000;
  background:radial-gradient(ellipse at center,#183a5c,#071321 72%);
  display:flex;align-items:center;justify-content:center;
  flex-direction:column;text-align:center;
  transition:opacity .5s ease;
}
.splash-logo {
  width:110px;height:110px;border-radius:30px;
  background:linear-gradient(135deg,#ffe6a2,#bd8524);
  display:grid;place-items:center;
  color:#071321;font-size:74px;font-weight:1000;
  box-shadow:0 0 50px #e8bd6555;
}
.splash-name { font-size:30px;font-weight:950;letter-spacing:4px;margin-top:25px; }
.splash-tag { color:var(--gold);font-size:11px;letter-spacing:2px;margin-top:10px; }
.small-note {font-size:12px;color:var(--muted);}
button:focus-visible {outline:2px solid var(--gold);outline-offset:3px;}
@media(max-width:360px) {
  .shell {padding-left:12px;padding-right:12px;}
  h1 {font-size:26px;}
  .tile {padding:13px 10px;}
}
</style>
</head>

<body>

<div id="splash">
  <div class="splash-logo">Q</div>
  <div class="splash-name">QUICKMAX</div>
  <div class="splash-tag">TOP UP • STAY CONNECTED</div>
</div>

<script>
  window.setTimeout(function() {
    var splash = document.getElementById("splash");

    if (splash) {
      splash.style.opacity = "0";
      splash.style.visibility = "hidden";
      splash.style.pointerEvents = "none";

      window.setTimeout(function() {
        if (splash.parentNode) {
          splash.parentNode.removeChild(splash);
        }
      }, 600);
    }
  }, 2500);
</script>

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
    <div id="authNotice" class="notice hidden" role="status"></div>

    <div id="loginForm">
      <h2>Welcome back</h2>
      <label class="field">
        <span>Email address</span>
        <input id="loginEmail" type="email" autocomplete="email"
          placeholder="Your email">
      </label>
      <label class="field">
        <span>Password</span>
        <input id="loginPassword" type="password"
          autocomplete="current-password" placeholder="Your password">
      </label>
      <button type="button" class="btn" data-action="login">LOG IN SECURELY</button>
      <button type="button" class="link" data-action="show-register">Create a new account</button>
      <button type="button" class="link" data-action="forgot">Forgot password?</button>
    </div>

    <div id="registerForm" class="hidden">
      <h2>Create customer account</h2>
      <label class="field">
        <span>Full name</span>
        <input id="regName" autocomplete="name" placeholder="Full name">
      </label>
      <label class="field">
        <span>Email address</span>
        <input id="regEmail" type="email" autocomplete="email"
          placeholder="Email address">
      </label>
      <label class="field">
        <span>Password (minimum 8 characters)</span>
        <input id="regPassword" type="password" minlength="8"
          autocomplete="new-password" placeholder="Create password">
      </label>
      <button type="button" class="btn" data-action="register">CREATE ACCOUNT</button>
      <button type="button" class="link" data-action="show-login">Already registered? Log in</button>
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
    <button type="button" class="tile" data-action="airtime">
      <div class="symbol">▣</div>
      <b>Buy Airtime</b>
      <small>Recharge any Ghana number</small>
    </button>
    <button type="button" class="tile" data-action="data">
      <div class="symbol">◉</div>
      <b>Buy Data</b>
      <small>Internet bundles for any number</small>
    </button>
  </div>

  <div class="card" id="servicePanel">
    <h2 id="serviceTitle">QuickMax Services</h2>
    <p class="muted" id="serviceDescription">Select a service to continue.</p>

    <div id="serviceForm" class="hidden">
      <label class="field">
        <span>Recipient network</span>
        <select id="network">
          <option value="">Choose network</option>
          <option value="MTN">MTN</option>
          <option value="Telecel">Telecel</option>
          <option value="AT">AT</option>
        </select>
      </label>
      <label class="field">
        <span>Recipient phone number</span>
        <input id="recipient" type="tel" inputmode="tel"
          placeholder="0241234567">
      </label>
      <label class="field">
        <span>Amount in Ghana cedis</span>
        <input id="amount" type="number" min="1" step="0.01"
          placeholder="Enter amount">
      </label>
      <div id="reviewNotice" class="notice hidden" role="status"></div>
      <button type="button" class="btn" data-action="review">REVIEW DETAILS</button>
<button type="button" class="btn hidden" id="payNowBtn" data-action="pay">
  PAY NOW
</button>
      <p class="small-note">
        Payment and supplier delivery are not connected yet.
        No payment will be taken and no order will be placed from this form.
      </p>
    </div>
  </div>

  <div class="section-title">Customer Care</div>
  <div class="card">
    <h2>We're here to help</h2>
    <p class="muted">Contact QuickMax for assistance with your account or purchases.</p>
    <button type="button" class="btn" data-action="support">WHATSAPP CUSTOMER CARE</button>
    <button type="button" class="btn secondary" data-action="complaint">REPORT A TRANSACTION ISSUE</button>
  </div>

  <div class="section-title">Account</div>
  <div class="card">
    <p>Signed in as <b id="accountEmail"></b></p>
    <button type="button" class="btn secondary" data-action="history">ORDER HISTORY</button>
    <button type="button" class="btn secondary" data-action="profile">MY PROFILE</button>
    <button type="button" class="btn secondary" data-action="logout">LOG OUT</button>
  </div>

  <div class="card hidden" id="extraPanel">
    <h2 id="extraTitle"></h2>
    <div id="extraContent" class="muted"></div>
    <button type="button" class="btn secondary" data-action="close-extra">CLOSE</button>
  </div>
</section>
</main>

<div class="footer">QUICKMAX · SMART DIGITAL SERVICES</div>
</div>

<button id="installBtn" type="button" data-action="install">⬇ INSTALL QUICKMAX</button>

<nav class="nav hidden" id="bottomNav">
  <button type="button" data-action="home"><strong>⌂</strong>Home</button>
  <button type="button" data-action="airtime"><strong>▣</strong>Airtime</button>
  <button type="button" data-action="data"><strong>◉</strong>Data</button>
  <button type="button" data-action="support"><strong>♡</strong>Support</button>
</nav>

<script>
"use strict";

const SUPABASE_URL = "${SUPABASE_URL}";
const SUPABASE_KEY = "${SUPABASE_KEY}";
const SUPPORT_NUMBER = "${SUPPORT_NUMBER}";

let currentSession = null;
let currentUser = null;
let selectedService = "";
let installPrompt = null;

function byId(id) {
  return document.getElementById(id);
}

function showNotice(message, type) {
  const box = byId("authNotice");
  if (!box) return;
  box.textContent = message;
  box.className = "notice " + (type || "");
  box.classList.remove("hidden");
}

function showReview(message, type) {
  const box = byId("reviewNotice");
  if (!box) return;
  box.textContent = message;
  box.className = "notice " + (type || "");
  box.classList.remove("hidden");
}

function hideNotice() {
  const box = byId("authNotice");
  if (box) box.classList.add("hidden");
}

function setButtonBusy(button, busy, originalText) {
  if (!button) return;
  button.disabled = busy;
  button.textContent = busy ? "PLEASE WAIT..." : originalText;
}

async function supabaseRequest(path, body) {
  const response = await fetch(SUPABASE_URL + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_KEY
    },
    body: JSON.stringify(body || {})
  });

  const data = await response.json().catch(function() {
    return {};
  });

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
    method: "GET",
    headers: {
      "apikey": SUPABASE_KEY,
      "Authorization": "Bearer " + token
    }
  });

  const data = await response.json().catch(function() {
    return {};
  });

  if (!response.ok) {
    throw new Error(
      data.message || "Your session has expired. Please log in again."
    );
  }

  return data;
}

function saveSession(session) {
  currentSession = session;
  try {
    localStorage.setItem("qm_session", JSON.stringify(session));
  } catch (error) {
    console.warn("QuickMax could not save this browser session.", error);
  }
}

function clearSession() {
  currentSession = null;
  currentUser = null;
  try {
    localStorage.removeItem("qm_session");
  } catch (error) {
    console.warn("QuickMax could not clear local session.", error);
  }
}

function showLoginScreen() {
  byId("authView").classList.remove("hidden");
  byId("appView").classList.add("hidden");
  byId("bottomNav").classList.add("hidden");
}

function showDashboard() {
  byId("authView").classList.add("hidden");
  byId("appView").classList.remove("hidden");
  byId("bottomNav").classList.remove("hidden");

  const email = currentUser && currentUser.email ? currentUser.email : "";
  byId("customerEmail").textContent = email;
  byId("accountEmail").textContent = email;
}

async function enterDashboard(session) {
  if (!session || !session.access_token) {
    throw new Error("Login did not return a valid session.");
  }

  const user = await getCurrentUser(session.access_token);
  saveSession(session);
  currentUser = user;
  showDashboard();
}

function switchToRegister() {
  byId("loginForm").classList.add("hidden");
  byId("registerForm").classList.remove("hidden");
  hideNotice();
}

function switchToLogin() {
  byId("registerForm").classList.add("hidden");
  byId("loginForm").classList.remove("hidden");
  hideNotice();
}

async function registerCustomer(button) {
  const name = byId("regName").value.trim();
  const email = byId("regEmail").value.trim();
  const password = byId("regPassword").value;

  if (!name || !email || !password) {
    showNotice("Please complete all the fields.", "error");
    return;
  }

  if (password.length < 8) {
    showNotice("Your password must contain at least 8 characters.", "error");
    return;
  }

  setButtonBusy(button, true, "CREATE ACCOUNT");

  try {
    const result = await supabaseRequest("/auth/v1/signup", {
      email: email,
      password: password,
      data: { full_name: name }
    });

    if (result.access_token) {
      await enterDashboard(result);
      showNotice("Your account has been created successfully.", "success");
    } else {
      showNotice(
        "Your account has been created. Please open the verification link sent to your email, then return here and log in.",
        "success"
      );
      byId("registerForm").classList.add("hidden");
      byId("loginForm").classList.remove("hidden");
      byId("loginEmail").value = email;
    }
  } catch (error) {
    showNotice(error.message || "Registration failed. Please try again.", "error");
  } finally {
    setButtonBusy(button, false, "CREATE ACCOUNT");
  }
}

async function loginCustomer(button) {
  const email = byId("loginEmail").value.trim();
  const password = byId("loginPassword").value;

  if (!email || !password) {
    showNotice("Enter your email address and password.", "error");
    return;
  }

  setButtonBusy(button, true, "LOG IN SECURELY");

  try {
    const session = await supabaseRequest(
      "/auth/v1/token?grant_type=password",
      { email: email, password: password }
    );

    await enterDashboard(session);
  } catch (error) {
    showNotice(error.message || "Login failed. Please try again.", "error");
  } finally {
    setButtonBusy(button, false, "LOG IN SECURELY");
  }
}

async function recoverPassword() {
  const email = byId("loginEmail").value.trim();

  if (!email) {
    showNotice("Enter your email address first.", "error");
    return;
  }

  try {
    await supabaseRequest("/auth/v1/recover", { email: email });
    showNotice(
      "If an account exists for this email, a password reset link will be sent.",
      "success"
    );
  } catch (error) {
    showNotice(error.message || "Password recovery failed.", "error");
  }
}

async function restoreSession() {
  let saved = null;

  try {
    saved = localStorage.getItem("qm_session");
  } catch (error) {
    showLoginScreen();
    return;
  }

  if (!saved) {
    showLoginScreen();
    return;
  }

  try {
    let session = JSON.parse(saved);

    if (!session || !session.access_token) {
      throw new Error("Invalid saved session.");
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
    }

    await enterDashboard(session);
  } catch (error) {
    clearSession();
    showLoginScreen();
  }
}

async function logoutCustomer() {
  try {
    if (currentSession && currentSession.access_token) {
      await fetch(SUPABASE_URL + "/auth/v1/logout", {
        method: "POST",
        headers: {
          "apikey": SUPABASE_KEY,
          "Authorization": "Bearer " + currentSession.access_token
        }
      });
    }
  } catch (error) {
    console.warn("Remote logout could not complete.", error);
  }

  clearSession();
  showLoginScreen();
  showNotice("You have been logged out successfully.", "success");
}

function chooseService(service) {
  selectedService = service;

  byId("serviceForm").classList.remove("hidden");
  byId("serviceTitle").textContent =
    service === "airtime" ? "Buy Airtime" : "Buy Data";

  byId("serviceDescription").textContent =
    service === "airtime"
      ? "Enter the recipient's number and recharge amount."
      : "Enter the recipient's number and data purchase amount.";

  byId("reviewNotice").classList.add("hidden");

  byId("servicePanel").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function reviewPurchase() {
  const network = byId("network").value;
  const recipient = byId("recipient").value.trim();
  const amount = Number(byId("amount").value);

  byId("payNowBtn").classList.add("hidden");

  if (!selectedService) {
    showReview("Please select Airtime or Data first.", "error");
    return;
  }

  if (!network || !recipient || !byId("amount").value) {
    showReview("Please complete all the fields.", "error");
    return;
  }

  if (!/^[0-9+ ]{9,16}$/.test(recipient)) {
    showReview("Please enter a valid phone number.", "error");
    return;
  }

  if (!Number.isFinite(amount) || amount < 1 || amount > 5000) {
    showReview("Enter an amount between GHS 1 and GHS 5,000.", "error");
    return;
  }

  const serviceName = selectedService === "airtime" ? "Airtime" : "Data";

  showReview(
    "REVIEW YOUR DETAILS\\n" +
    "Service: " + serviceName + "\\n" +
    "Network: " + network + "\\n" +
    "Recipient: " + recipient + "\\n" +
    "Amount: GHS " + amount.toFixed(2) +
    "\\n\\nContinue to Paystack to make your payment.",
    "success"
  );

  byId("payNowBtn").classList.remove("hidden");
}
async function startPaystackPayment(button) {
  if (!currentSession || !currentSession.access_token) {
    showReview("Please log in again.", "error");
    return;
  }

  const amount = Number(byId("amount").value);
  const network = byId("network").value;
  const recipient = byId("recipient").value.trim();

  if (!selectedService || !network || !recipient || !amount) {
    showReview("Please review your purchase details first.", "error");
    return;
  }

  setButtonBusy(button, true, "PAY NOW");

  try {
    const response = await fetch("/api/paystack/initialize", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + currentSession.access_token
      },
      body: JSON.stringify({
        service: selectedService,
        network: network,
        recipient: recipient,
        amount: amount
      })
    });

    const result = await response.json();

    if (!response.ok || !result.authorization_url) {
      throw new Error(result.error || "Payment could not start.");
    }

    window.location.href = result.authorization_url;

  } catch (error) {
    showReview(error.message || "Payment failed to start.", "error");
    setButtonBusy(button, false, "PAY NOW");
  }
}
function openSupport(isComplaint) {
  let message = "";

  if (isComplaint) {
    message = "?text=" + encodeURIComponent(
      "Hello QuickMax Customer Care, I need help with a transaction."
    );
  }

  window.location.href = "https://wa.me/" + SUPPORT_NUMBER + message;
}

function showHistory() {
  byId("extraTitle").textContent = "Order History";
  byId("extraContent").textContent =
    "Order history will be available after the payment and supplier systems are connected.";
  byId("extraPanel").classList.remove("hidden");
  byId("extraPanel").scrollIntoView({ behavior: "smooth" });
}

function showProfile() {
  byId("extraTitle").textContent = "My Profile";
  byId("extraContent").textContent =
    "Signed in email: " +
    (currentUser && currentUser.email ? currentUser.email : "Not available");
  byId("extraPanel").classList.remove("hidden");
  byId("extraPanel").scrollIntoView({ behavior: "smooth" });
}

function installInstructions() {
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isInApp = /FBAN|FBAV|Instagram|Line|TikTok|wv/i.test(navigator.userAgent);

  if (installPrompt) {
    installPrompt.prompt();
    installPrompt.userChoice.then(function() {
      installPrompt = null;
    }).catch(function() {
      installPrompt = null;
    });
    return;
  }

  if (isIOS) {
    alert(
      "To install QuickMax on iPhone or iPad:\\n\\n" +
      "1. Open this website in Safari.\\n" +
      "2. Tap the Share button.\\n" +
      "3. Choose Add to Home Screen.\\n" +
      "4. Tap Add."
    );
    return;
  }

  if (isInApp) {
    alert(
      "For the best QuickMax experience, open this page in Chrome on Android or Safari on iPhone. Then use the browser menu to install or add QuickMax to your Home Screen."
    );
    return;
  }

  alert(
    "To install QuickMax on Android:\\n\\n" +
    "1. Open this website in Chrome.\\n" +
    "2. Tap the three dots menu.\\n" +
    "3. Choose Install app or Add to Home screen."
  );
}

function handleAction(action, button) {
  switch (action) {
    case "show-register":
      switchToRegister();
      break;

    case "show-login":
      switchToLogin();
      break;

    case "register":
      registerCustomer(button);
      break;

    case "login":
      loginCustomer(button);
      break;

    case "forgot":
      recoverPassword();
      break;

    case "logout":
      logoutCustomer();
      break;

    case "airtime":
      chooseService("airtime");
      break;

    case "data":
      chooseService("data");
      break;

    case "home":
      byId("servicePanel").scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
      break;

    case "review":
      reviewPurchase();
      break;

case "pay":
  startPaystackPayment(button);
  break;

    case "support":
      openSupport(false);
      break;

    case "complaint":
      openSupport(true);
      break;

    case "history":
      showHistory();
      break;

    case "profile":
      showProfile();
      break;

    case "close-extra":
      byId("extraPanel").classList.add("hidden");
      break;

    case "install":
      installInstructions();
      break;
  }
}

/* One delegated click handler controls all QuickMax buttons. */
document.addEventListener("click", function(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const action = button.getAttribute("data-action");
  if (!action) return;

  try {
    const result = handleAction(action, button);
    if (result && typeof result.catch === "function") {
      result.catch(function(error) {
        showNotice(error.message || "Something went wrong. Please try again.", "error");
      });
    }
  } catch (error) {
    showNotice(error.message || "Something went wrong. Please try again.", "error");
  }
});

/* Display unexpected JavaScript errors instead of silently failing. */
window.addEventListener("error", function(event) {
  console.error("QuickMax JavaScript error:", event.message);
  showNotice(
    "A page error occurred. Please refresh QuickMax. If it continues, contact customer care.",
    "error"
  );
});

window.addEventListener("unhandledrejection", function(event) {
  console.error("QuickMax request error:", event.reason);
});

window.addEventListener("beforeinstallprompt", function(event) {
  event.preventDefault();
  installPrompt = event;
});

window.addEventListener("appinstalled", function() {
  installPrompt = null;
});

async function verifyPaystackReturn() {
  const params = new URLSearchParams(window.location.search);

  if (params.get("payment") !== "return") return;

  const reference = params.get("reference") || params.get("trxref");

  if (!reference) {
    showReview("Payment reference was not found. Please contact customer care.", "error");
    return;
  }

  if (!currentSession || !currentSession.access_token) {
    showNotice("Please log in again to check your payment.", "error");
    return;
  }

  try {
    showReview("Checking your payment with Paystack...", "");

    const response = await fetch("/api/paystack/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + currentSession.access_token
      },
      body: JSON.stringify({ reference: reference })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error || "Payment could not be verified.");
    }

    showReview(
      "PAYMENT SUCCESSFUL ✓\n" +
      "Amount: GHS " + Number(result.amount).toFixed(2) +
      "\nDelivery status: PENDING\n" +
      "Your payment is confirmed. Airtime/data delivery is not yet connected.",
      "success"
    );

    byId("payNowBtn").classList.add("hidden");

  } catch (error) {
    showReview(error.message || "Payment verification failed.", "error");
  } finally {
    window.history.replaceState({}, document.title, window.location.pathname);
  }
}

function startQuickMax() {
  const splash = byId("splash");

  function hideSplash() {
    if (splash) {
      splash.style.opacity = "0";
      splash.style.visibility = "hidden";
      splash.style.pointerEvents = "none";

      window.setTimeout(function() {
        if (splash.parentNode) {
          splash.parentNode.removeChild(splash);
        }
      }, 600);
    }
  }

  window.setTimeout(hideSplash, 2000);

  restoreSession().then(function() {
    return verifyPaystackReturn();
  }).catch(function(error) {
    console.error("QuickMax startup error:", error);
    showLoginScreen();
    hideSplash();
  });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(function(error) {
      console.warn("QuickMax offline support could not start.", error);
    });
  }
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startQuickMax);
} else {
  startQuickMax();
}
</script>
</body>
</html>`;
}
