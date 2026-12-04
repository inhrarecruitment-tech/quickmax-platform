
export default {
  async fetch(request, env, ctx) {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#102b50">
<title>QuickMax | Digital Services</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:Arial,sans-serif;background:#f3f6fb;color:#17243a}
header{background:#102b50;color:white;padding:18px 5%;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.logo{font-size:25px;font-weight:800;letter-spacing:.5px}
.logo span{color:#31d6a0}
.header-note{font-size:12px;color:#c9d7e8}
main{max-width:1100px;margin:auto;padding:22px 16px 50px}
.welcome{background:linear-gradient(120deg,#102b50,#176b82);color:white;border-radius:18px;padding:25px;margin-bottom:20px}
.welcome h1{margin:0 0 9px;font-size:27px}
.welcome p{margin:0;color:#dbeaf1;line-height:1.5}
.switcher{display:flex;gap:10px;margin:20px 0;flex-wrap:wrap}
.switcher button{flex:1;min-width:140px;padding:14px;border:1px solid #d5deea;border-radius:12px;background:white;color:#18324f;font-weight:bold;font-size:15px;cursor:pointer}
.switcher button.active{background:#102b50;color:white;border-color:#102b50}
.panel{background:white;border:1px solid #e1e7ef;border-radius:16px;padding:20px;margin-bottom:18px;box-shadow:0 4px 15px #18324f08}
.panel h2{font-size:19px;margin:0 0 16px}
.panel h3{font-size:16px;margin:0 0 12px}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.stat{background:#f4f7fb;border-radius:12px;padding:16px}
.stat small{display:block;color:#62738a;margin-bottom:8px}
.stat strong{font-size:22px;color:#102b50}
.muted{color:#687990;font-size:13px;line-height:1.5}
label{display:block;font-size:13px;font-weight:bold;margin:14px 0 7px}
input,select{width:100%;padding:13px;border:1px solid #cbd5e1;border-radius:9px;background:white;font-size:15px;color:#17243a}
button{font-family:inherit}
.action{width:100%;padding:14px;border:0;border-radius:10px;background:#0c9b72;color:white;font-size:15px;font-weight:bold;margin-top:16px;cursor:pointer}
.secondary{background:#102b50}
.tabs{display:flex;gap:8px;margin-bottom:14px}
.tabs button{flex:1;padding:11px;border:1px solid #d5deea;background:#f5f7fa;border-radius:9px;font-weight:bold;color:#18324f;cursor:pointer}
.tabs button.active{background:#dff7ef;border-color:#0c9b72;color:#087453}
.package-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.package{border:1px solid #d5deea;background:white;padding:13px 5px;border-radius:10px;text-align:center;cursor:pointer}
.package strong{display:block;color:#102b50;font-size:16px}
.package small{color:#75849a}
.package.selected{border:2px solid #0c9b72;background:#effbf6}
.notice{padding:13px;border-radius:10px;background:#fff7e7;color:#79500b;font-size:13px;line-height:1.5;margin-top:15px}
.success{padding:13px;border-radius:10px;background:#e8f8f1;color:#087453;font-size:14px;margin-top:12px;display:none}
.tier{display:inline-block;padding:7px 12px;border-radius:30px;background:#e6edf6;color:#183c65;font-size:12px;font-weight:bold}
.progress{height:10px;background:#e5ebf2;border-radius:20px;overflow:hidden;margin:12px 0}
.progress div{height:100%;width:0;background:#0c9b72}
.menu{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:15px}
.menu button{border:1px solid #d5deea;background:white;padding:10px 12px;border-radius:9px;color:#18324f;cursor:pointer}
.menu button.active{background:#102b50;color:white}
.section{display:none}
.section.active{display:block}
.empty{padding:18px;background:#f5f7fa;border-radius:10px;color:#687990;font-size:13px;line-height:1.5}
footer{text-align:center;padding:22px;color:#738198;font-size:12px}
@media(max-width:600px){
 .grid{grid-template-columns:1fr}
 .package-grid{grid-template-columns:repeat(2,1fr)}
 .welcome h1{font-size:23px}
 main{padding:16px 12px 35px}
}
</style>
</head>
<body>
<header>
 <div class="logo">Quick<span>Max</span></div>
 <div class="header-note">Your everyday digital services</div>
</header>
<main>
 <section class="welcome">
  <h1>Welcome to QuickMax</h1>
  <p>Buy digital services easily. Customers and resellers can access their own dashboard in one place.</p>
 </section>

 <div class="switcher">
  <button id="customerTab" class="active" onclick="showMode('customer')">Customer Dashboard</button>
  <button id="resellerTab" onclick="showMode('reseller')">Reseller Dashboard</button>
 </div>

 <div id="customerMode">
  <section class="panel">
   <h2>Buy Data or Airtime</h2>
   <div class="tabs">
    <button id="dataTab" class="active" onclick="showService('data')">Buy Data</button>
    <button id="airtimeTab" onclick="showService('airtime')">Buy Airtime</button>
   </div>
   <label for="network">Select network</label>
   <select id="network">
    <option value="MTN">MTN Ghana</option>
    <option value="Telecel">Telecel Ghana</option>
    <option value="AT">AT Ghana</option>
   </select>
   <label for="phone">Recipient phone number</label>
   <input id="phone" type="tel" placeholder="Example: 0241234567" maxlength="15">
   <div id="dataService">
    <label>Select data package</label>
    <div class="package-grid" id="packages">
     <button class="package" onclick="choosePackage(this,'500MB')"><strong>500MB</strong><small>Select</small></button>
     <button class="package selected" onclick="choosePackage(this,'1GB')"><strong>1GB</strong><small>Select</small></button>
     <button class="package" onclick="choosePackage(this,'2GB')"><strong>2GB</strong><small>Select</small></button>
     <button class="package" onclick="choosePackage(this,'3GB')"><strong>3GB</strong><small>Select</small></button>
     <button class="package" onclick="choosePackage(this,'5GB')"><strong>5GB</strong><small>Select</small></button>
     <button class="package" onclick="choosePackage(this,'10GB')"><strong>10GB</strong><small>Select</small></button>
    </div>
   </div>
   <div id="airtimeService" style="display:none">
    <label for="airtimeAmount">Airtime amount (GHS)</label>
    <input id="airtimeAmount" type="number" min="1" placeholder="Enter amount">
   </div>
   <button class="action" onclick="reviewOrder()">Review my order</button>
   <div id="orderResult" class="success"></div>
   <div class="notice">Ordering and payment are not active yet. Prices and delivery will be enabled after authorised supplier and payment connections are completed.</div>
  </section>
  <section class="panel">
   <h2>Customer account</h2>
   <div class="empty">Customer accounts and order history will be available after secure account and database setup.</div>
  </section>
 </div>

 <div id="resellerMode" style="display:none">
  <section class="panel">
   <h2>Reseller Overview</h2>
   <p class="muted">Your QuickMax reseller business at a glance.</p>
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
   <h2>Reseller performance</h2>
   <div class="empty">Your monthly sales, earnings and performance reports will appear here once your reseller account is activated.</div>
  </section>

  <section class="panel section" id="tiers">
   <h2>Reseller Tier System</h2>
   <p class="muted">Your tier is based on completed successful sales each month.</p>
   <div class="stat"><span class="tier">STARTER</span><p>0–49 completed sales</p></div>
   <div class="stat" style="margin-top:10px"><span class="tier">BRONZE</span><p>50–149 completed sales</p></div>
   <div class="stat" style="margin-top:10px"><span class="tier">SILVER</span><p>150–299 completed sales</p></div>
   <div class="stat" style="margin-top:10px"><span class="tier">GOLD</span><p>300+ completed sales</p></div>
   <div class="notice">Tiers upgrade automatically when monthly targets are achieved. After two consecutive months with zero completed sales, the reseller moves down by one tier. Starter remains Starter.</div>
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
   <div class="notice">The 60-day commission period begins on the referred reseller's first successful purchase. Commission stops automatically after 60 days. No commission is paid on registrations, recruitment or wallet deposits. There are no second-level commissions.</div>
   <div class="empty">Your direct referrals and commission records will appear here after account activation.</div>
  </section>

  <section class="panel section" id="sales">
   <h2>Sales History</h2>
   <div class="empty">Your completed, pending and unsuccessful sales will appear here after the transaction system is connected.</div>
  </section>
 </div>
</main>
<footer>QuickMax © 2026 · Digital services made simple</footer>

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
 if (selectedService === "airtime") {
  const amount = Number(document.getElementById("airtimeAmount").value);
  if (!Number.isFinite(amount) || amount < 1) {
   alert("Please enter a valid airtime amount.");
   return;
  }
  product = "GHS " + amount + " airtime";
 }

 result.textContent = "Order preview: " + network + " · " + product + " · " + phone + ". Price and payment are not yet configured. No order has been placed.";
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
