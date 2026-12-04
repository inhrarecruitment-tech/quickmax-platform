
export default {
  async fetch(request) {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>QuickMax | Smart Digital Services</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:Arial,sans-serif;background:#f4f7fc;color:#101d35}
header{background:#101d35;color:white;padding:20px}
nav{display:flex;justify-content:space-between;align-items:center;max-width:1000px;margin:auto}
.logo{font-size:25px;font-weight:800;color:white}
.logo span{color:#4d91ff}
.hero{background:#101d35;color:white;padding:45px 22px;text-align:center}
.hero h1{font-size:34px;margin:5px}
.hero p{color:#d6e2f7;line-height:1.6}
.btn{display:inline-block;background:#1769ff;color:white;padding:14px 24px;border-radius:9px;text-decoration:none;font-weight:bold;margin-top:15px}
main{max-width:950px;margin:30px auto;padding:0 18px}
h2{font-size:23px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
.item{background:white;padding:22px 15px;border-radius:14px;border:1px solid #e4eaf4}
.item .symbol{font-size:30px}
.item h3{margin:12px 0 5px}
.item p{color:#64748b;font-size:14px;line-height:1.5}
.panel{background:white;border-radius:14px;padding:22px;margin-top:25px}
footer{text-align:center;padding:25px;color:#64748b;font-size:13px}
@media(min-width:650px){.grid{grid-template-columns:repeat(4,1fr)}.hero h1{font-size:45px}}
</style>
</head>
<body>
<header>
<nav><div class="logo">Quick<span>Max</span></div><div>Ghana</div></nav>
</header>
<section class="hero">
<h1>Everyday Services, Made Easy.</h1>
<p>Buy mobile data and airtime with a simple, convenient experience.</p>
<a class="btn" href="#services">Explore Services</a>
</section>
<main id="services">
<h2>Our Services</h2>
<div class="grid">
<div class="item"><div class="symbol">📶</div><h3>Buy Data</h3><p>Choose a mobile data package that suits you.</p></div>
<div class="item"><div class="symbol">📱</div><h3>Buy Airtime</h3><p>Top up your mobile airtime conveniently.</p></div>
<div class="item"><div class="symbol">💼</div><h3>Become a Reseller</h3><p>Explore opportunities to sell our services.</p></div>
<div class="item"><div class="symbol">💬</div><h3>Help & Support</h3><p>Get assistance when you need it.</p></div>
</div>
<div class="panel">
<h2>Welcome to QuickMax</h2>
<p>Our goal is to make everyday digital services simple and accessible.</p>
<p><strong>Launching in Ghana first.</strong></p>
</div>
</main>
<footer>© 2026 QuickMax. All rights reserved.</footer>
</body>
</html>`;
    return new Response(html, {
      headers: { "content-type": "text/html;charset=UTF-8" }
    });
  }
};
