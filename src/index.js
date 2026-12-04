
export default {
  async fetch(request) {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#101d35">
<title>QuickMax | Buy Data & Airtime</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f4f7fc;color:#101d35;font-family:Arial,sans-serif}
header{background:#101d35;color:white;padding:17px 20px}
.nav{max-width:1050px;margin:auto;display:flex;justify-content:space-between;align-items:center}
.logo{font-size:25px;font-weight:900;letter-spacing:-1px}
.logo span{color:#4b91ff}
.menu{color:#dce8ff;font-size:13px}
.hero{background:linear-gradient(125deg,#101d35,#173b70);color:white;padding:32px 20px 38px}
.hero-inner{max-width:1050px;margin:auto}
.hero h1{font-size:30px;line-height:1.2;margin:8px 0}
.hero p{color:#d8e4f8;line-height:1.6;margin:10px 0}
.tag{font-size:12px;color:#9fc4ff;font-weight:bold;letter-spacing:1px}
main{max-width:1050px;margin:25px auto;padding:0 16px}
.balance{background:white;border:1px solid #e5eaf2;border-radius:15px;padding:18px;margin-bottom:22px}
.balance small{color:#66758d}
.balance strong{display:block;font-size:20px;margin-top:7px}
.section-title{font-size:20px;margin:24px 0 13px}
.tabs{display:flex;gap:10px;margin-bottom:18px}
.tab{flex:1;border:1px solid #dce4f0;background:white;padding:14px 8px;border-radius:11px;font-weight:bold;color:#42516b}
.tab.active{background:#1769ff;color:white;border-color:#1769ff}
.card{background:white;border:1px solid #e3e9f2;border-radius:15px;padding:20px;margin-bottom:17px}
label{display:block;font-weight:bold;font-size:13px;margin:15px 0 8px}
input,select{width:100%;padding:14px;border:1px solid #d6deeb;border-radius:9px;font-size:16px;background:#fff;color:#101d35}
input:focus,select:focus{outline:2px solid #a9c9ff;border-color:#1769ff}
.hint{font-size:12px;color:#738198;line-height:1.5;margin-top:7px}
.network{display:flex;align-items:center;gap:12px;background:#fff8e8;border:1px solid #f4e2b9;border-radius:11px;padding:12px;margin:12px 0}
.network-icon{width:38px;height:38px;border-radius:10px;background:#ffcc00;display:grid;place-items:center;font-weight:900;color:#14213d}
.network strong{display:block}
.network small{color:#65738a}
.primary{width:100%;border:0;border-radius:10px;background:#1769ff;color:white;font-weight:bold;padding:16px;font-size:16px;margin-top:18px;cursor:pointer}
.primary:active{opacity:.85}
.primary:disabled{background:#9aabc5;cursor:not-allowed}
.summary{background:#f4f7fc;padding:15px;border-radius:10px;margin-top:16px;display:none;line-height:1.8;font-size:14px}
.notice{background:#eef5ff;color:#284c7c;border-radius:10px;padding:13px;font-size:12px;line-height:1.6;margin-top:15px}
.features{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.feature{background:white;border:1px solid #e5eaf2;border-radius:12px;padding:15px 10px;text-align:center}
.feature b{display:block;font-size:13px;margin-top:8px}
.feature span{font-size:23px}
footer{text-align:center;padding:25px 15px;color:#718096;font-size:12px}
.hidden{display:none}
@media(min-width:700px){
.hero h1{font-size:42px}
.columns{display:grid;grid-template-columns:1.1fr .9fr;gap:20px;align-items:start}
}
</style>
</head>
<body>
<header>
<div class="nav">
<div class="logo">Quick<span>Max</span></div>
<div class="menu">GHANA · CUSTOMER PORTAL</div>
</div>
</header>

<section class="hero">
<div class="hero-inner">
<div class="tag">WELCOME TO QUICKMAX</div>
<h1>Your everyday digital services, made easy.</h1>
<p>Buy mobile data and airtime through a simple, convenient experience.</p>
</div>
</section>

<main>
<div class="balance">
<small>QUICKMAX CUSTOMER</small>
<strong>Welcome! 👋</strong>
<div class="hint">Choose a service below to get started.</div>
</div>

<h2 class="section-title">What would you like to buy?</h2>
<div class="tabs">
<button class="tab active" id="dataTab" onclick="showService('data')">📶 Buy Data</button>
<button class="tab" id="airtimeTab" onclick="showService('airtime')">📱 Buy Airtime</button>
</div>

<div class="columns">
<section class="card">
<div class="network">
<div class="network-icon">M</div>
<div><strong>MTN Ghana</strong><small>Selected network</small></div>
</div>

<div id="dataForm">
<h3>Buy MTN Data</h3>
<p class="hint">Select a data package for the phone number you want to recharge.</p>
<label for="dataPhone">Recipient phone number</label>
<input id="dataPhone" type="tel" inputmode="numeric" placeholder="e.g. 0241234567" maxlength="13">
<label for="package">Choose data package</label>
<select id="package">
<option value="">Select a package</option>
<option value="500MB">500 MB</option>
<option value="1GB">1 GB</option>
<option value="2GB">2 GB</option>
<option value="3GB">3 GB</option>
<option value="5GB">5 GB</option>
<option value="10GB">10 GB</option>
</select>
</div>

<div id="airtimeForm" class="hidden">
<h3>Buy MTN Airtime</h3>
<p class="hint">Enter the phone number and airtime amount.</p>
<label for="airPhone">Recipient phone number</label>
<input id="airPhone" type="tel" inputmode="numeric" placeholder="e.g. 0241234567" maxlength="13">
<label for="amount">Airtime amount (GHS)</label>
<input id="amount" type="number" min="1" max="1000" placeholder="Enter amount">
</div>

<button class="primary" onclick="reviewOrder()">Review my order</button>
<div class="summary" id="summary"></div>
<div class="notice">🔒 Safe shopping matters. QuickMax will only accept real payments after secure payment and supplier connections are activated.</div>
</section>

<section>
<h2 class="section-title">Why QuickMax?</h2>
<div class="features">
<div class="feature"><span>⚡</span><b>Simple process</b></div>
<div class="feature"><span>📱</span><b>Mobile friendly</b></div>
<div class="feature"><span>🤝</span><b>Customer support</b></div>
</div>
<div class="card" style="margin-top:17px">
<h3>Need help?</h3>
<p class="hint">Our support team will help you with questions about services and orders.</p>
<p><strong>QuickMax Support</strong></p>
<p class="hint">Support contact details will be added before launch.</p>
</div>
</section>
</div>
</main>

<footer>© 2026 QuickMax. All rights reserved.</footer>

<script>
function showService(service){
  document.getElementById('dataForm').classList.toggle('hidden',service!=='data');
  document.getElementById('airtimeForm').classList.toggle('hidden',service!=='airtime');
  document.getElementById('dataTab').classList.toggle('active',service==='data');
  document.getElementById('airtimeTab').classList.toggle('active',service==='airtime');
  document.getElementById('summary').style.display='none';
}
function reviewOrder(){
  const dataMode=!document.getElementById('dataForm').classList.contains('hidden');
  const phone=document.getElementById(dataMode?'dataPhone':'airPhone').value.trim();
  const clean=phone.replace(/[\\s-]/g,'');
  const valid=/^(0[235][0-9]{8}|\\+233[235][0-9]{8}|233[235][0-9]{8})$/.test(clean);
  const summary=document.getElementById('summary');
  if(!valid){
    alert('Please enter a valid Ghana phone number.');
    return;
  }
  let product='';
  if(dataMode){
    product=document.getElementById('package').value;
    if(!product){alert('Please select a data package.');return;}
  }else{
    const amount=Number(document.getElementById('amount').value);
    if(!Number.isFinite(amount)||amount<1||amount>1000){
      alert('Please enter an airtime amount between GHS 1 and GHS 1,000.');
      return;
    }
    product='GHS '+amount.toFixed(2)+' airtime';
  }
  summary.style.display='block';
  summary.innerHTML='<strong>Order preview</strong><br>Service: MTN Ghana '+(dataMode?'Data':'Airtime')+'<br>Phone: '+clean+'<br>Product: '+product+'<br><br><strong>Price: Not yet configured</strong><br><span style="color:#65738a">This is a preview only. Ordering and payment are not active yet. No money has been taken.</span>';
  summary.scrollIntoView({behavior:'smooth',block:'nearest'});
}
</script>
</body>
</html>`;
    return new Response(html, {
      headers: { "content-type": "text/html;charset=UTF-8" }
    });
  }
};
