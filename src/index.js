export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const SUPABASE_URL = "https://grhmrrewetlfreidkxen.supabase.co";
    const SUPABASE_KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";

    const styles = `
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');
      :root{--navy:#08152e;--navy2:#101f40;--blue:#2563eb;--blue2:#4f8cff;--gold:#f5c76a;--ink:#17233c;--muted:#71809a;--line:#e8edf5;--bg:#f5f7fb;--white:#fff;--green:#0f9f6e;--shadow:0 18px 50px rgba(10,28,62,.10)}
      *{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font-family:'DM Sans',sans-serif}a{text-decoration:none;color:inherit}button,input,select{font:inherit}button{cursor:pointer}.wrap{width:min(1160px,92%);margin:auto}.topbar{height:76px;background:rgba(8,21,46,.97);color:white;display:flex;align-items:center;position:sticky;top:0;z-index:20;border-bottom:1px solid rgba(255,255,255,.08)}.nav{display:flex;align-items:center;justify-content:space-between;gap:22px}.brand{display:flex;align-items:center;gap:11px;font:800 21px Manrope,sans-serif;letter-spacing:-.7px}.brandmark{width:39px;height:39px;border-radius:13px;background:linear-gradient(145deg,#347cff,#1645b5);display:grid;place-items:center;color:white;font:900 25px Manrope;box-shadow:0 7px 20px #2563eb55}.brand span{color:var(--gold)}.navlinks{display:flex;gap:27px;align-items:center;color:#d4dced;font-size:13px;font-weight:600}.navlinks a:hover{color:white}.navactions{display:flex;align-items:center;gap:10px}.btn{border:0;border-radius:12px;padding:12px 18px;font-weight:800;font-size:13px;display:inline-flex;align-items:center;justify-content:center;gap:8px;transition:.2s}.btn:hover{transform:translateY(-2px);filter:brightness(1.05)}.btn-blue{background:linear-gradient(135deg,#347cff,#1c55d8);color:white;box-shadow:0 9px 20px #2563eb38}.btn-outline{border:1px solid #ffffff40;color:white;background:transparent}.btn-light{background:#edf3ff;color:#1d55c9}.btn-dark{background:var(--navy);color:white}.hero{background:radial-gradient(circle at 80% 15%,#214a91 0,transparent 32%),linear-gradient(120deg,#08152e,#10254b 65%,#12356c);color:white;padding:88px 0 78px;overflow:hidden;position:relative}.hero:after{content:'';position:absolute;width:420px;height:420px;border:1px solid #ffffff13;border-radius:50%;right:-100px;bottom:-260px;box-shadow:0 0 0 45px #ffffff08,0 0 0 90px #ffffff05}.hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:55px;align-items:center;position:relative;z-index:1}.eyebrow{display:inline-flex;gap:8px;align-items:center;padding:8px 12px;border:1px solid #ffffff25;background:#ffffff0d;border-radius:99px;color:#dce8ff;font-size:11px;font-weight:800;letter-spacing:1.1px;text-transform:uppercase}.eyebrow i{width:7px;height:7px;background:var(--gold);border-radius:50%;box-shadow:0 0 12px var(--gold)}h1,h2,h3,p{margin-top:0}h1{font:800 clamp(38px,5vw,61px)/1.08 Manrope,sans-serif;letter-spacing:-2.7px;margin:22px 0}.hero h1 em{font-style:normal;color:var(--gold)}.hero-copy{font-size:16px;line-height:1.8;color:#c6d3e9;max-width:550px}.hero-buttons{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px}.trustline{display:flex;gap:18px;flex-wrap:wrap;margin-top:30px;color:#c8d5e9;font-size:12px}.trustline span{display:flex;align-items:center;gap:7px}.check{color:#6ee7b7;font-weight:900}.mock{background:linear-gradient(145deg,#ffffff18,#ffffff08);border:1px solid #ffffff25;border-radius:25px;padding:17px;box-shadow:0 30px 80px #0005;transform:rotate(1deg)}.mock-inner{background:#f8faff;border-radius:17px;padding:20px;color:var(--ink)}.mock-head{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800}.avatar{width:34px;height:34px;border-radius:12px;background:#dce8ff;color:#1d55c9;display:grid;place-items:center;font-weight:900}.balance{margin-top:20px;background:linear-gradient(120deg,#10264d,#1e4c9b);border-radius:16px;padding:20px;color:white}.balance small{color:#c3d6f5}.balance strong{display:block;font:800 29px Manrope;margin:8px 0}.balance-foot{display:flex;justify-content:space-between;font-size:10px;color:#c8d8f3}.quickgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:14px}.quick{background:white;border:1px solid #edf0f6;border-radius:13px;padding:13px 5px;text-align:center;font-size:10px;font-weight:800}.quick b{display:grid;place-items:center;width:32px;height:32px;margin:0 auto 7px;border-radius:10px;background:#edf3ff;color:#2460d6;font-size:16px}.mock-row{display:flex;justify-content:space-between;align-items:center;padding:13px 2px;border-bottom:1px solid #edf0f5;font-size:11px}.mock-row:last-child{border:0}.section{padding:76px 0}.section-head{text-align:center;max-width:650px;margin:0 auto 38px}.kicker{font-size:11px;font-weight:900;letter-spacing:1.4px;text-transform:uppercase;color:#2864d7}.section-head h2{font:800 clamp(27px,3vw,38px) Manrope;letter-spacing:-1.3px;margin:12px 0}.section-head p{color:var(--muted);line-height:1.7}.service-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:17px}.service{background:white;border:1px solid var(--line);border-radius:19px;padding:24px;box-shadow:0 8px 28px #0d224008;transition:.25s}.service:hover{transform:translateY(-5px);box-shadow:var(--shadow)}.service-icon{width:47px;height:47px;border-radius:15px;background:#edf3ff;color:#245bd0;display:grid;place-items:center;font-size:21px;margin-bottom:18px}.service h3{font:800 17px Manrope;margin-bottom:8px}.service p{font-size:13px;color:var(--muted);line-height:1.65;margin:0}.network-band{background:#fff;border-block:1px solid var(--line);padding:28px 0}.network-row{display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap}.network-row strong{font:800 14px Manrope}.network-pill{padding:11px 18px;border-radius:12px;background:#f5f7fb;color:#34435f;font-weight:800;font-size:13px}.promo{background:linear-gradient(115deg,#0b1a37,#163a77);border-radius:24px;padding:42px;color:white;display:flex;align-items:center;justify-content:space-between;gap:25px}.promo h2{font:800 29px Manrope;margin:0 0 9px}.promo p{color:#c6d5ee;margin:0;line-height:1.6}.footer{background:#071329;color:#aebbd1;padding:45px 0 25px;font-size:12px}.footer-row{display:flex;justify-content:space-between;gap:25px;flex-wrap:wrap}.footer .brand{color:white}.footer small{display:block;margin-top:25px;color:#7586a4}
      .auth-shell{min-height:100vh;display:grid;grid-template-columns:1fr 1fr;background:white}.auth-side{background:radial-gradient(circle at 20% 15%,#244e91,transparent 35%),linear-gradient(145deg,#08152e,#102b58);color:white;padding:55px;display:flex;flex-direction:column;justify-content:space-between}.auth-side h2{font:800 38px/1.15 Manrope;max-width:430px;letter-spacing:-1.5px}.auth-side p{color:#c1d0e7;line-height:1.8;max-width:420px}.auth-main{display:grid;place-items:center;padding:35px 20px}.auth-card{width:min(420px,100%)}.auth-card h1{font:800 30px Manrope;letter-spacing:-1px;margin:0 0 8px;color:var(--ink)}.auth-card>p{color:var(--muted);font-size:13px;margin-bottom:25px}.field{margin:15px 0}.field label{display:block;font-size:12px;font-weight:800;margin-bottom:7px}.field input,.field select{width:100%;padding:14px 14px;border:1px solid #dfe5ef;border-radius:11px;outline:none;background:#fff;color:var(--ink)}.field input:focus,.field select:focus{border-color:#4c82ec;box-shadow:0 0 0 3px #2563eb17}.full{width:100%}.notice{font-size:12px;padding:12px 14px;border-radius:10px;background:#edf4ff;color:#234e9d;margin:14px 0;line-height:1.5}.error{background:#fff0f0;color:#b42318}.success{background:#eafaf2;color:#087443}.auth-links{display:flex;justify-content:space-between;gap:12px;margin-top:17px;font-size:12px;color:#315fc0;font-weight:700}.auth-bottom{text-align:center;color:var(--muted);font-size:12px;margin-top:20px}
      .dash-layout{min-height:100vh;display:grid;grid-template-columns:250px 1fr;background:#f5f7fb}.sidebar{background:#091832;color:#d8e3f5;padding:25px 17px;display:flex;flex-direction:column;min-height:100vh;position:sticky;top:0;height:100vh}.sidebar .brand{padding:0 10px 30px}.side-label{font-size:9px;letter-spacing:1.5px;color:#7285a5;font-weight:900;padding:15px 12px 8px}.side-link{display:flex;align-items:center;gap:12px;padding:12px;border-radius:11px;color:#aebed8;font-size:12px;font-weight:700;margin:2px 0}.side-link .ico{width:22px;text-align:center;font-size:15px}.side-link.active,.side-link:hover{background:linear-gradient(100deg,#245fd0,#1a438d);color:white;box-shadow:0 8px 20px #0002}.side-bottom{margin-top:auto;border-top:1px solid #ffffff18;padding-top:15px}.dash-main{min-width:0}.dash-top{height:75px;background:#fff;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 32px}.crumb{font-size:12px;color:var(--muted)}.dash-user{display:flex;align-items:center;gap:11px;font-size:12px;font-weight:800}.dash-content{padding:30px 32px 60px;max-width:1400px;margin:auto}.dash-title{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;margin-bottom:25px}.dash-title h1{font:800 27px Manrope;letter-spacing:-1px;margin:0 0 6px}.dash-title p{font-size:12px;color:var(--muted);margin:0}.stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:15px}.stat{background:#fff;border:1px solid var(--line);border-radius:16px;padding:19px;box-shadow:0 5px 20px #0b1b3506}.stat-top{display:flex;align-items:center;justify-content:space-between;color:var(--muted);font-size:11px;font-weight:700}.stat-icon{width:35px;height:35px;border-radius:11px;background:#edf3ff;color:#2864d7;display:grid;place-items:center;font-size:16px}.stat strong{display:block;font:800 25px Manrope;margin:13px 0 5px;color:#142342}.stat small{color:#8793a8;font-size:10px}.dash-grid{display:grid;grid-template-columns:1.4fr 1fr;gap:16px;margin-top:17px}.panel{background:white;border:1px solid var(--line);border-radius:16px;padding:21px;min-width:0}.panel-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:17px}.panel h3{font:800 14px Manrope;margin:0}.panel-sub{font-size:10px;color:var(--muted)}.chart{height:190px;display:flex;align-items:end;gap:12px;padding:12px 5px 0;border-bottom:1px solid var(--line);background:repeating-linear-gradient(to bottom,transparent 0,transparent 46px,#eef1f6 47px)}.bar-wrap{height:100%;flex:1;display:flex;flex-direction:column;justify-content:end;align-items:center;gap:8px}.bar{width:min(28px,70%);background:linear-gradient(180deg,#5591ff,#2257c6);border-radius:7px 7px 2px 2px;min-height:5px}.bar-label{font-size:9px;color:#8793a8}.activity{display:flex;align-items:center;gap:11px;padding:12px 0;border-bottom:1px solid #eff2f7}.activity:last-child{border:0}.activity-icon{width:34px;height:34px;border-radius:11px;background:#edf3ff;color:#2864d7;display:grid;place-items:center}.activity-text{flex:1;min-width:0}.activity-text b{display:block;font-size:11px}.activity-text small{font-size:9px;color:var(--muted)}.amount{font-size:11px;font-weight:900}.tag{display:inline-block;border-radius:99px;padding:5px 8px;font-size:9px;font-weight:900;background:#eafaf2;color:#0c8a5a}.tag.pending{background:#fff5df;color:#a36b09}.empty{padding:24px;text-align:center;color:var(--muted);font-size:12px}.quick-actions{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.action{border:1px solid var(--line);background:#fff;border-radius:13px;padding:14px;text-align:left;color:var(--ink)}.action b{display:block;font-size:11px;margin:7px 0 3px}.action small{font-size:9px;color:var(--muted)}.action span{font-size:18px;color:#2864d7}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;white-space:nowrap}th,td{text-align:left;padding:12px 10px;border-bottom:1px solid #eff2f7;font-size:10px}th{color:#8190a7;font-weight:800}td{color:#34435f}.mobile-nav{display:none}.loading{color:var(--muted);font-size:12px;padding:18px}.hide{display:none!important}

      /* Premium customer purchase cards */
      .customer-buy-grid{display:none;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin:0 0 25px}
      .customer-buy-card{position:relative;display:flex;align-items:stretch;min-height:190px;overflow:hidden;border:1px solid #dce6f7;border-radius:22px;background:linear-gradient(135deg,#071a3b 0%,#1248a5 58%,#2877ed 100%);box-shadow:0 16px 34px rgba(15,48,105,.16);color:#fff;transition:transform .22s,box-shadow .22s}
      .customer-buy-card:hover{transform:translateY(-4px);box-shadow:0 22px 42px rgba(15,48,105,.22)}
      .customer-buy-card:before{content:'';position:absolute;width:220px;height:220px;border:1px solid #ffffff24;border-radius:50%;right:-65px;top:-95px;box-shadow:0 0 0 24px #ffffff0a,0 0 0 48px #ffffff08}
      .customer-buy-card:after{content:'';position:absolute;width:150px;height:150px;border-radius:50%;background:#49a0ff22;filter:blur(5px);right:22px;bottom:-95px}
      .customer-buy-art{width:42%;min-width:112px;display:grid;place-items:center;position:relative;z-index:1;padding:18px 5px 18px 18px}
      .customer-buy-art svg{width:min(100%,132px);height:auto;filter:drop-shadow(0 12px 16px #00143d66)}
      .customer-buy-copy{position:relative;z-index:1;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:23px 22px 23px 8px;flex:1;min-width:0}
      .customer-buy-kicker{font-size:9px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#d9e8ff;margin-bottom:8px}
      .customer-buy-copy strong{font:800 clamp(19px,2.3vw,25px) Manrope;letter-spacing:-.7px;line-height:1.15}
      .customer-buy-copy small{font-size:11px;line-height:1.5;color:#e1ebff;margin-top:7px}
      .customer-buy-cta{display:inline-flex;align-items:center;gap:8px;margin-top:15px;background:#fff;color:#123d91;border-radius:99px;padding:9px 13px;font-size:10px;font-weight:900;box-shadow:0 6px 15px #001b4a38}
      .customer-buy-card.data-card{background:linear-gradient(135deg,#081a3b 0%,#173d86 55%,#2365cb 100%)}
      .customer-buy-price{color:#ffd77e;font-weight:900}
      @media(max-width:650px){.customer-buy-grid{grid-template-columns:1fr;gap:13px;margin-bottom:20px}.customer-buy-card{min-height:150px;border-radius:19px}.customer-buy-art{width:35%;min-width:105px;padding:14px 4px 14px 14px}.customer-buy-art svg{max-width:112px}.customer-buy-copy{padding:18px 15px 18px 4px}.customer-buy-copy strong{font-size:21px}.customer-buy-copy small{font-size:10px}.customer-buy-cta{margin-top:11px;padding:8px 11px}}
      @media(max-width:850px){.navlinks{display:none}.hero-grid{grid-template-columns:1fr;gap:35px}.hero{padding:65px 0}.mock{max-width:520px;margin:auto;width:100%}.service-grid{grid-template-columns:repeat(2,1fr)}.stat-grid{grid-template-columns:repeat(2,1fr)}.dash-layout{grid-template-columns:1fr}.sidebar{display:none}.dash-top{padding:0 18px}.dash-content{padding:23px 18px 90px}.mobile-nav{display:flex;position:fixed;z-index:30;bottom:0;left:0;right:0;background:white;border-top:1px solid var(--line);justify-content:space-around;padding:9px 5px calc(9px + env(safe-area-inset-bottom));box-shadow:0 -7px 25px #0b1b350c}.mobile-nav a{font-size:9px;color:#74829a;text-align:center;font-weight:800}.mobile-nav a span{display:block;font-size:17px;margin-bottom:3px}.mobile-nav a.active{color:#245fd0}.auth-shell{grid-template-columns:1fr}.auth-side{display:none}}
      @media(max-width:560px){.navactions .btn-outline{display:none}.hero h1{letter-spacing:-1.7px}.hero-copy{font-size:14px}.service-grid{grid-template-columns:1fr}.section{padding:55px 0}.promo{padding:27px;display:block}.promo .btn{margin-top:20px}.network-row{justify-content:center}.network-row strong{width:100%;text-align:center}.dash-grid{grid-template-columns:1fr}.dash-title{display:block}.dash-title .btn{margin-top:14px}.quick-actions{grid-template-columns:repeat(3,1fr)}.stat{padding:14px}.stat strong{font-size:21px}.dash-top{height:65px}.dash-content{padding:20px 13px 90px}.panel{padding:16px}}
      /* QuickMax install experience */
      .qm-install{position:fixed;right:18px;bottom:22px;z-index:1000;border:1px solid #f5d58b;border-radius:50px;padding:13px 19px;background:linear-gradient(135deg,#ffe6a3,#c99b43);color:#101b30;font-weight:900;font-size:13px;box-shadow:0 8px 28px #0006;cursor:pointer}
      .qm-install-help{position:fixed;right:16px;bottom:82px;z-index:1001;width:min(330px,calc(100% - 32px));padding:20px;border:1px solid #d2ad62;border-radius:17px;background:#0b1a35;color:#fff;box-shadow:0 15px 45px #0008;font-size:13px;line-height:1.7}
      .qm-install-help strong{color:#f5d58b}.qm-install-help button{float:right;border:0;background:transparent;color:white;font-size:20px;cursor:pointer}.qm-install-help[hidden]{display:none}
      .brandmark{background:linear-gradient(145deg,#ffe6a3,#b9822d)!important;color:#17233c!important;box-shadow:0 7px 22px #d9aa4c55!important}
      .brandmark svg{width:29px;height:29px;display:block}
      @media(max-width:650px){.qm-install{right:13px;bottom:83px;padding:12px 16px}}
    `;

    const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe7a3"/><stop offset="1" stop-color="#b9822d"/></linearGradient></defs><rect width="512" height="512" rx="112" fill="#071329"/><rect x="28" y="28" width="456" height="456" rx="94" fill="none" stroke="url(#g)" stroke-width="9"/><path d="M104 326V184h43l51 73 51-73h43v142h-47v-72l-47 64-47-64v72z" fill="url(#g)"/><path d="M294 326V184h48v98h70v44z" fill="url(#g)"/></svg>`;    const authScript = `
      const SB_URL=${JSON.stringify(SUPABASE_URL)}, SB_KEY=${JSON.stringify(SUPABASE_KEY)};
      let sb=null, currentUser=null, currentProfile=null;
      const $=s=>document.querySelector(s);
      function message(text,type='notice'){let n=$('#message');if(n){n.className='notice '+type;n.textContent=text;n.classList.remove('hide')}}
      function safe(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
      async function init(){if(!window.supabase)return;sb=window.supabase.createClient(SB_URL,SB_KEY);const {data}=await sb.auth.getSession();currentUser=data.session?.user||null;if(currentUser){const p=await sb.from('profiles').select('*').eq('id',currentUser.id).maybeSingle();currentProfile=p.data||{};}updateHeader();if(document.body.dataset.page==='dashboard')loadDashboard();}
      function updateHeader(){const area=$('#account-area');if(!area)return;if(currentUser){area.innerHTML='<a class="btn btn-outline" href="/dashboard">My dashboard</a><button class="btn btn-blue" id="logout-btn">Sign out</button>';$('#logout-btn')?.addEventListener('click',logout)}else{area.innerHTML='<a class="btn btn-outline" href="/login">Log in</a><a class="btn btn-blue" href="/register">Create account</a>'}}
      async function logout(){if(sb)await sb.auth.signOut();location.href='/'}
      async function submitAuth(kind){const email=$('#email')?.value.trim(),password=$('#password')?.value, name=$('#full_name')?.value.trim(), role=$('#role')?.value||'customer';if(!email||!password){message('Please enter your email and password.','error');return}if(kind==='register'&&(!name||password.length<8)){message('Enter your full name and use a password with at least 8 characters.','error');return}const btn=$('#submit-btn');if(btn){btn.disabled=true;btn.textContent='Please wait…'}try{if(kind==='register'){const {data,error}=await sb.auth.signUp({email,password,options:{data:{full_name:name,requested_role:'customer'}}});if(error)throw error;if(data.session){location.href='/dashboard'}else message('Registration received. Check your email to confirm your account.','success')}else{const {error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;location.href='/dashboard'}}catch(e){message(e.message||'Something went wrong. Please try again.','error')}finally{if(btn){btn.disabled=false;btn.textContent=kind==='register'?'Create my account':'Log in'}}}
      async function sendReset(){const email=$('#email')?.value.trim();if(!email){message('Enter your email address first.','error');return}const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/reset-password'});message(error?error.message:'If an account exists for that email, a password reset link has been sent.','success')}
      async function updatePassword(){const password=$('#new-password')?.value;if(!password||password.length<8){message('Choose a password with at least 8 characters.','error');return}const {error}=await sb.auth.updateUser({password});message(error?error.message:'Your password has been updated. You can now log in.','success')}
      function roleOf(){const role=String(currentProfile?.role||currentProfile?.account_type||currentUser?.user_metadata?.requested_role||'customer').toLowerCase();return role.includes('admin')?'admin':'customer'}
      const money=v=>new Intl.NumberFormat('en-GH',{style:'currency',currency:'GHS',maximumFractionDigits:2}).format(Number(v)||0);
      async function countRows(table,filterColumn='user_id'){try{let q=sb.from(table).select('*',{count:'exact',head:true});if(filterColumn)q=q.eq(filterColumn,currentUser.id);const r=await q;return r.count??0}catch(e){return 0}}
      async function loadDashboard(){if(!currentUser){location.href='/login?next=/dashboard';return}const role=roleOf();const target=role==='admin'?'/admin':role==='reseller'?'/reseller':'/customer';if(location.pathname==='/dashboard'){location.replace(target);return}const name=currentProfile?.full_name||currentUser.user_metadata?.full_name||currentUser.email?.split('@')[0]||'Member';$('#welcome-name').textContent=safe(name);$('#role-label').textContent=role[0].toUpperCase()+role.slice(1)+' account';const title=role==='admin'?'Platform overview':role==='reseller'?'Reseller overview':'Your account overview';$('#dash-heading').textContent=title;$('#dash-subtitle').textContent='Here is what is happening with your QuickMax account.';const nav=$('#side-nav');const links=role==='admin'?[['▦','Overview','/admin'],['♙','Customers','/admin#customers'],['▤','Orders','/admin#orders'],['₵','Payments','/admin#payments'],['⚙','Products','/admin#products']]:role==='reseller'?[['▦','Overview','/reseller'],['↗','My sales','/reseller#sales'],['₵','Commissions','/reseller#commissions'],['♧','Referrals','/reseller#referrals'],['◉','My wallet','/reseller#wallet']]:[['▦','Overview','/customer'],['＋','Buy Airtime','/#services'],['▥','Buy Data','/#services'],['▤','My Orders','/customer#orders'],['₵','Payment History','/customer#payments'],['?','Help & Support','/customer#help']];nav.innerHTML=links.map((l,i)=>'<a class="side-link '+(i===0?'active':'')+'" href="'+l[2]+'"><span class="ico">'+l[0]+'</span>'+l[1]+'</a>').join('');const mobile=$('#mobile-nav');mobile.innerHTML=links.slice(0,4).map((l,i)=>'<a class="'+(i===0?'active':'')+'" href="'+l[2]+'"><span>'+l[0]+'</span>'+l[1]+'</a>').join('');
        const [orders,payments,commissions,apps]=await Promise.all([countRows('orders'),countRows('payments'),countRows('commissions','reseller_id'),countRows('reseller_applications')]);let stats=role==='admin'?[['Orders',orders,'▤','Database count'],['Payments',payments,'₵','Payment records'],]:role==='reseller'?[['My orders',orders,'▤','Your order records'],['Commissions',commissions,'₵','Your commission records'],['Applications',apps,'♧','Application records'],['Reseller tier',safe(currentProfile?.tier||'Starter'),'◆','Current level']]:[['My orders',orders,'▤','Your purchases'],['Payments',payments,'₵','Direct MoMo payments'],['Account status',safe(currentProfile?.status||'Active'),'✓','Profile status']];$('#stats').innerHTML=stats.map(s=>'<div class="stat"><div class="stat-top"><span>'+s[0]+'</span><span class="stat-icon">'+s[2]+'</span></div><strong>'+s[1]+'</strong><small>'+s[3]+'</small></div>').join('');$('#primary-actions').innerHTML=(role==='admin'?[['▤','Review orders','Monitor service orders'],['₵','Review payments','Monitor payment records'],['⚙','Manage products','Update service catalogue']]:role==='reseller'?[['＋','Make a sale','Explore available services'],['↗','Track performance','View sales and targets'],['₵','View commissions','Review earnings']]:[['↗','Buy Airtime','Pay directly with Ghana Mobile Money'],['▥','Buy Data','Choose a network and data bundle'],['▤','My Orders','Track your purchases'],['₵','Payment History','View your MoMo payments'],['?','Help & Support','Get help with an order']]).map((a,i)=>'<a class="action" href="'+(role==='admin'?['/admin#orders','/admin#payments','/admin#products'][i]:role==='reseller'?['/#services','/reseller#sales','/reseller#commissions'][i]:['/#services','/#services','/customer#orders','/customer#payments','/customer#help'][i])+'"><span>'+a[0]+'</span><b>'+a[1]+'</b><small>'+a[2]+'</small></a>').join('');$('#recent-list').innerHTML=role==='customer'?'<div class="empty">Your recent orders and direct MoMo payment updates will appear here.</div>':'<div class="empty">Your latest activity will appear here when transactions and orders are available.</div>';$('#chart-area').innerHTML=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i)=>'<div class="bar-wrap"><div class="bar" style="height:'+([35,55,42,78,60,90,68][i])+'%"></div><span class="bar-label">'+d+'</span></div>').join('');if(role==='customer'){const chart=$('#chart-area')?.closest('.panel');if(chart)chart.style.display='none';const workspace=document.querySelector('.dash-content > .panel:last-of-type');if(workspace)workspace.style.display='none';const buyGrid=$('#customer-buy-grid');if(buyGrid)buyGrid.style.display='grid';const quickPanel=$('#primary-actions')?.closest('.panel');if(quickPanel)quickPanel.style.display='none';$('#dash-subtitle').textContent='Buy airtime or data for any Ghana number, then pay directly with Mobile Money.';$('#dash-heading').textContent='What would you like to buy?';}$('#dash-loading')?.classList.add('hide');}
      async function applyReseller(){if(!currentUser){location.href='/login?next=/reseller-apply';return}const business=$('#business-name')?.value.trim(),phone=$('#phone')?.value.trim();if(!phone){message('Please enter your contact phone number.','error');return}const {error}=await sb.from('reseller_applications').insert({user_id:currentUser.id,business_name:business||null,phone,status:'pending'});if(error){message('Application could not be submitted: '+error.message,'error');return}message('Your reseller application has been submitted for review.','success')}
      window.addEventListener('DOMContentLoaded',()=>{init().then(()=>{const page=document.body.dataset.page;if(page==='login'||page==='register')$('#submit-btn')?.addEventListener('click',()=>submitAuth(page));if(page==='forgot')$('#reset-btn')?.addEventListener('click',sendReset);if(page==='reset')$('#update-btn')?.addEventListener('click',updatePassword);if(page==='apply')$('#apply-btn')?.addEventListener('click',applyReseller)})});
    `;

    function page(title, body, pageType = "") {
      return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#071329"><meta name="description" content="QuickMax — airtime, data and direct Ghana Mobile Money payments."><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="QuickMax"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><title>${title} | QuickMax</title><style>${styles}</style><script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script></head><body data-page="${pageType}">${body}<button class="qm-install" id="qm-install" type="button">＋ Install QuickMax</button><aside class="qm-install-help" id="qm-install-help" hidden><button type="button" id="qm-install-close" aria-label="Close">×</button><strong>Install QuickMax on iPhone</strong><p>1. Open this page in Safari.<br>2. Tap the Share icon.<br>3. Choose “Add to Home Screen”.<br>4. Tap “Add”.</p></aside><script>${authScript}</script><script>(function(){let promptEvent=null;const b=document.getElementById('qm-install'),help=document.getElementById('qm-install-help'),close=document.getElementById('qm-install-close');if(!b)return;const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;if(standalone){b.hidden=true;return;}if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));}window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;b.hidden=false;});b.addEventListener('click',async()=>{if(promptEvent){promptEvent.prompt();try{await promptEvent.userChoice;}catch(e){}promptEvent=null;}else if(ios){help.hidden=false;}else{help.hidden=false;help.innerHTML='<button type="button" id="qm-install-close" aria-label="Close">×</button><strong>Install QuickMax</strong><p>Open your browser menu and choose “Install app” or “Add to Home screen”.</p>';help.querySelector('button').addEventListener('click',()=>help.hidden=true);}});close?.addEventListener('click',()=>help.hidden=true);window.addEventListener('appinstalled',()=>{b.hidden=true;help.hidden=true;});if(ios)b.textContent='＋ Add QuickMax';})();</script></body></html>`;
    }
    const brand = `<a class="brand" href="/"><span class="brandmark"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M7 48V16h10l15 20 15-20h10v32H46V31L32 49 18 31v17z" fill="currentColor"/><path d="M39 48V16h10v24h9v8z" fill="currentColor"/></svg></span>Quick<span>Max</span></a>`;
    const header = `<header class="topbar"><div class="wrap nav">${brand}<nav class="navlinks"><a href="/#services">Services</a><a href="/#networks">Networks</a><a href="/register">Explore QuickMax</a><a href="/#about">About</a></nav><div class="navactions" id="account-area"><a class="btn btn-outline" href="/login">Log in</a><a class="btn btn-blue" href="/register">Get started</a></div></div></header>`;

    if (path === "/icon.svg") return new Response(icon, { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" } });    if (path === "/apple-touch-icon.png") return new Response(Uint8Array.from(atob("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"), c => c.charCodeAt(0)), { headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" } });
    if (path === "/manifest.webmanifest") return new Response(JSON.stringify({ id: "/", name: "QuickMax", short_name: "QuickMax", description: "Airtime, data and direct Ghana Mobile Money payments.", start_url: "/", scope: "/", display: "standalone", orientation: "portrait", background_color: "#071329", theme_color: "#071329", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }, { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" }] }), { headers: { "content-type": "application/manifest+json", "cache-control": "public, max-age=3600" } });
    if (path === "/sw.js") return new Response(`self.addEventListener('install',event=>{self.skipWaiting();});self.addEventListener('activate',event=>{event.waitUntil(self.clients.claim());});`, { headers: { "content-type": "application/javascript", "cache-control": "no-cache" } });

    if (path === "/") {
      const body = `${header}<main><section class="hero"><div class="wrap hero-grid"><div><div class="eyebrow"><i></i> Your digital world, made simpler</div><h1>One smart place for <em>everyday</em> digital services.</h1><p class="hero-copy">Welcome to QuickMax. Buy airtime and data for any Ghana number, pay directly with Mobile Money and follow your orders from one secure account.</p><div class="hero-buttons"><a class="btn btn-blue" href="/register">Create your free account&nbsp; →</a><a class="btn btn-outline" href="/register">Explore QuickMax</a></div><div class="trustline"><span><b class="check">✓</b> Simple account management</span><span><b class="check">✓</b> Clear transaction history</span><span><b class="check">✓</b> Built for mobile</span></div></div><div class="mock"><div class="mock-inner"><div class="mock-head"><span>QUICKMAX OVERVIEW</span><span class="avatar">Q</span></div><div class="balance"><small>Simple, secure checkout</small><strong>Pay per order</strong><div class="balance-foot"><span>Ghana Mobile Money</span><span>MTN · Telecel · AT</span></div></div><div class="quickgrid"><div class="quick"><b>↗</b>Airtime</div><div class="quick"><b>▥</b>Data</div><div class="quick"><b>▤</b>Orders</div><div class="quick"><b>＋</b>More</div></div><div style="font:800 12px Manrope;margin-top:20px">Recent activity</div><div class="mock-row"><span>◉ &nbsp;Account created</span><b>Ready</b></div><div class="mock-row"><span>▤ &nbsp;Transactions</span><span style="color:#8793a8">View history</span></div></div></div></div></section><section class="section" id="services"><div class="wrap"><div class="section-head"><div class="kicker">QuickMax services</div><h2>Everything you need, in one place</h2><p>A clean, convenient platform designed to make everyday digital services easier to access and manage.</p></div><div class="service-grid"><article class="service"><div class="service-icon">▥</div><h3>Airtime & data</h3><p>Access mobile top-up services through a simple, organised experience.</p></article><article class="service"><div class="service-icon">₵</div><h3>Direct MoMo payments</h3><p>Pay securely for each order using Ghana Mobile Money. No customer wallet or deposits.</p></article><article class="service"><div class="service-icon">▤</div><h3>Order tracking</h3><p>Review your orders and follow their progress from your account.</p></article><article class="service"><div class="service-icon">↗</div><h3>Customer services</h3><p>Apply to become a reseller and monitor your business performance.</p></article><article class="service"><div class="service-icon">₵</div><h3>Payment history</h3><p>Find your payment records and keep your transactions organised.</p></article><article class="service"><div class="service-icon">♧</div><h3>Account support</h3><p>Manage your profile and find the information you need.</p></article></div></div></section><section class="network-band" id="networks"><div class="wrap network-row"><strong>Designed for Ghana's mobile networks</strong><span class="network-pill">MTN Ghana</span><span class="network-pill">Telecel Ghana</span><span class="network-pill">AT Ghana</span></div></section><section class="section" id="about"><div class="wrap"><div class="promo"><div><h2>Build more with QuickMax.</h2><p>Buy airtime or data for any Ghana number and pay directly with Ghana Mobile Money.</p></div><a class="btn btn-blue" href="/register">Explore QuickMax services&nbsp; →</a></div></div></section></main><footer class="footer"><div class="wrap"><div class="footer-row"><div>${brand}<p style="max-width:300px;line-height:1.7">A smarter way to buy airtime and data in Ghana.</p></div><div><b style="color:white">Explore</b><p style="margin-top:13px;line-height:2.1"><a href="/#services">Services</a><br><a href="/register">Create account</a><br><a href="/login">Sign in</a></p></div><div><b style="color:white">Account</b><p style="margin-top:13px;line-height:2.1"><a href="/register">Create account</a></p></div></div><small>© ${new Date().getFullYear()} QuickMax. All rights reserved.</small></div></footer>`;
      return new Response(page("Smarter digital services", body), { headers: { "content-type": "text/html;charset=UTF-8" } });
    }

    if (path === "/register" || path === "/login") {
      const isReg = path === "/register";
      const body = `<div class="auth-shell"><aside class="auth-side">${brand}<div><h2>${isReg ? "Your next step starts here." : "Welcome back to QuickMax."}</h2><p>${isReg ? "Create your customer account to access QuickMax services." : "Sign in to manage your account and explore QuickMax services."}</p></div><small style="color:#91a4c4">QuickMax customer access</small></aside><main class="auth-main"><div class="auth-card"><h1>${isReg ? "Create your account" : "Welcome back"}</h1><p>${isReg ? "Enter your details to get started." : "Sign in using your registered email and password."}</p><div id="message" class="notice hide"></div>${isReg ? `<div class="field"><label>Full name</label><input id="full_name" autocomplete="name" placeholder="Your full name"></div>` : ""}<div class="field"><label>Email address</label><input id="email" type="email" autocomplete="email" placeholder="you@example.com"></div><div class="field"><label>Password</label><input id="password" type="password" autocomplete="${isReg ? "new-password" : "current-password"}" placeholder="${isReg ? "At least 8 characters" : "Your password"}"></div><button class="btn btn-blue full" id="submit-btn">${isReg ? "Create my account" : "Log in"}</button><div class="auth-links"><a href="/">← Back home</a>${isReg ? `<a href="/login">Already registered? Sign in</a>` : `<a href="/forgot-password">Forgot password?</a>`}</div><div class="auth-bottom">By continuing, you agree to use QuickMax responsibly.</div></div></main></div>`;
      return new Response(page(isReg ? "Create account" : "Sign in", body, isReg ? "register" : "login"), { headers: { "content-type": "text/html;charset=UTF-8" } });
    }

    if (path === "/forgot-password" || path === "/reset-password") {
      const isReset = path === "/reset-password";
      const body = `<div class="auth-shell"><aside class="auth-side">${brand}<div><h2>${isReset ? "Choose a new password." : "Let's get you back in."}</h2><p>${isReset ? "Set a new password for your QuickMax account." : "Enter the email address linked to your account. We will send a password reset link if an account exists."}</p></div><small style="color:#91a4c4">QuickMax account security</small></aside><main class="auth-main"><div class="auth-card"><h1>${isReset ? "Reset password" : "Forgot password?"}</h1><p>${isReset ? "Choose a strong password you have not used before." : "We'll help you recover access."}</p><div id="message" class="notice hide"></div>${isReset ? `<div class="field"><label>New password</label><input id="new-password" type="password" placeholder="At least 8 characters"></div><button class="btn btn-blue full" id="update-btn">Update password</button>` : `<div class="field"><label>Email address</label><input id="email" type="email" placeholder="you@example.com"></div><button class="btn btn-blue full" id="reset-btn">Send reset link</button>`}<div class="auth-links"><a href="/login">← Back to sign in</a></div></div></main></div>`;
      return new Response(page(isReset ? "Reset password" : "Forgot password", body, isReset ? "reset" : "forgot"), { headers: { "content-type": "text/html;charset=UTF-8" } });
    }

    if (["/dashboard", "/customer", "/reseller", "/admin"].includes(path)) {
      const role = path === "/admin" ? "admin" : "customer";
      const body = `<div class="dash-layout"><aside class="sidebar">${brand}<div class="side-label">WORKSPACE</div><nav id="side-nav"><a class="side-link active" href="/dashboard"><span class="ico">▦</span>Overview</a></nav><div class="side-bottom"><a class="side-link" href="/"><span class="ico">⌂</span>Visit homepage</a><a class="side-link" href="#" onclick="event.preventDefault();document.querySelector('#logout-hidden').click()"><span class="ico">⇥</span>Sign out</a></div></aside><main class="dash-main"><header class="dash-top"><div><div class="crumb">QUICKMAX / <b id="role-label">ACCOUNT</b></div></div><div class="dash-user"><span class="avatar">Q</span><span id="welcome-name">Welcome</span></div></header><div class="dash-content"><section class="customer-buy-grid" id="customer-buy-grid" aria-label="Quick purchase services"><a class="customer-buy-card" href="/buy-airtime"><div class="customer-buy-art"><svg viewBox="0 0 160 150" role="img" aria-label="Airtime smartphone logo"><defs><linearGradient id="phoneBlue" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#72c5ff"/><stop offset="1" stop-color="#1b55dc"/></linearGradient><linearGradient id="goldCoin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe8a6"/><stop offset="1" stop-color="#e8a82e"/></linearGradient></defs><path d="M18 112 Q76 18 145 70" fill="none" stroke="#f7c969" stroke-width="4" stroke-linecap="round"/><rect x="39" y="12" width="66" height="124" rx="15" transform="rotate(-9 39 12)" fill="#07142e" stroke="#d8e8ff" stroke-width="3"/><rect x="46" y="20" width="52" height="106" rx="9" transform="rotate(-9 46 20)" fill="url(#phoneBlue)"/><path d="M66 67c-7-10 5-21 14-13l7 7-7 9c6 8 12 12 20 14l8-8 7 7c8 9-3 21-13 15-18-9-29-19-36-31z" fill="#fff" transform="rotate(-9 88 80)"/><circle cx="122" cy="112" r="25" fill="url(#goldCoin)" stroke="#fff0c7" stroke-width="3"/><path d="M122 98v28m-8-20c0-8 16-8 16 0s-16 5-16 13 16 8 16 0" fill="none" stroke="#173b7e" stroke-width="3" stroke-linecap="round"/></svg></div><div class="customer-buy-copy"><span class="customer-buy-kicker">Instant top-up</span><strong>Buy Airtime</strong><small>Send airtime to any Ghana number.</small><span class="customer-buy-cta">Buy airtime <b>→</b></span></div></a><a class="customer-buy-card data-card" href="/buy-data"><div class="customer-buy-art"><svg viewBox="0 0 160 150" role="img" aria-label="Data Wi-Fi globe logo"><defs><linearGradient id="globeBlue" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#65d5ff"/><stop offset="1" stop-color="#1760df"/></linearGradient><linearGradient id="dataGold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe7a0"/><stop offset="1" stop-color="#e6a52c"/></linearGradient></defs><circle cx="78" cy="75" r="54" fill="url(#globeBlue)" stroke="#a8ddff" stroke-width="2"/><path d="M31 70h94M78 21c-18 17-23 37-23 54s5 38 23 54m0-108c18 17 23 37 23 54s-5 38-23 54M39 43c24 13 54 13 78 0M39 107c24-13 54-13 78 0" fill="none" stroke="#d7f2ff" stroke-width="2" opacity=".7"/><path d="M45 65c19-18 47-18 66 0M56 78c13-12 31-12 44 0M69 91c6-5 12-5 18 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="78" cy="103" r="5" fill="#fff"/><rect x="92" y="100" width="60" height="35" rx="10" transform="rotate(-8 92 100)" fill="url(#dataGold)" stroke="#fff0c7" stroke-width="2"/><text x="122" y="123" text-anchor="middle" font-size="15" font-weight="900" fill="#173b7e">1GB</text></svg></div><div class="customer-buy-copy"><span class="customer-buy-kicker">Fast data bundles</span><strong>Buy Data</strong><small>Choose a bundle for any Ghana number.</small><span class="customer-buy-cta">Choose your bundle <b>→</b></span></div></a></section><div class="dash-title"><div><h1 id="dash-heading">Your overview</h1><p id="dash-subtitle">Your account at a glance.</p></div><a class="btn btn-blue" href="/#services">Explore services&nbsp; →</a></div><div id="dash-loading" class="loading">Loading your secure account overview…</div><section class="stat-grid" id="stats"></section><section class="panel" style="margin-top:17px"><div class="panel-head"><h3>Quick actions</h3><span class="panel-sub">Shortcuts for your account</span></div><div class="quick-actions" id="primary-actions"></div></section><div class="dash-grid"><section class="panel"><div class="panel-head"><h3>Activity overview</h3><span class="panel-sub">Illustrative weekly view</span></div><div class="chart" id="chart-area"></div><p class="panel-sub" style="margin:13px 0 0">Your chart will reflect verified platform records as analytics are connected.</p></section><section class="panel"><div class="panel-head"><h3>Recent activity</h3><span class="panel-sub">Latest updates</span></div><div id="recent-list"><div class="empty">Loading activity…</div></div></section></div><section class="panel" style="margin-top:17px"><div class="panel-head"><h3>Account workspace</h3><span class="panel-sub">QuickMax tools</span></div><div class="table-wrap"><table><thead><tr><th>AREA</th><th>ACCESS</th><th>STATUS</th></tr></thead><tbody><tr><td>Profile and account</td><td>Personal</td><td><span class="tag">Available</span></td></tr><tr><td>Orders and payments</td><td>Based on account permissions</td><td><span class="tag">Connected view</span></td></tr><tr><td>Advanced transactions</td><td>Requires configured database policies</td><td><span class="tag pending">Setup required</span></td></tr></tbody></table></div></section></div><button id="logout-hidden" class="hide" onclick="logout()"></button></main></div><nav class="mobile-nav" id="mobile-nav"><a class="active" href="/dashboard"><span>▦</span>Home</a><a href="/#services"><span>＋</span>Services</a><a href="/"><span>⌂</span>Website</a></nav>`;
      return new Response(page(role + " dashboard", body, "dashboard"), { headers: { "content-type": "text/html;charset=UTF-8" } });
    }

    if (false && path === "/reseller-apply") {
      const body = `${header}<section class="section"><div class="wrap" style="max-width:650px"><div class="section-head"><div class="kicker">QuickMax QuickMax services</div><h2>Grow with QuickMax</h2><p>Submit your interest in becoming a reseller. Your application will be reviewed by the platform team.</p></div><div class="panel"><div id="message" class="notice hide"></div><div class="field"><label>Business or display name (optional)</label><input id="business-name" placeholder="Your business name"></div><div class="field"><label>Contact phone number</label><input id="phone" type="tel" placeholder="Your active phone number"></div><button class="btn btn-blue full" id="apply-btn">Submit reseller application</button><p class="panel-sub" style="margin:14px 0 0">You must be signed in. Do not submit payment or banking passwords in this form.</p></div></div></section>`;
      return new Response(page("Reseller application", body, "apply"), { headers: { "content-type": "text/html;charset=UTF-8" } });
    }

    return new Response(page("Page not found", `${header}<section class="section"><div class="wrap" style="text-align:center"><h1 style="font:800 38px Manrope">Page not found</h1><p style="color:var(--muted)">The page you requested could not be found.</p><a class="btn btn-blue" href="/">Return to QuickMax</a></div></section>`), { status: 404, headers: { "content-type": "text/html;charset=UTF-8" } });
  }
};
const appCss = `
:root {
  color-scheme: dark;
  --bg: #070B18;
  --panel: #10182B;
  --panel2: #151F35;
  --line: rgba(255,255,255,.09);
  --gold: #E6BD62;
  --blue: #477BFF;
  --muted: #93A0B8;
  --white: #F6F8FC;
}

* { box-sizing: border-box; }

html {
  min-height: 100%;
  background: var(--bg);
}

body {
  margin: 0;
  color: var(--white);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif;
  background:
    radial-gradient(ellipse at 80% 0%, rgba(55,100,220,.19), transparent 35%),
    radial-gradient(ellipse at 0% 45%, rgba(202,157,65,.09), transparent 35%),
    linear-gradient(160deg,#080D1C,#070B18 65%,#0A1021);
  min-height: 100vh;
}

button, input { font: inherit; }
button { cursor: pointer; }
a { color: inherit; text-decoration: none; }

#app {
  min-height: 100vh;
  padding-bottom: 90px;
}

.topbar {
  height: 70px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--line);
  background: rgba(7,11,24,.82);
  backdrop-filter: blur(18px);
  position: sticky;
  top: 0;
  z-index: 5;
}

.brand {
  display: flex;
  gap: 10px;
  align-items: center;
  font-size: 17px;
  font-weight: 900;
  letter-spacing: 1.8px;
}

.brandmark {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  color: #17120A;
  font-size: 13px;
  font-weight: 1000;
  letter-spacing: -1px;
  background: linear-gradient(135deg,#FFF0B0,#D7A83F 55%,#8C5D12);
  box-shadow: 0 0 24px rgba(230,189,98,.19);
}

.gold { color: var(--gold); }

.ghost {
  border: 1px solid var(--line);
  color: #DCE4F5;
  background: #111A2C;
  border-radius: 12px;
  padding: 10px 14px;
}

main {
  width: min(100% - 32px, 580px);
  margin: 0 auto;
  padding: 25px 0 30px;
}

.hero {
  position: relative;
  overflow: hidden;
  padding: 25px 22px;
  border-radius: 25px;
  border: 1px solid rgba(230,189,98,.2);
  background: linear-gradient(135deg,rgba(32,48,79,.97),rgba(13,20,38,.97));
  box-shadow: 0 18px 50px rgba(0,0,0,.22);
}

.hero:before {
  content: "";
  position: absolute;
  width: 230px;
  height: 230px;
  border-radius: 50%;
  right: -90px;
  top: -115px;
  border: 1px solid rgba(230,189,98,.22);
  box-shadow: 0 0 0 20px rgba(230,189,98,.025),0 0 0 42px rgba(230,189,98,.02);
}

.eyebrow {
  color: var(--gold);
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 2.4px;
  text-transform: uppercase;
}

h1 {
  font-size: clamp(28px,8vw,40px);
  line-height: 1.1;
  letter-spacing: -1.5px;
  margin: 13px 0 12px;
}

h2 {
  font-size: 22px;
  letter-spacing: -.5px;
  margin: 0 0 8px;
}

h3 {
  font-size: 16px;
  margin: 0 0 7px;
}

p {
  color: var(--muted);
  line-height: 1.6;
  margin: 0;
}

.hero p {
  max-width: 390px;
  font-size: 14px;
}

.section { margin-top: 27px; }

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 13px;
}

.section-head small { color: var(--muted); }

.service-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 13px;
}

.service-card {
  text-align: left;
  padding: 19px 16px;
  min-height: 150px;
  color: white;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: linear-gradient(145deg,#17243E,#10182A);
  box-shadow: 0 12px 28px rgba(0,0,0,.13);
}

.service-card:active { transform: scale(.98); }

.service-icon {
  width: 43px;
  height: 43px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  font-size: 22px;
  margin-bottom: 17px;
  background: linear-gradient(135deg,rgba(230,189,98,.22),rgba(71,123,255,.16));
  border: 1px solid rgba(230,189,98,.2);
}

.service-card strong {
  display: block;
  font-size: 16px;
}

.service-card small {
  display: block;
  color: var(--muted);
  margin-top: 5px;
}

.card {
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: linear-gradient(145deg,rgba(20,31,53,.96),rgba(13,20,36,.96));
}

.auth-wrap {
  max-width: 430px;
  margin: 22px auto;
}

.auth-card { padding: 25px 21px; }

.field { margin-top: 17px; }

label {
  display: block;
  color: #DCE4F5;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 8px;
}

input {
  width: 100%;
  min-height: 49px;
  border-radius: 12px;
  padding: 0 14px;
  color: white;
  background: #0A1223;
  border: 1px solid rgba(255,255,255,.12);
  outline: none;
}

input:focus {
  border-color: var(--blue);
  box-shadow: 0 0 0 3px rgba(71,123,255,.13);
}

.primary {
  border: 0;
  width: 100%;
  min-height: 51px;
  border-radius: 13px;
  margin-top: 20px;
  color: #101522;
  font-weight: 900;
  letter-spacing: .2px;
  background: linear-gradient(110deg,#F6D98A,#D5A641);
  box-shadow: 0 9px 24px rgba(214,166,65,.17);
}

.primary:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.secondary {
  width: 100%;
  min-height: 48px;
  border: 1px solid var(--line);
  border-radius: 13px;
  margin-top: 11px;
  color: white;
  background: #17233B;
  font-weight: 700;
}

.text-link {
  color: var(--gold);
  font-size: 13px;
  display: inline-block;
  margin-top: 17px;
}

.note {
  font-size: 12px;
  margin-top: 14px;
}

.error {
  color: #FF9A9A;
  font-size: 13px;
  margin-top: 12px;
}

.success {
  color: #83E0B3;
  font-size: 13px;
  margin-top: 12px;
}

.pin-dots {
  display: flex;
  gap: 13px;
  justify-content: center;
  margin: 25px 0;
}

.pin-dot {
  width: 13px;
  height: 13px;
  border: 1px solid #7E8BA5;
  border-radius: 50%;
}

.pin-dot.filled {
  background: var(--gold);
  border-color: var(--gold);
  box-shadow: 0 0 12px rgba(230,189,98,.35);
}

.pin-pad {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  gap: 10px;
  max-width: 310px;
  margin: 0 auto;
}

.pin-key {
  height: 58px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: #17233B;
  color: white;
  font-size: 20px;
  font-weight: 700;
}

.pin-key:active { background: #26385C; }

.pin-key.alt {
  font-size: 13px;
  color: var(--gold);
}

.status {
  padding: 13px 15px;
  border-radius: 13px;
  margin-top: 15px;
  background: rgba(71,123,255,.09);
  border: 1px solid rgba(71,123,255,.18);
  color: #C5D4F5;
  font-size: 12px;
  line-height: 1.5;
}

.coming {
  padding: 24px 18px;
  border: 1px solid rgba(230,189,98,.2);
  border-radius: 19px;
  text-align: center;
  background: linear-gradient(145deg,#17243D,#10182A);
}

.coming .symbol {
  font-size: 32px;
  margin-bottom: 12px;
}

.coming strong {
  display: block;
  margin-bottom: 7px;
}

.list-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 15px 0;
  border-bottom: 1px solid var(--line);
}

.list-row:last-child { border-bottom: 0; }

.pill {
  font-size: 10px;
  border-radius: 30px;
  padding: 6px 9px;
  background: rgba(230,189,98,.12);
  color: var(--gold);
}

.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 8;
  padding: 10px 8px calc(10px + env(safe-area-inset-bottom));
  display: flex;
  justify-content: space-around;
  gap: 3px;
  background: rgba(9,15,29,.96);
  border-top: 1px solid var(--line);
  backdrop-filter: blur(18px);
}

.nav-item {
  border: 0;
  background: none;
  color: #8290AA;
  font-size: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 54px;
}

.nav-item span {
  font-size: 21px;
  line-height: 24px;
}

.nav-item.active { color: var(--gold); }

.loading {
  text-align: center;
  padding: 70px 15px;
  color: var(--muted);
}

.loader {
  display: inline-block;
  width: 27px;
  height: 27px;
  border: 3px solid #273653;
  border-top-color: var(--gold);
  border-radius: 50%;
  animation: spin .8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.toast {
  position: fixed;
  z-index: 20;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 17px;
  background: #202D46;
  color: white;
  border: 1px solid var(--line);
  border-radius: 12px;
  font-size: 13px;
  opacity: 0;
  pointer-events: none;
  transition: .2s;
  width: max-content;
  max-width: 90%;
}

.toast.show { opacity: 1; }
.muted { color: var(--muted); font-size: 13px; }

@media(min-width:650px) {
  main { padding-top: 35px; }
  .hero { padding: 34px; }
}
`;

const clientScript = `
(function(){
  const SUPABASE_URL = "${SUPABASE_URL}";
  const SUPABASE_KEY = "${SUPABASE_KEY}";

  const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  const screen = document.getElementById("screen");
  const nav = document.getElementById("bottomNav");

  let currentUser = null;
  let currentSession = null;
  let pinDigits = "";
  let pinMode = "";
  let currentPage = "home";

  const escapeHtml = function(value) {
    return String(value || "").replace(/[&<>"']/g,function(c) {
      return {
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"&quot;",
        "'":"&#39;"
      }[c];
    });
  };

  function toast(message) {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.classList.add("show");

    setTimeout(function() {
      el.classList.remove("show");
    },2800);
  }

  function api(path, body) {
    return fetch(path,{
      method: body ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + currentSession.access_token
      },
      body: body ? JSON.stringify(body) : undefined
    }).then(async function(response) {
      const data = await response.json().catch(function() {
        return {};
      });

      if (!response.ok) {
        throw new Error(data.error || "Request failed.");
      }

      return data;
    });
  }

  function setNav(active) {
    nav.hidden = false;

    document.querySelectorAll(".nav-item").forEach(function(button) {
      button.classList.toggle(
        "active",
        button.dataset.go === active
      );
    });
  }

  function hideNav() {
    nav.hidden = true;
  }

  function authPage(mode) {
    hideNav();

    const register = mode === "register";

    screen.innerHTML =
      '<div class="auth-wrap">' +
        '<div class="hero">' +
          '<div class="eyebrow">SMART DIGITAL SERVICES</div>' +
          '<h1>' +
            (register ? "Create your account." : "Welcome back.") +
          '</h1>' +
          '<p>Secure access to your QuickMax digital services.</p>' +
        '</div>' +

        '<div class="card auth-card" style="margin-top:15px">' +
          '<h2>' + (register ? "Create account" : "Sign in") + '</h2>' +

          (register
            ? '<div class="field">' +
                '<label>Full name</label>' +
                '<input id="fullName" autocomplete="name" placeholder="Your full name">' +
              '</div>'
            : '') +

          '<div class="field">' +
            '<label>Email address</label>' +
            '<input id="email" type="email" autocomplete="email" placeholder="you@example.com">' +
          '</div>' +

          '<div class="field">' +
            '<label>Password</label>' +
            '<input id="password" type="password" autocomplete="' +
              (register ? "new-password" : "current-password") +
              '" placeholder="Enter your password">' +
          '</div>' +

          '<div id="authMessage"></div>' +

          '<button class="primary" id="authSubmit">' +
            (register ? "CREATE ACCOUNT" : "SIGN IN") +
          '</button>' +

          '<button class="secondary" id="switchAuth">' +
            (register
              ? "I already have an account"
              : "Create a new account") +
          '</button>' +

          '<a href="#" class="text-link" id="forgotLink">Forgot password?</a>' +

          '<p class="note">Your account is protected. Never share your password or app PIN.</p>' +
        '</div>' +
      '</div>';

    document.getElementById("authSubmit").onclick = async function() {
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      const message = document.getElementById("authMessage");
      const button = document.getElementById("authSubmit");

      if (!email || !password) {
        message.innerHTML =
          '<div class="error">Enter your email and password.</div>';
        return;
      }

      button.disabled = true;

      try {
        if (register) {
          const name = document.getElementById("fullName").value.trim();

          if (!name) {
            throw new Error("Enter your full name.");
          }

          const result = await client.auth.signUp({
            email: email,
            password: password,
            options: {
              data: {
                full_name: name,
                requested_role: "customer"
              }
            }
          });

          if (result.error) throw result.error;

          if (result.data.session) {
            currentSession = result.data.session;
            currentUser = result.data.user;
            await enterApp();
          } else {
            message.innerHTML =
              '<div class="success">Account created. Check your email to verify your account, then sign in.</div>';
          }
        } else {
          const result = await client.auth.signInWithPassword({
            email: email,
            password: password
          });

          if (result.error) throw result.error;

          currentSession = result.data.session;
          currentUser = result.data.user;

          await enterApp();
        }
      } catch(error) {
        message.innerHTML =
          '<div class="error">' + escapeHtml(error.message) + '</div>';
      } finally {
        button.disabled = false;
      }
    };

    document.getElementById("switchAuth").onclick = function() {
      authPage(register ? "login" : "register");
    };

    document.getElementById("forgotLink").onclick = function(event) {
      event.preventDefault();
      forgotPage();
    };
  }

  function forgotPage() {
    hideNav();

    screen.innerHTML =
      '<div class="auth-wrap">' +
        '<div class="card auth-card">' +
          '<div class="eyebrow">ACCOUNT RECOVERY</div>' +
          '<h2 style="margin-top:12px">Reset your password</h2>' +
          '<p>We will send a recovery link to your email address.</p>' +

          '<div class="field">' +
            '<label>Email address</label>' +
            '<input id="resetEmail" type="email" placeholder="you@example.com">' +
          '</div>' +

          '<div id="resetMessage"></div>' +
          '<button class="primary" id="sendReset">SEND RESET LINK</button>' +
          '<button class="secondary" id="backLogin">Back to sign in</button>' +
        '</div>' +
      '</div>';

    document.getElementById("sendReset").onclick = async function() {
      const email = document.getElementById("resetEmail").value.trim();
      const message = document.getElementById("resetMessage");

      if (!email) {
        message.innerHTML =
          '<div class="error">Enter your email address.</div>';
        return;
      }

      const result = await client.auth.resetPasswordForEmail(
        email,
        { redirectTo: location.origin + "/reset-password" }
      );

      message.innerHTML = result.error
        ? '<div class="error">' + escapeHtml(result.error.message) + '</div>'
        : '<div class="success">If the address is registered, a password reset email will be sent.</div>';
    };

    document.getElementById("backLogin").onclick = function() {
      authPage("login");
    };
  }

  async function enterApp() {
    if (!currentSession || !currentUser) {
      authPage("login");
      return;
    }

    try {
      const status = await api("/api/pin/status");

      if (status.admin) {
        homePage();
        return;
      }

      if (!status.hasPin) {
        pinScreen("setup");
      } else {
        pinScreen("unlock");
      }
    } catch(error) {
      screen.innerHTML =
        '<div class="card">' +
          '<h2>Security check unavailable</h2>' +
          '<p>' + escapeHtml(error.message) + '</p>' +
          '<button class="primary" id="retrySecurity">TRY AGAIN</button>' +
        '</div>';

      document.getElementById("retrySecurity").onclick = enterApp;
    }
  }

  function pinScreen(mode) {
    hideNav();

    pinMode = mode;
    pinDigits = "";

    const setup = mode === "setup";

    screen.innerHTML =
      '<div class="auth-wrap">' +
        '<div class="hero">' +
          '<div class="eyebrow">QUICKMAX SECURITY</div>' +
          '<h1>' + (setup ? "Create your app PIN." : "Welcome back.") + '</h1>' +
          '<p>' +
            (setup
              ? "Create a private four-digit PIN to protect access to your QuickMax app."
              : "Enter your four-digit app PIN to unlock your account.") +
          '</p>' +
        '</div>' +

        '<div class="card" style="margin-top:15px;text-align:center">' +
          '<h2>' + (setup ? "Set your four-digit PIN" : "Enter your PIN") + '</h2>' +
          '<p class="muted">This is separate from your password and mobile money PIN.</p>' +

          '<div class="pin-dots" id="pinDots">' +
            '<i class="pin-dot"></i>' +
            '<i class="pin-dot"></i>' +
            '<i class="pin-dot"></i>' +
            '<i class="pin-dot"></i>' +
          '</div>' +

          '<div class="pin-pad" id="pinPad">' +
            '<button class="pin-key" data-num="1">1</button>' +
            '<button class="pin-key" data-num="2">2</button>' +
            '<button class="pin-key" data-num="3">3</button>' +
            '<button class="pin-key" data-num="4">4</button>' +
            '<button class="pin-key" data-num="5">5</button>' +
            '<button class="pin-key" data-num="6">6</button>' +
            '<button class="pin-key" data-num="7">7</button>' +
            '<button class="pin-key" data-num="8">8</button>' +
            '<button class="pin-key" data-num="9">9</button>' +
            '<button class="pin-key alt" data-action="clear">CLEAR</button>' +
            '<button class="pin-key" data-num="0">0</button>' +
            '<button class="pin-key alt" data-action="back">DELETE</button>' +
          '</div>' +

          '<div id="pinMessage"></div>' +

          (setup ? '' : '<button class="secondary" id="signOutBtn">Sign out</button>') +
        '</div>' +
      '</div>';

    document.querySelectorAll(".pin-key").forEach(function(key) {
      key.onclick = function() {
        if (key.dataset.num) {
          if (pinDigits.length < 4) {
            pinDigits += key.dataset.num;
          }
        } else if (key.dataset.action === "clear") {
          pinDigits = "";
        } else if (key.dataset.action === "back") {
          pinDigits = pinDigits.slice(0,-1);
        }

        updatePinDots();

        if (pinDigits.length === 4) {
          submitPin();
        }
      };
    });

    const signOut = document.getElementById("signOutBtn");

    if (signOut) {
      signOut.onclick = async function() {
        await client.auth.signOut();
        location.href = "/";
      };
    }
  }

  function updatePinDots() {
    document.querySelectorAll(".pin-dot").forEach(function(dot,index) {
      dot.classList.toggle("filled",index < pinDigits.length);
    });
  }

  async function submitPin() {
    const message = document.getElementById("pinMessage");

    document.querySelectorAll(".pin-key").forEach(function(key) {
      key.disabled = true;
    });

    try {
      if (pinMode === "setup") {
        await api("/api/pin/set",{pin:pinDigits});
        toast("Your app PIN has been created.");
        homePage();
      } else {
        await api("/api/pin/verify",{pin:pinDigits});
        homePage();
      }
    } catch(error) {
      message.innerHTML =
        '<div class="error">' + escapeHtml(error.message) + '</div>';

      pinDigits = "";
      updatePinDots();

      document.querySelectorAll(".pin-key").forEach(function(key) {
        key.disabled = false;
      });
    }
  }

  function homePage() {
    currentPage = "home";
    setNav("home");

    screen.innerHTML =
      '<div class="hero">' +
        '<div class="eyebrow">SMART DIGITAL SERVICES. GLOBAL STANDARD.</div>' +
        '<h1>Everything digital.<br><span class="gold">One QuickMax.</span></h1>' +
        '<p>Welcome to a smarter way to access airtime and data services.</p>' +
      '</div>' +

      '<section class="section">' +
        '<div class="section-head">' +
          '<h2>Quick services</h2>' +
          '<small>Choose a service</small>' +
        '</div>' +

        '<div class="service-grid">' +
          '<button class="service-card" data-page="airtime">' +
            '<span class="service-icon">◉</span>' +
            '<strong>Buy Airtime</strong>' +
            '<small>Top up any recipient number</small>' +
          '</button>' +

          '<button class="service-card" data-page="data">' +
            '<span class="service-icon">▤</span>' +
            '<strong>Buy Data</strong>' +
            '<small>Choose a data package</small>' +
          '</button>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="card">' +
          '<div class="eyebrow">QUICKMAX EXPERIENCE</div>' +
          '<h2 style="margin-top:9px">Secure. Simple. Connected.</h2>' +
          '<p>We are preparing a reliable service experience with clear order tracking and secure payment processing.</p>' +
          '<div class="status">Airtime and data purchasing will be enabled after our supplier and payment systems complete verification.</div>' +
        '</div>' +
      '</section>';

    document.querySelectorAll("[data-page]").forEach(function(button) {
      button.onclick = function() {
        servicePage(button.dataset.page);
      };
    });
  }

  function servicePage(type) {
    currentPage = type;
    setNav(type);

    const airtime = type === "airtime";

    screen.innerHTML =
      '<div class="section-head">' +
        '<h2>' + (airtime ? "Buy Airtime" : "Buy Data") + '</h2>' +
        '<span class="pill">Coming Soon</span>' +
      '</div>' +

      '<div class="coming">' +
        '<div class="symbol">' + (airtime ? "◉" : "▤") + '</div>' +
        '<strong>' +
          (airtime
            ? "Airtime purchases are being prepared"
            : "Data bundles are being prepared") +
        '</strong>' +
        '<p>QuickMax is completing supplier integration and secure Ghana MoMo payment verification. Purchases are not available yet.</p>' +
      '</div>' +

      '<section class="section card">' +
        '<h3>Supported networks</h3>' +
        '<div class="list-row"><span>MTN Ghana</span><span class="pill">Planned</span></div>' +
        '<div class="list-row"><span>Telecel Ghana</span><span class="pill">Planned</span></div>' +
        '<div class="list-row"><span>AT Ghana</span><span class="pill">Planned</span></div>' +
        '<p class="note">When purchasing is activated, you will enter the recipient phone number, confirm it, and pay through the supported checkout. No customer wallet is required.</p>' +
      '</section>';
  }

  async function ordersPage() {
    currentPage = "orders";
    setNav("orders");

    screen.innerHTML =
      '<div class="loading"><span class="loader"></span><p>Loading your orders…</p></div>';

    const result = await client
      .from("orders")
      .select("*")
      .eq("user_id",currentUser.id)
      .order("created_at",{ascending:false})
      .limit(30);

    if (result.error) {
      screen.innerHTML =
        '<div class="card"><h2>Order history</h2><p>Order history is not available right now.</p></div>';
      return;
    }

    const rows = result.data || [];

    screen.innerHTML =
      '<h2>Order history</h2>' +
      '<p class="muted">Your recent QuickMax orders.</p>' +
      '<div class="card" style="margin-top:16px">' +

      (rows.length
        ? rows.map(function(row) {
            return (
              '<div class="list-row">' +
                '<div>' +
                  '<strong>' +
                    escapeHtml(row.service_type || row.type || "Service order") +
                  '</strong>' +
                  '<div class="muted">' +
                    escapeHtml(row.created_at || "") +
                  '</div>' +
                '</div>' +
                '<span class="pill">' +
                  escapeHtml(row.status || "Pending") +
                '</span>' +
              '</div>'
            );
          }).join("")
        : "<p>No orders found yet.</p>") +

      '</div>';
  }

  function profilePage() {
    currentPage = "profile";
    setNav("profile");

    screen.innerHTML =
      '<h2>Your account</h2>' +
      '<p class="muted">Manage your QuickMax account access.</p>' +

      '<div class="card" style="margin-top:16px">' +
        '<div class="list-row">' +
          '<span class="muted">Email</span>' +
          '<strong>' + escapeHtml(currentUser.email) + '</strong>' +
        '</div>' +

        '<div class="list-row">' +
          '<span class="muted">Account type</span>' +
          '<strong>Customer</strong>' +
        '</div>' +

        '<button class="secondary" id="logout">Sign out</button>' +
      '</div>' +

      '<p class="note">For account security, sign out when using a shared device.</p>';

    document.getElementById("logout").onclick = async function() {
      await client.auth.signOut();
      currentUser = null;
      currentSession = null;
      authPage("login");
    };
  }

  document.querySelectorAll(".nav-item").forEach(function(button) {
    button.addEventListener("click",function() {
      const page = button.dataset.go;

      if (page === "home") homePage();

      if (page === "airtime" || page === "data") {
        servicePage(page);
      }

      if (page === "orders") ordersPage();

      if (page === "profile") profilePage();
    });
  });

  document.getElementById("accountBtn").onclick = function() {
    if (currentUser) {
      profilePage();
    } else {
      authPage("login");
    }
  };

  async function init() {
    const result = await client.auth.getSession();

    currentSession = result.data.session;
    currentUser = currentSession ? currentSession.user : null;

    client.auth.onAuthStateChange(function(event,session) {
      currentSession = session;
      currentUser = session ? session.user : null;

      if (event === "SIGNED_OUT") {
        authPage("login");
      }
    });

    if (location.pathname === "/reset-password") {
      if (!currentSession) {
        screen.innerHTML =
          '<div class="card"><h2>Reset link required</h2>' +
          '<p>Open the password reset link sent to your email.</p></div>';
        return;
      }

      screen.innerHTML =
        '<div class="auth-wrap">' +
          '<div class="card auth-card">' +
            '<h2>Choose a new password</h2>' +
            '<div class="field">' +
              '<label>New password</label>' +
              '<input id="newPassword" type="password" autocomplete="new-password">' +
            '</div>' +
            '<div id="passwordMessage"></div>' +
            '<button class="primary" id="savePassword">UPDATE PASSWORD</button>' +
          '</div>' +
        '</div>';

      document.getElementById("savePassword").onclick = async function() {
        const password = document.getElementById("newPassword").value;

        if (!password || password.length < 8) {
          document.getElementById("passwordMessage").innerHTML =
            '<div class="error">Use a password with at least eight characters.</div>';
          return;
        }

        const update = await client.auth.updateUser({
          password: password
        });

        document.getElementById("passwordMessage").innerHTML =
          update.error
            ? '<div class="error">' + escapeHtml(update.error.message) + '</div>'
            : '<div class="success">Password updated successfully. You can continue using QuickMax.</div>';
      };

      return;
    }

    if (!currentUser) {
      authPage("login");
      return;
    }

    await enterApp();
  }

  init();
})();
`;