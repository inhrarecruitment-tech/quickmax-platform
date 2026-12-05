export default {
  async fetch(request, env, ctx) {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#102b50">
<title>QuickMax Ghana | Digital Services</title>
<style>
:root{--navy:#102b50;--green:#078653;--gold:#f5bd32;--red:#ce2638;--ink:#17243a;--muted:#718096;--bg:#f4f6f9}
*{box-sizing:border-box}
body{margin:0;font-family:Arial,sans-serif;background:var(--bg);color:var(--ink)}
header{background:var(--navy);color:white;padding:15px 5%;display:flex;justify-content:space-between;align-items:center;gap:12px}
.logo{font-size:27px;font-weight:900;letter-spacing:-1px}
.logo span{color:var(--gold)}
.header-note{font-size:12px;color:#d7e1ee}
.flag{height:5px;background:linear-gradient(to right,#ce2638 0 33.33%,#f5bd32 33.33% 66.66%,#078653 66.66%)}
main{max-width:1120px;margin:auto;padding:20px 15px 45px}
.welcome{position:relative;overflow:hidden;background:linear-gradient(120deg,#102b50,#145b52);color:white;border-radius:20px;padding:27px;margin-bottom:18px}
.welcome:after{content:"★";position:absolute;right:22px;top:5px;font-size:105px;color:#ffffff12}
.welcome h1{font-size:29px;line-height:1.15;margin:0 0 10px;max-width:650px}
.welcome p{color:#e0ece9;line-height:1.6;margin:0;max-width:650px;font-size:14px}
.welcome-tag{display:inline-block;background:#ffffff1c;border:1px solid #ffffff35;padding:7px 11px;border-radius:30px;font-size:11px;margin-bottom:14px}
.highlights{display:flex;gap:9px;flex-wrap:wrap;margin-top:18px}
.highlights span{background:#ffffff18;border-radius:30px;padding:8px 11px;font-size:12px}
.switcher{display:flex;gap:10px;margin:18px 0}
.switcher button{flex:1;padding:14px;border:1px solid #dce3ec;border-radius:12px;background:white;color:var(--navy);font-size:14px;font-weight:bold}
.switcher button.active{background:var(--navy);color:white;border-color:var(--navy)}
.panel{background:white;border:1px solid #e4e9f0;border-radius:17px;padding:19px;margin-bottom:16px;box-shadow:0 5px 18px #102b5009}
.panel h2{font-size:19px;margin:0 0 7px;color:var(--navy)}
.panel h3{font-size:15px;margin:0 0 10px}
.muted{color:var(--muted);font-size:13px;line-height:1.55}
.section-title{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:20px 0 12px}
.section-title h3{margin:0;color:var(--navy)}
.pill{font-size:11px;background:#fff4d5;color:#785400;padding:6px 9px;border-radius:30px;font-weight:bold}
.tabs{display:flex;gap:8px;margin:17px 0}
.tabs button{flex:1;padding:12px;border:1px solid #dce3ec;background:#f7f9fb;border-radius:10px;font-weight:bold;color:var(--navy)}
.tabs button.active{background:#e7f5ed;border-color:var(--green);color:var(--green)}
label{display:block;font-size:13px;font-weight:bold;margin:14px 0 7px}
input,select{width:100%;padding:14px;border:1px solid #cbd5e1;border-radius:10px;background:white;font-size:15px;color:var(--ink)}
.package-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.package{border:1px solid #dce3ec;background:white;padding:15px 7px;border-radius:12px;text-align:center;cursor:pointer}
.package strong{display:block;color:var(--navy);font-size:17px}
.package small{display:block;color:var(--muted);font-size:11px;margin-top:5px}
.package.selected{border:2px solid var(--green);background:#eff9f3}
.package.selected small{color:var(--green);font-weight:bold}
.action{width:100%;padding:15px;border:0;border-radius:11px;background:var(--green);color:white;font-size:15px;font-weight:bold;margin-top:17px;cursor:pointer}
.action:active{transform:scale(.99)}
.notice{padding:13px;border-radius:11px;background:#fff6df;color:#785400;font-size:12px;line-height:1.55;margin-top:14px}
.success{padding:14px;border-radius:11px;background:#e8f7ee;color:#086b42;font-size:13px;line-height:1.6;margin-top:13px;display:none;overflow-wrap:anywhere}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}
.stat{background:#f4f7fa;border-radius:12px;padding:15px}
.stat small{display:block;color:var(--muted);margin-bottom:7px;font-size:12px}
.stat strong{font-size:20px;color:var(--navy)}
.menu{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.menu button{border:1px solid #dce3ec;background:white;padding:10px 12px;border-radius:9px;color:var(--navy);font-size:12px;font-weight:bold}
.menu button.active{background:var(--navy);color:white}
.section{display:none}
.section.active{display:block}
.tier{display:inline-block;padding:7px 12px;border-radius:30px;background:#e8edf4;color:var(--navy);font-size:12px;font-weight:bold}
.empty{padding:17px;background:#f5f7fa;border-radius:11px;color:var(--muted);font-size:13px;line-height:1.6}
.service-note{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin:16px 0}
.service-note div{background:white;border:1px solid #e4e9f0;border-radius:12px;padding:13px 8px;text-align:center}
.service-note b{display:block;font-size:13px;color:var(--navy);margin-top:6px}
.service-note span{font-size:21px}
footer{text-align:center;padding:24px 12px;color:var(--muted);font-size:12px}
@media(max-width:600px){
 main{padding:14px 11px 35px}
 .welcome{padding:22px 18px}
 .welcome h1{font-size:25px}
 .package-grid{grid-template-columns:repeat(2,1fr)}
 .grid{grid-template-columns:1fr 1fr}
 .header-note{font-size:10px}
 .logo{font-size:24px}
}
</style>
</head>
<body>
<header>
 <div class="logo">Quick<span>Max</span></div>
 <div class="header-note">Ghana's everyday digital services</div>
</header>

<section id="accountSection" style="max-width:520px;margin:25px auto;padding:22px;background:#fff;border-radius:14px;box-shadow:0 4px 18px #0001;color:#222;">
  <h2 style="text-align:center;color:#087b43;">QuickMax Account</h2>
  <p style="text-align:center;">Create an account or sign in to continue.</p>

  <label>Account type</label>
  <select id="accountType" style="width:100%;padding:12px;margin:8px 0 16px;">
    <option value="customer">Customer</option>
    <option value="reseller">Reseller</option>
  </select>

  <label>Full name</label>
  <input id="accountName" type="text" placeholder="Enter your full name" style="width:100%;padding:12px;margin:8px 0 16px;box-sizing:border-box;">

  <label>Email address</label>
  <input id="accountEmail" type="email" placeholder="Enter your email" style="width:100%;padding:12px;margin:8px 0 16px;box-sizing:border-box;">

  <label>Password</label>
  <input id="accountPassword" type="password" placeholder="Create a password" style="width:100%;padding:12px;margin:8px 0 16px;box-sizing:border-box;">

  <button id="registerBtn" type="button" style="width:100%;padding:14px;background:#087b43;color:white;border:0;border-radius:8px;margin-bottom:10px;">Create Account</button>

  <button id="loginBtn" type="button" style="width:100%;padding:14px;background:#e5a900;color:#222;border:0;border-radius:8px;">Sign In</button>

  <p id="accountMessage" style="text-align:center;margin-top:15px;"></p>
</section>

<div class="flag"></div>
<main>
 <section class="welcome">
  <div class="welcome-tag">🇬🇭 MADE FOR GHANA</div>
  <h1>Your everyday digital services, made simple.</h1>
  <p>Get connected with data and airtime through a simple, convenient QuickMax experience. Choose your network and package with ease.</p>
  <div class="highlights">
   <span>📱 Easy to use</span>
   <span>🇬🇭 Ghana cedis</span>
   <span>🤝 Customer & reseller access</span>
  </div>
 </section>

 <div class="service-note">
  <div><span>📶</span><b>Data bundles</b></div>
  <div><span>☎️</span><b>Airtime</b></div>
  <div><span>💼</span><b>Reseller business</b></div>
 </div>

 <div class="switcher">
  <button id="customerTab" class="active" onclick="showMode('customer')">Customer</button>
  <button id="resellerTab" onclick="showMode('reseller')">Reseller</button>
 </div>

 <div id="customerMode">
  <section class="panel">
   <h2>Buy Data or Airtime</h2>
   <p class="muted">Choose your network, enter the recipient number and select a service.</p>
   <div class="tabs">
    <button id="dataTab" class="active" onclick="showService('data')">📶 Buy Data</button>
    <button id="airtimeTab" onclick="showService('airtime')">☎️ Buy Airtime</button>
   </div>

   <label for="network">Select mobile network</label>
   <select id="network">
    <option value="MTN">MTN Ghana</option>
    <option value="Telecel">Telecel Ghana</option>
    <option value="AT">AT Ghana</option>
   </select>

   <label for="phone">Recipient phone number</label>
   <input id="phone" type="tel" placeholder="Example: 0241234567" maxlength="15">

   <div id="dataService">
    <div class="section-title">
     <h3>Choose your data package</h3>
     <span class="pill">Ghana packages</span>
    </div>
    <div class="package-grid" id="packages">
     <button class="package" onclick="choosePackage(this,'500MB')"><strong>500MB</strong><small>Price coming soon</small></button>
     <button class="package selected" onclick="choosePackage(this,'1GB')"><strong>1GB</strong><small>GHS 6.00</small></button>
     <button class="package" onclick="choosePackage(this,'2GB')"><strong>2GB</strong><small>Price coming soon</small></button>
     <button class="package" onclick="choosePackage(this,'3GB')"><strong>3GB</strong><small>Price coming soon</small></button>
     <button class="package" onclick="choosePackage(this,'5GB')"><strong>5GB</strong><small>Price coming soon</small></button>
     <button class="package" onclick="choosePackage(this,'10GB')"><strong>10GB</strong><small>Price coming soon</small></button>
     <button class="package" onclick="choosePackage(this,'15GB')"><strong>15GB</strong><small>Price coming soon</small></button>
     <button class="package" onclick="choosePackage(this,'20GB')"><strong>20GB</strong><small>Price coming soon</small></button>
     <button class="package" onclick="choosePackage(this,'25GB')"><strong>25GB</strong><small>Price coming soon</small></button>
     <button class="package" onclick="choosePackage(this,'30GB')"><strong>30GB</strong><small>Price coming soon</small></button>
     <button class="package" onclick="choosePackage(this,'40GB')"><strong>40GB</strong><small>Price coming soon</small></button>
     <button class="package" onclick="choosePackage(this,'50GB')"><strong>50GB</strong><small>Price coming soon</small></button>
    </div>
   </div>

   <div id="airtimeService" style="display:none">
    <label for="airtimeAmount">Airtime amount (GHS)</label>
    <input id="airtimeAmount" type="number" min="1" step="0.01" placeholder="Enter amount in GHS">
   </div>

   <button class="action" onclick="reviewOrder()">Review my order →</button>
   <div id="orderResult" class="success"></div>
   <div class="notice">Please note: this is currently an order preview only. Live payment and delivery will be enabled after authorised payment and supplier connections are completed.</div>
  </section>

  <section class="panel">
   <h2>Why QuickMax?</h2>
   <div class="grid">
    <div class="stat"><small>Simple experience</small><strong>Easy</strong><p class="muted">Clear steps for customers.</p></div>
    <div class="stat"><small>Local pricing</small><strong>GHS</strong><p class="muted">Prices shown in Ghana cedis.</p></div>
   </div>
  </section>
  <section class="panel">
   <h2>Customer account</h2>
   <div class="empty">Secure customer registration, login and order history will be added in the account development stage.</div>
  </section>
 </div>

 <div id="resellerMode" style="display:none">
  <section class="panel">
   <h2>Reseller Dashboard</h2>
   <p class="muted">Build your digital services business with QuickMax.</p>
   <div class="grid">
    <div class="stat"><small>Current reseller tier</small><strong id="tierName">Not assigned</strong></div>
    <div class="stat"><small>Completed sales this month</small><strong>—</strong></div>
    <div class="stat"><small>Purchasing balance</small><strong>GHS —</strong></div>
    <div class="stat"><small>Referral commission</small><strong>GHS —</strong></div>
   </div>
   <div class="notice">Your actual account information will appear after secure reseller registration and login are connected.</div>
  </section>

  <div class="menu">
   <button class="active" onclick="showResellerSection('overview',this)">Overview</button>
   <button onclick="showResellerSection('tiers',this)">My Tier</button>
   <button onclick="showResellerSection('wallet',this)">My Wallet</button>
   <button onclick="showResellerSection('referrals',this)">Referrals</button>
   <button onclick="showResellerSection('sales',this)">Sales History</button>
  </div>

  <section class="panel section active" id="overview">
   <h2>My business performance</h2>
   <div class="empty">Your monthly sales, earnings and performance reports will appear here once your reseller account is activated.</div>
  </section>

  <section class="panel section" id="tiers">
   <h2>Reseller Achievement Levels</h2>
   <p class="muted">Your level is based on completed successful sales each month.</p>
   <div class="stat"><span class="tier">STARTER</span><p>0–49 completed sales</p></div>
   <div class="stat" style="margin-top:10px"><span class="tier">BRONZE</span><p>50–149 completed sales</p></div>
   <div class="stat" style="margin-top:10px"><span class="tier">SILVER</span><p>150–299 completed sales</p></div>
   <div class="stat" style="margin-top:10px"><span class="tier">GOLD</span><p>300+ completed sales</p></div>
   <div class="notice">Levels upgrade automatically when monthly targets are achieved. Your earned level carries forward. After two consecutive months with zero completed sales, you move down by one level only. Starter remains Starter.</div>
  </section>

  <section class="panel section" id="wallet">
   <h2>My Purchasing Wallet</h2>
   <div class="stat"><small>Available purchasing balance</small><strong>GHS —</strong></div>
   <p class="muted">Your purchasing wallet will be separate from your commission balance. Wallet funding and payments will be connected after provider approval.</p>
   <div class="empty">No wallet transactions to display yet.</div>
  </section>

  <section class="panel section" id="referrals">
   <h2>Direct Referrals & Commission</h2>
   <div class="grid">
    <div class="stat"><small>Direct referrals</small><strong>—</strong></div>
    <div class="stat"><small>Commission rate</small><strong>10%</strong></div>
   </div>
   <p class="muted">Earn 10% of eligible net profit from qualifying completed sales made by resellers you directly refer.</p>
   <div class="notice">The 60-day commission period begins on the referred reseller's first successful purchase. Commission stops after 60 days. No commission on registrations, recruitment or wallet deposits. No second-level commissions.</div>
   <div class="empty">Your direct referrals and commission records will appear here after account activation.</div>
  </section>

  <section class="panel section" id="sales">
   <h2>Sales History</h2>
   <div class="empty">Your completed, pending and unsuccessful sales will appear here after the transaction system is connected.</div>
  </section>
 </div>
</main>

<footer>
 <strong>QuickMax Ghana</strong><br>
 Smart choice for everyday digital services.<br>
 © 2026 QuickMax. All rights reserved.
</footer>

<script>
let selectedService = "data";
let selectedPackage = "1GB";

function showMode(mode) {
 document.getElementById("customerMode").style.display = mode === "customer" ? "block" : "none";
 document.getElementById("resellerMode").style.display = mode === "reseller" ? "block" : "none";
 document.getElementById("customerTab").classList.toggle("active", mode === "customer");
 document.getElementById("resellerTab").classList.toggle("active", mode === "reseller");
}

function showService(service) {
 selectedService = service;
 document.getElementById("dataService").style.display = service === "data" ? "block" : "none";
 document.getElementById("airtimeService").style.display = service === "airtime" ? "block" : "none";
 document.getElementById("dataTab").classList.toggle("active", service === "data");
 document.getElementById("airtimeTab").classList.toggle("active", service === "airtime");
 document.getElementById("orderResult").style.display = "none";
}

function choosePackage(button, value) {
 selectedPackage = value;
 document.querySelectorAll(".package").forEach(function(item) {
  item.classList.remove("selected");
 });
 button.classList.add("selected");
}

function reviewOrder() {
 const phone = document.getElementById("phone").value.trim();
 const network = document.getElementById("network").value;
 const result = document.getElementById("orderResult");
 const phonePattern = /^(0[0-9]{9}|233[0-9]{9})$/;

 if (!phonePattern.test(phone)) {
  alert("Please enter a valid Ghana phone number.");
  return;
 }

 let product = selectedPackage;
 let priceMessage = selectedPackage === "1GB" ? "Listed price: GHS 6.00" : "Price not yet confirmed";
 if (selectedService === "airtime") {
  const amount = Number(document.getElementById("airtimeAmount").value);
  if (!Number.isFinite(amount) || amount < 1) {
   alert("Please enter a valid airtime amount.");
   return;
  }
  product = "GHS " + amount.toFixed(2) + " airtime";
  priceMessage = "Amount entered: GHS " + amount.toFixed(2);
 }

 result.textContent = "Order preview: " + network + " · " + product + " · " + phone + ". " + priceMessage + ". This is not a completed order. No payment has been taken and no service has been delivered.";
 result.style.display = "block";
}

function showResellerSection(section, button) {
 document.querySelectorAll(".section").forEach(function(item) {
  item.classList.remove("active");
 });
 document.getElementById(section).classList.add("active");
 document.querySelectorAll(".menu button").forEach(function(item) {
  item.classList.remove("active");
 });
 button.classList.add("active");
}
</script>


<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script>
  const QUICKMAX_SUPABASE_URL = "https://grhmrrewetlfreidkxen.supabase.co";
  const QUICKMAX_SUPABASE_KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";

  window.quickmaxSupabase = window.supabase.createClient(
    QUICKMAX_SUPABASE_URL,
    QUICKMAX_SUPABASE_KEY
  );

document.getElementById("registerBtn").addEventListener("click", async () => {
  const name = document.getElementById("accountName").value.trim();
  const email = document.getElementById("accountEmail").value.trim();
  const password = document.getElementById("accountPassword").value;
  const type = document.getElementById("accountType").value;
  const message = document.getElementById("accountMessage");

  if (!name || !email || password.length < 6) {
    message.textContent = "Enter your name, email and a password of at least 6 characters.";
    return;
  }

  message.textContent = "Creating your account...";

  const { error } = await window.quickmaxSupabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: "https://quickmax-platform.Inhra-recruitment.workers.dev",
      data: {
        full_name: name,
        requested_role: type
      }
    }
  });

  message.textContent = error
    ? error.message
    : "QuickMax Account created successfully!!! You can sign in.";
});

document.getElementById("loginBtn").addEventListener("click", async () => {
  const email = document.getElementById("accountEmail").value.trim();
  const password = document.getElementById("accountPassword").value;
  const message = document.getElementById("accountMessage");

  if (!email || !password) {
    message.textContent = "Enter your email and password.";
    return;
  }

  message.textContent = "Signing in...";

  const { error } = await window.quickmaxSupabase.auth.signInWithPassword({
    email,
    password
  });

  message.textContent = error
    ? error.message
    : "Login successful! Welcome to QuickMax.";
});

</script>

</body>
</html>`;

    return new Response(html, {
      headers: {
        "content-type": "text/html;charset=UTF-8",
        "cache-control": "no-store"
      }
    });
  }
};
    const header = `
      <header class="topbar">
        <a class="brand" href="/">Quick<span>Max</span></a>
        <nav class="nav">
          <a href="/">Home</a>
          <a href="/login">Sign in</a>
          <a class="btn" href="/register">Create account</a>
        </nav>
      </header>
    `;

    const page = (content, title = "QuickMax") => `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#101b35">
        <title>${title}</title>
        <style>${styles}</style>
      </head>
      <body>${header}${content}
        <footer class="footer">© 2026 QuickMax. Simple, reliable digital services.</footer>
      </body>
      </html>`;

    const registerPage = page(`
      <main class="auth-wrap">
        <section class="auth-card">
          <div class="brand" style="color:#101b35">Quick<span>Max</span></div>
          <h1>Create your account</h1>
          <p class="muted">Join QuickMax to access data and airtime services.</p>

          <form id="registerForm">
            <label for="fullName">Full name</label>
            <input id="fullName" type="text" placeholder="Enter your full name" required>

            <label for="accountType">Account type</label>
            <select id="accountType" required>
              <option value="customer">Customer</option>
              <option value="reseller">Reseller</option>
            </select>

            <label for="registerEmail">Email address</label>
            <input id="registerEmail" type="email" placeholder="you@example.com" required>

            <label for="registerPassword">Password</label>
            <div class="password-row">
              <input id="registerPassword" type="password" placeholder="Create a password" minlength="6" required>
              <button class="show-btn" type="button" onclick="togglePassword('registerPassword',this)">Show</button>
            </div>

            <button class="btn full" type="submit" id="registerButton">Create account</button>
            <div class="message" id="registerMessage" role="status"></div>
          </form>

          <p class="muted" style="text-align:center;margin-top:22px">
            Already have an account? <a href="/login" style="color:#2563eb;font-weight:700">Sign in</a>
          </p>
          <p class="muted" style="text-align:center"><a href="/">← Back to homepage</a></p>
        </section>
      </main>
    `, "Create Account | QuickMax");

    const loginPage = page(`
      <main class="auth-wrap">
        <section class="auth-card">
          <div class="brand" style="color:#101b35">Quick<span>Max</span></div>
          <h1>Welcome back</h1>
          <p class="muted">Sign in to continue to your QuickMax account.</p>

          <form id="loginForm">
            <label for="loginEmail">Email address</label>
            <input id="loginEmail" type="email" placeholder="you@example.com" required>

            <label for="loginPassword">Password</label>
            <div class="password-row">
              <input id="loginPassword" type="password" placeholder="Your password" required>
              <button class="show-btn" type="button" onclick="togglePassword('loginPassword',this)">Show</button>
            </div>

            <button class="btn full" type="submit" id="loginButton">Sign in</button>
            <div class="message" id="loginMessage" role="status"></div>
          </form>

          <p class="muted" style="text-align:center;margin-top:22px">
            New to QuickMax? <a href="/register" style="color:#2563eb;font-weight:700">Create an account</a>
          </p>
          <p class="muted" style="text-align:center"><a href="/">← Back to homepage</a></p>
        </section>
      </main>
    `, "Sign In | QuickMax");
    const authScript = `
      <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
      <script>
        const supabaseClient = window.supabase.createClient(
          "${SUPABASE_URL}",
          "${SUPABASE_KEY}"
        );

        function togglePassword(id, button) {
          const field = document.getElementById(id);
          field.type = field.type === "password" ? "text" : "password";
          button.textContent = field.type === "password" ? "Show" : "Hide";
        }

        const registerForm = document.getElementById("registerForm");

        if (registerForm) {
          registerForm.addEventListener("submit", async function(event) {
            event.preventDefault();

            const button = document.getElementById("registerButton");
            const message = document.getElementById("registerMessage");

            button.disabled = true;
            button.textContent = "Creating account...";
            message.textContent = "";

            try {
              const name = document.getElementById("fullName").value.trim();
              const email = document.getElementById("registerEmail").value.trim();
              const password = document.getElementById("registerPassword").value;
              const role = document.getElementById("accountType").value;

              const { data, error } = await supabaseClient.auth.signUp({
                email,
                password,
                options: {
                  data: {
                    full_name: name,
                    requested_role: role
                  }
                }
              });

              if (error) throw error;

              message.style.color = "#15803d";
              message.textContent = data.session
                ? "Your account was created successfully. You can now sign in."
                : "Account created. Please sign in if your account is ready.";

              registerForm.reset();
            } catch (error) {
              message.style.color = "#dc2626";
              message.textContent = error.message || "Could not create your account.";
            } finally {
              button.disabled = false;
              button.textContent = "Create account";
            }
          });
        }

        const loginForm = document.getElementById("loginForm");

        if (loginForm) {
          loginForm.addEventListener("submit", async function(event) {
            event.preventDefault();

            const button = document.getElementById("loginButton");
            const message = document.getElementById("loginMessage");

            button.disabled = true;
            button.textContent = "Signing in...";
            message.textContent = "";

            try {
              const email = document.getElementById("loginEmail").value.trim();
              const password = document.getElementById("loginPassword").value;

              const { error } = await supabaseClient.auth.signInWithPassword({
                email,
                password
              });

              if (error) throw error;

              message.style.color = "#15803d";
              message.textContent = "Login successful! Welcome to QuickMax.";

              setTimeout(() => {
                window.location.href = "/";
              }, 1200);
            } catch (error) {
              message.style.color = "#dc2626";
              message.textContent = error.message || "Sign in failed.";
            } finally {
              button.disabled = false;
              button.textContent = "Sign in";
            }
          });
        }
      </script>
    `;

    if (path === "/register") ;
      return new Response(registerPage.replace("</body>", authScript + "</body>"), {
        headers: { "Content-Type": "text/html;charset=UTF-8" }
      });
    }

    if (path === "/login") {
      return new Response(loginPage.replace("</body>", authScript + "</body>"), {
        headers: { "Content-Type": "text/html;charset=UTF-8" }
      });
    }
    const homePage = page(`
      <main>
        <section class="hero">
          <div class="container">
            <div class="eyebrow">Digital services, made simple</div>
            <h1>Your connection.<br>Our priority.</h1>
            <p>Buy mobile data and airtime with a simple, convenient experience. QuickMax brings your essential digital services together in one place.</p>
            <div class="hero-actions">
              <a class="btn" href="/register">Get started</a>
              <a class="btn btn-light" href="/login">Sign in</a>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="eyebrow">Our services</div>
            <h2>Everything you need, in one place</h2>
            <p class="muted">Choose a service to get started. An account is required when you are ready to purchase.</p>

            <div class="cards">
              <article class="card">
                <div class="symbol">▤</div>
                <h3>Mobile data</h3>
                <p class="muted">Explore data bundle options for your network.</p>
                <a class="btn" href="/login">Buy data</a>
              </article>
              <article class="card">
                <div class="symbol">↗</div>
                <h3>Airtime</h3>
                <p class="muted">Access airtime services for supported networks.</p>
                <a class="btn" href="/login">Buy airtime</a>
              </article>
              <article class="card">
                <div class="symbol">◎</div>
                <h3>Reseller business</h3>
                <p class="muted">Explore opportunities to grow with QuickMax.</p>
                <a class="btn btn-outline" href="/register">Join as reseller</a>
              </article>
            </div>
          </div>
        </section>

        <section class="section" style="background:white">
          <div class="container">
            <div class="eyebrow">Supported networks</div>
            <h2>Networks in Ghana</h2>
            <p class="muted">QuickMax is designed for Ghanaian mobile services.</p>
            <div class="cards">
              <div class="card"><h3>MTN Ghana</h3><p class="network">MTN</p></div>
              <div class="card"><h3>Telecel Ghana</h3><p class="network">Telecel</p></div>
              <div class="card"><h3>AT Ghana</h3><p class="network">AT</p></div>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container" style="text-align:center">
            <h2>Ready to get started?</h2>
            <p class="muted">Create your account or sign in to continue.</p>
            <div class="hero-actions" style="justify-content:center">
              <a class="btn" href="/register">Create account</a>
              <a class="btn btn-outline" href="/login">Sign in</a>
            </div>
          </div>
        </section>
      </main>
    `, "QuickMax | Digital Services");

    if (path !== "/") {
      return new Response("Page not found", {
        status: 404,
        headers: { "Content-Type": "text/plain;charset=UTF-8" }
      });
    }

    return new Response(homePage, {
      headers: { "Content-Type": "text/html;charset=UTF-8" }
    });
  }
};

