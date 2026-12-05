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
    `;

    const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="#08152e"/><rect x="40" y="40" width="432" height="432" rx="90" fill="#2563eb"/><text x="256" y="355" font-size="340" font-family="Arial" font-weight="bold" text-anchor="middle" fill="white">Q</text></svg>`;
    const authScript = `
      const SB_URL=${JSON.stringify(SUPABASE_URL)}, SB_KEY=${JSON.stringify(SUPABASE_KEY)};
      let sb=null, currentUser=null, currentProfile=null;
      const $=s=>document.querySelector(s);
      function message(text,type='notice'){let n=$('#message');if(n){n.className='notice '+type;n.textContent=text;n.classList.remove('hide')}}
      function safe(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
      async function init(){if(!window.supabase)return;sb=window.supabase.createClient(SB_URL,SB_KEY);const {data}=await sb.auth.getSession();currentUser=data.session?.user||null;if(currentUser){const p=await sb.from('profiles').select('*').eq('id',currentUser.id).maybeSingle();currentProfile=p.data||{};}updateHeader();if(document.body.dataset.page==='dashboard')loadDashboard();}
      function updateHeader(){const area=$('#account-area');if(!area)return;if(currentUser){area.innerHTML='<a class="btn btn-outline" href="/dashboard">My dashboard</a><button class="btn btn-blue" id="logout-btn">Sign out</button>';$('#logout-btn')?.addEventListener('click',logout)}else{area.innerHTML='<a class="btn btn-outline" href="/login">Log in</a><a class="btn btn-blue" href="/register">Create account</a>'}}
      async function logout(){if(sb)await sb.auth.signOut();location.href='/'}
      async function submitAuth(kind){const email=$('#email')?.value.trim(),password=$('#password')?.value, name=$('#full_name')?.value.trim(), role=$('#role')?.value||'customer';if(!email||!password){message('Please enter your email and password.','error');return}if(kind==='register'&&(!name||password.length<8)){message('Enter your full name and use a password with at least 8 characters.','error');return}const btn=$('#submit-btn');if(btn){btn.disabled=true;btn.textContent='Please wait…'}try{if(kind==='register'){const {data,error}=await sb.auth.signUp({email,password,options:{data:{full_name:name,requested_role:role}}});if(error)throw error;if(data.session){location.href=role==='reseller'?'/reseller-apply':'/dashboard'}else message('Registration received. Check your email to confirm your account.','success')}else{const {error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;location.href='/dashboard'}}catch(e){message(e.message||'Something went wrong. Please try again.','error')}finally{if(btn){btn.disabled=false;btn.textContent=kind==='register'?'Create my account':'Log in'}}}
      async function sendReset(){const email=$('#email')?.value.trim();if(!email){message('Enter your email address first.','error');return}const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/reset-password'});message(error?error.message:'If an account exists for that email, a password reset link has been sent.','success')}
      async function updatePassword(){const password=$('#new-password')?.value;if(!password||password.length<8){message('Choose a password with at least 8 characters.','error');return}const {error}=await sb.auth.updateUser({password});message(error?error.message:'Your password has been updated. You can now log in.','success')}
      function roleOf(){const role=String(currentProfile?.role||currentProfile?.account_type||currentUser?.user_metadata?.requested_role||'customer').toLowerCase();return role.includes('admin')?'admin':role.includes('reseller')?'reseller':'customer'}
      const money=v=>new Intl.NumberFormat('en-GH',{style:'currency',currency:'GHS',maximumFractionDigits:2}).format(Number(v)||0);
      async function countRows(table,filterColumn='user_id'){try{let q=sb.from(table).select('*',{count:'exact',head:true});if(filterColumn)q=q.eq(filterColumn,currentUser.id);const r=await q;return r.count??0}catch(e){return 0}}
      async function loadDashboard(){if(!currentUser){location.href='/login?next=/dashboard';return}const role=roleOf();const target=role==='admin'?'/admin':role==='reseller'?'/reseller':'/customer';if(location.pathname==='/dashboard'){location.replace(target);return}const name=currentProfile?.full_name||currentUser.user_metadata?.full_name||currentUser.email?.split('@')[0]||'Member';$('#welcome-name').textContent=safe(name);$('#role-label').textContent=role[0].toUpperCase()+role.slice(1)+' account';const title=role==='admin'?'Platform overview':role==='reseller'?'Reseller overview':'Your account overview';$('#dash-heading').textContent=title;$('#dash-subtitle').textContent='Here is what is happening with your QuickMax account.';const nav=$('#side-nav');const links=role==='admin'?[['▦','Overview','/admin'],['♙','Customers','/admin#customers'],['♧','Resellers','/admin#resellers'],['▤','Orders','/admin#orders'],['₵','Payments','/admin#payments'],['⚙','Products','/admin#products']]:role==='reseller'?[['▦','Overview','/reseller'],['↗','My sales','/reseller#sales'],['₵','Commissions','/reseller#commissions'],['♧','Referrals','/reseller#referrals'],['◉','My wallet','/reseller#wallet']]:[['▦','Overview','/customer'],['＋','Buy Airtime','/#services'],['▥','Buy Data','/#services'],['▤','My Orders','/customer#orders'],['₵','Payment History','/customer#payments'],['?','Help & Support','/customer#help']];nav.innerHTML=links.map((l,i)=>'<a class="side-link '+(i===0?'active':'')+'" href="'+l[2]+'"><span class="ico">'+l[0]+'</span>'+l[1]+'</a>').join('');const mobile=$('#mobile-nav');mobile.innerHTML=links.slice(0,4).map((l,i)=>'<a class="'+(i===0?'active':'')+'" href="'+l[2]+'"><span>'+l[0]+'</span>'+l[1]+'</a>').join('');
        const [orders,payments,commissions,apps]=await Promise.all([countRows('orders'),countRows('payments'),countRows('commissions','reseller_id'),countRows('reseller_applications')]);let stats=role==='admin'?[['Orders',orders,'▤','Database count'],['Payments',payments,'₵','Payment records'],['Reseller applications',apps,'♧','Applications'],['Commissions',commissions,'↗','Commission records']]:role==='reseller'?[['My orders',orders,'▤','Your order records'],['Commissions',commissions,'₵','Your commission records'],['Applications',apps,'♧','Application records'],['Reseller tier',safe(currentProfile?.tier||'Starter'),'◆','Current level']]:[['My orders',orders,'▤','Your purchases'],['Payments',payments,'₵','Direct MoMo payments'],['Account status',safe(currentProfile?.status||'Active'),'✓','Profile status']];$('#stats').innerHTML=stats.map(s=>'<div class="stat"><div class="stat-top"><span>'+s[0]+'</span><span class="stat-icon">'+s[2]+'</span></div><strong>'+s[1]+'</strong><small>'+s[3]+'</small></div>').join('');$('#primary-actions').innerHTML=(role==='admin'?[['♧','Review applications','Manage reseller requests'],['▤','Review orders','Monitor service orders'],['⚙','Manage products','Update service catalogue']]:role==='reseller'?[['＋','Make a sale','Explore available services'],['↗','Track performance','View sales and targets'],['₵','View commissions','Review earnings']]:[['↗','Buy Airtime','Pay directly with Ghana Mobile Money'],['▥','Buy Data','Choose a network and data bundle'],['▤','My Orders','Track your purchases'],['₵','Payment History','View your MoMo payments'],['?','Help & Support','Get help with an order']]).map((a,i)=>'<a class="action" href="'+(role==='admin'?['/admin#resellers','/admin#orders','/admin#products'][i]:role==='reseller'?['/#services','/reseller#sales','/reseller#commissions'][i]:['/#services','/#services','/customer#orders','/customer#payments','/customer#help'][i])+'"><span>'+a[0]+'</span><b>'+a[1]+'</b><small>'+a[2]+'</small></a>').join('');$('#recent-list').innerHTML=role==='customer'?'<div class="empty">Your recent orders and direct MoMo payment updates will appear here.</div>':'<div class="empty">Your latest activity will appear here when transactions and orders are available.</div>';$('#chart-area').innerHTML=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i)=>'<div class="bar-wrap"><div class="bar" style="height:'+([35,55,42,78,60,90,68][i])+'%"></div><span class="bar-label">'+d+'</span></div>').join('');if(role==='customer'){const chart=$('#chart-area')?.closest('.panel');if(chart)chart.style.display='none';const workspace=document.querySelector('.dash-content > .panel:last-of-type');if(workspace)workspace.style.display='none';const buyGrid=$('#customer-buy-grid');if(buyGrid)buyGrid.style.display='grid';const quickPanel=$('#primary-actions')?.closest('.panel');if(quickPanel)quickPanel.style.display='none';$('#dash-subtitle').textContent='Buy airtime or data for any Ghana number, then pay directly with Mobile Money.';$('#dash-heading').textContent='What would you like to buy?';}$('#dash-loading')?.classList.add('hide');}
      async function applyReseller(){if(!currentUser){location.href='/login?next=/reseller-apply';return}const business=$('#business-name')?.value.trim(),phone=$('#phone')?.value.trim();if(!phone){message('Please enter your contact phone number.','error');return}const {error}=await sb.from('reseller_applications').insert({user_id:currentUser.id,business_name:business||null,phone,status:'pending'});if(error){message('Application could not be submitted: '+error.message,'error');return}message('Your reseller application has been submitted for review.','success')}
      window.addEventListener('DOMContentLoaded',()=>{init().then(()=>{const page=document.body.dataset.page;if(page==='login'||page==='register')$('#submit-btn')?.addEventListener('click',()=>submitAuth(page));if(page==='forgot')$('#reset-btn')?.addEventListener('click',sendReset);if(page==='reset')$('#update-btn')?.addEventListener('click',updatePassword);if(page==='apply')$('#apply-btn')?.addEventListener('click',applyReseller)})});
    `;

    function page(title, body, pageType = "") {
      return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#08152e"><meta name="description" content="QuickMax — smarter digital services and reseller opportunities."><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon.svg" type="image/svg+xml"><title>${title} | QuickMax</title><style>${styles}</style><script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script></head><body data-page="${pageType}">${body}<script>${authScript}</script></body></html>`;
    }
    const brand = `<a class="brand" href="/"><span class="brandmark">Q</span>Quick<span>Max</span></a>`;
    const header = `<header class="topbar"><div class="wrap nav">${brand}<nav class="navlinks"><a href="/#services">Services</a><a href="/#networks">Networks</a><a href="/reseller-apply">Become a reseller</a><a href="/#about">About</a></nav><div class="navactions" id="account-area"><a class="btn btn-outline" href="/login">Log in</a><a class="btn btn-blue" href="/register">Get started</a></div></div></header>`;

    if (path === "/icon.svg") return new Response(icon, { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" } });
    if (path === "/manifest.webmanifest") return new Response(JSON.stringify({ name: "QuickMax", short_name: "QuickMax", start_url: "/", display: "standalone", background_color: "#08152e", theme_color: "#08152e", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }] }), { headers: { "content-type": "application/manifest+json" } });
    if (path === "/sw.js") return new Response(`self.addEventListener('install',e=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));`, { headers: { "content-type": "application/javascript" } });

    
if (path === "/") {
  const body = `${header}
  <style>
    .qm-home{background:#071329;color:#f7f9ff;overflow:hidden}
    .qm-home *{box-sizing:border-box}
    .qm-wrap{width:min(1160px,92%);margin:auto}
    .qm-hero{padding:85px 0 75px;background:radial-gradient(ellipse at 80% 20%,#183c78 0%,transparent 42%),linear-gradient(135deg,#071329,#0b1c39)}
    .qm-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:55px;align-items:center}
    .qm-tag{display:inline-flex;align-items:center;gap:9px;border:1px solid #bd9b52;border-radius:30px;padding:9px 15px;color:#e8ca82;font-size:12px;font-weight:800;letter-spacing:1px}
    .qm-dot{width:8px;height:8px;background:#e8bd63;border-radius:50%;box-shadow:0 0 12px #e8bd63}
    .qm-hero h1{font-size:clamp(40px,5.5vw,65px);line-height:1.08;letter-spacing:-2px;margin:24px 0;font-weight:900}
    .qm-hero h1 em{font-style:normal;color:#e8bd63}
    .qm-copy{font-size:16px;line-height:1.85;color:#b8c6dc;max-width:550px}
    .qm-actions{display:flex;gap:13px;flex-wrap:wrap;margin-top:30px}
    .qm-btn{display:inline-flex;align-items:center;justify-content:center;padding:15px 23px;border-radius:12px;text-decoration:none;font-weight:850;font-size:14px;transition:.2s}
    .qm-primary{background:linear-gradient(135deg,#f0cf82,#c99b43);color:#101b30;box-shadow:0 9px 28px #c99b4330}
    .qm-secondary{border:1px solid #526782;color:#fff;background:#ffffff08}
    .qm-btn:hover{transform:translateY(-3px)}
    .qm-trust{display:flex;flex-wrap:wrap;gap:18px;margin-top:30px;color:#aebdd1;font-size:12px}
    .qm-trust b{color:#e8bd63;margin-right:5px}
    .qm-preview{padding:13px;border:1px solid #496084;border-radius:25px;background:linear-gradient(145deg,#18345d,#0a1830);box-shadow:0 25px 75px #0008;transform:rotate(1deg)}
    .qm-screen{background:#f7f9fd;color:#13213a;border-radius:17px;padding:23px}
    .qm-screen-top{display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:900;letter-spacing:1px}
    .qm-mark{width:39px;height:39px;display:grid;place-items:center;border-radius:12px;background:linear-gradient(135deg,#f3d48c,#c99b43);color:#101b30;font-weight:1000;font-size:17px}
    .qm-welcome{margin-top:24px;font-size:13px;color:#748198}
    .qm-screen h3{margin:6px 0 17px;font-size:24px;color:#12203a}
    .qm-payment{background:linear-gradient(125deg,#10284d,#1e4c87);padding:20px;border-radius:16px;color:white}
    .qm-payment small{color:#c3d5ed}
    .qm-payment strong{display:block;font-size:26px;margin:9px 0}
    .qm-payment span{font-size:11px;color:#d0dbee}
    .qm-shortcuts{display:grid;grid-template-columns:repeat(2,1fr);gap:11px;margin-top:17px}
    .qm-shortcut{background:#edf2fa;border:1px solid #e1e8f2;border-radius:13px;padding:16px 12px;font-size:13px;font-weight:850}
    .qm-shortcut b{display:block;color:#bd9142;font-size:22px;margin-bottom:7px}
    .qm-activity{margin-top:21px;font-size:13px;font-weight:900}
    .qm-row{display:flex;justify-content:space-between;padding:13px 0;border-bottom:1px solid #e9edf3;font-size:12px;color:#65748b}
    .qm-row b{color:#17865e}
    .qm-section{padding:78px 0;background:#f7f9fd;color:#13213a}
    .qm-heading{text-align:center;max-width:690px;margin:0 auto 38px}
    .qm-kicker{color:#a77b2d;font-size:12px;font-weight:900;letter-spacing:2px;text-transform:uppercase}
    .qm-heading h2{font-size:clamp(29px,4vw,42px);margin:12px 0;font-weight:900;letter-spacing:-1px}
    .qm-heading p{color:#738096;line-height:1.8}
    .qm-services{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
    .qm-service{background:white;border:1px solid #e7ebf2;border-radius:18px;padding:25px;box-shadow:0 10px 30px #152d4b08;transition:.2s}
    .qm-service:hover{transform:translateY(-5px);box-shadow:0 15px 35px #152d4b16}
    .qm-icon{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:#fff5df;color:#a77b2d;font-size:23px;font-weight:900}
    .qm-service h3{margin:17px 0 9px;font-size:17px}
    .qm-service p{margin:0;color:#748198;font-size:13px;line-height:1.8}
    .qm-networks{padding:28px 0;background:#0d2141;color:white}
    .qm-network-row{display:flex;align-items:center;justify-content:center;gap:15px;flex-wrap:wrap}
    .qm-network-row strong{margin-right:10px}
    .qm-pill{padding:10px 17px;border:1px solid #455b7b;border-radius:30px;color:#e7c77f;font-size:12px;font-weight:800}
    .qm-promo{padding:42px;border-radius:23px;background:radial-gradient(circle at 90% 10%,#315a91,transparent 40%),linear-gradient(120deg,#102447,#09172e);color:white;display:flex;justify-content:space-between;align-items:center;gap:25px}
    .qm-promo h2{font-size:30px;margin:0 0 10px}
    .qm-promo p{color:#c1cee0;line-height:1.7;margin:0}
    .qm-footer{background:#050e1e;color:#9eacc0;padding:42px 0 22px;font-size:13px}
    .qm-footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr;gap:30px;margin-bottom:30px}
    .qm-footer b{color:white}
    .qm-footer a{color:#aebdd1;text-decoration:none}
    .qm-footer a:hover{color:#e8bd63}
    .qm-footer small{display:block;border-top:1px solid #263750;padding-top:20px}
    @media(max-width:800px){
      .qm-hero{padding:55px 0}
      .qm-grid{grid-template-columns:1fr;gap:35px}
      .qm-hero h1{font-size:43px}
      .qm-preview{transform:none}
      .qm-services{grid-template-columns:repeat(2,1fr)}
      .qm-promo{display:block;padding:30px}
      .qm-promo .qm-btn{margin-top:20px}
    }
    @media(max-width:520px){
      .qm-services{grid-template-columns:1fr}
      .qm-hero h1{font-size:38px}
      .qm-footer-grid{grid-template-columns:1fr 1fr}
      .qm-footer-grid>div:first-child{grid-column:1/-1}
      .qm-trust{gap:11px}
    }
  </style>
  <div class="qm-home">
    <section class="qm-hero">
      <div class="qm-wrap qm-grid">
        <div>
          <div class="qm-tag"><i class="qm-dot"></i> THE SMARTER WAY TO CONNECT</div>
          <h1>Your digital world.<br><em>One powerful</em><br>platform.</h1>
          <p class="qm-copy">Welcome to QuickMax. Experience a smarter way to access airtime and data services, manage your transactions and grow your reseller business — all in one convenient platform.</p>
          <div class="qm-actions">
            <a class="qm-btn qm-primary" href="/register">Create your account&nbsp; →</a>
            <a class="qm-btn qm-secondary" href="/reseller-apply">Become a reseller</a>
          </div>
          <div class="qm-trust">
            <span><b>✓</b> Simple to use</span>
            <span><b>✓</b> Direct MoMo payments</span>
            <span><b>✓</b> Mobile friendly</span>
          </div>
        </div>
        <div class="qm-preview">
          <div class="qm-screen">
            <div class="qm-screen-top">
              <span>QUICKMAX</span>
              <div class="qm-mark">QM</div>
            </div>
            <div class="qm-welcome">WELCOME TO YOUR DIGITAL HUB</div>
            <h3>Everything starts here.</h3>
            <div class="qm-payment">
              <small>YOUR SIMPLE CHECKOUT</small>
              <strong>Pay per order</strong>
              <span>Ghana Mobile Money · MTN · Telecel · AT</span>
            </div>
            <div class="qm-shortcuts">
              <div class="qm-shortcut"><b>↗</b>Buy Airtime</div>
              <div class="qm-shortcut"><b>▥</b>Buy Data</div>
              <div class="qm-shortcut"><b>▤</b>My Orders</div>
              <div class="qm-shortcut"><b>＋</b>More Services</div>
            </div>
            <div class="qm-activity">YOUR QUICKMAX ACTIVITY</div>
            <div class="qm-row"><span>Account access</span><b>Ready</b></div>
            <div class="qm-row"><span>Order management</span><span>Available</span></div>
          </div>
        </div>
      </div>
    </section>
    <section class="qm-section" id="services">
      <div class="qm-wrap">
        <div class="qm-heading">
          <div class="qm-kicker">The QuickMax experience</div>
          <h2>Everything you need, beautifully connected.</h2>
          <p>One organised platform for everyday mobile services, secure payments and business opportunities.</p>
        </div>
        <div class="qm-services">
          <article class="qm-service"><div class="qm-icon">↗</div><h3>Airtime & Data</h3><p>Access mobile top-up services through a simple and convenient purchase experience.</p></article>
          <article class="qm-service"><div class="qm-icon">₵</div><h3>Direct MoMo Payments</h3><p>Pay for each order using Ghana Mobile Money. No customer wallet or deposit required.</p></article>
          <article class="qm-service"><div class="qm-icon">▤</div><h3>Order Tracking</h3><p>Review your orders and follow their progress from your account.</p></article>
          <article class="qm-service"><div class="qm-icon">◇</div><h3>Reseller Opportunities</h3><p>Apply to become a reseller and grow your digital services business.</p></article>
          <article class="qm-service"><div class="qm-icon">▣</div><h3>Payment History</h3><p>Keep your payment records and transaction activity organised.</p></article>
          <article class="qm-service"><div class="qm-icon">♡</div><h3>Account Support</h3><p>Manage your profile and find the help and information you need.</p></article>
        </div>
      </div>
    </section>
    <section class="qm-networks" id="networks">
      <div class="qm-wrap qm-network-row">
        <strong>Made for Ghana's mobile networks</strong>
        <span class="qm-pill">MTN Ghana</span>
        <span class="qm-pill">Telecel Ghana</span>
        <span class="qm-pill">AT Ghana</span>
      </div>
    </section>
    <section class="qm-section" style="background:#fff" id="about">
      <div class="qm-wrap">
        <div class="qm-promo">
          <div><h2>Grow with QuickMax.</h2><p>Join our platform and discover the reseller experience.<br>Build your business with a smarter digital services platform.</p></div>
          <a class="qm-btn qm-primary" href="/reseller-apply">Explore reseller programme&nbsp; →</a>
        </div>
      </div>
    </section>
  </div>
  <footer class="qm-footer">
    <div class="qm-wrap">
      <div class="qm-footer-grid">
        <div>${brand}<p style="max-width:300px;line-height:1.8">Your smarter home for digital services and reseller opportunities.</p></div>
        <div><b>Explore</b><p style="line-height:2.2"><a href="/#services">Services</a><br><a href="/register">Create account</a><br><a href="/login">Sign in</a></p></div>
        <div><b>Resellers</b><p style="line-height:2.2"><a href="/reseller-apply">Apply to join</a></p></div>
      </div>
      <small>© ${new Date().getFullYear()} QuickMax. All rights reserved.</small>
    </div>
  </footer>`;
  return new Response(page("QuickMax | Your Digital World", body), {
    headers: { "content-type": "text/html;charset=UTF-8" }
  });
}


    if (path === "/register" || path === "/login") {
      const isReg = path === "/register";
      const body = `<div class="auth-shell"><aside class="auth-side">${brand}<div><div class="eyebrow"><i></i> Welcome to QuickMax</div><h2>${isReg ? "Start your smarter digital journey." : "Welcome back to your QuickMax account."}</h2><p>${isReg ? "Create your account to manage services, track transactions and explore reseller opportunities." : "Sign in to continue to your personal QuickMax dashboard."}</p></div><small style="color:#91a4c4">Secure account access · Built for your everyday needs</small></aside><main class="auth-main"><div class="auth-card"><h1>${isReg ? "Create your account" : "Sign in"}</h1><p>${isReg ? "Fill in your details to get started." : "Enter your account details below."}</p><div id="message" class="notice hide"></div>${isReg ? `<div class="field"><label>Full name</label><input id="full_name" autocomplete="name" placeholder="Your full name"></div>` : ""}<div class="field"><label>Email address</label><input id="email" type="email" autocomplete="email" placeholder="you@example.com"></div><div class="field"><label>Password</label><input id="password" type="password" autocomplete="${isReg ? "new-password" : "current-password"}" placeholder="${isReg ? "At least 8 characters" : "Your password"}"></div>${isReg ? `<div class="field"><label>Account type</label><select id="role"><option value="customer">Customer</option><option value="reseller">Reseller applicant</option></select></div>` : ""}<button class="btn btn-blue full" id="submit-btn">${isReg ? "Create my account" : "Log in"}</button><div class="auth-links"><a href="/">← Back home</a>${isReg ? `<a href="/login">Already registered? Sign in</a>` : `<a href="/forgot-password">Forgot password?</a>`}</div><div class="auth-bottom">By continuing, you agree to use QuickMax responsibly.</div></div></main></div>`;
      return new Response(page(isReg ? "Create account" : "Sign in", body, isReg ? "register" : "login"), { headers: { "content-type": "text/html;charset=UTF-8" } });
    }

    if (path === "/forgot-password" || path === "/reset-password") {
      const isReset = path === "/reset-password";
      const body = `<div class="auth-shell"><aside class="auth-side">${brand}<div><h2>${isReset ? "Choose a new password." : "Let's get you back in."}</h2><p>${isReset ? "Set a new password for your QuickMax account." : "Enter the email address linked to your account. We will send a password reset link if an account exists."}</p></div><small style="color:#91a4c4">QuickMax account security</small></aside><main class="auth-main"><div class="auth-card"><h1>${isReset ? "Reset password" : "Forgot password?"}</h1><p>${isReset ? "Choose a strong password you have not used before." : "We'll help you recover access."}</p><div id="message" class="notice hide"></div>${isReset ? `<div class="field"><label>New password</label><input id="new-password" type="password" placeholder="At least 8 characters"></div><button class="btn btn-blue full" id="update-btn">Update password</button>` : `<div class="field"><label>Email address</label><input id="email" type="email" placeholder="you@example.com"></div><button class="btn btn-blue full" id="reset-btn">Send reset link</button>`}<div class="auth-links"><a href="/login">← Back to sign in</a></div></div></main></div>`;
      return new Response(page(isReset ? "Reset password" : "Forgot password", body, isReset ? "reset" : "forgot"), { headers: { "content-type": "text/html;charset=UTF-8" } });
    }

    if (["/dashboard", "/customer", "/reseller", "/admin"].includes(path)) {
      const role = path === "/admin" ? "admin" : path === "/reseller" ? "reseller" : "customer";
      const body = `<div class="dash-layout"><aside class="sidebar">${brand}<div class="side-label">WORKSPACE</div><nav id="side-nav"><a class="side-link active" href="/dashboard"><span class="ico">▦</span>Overview</a></nav><div class="side-bottom"><a class="side-link" href="/"><span class="ico">⌂</span>Visit homepage</a><a class="side-link" href="#" onclick="event.preventDefault();document.querySelector('#logout-hidden').click()"><span class="ico">⇥</span>Sign out</a></div></aside><main class="dash-main"><header class="dash-top"><div><div class="crumb">QUICKMAX / <b id="role-label">ACCOUNT</b></div></div><div class="dash-user"><span class="avatar">Q</span><span id="welcome-name">Welcome</span></div></header><div class="dash-content"><section class="customer-buy-grid" id="customer-buy-grid" aria-label="Quick purchase services"><a class="customer-buy-card" href="/buy-airtime"><div class="customer-buy-art"><svg viewBox="0 0 160 150" role="img" aria-label="Airtime smartphone logo"><defs><linearGradient id="phoneBlue" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#72c5ff"/><stop offset="1" stop-color="#1b55dc"/></linearGradient><linearGradient id="goldCoin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe8a6"/><stop offset="1" stop-color="#e8a82e"/></linearGradient></defs><path d="M18 112 Q76 18 145 70" fill="none" stroke="#f7c969" stroke-width="4" stroke-linecap="round"/><rect x="39" y="12" width="66" height="124" rx="15" transform="rotate(-9 39 12)" fill="#07142e" stroke="#d8e8ff" stroke-width="3"/><rect x="46" y="20" width="52" height="106" rx="9" transform="rotate(-9 46 20)" fill="url(#phoneBlue)"/><path d="M66 67c-7-10 5-21 14-13l7 7-7 9c6 8 12 12 20 14l8-8 7 7c8 9-3 21-13 15-18-9-29-19-36-31z" fill="#fff" transform="rotate(-9 88 80)"/><circle cx="122" cy="112" r="25" fill="url(#goldCoin)" stroke="#fff0c7" stroke-width="3"/><path d="M122 98v28m-8-20c0-8 16-8 16 0s-16 5-16 13 16 8 16 0" fill="none" stroke="#173b7e" stroke-width="3" stroke-linecap="round"/></svg></div><div class="customer-buy-copy"><span class="customer-buy-kicker">Instant top-up</span><strong>Buy Airtime</strong><small>Send airtime to any Ghana number.</small><span class="customer-buy-cta">Buy airtime <b>→</b></span></div></a><a class="customer-buy-card data-card" href="/buy-data"><div class="customer-buy-art"><svg viewBox="0 0 160 150" role="img" aria-label="Data Wi-Fi globe logo"><defs><linearGradient id="globeBlue" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#65d5ff"/><stop offset="1" stop-color="#1760df"/></linearGradient><linearGradient id="dataGold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe7a0"/><stop offset="1" stop-color="#e6a52c"/></linearGradient></defs><circle cx="78" cy="75" r="54" fill="url(#globeBlue)" stroke="#a8ddff" stroke-width="2"/><path d="M31 70h94M78 21c-18 17-23 37-23 54s5 38 23 54m0-108c18 17 23 37 23 54s-5 38-23 54M39 43c24 13 54 13 78 0M39 107c24-13 54-13 78 0" fill="none" stroke="#d7f2ff" stroke-width="2" opacity=".7"/><path d="M45 65c19-18 47-18 66 0M56 78c13-12 31-12 44 0M69 91c6-5 12-5 18 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="78" cy="103" r="5" fill="#fff"/><rect x="92" y="100" width="60" height="35" rx="10" transform="rotate(-8 92 100)" fill="url(#dataGold)" stroke="#fff0c7" stroke-width="2"/><text x="122" y="123" text-anchor="middle" font-size="15" font-weight="900" fill="#173b7e">1GB</text></svg></div><div class="customer-buy-copy"><span class="customer-buy-kicker">Fast data bundles</span><strong>Buy Data</strong><small>Choose a bundle for any Ghana number.</small><span class="customer-buy-cta">Bundles from <span class="customer-buy-price">GH₵6</span> <b>→</b></span></div></a></section><div class="dash-title"><div><h1 id="dash-heading">Your overview</h1><p id="dash-subtitle">Your account at a glance.</p></div><a class="btn btn-blue" href="/#services">Explore services&nbsp; →</a></div><div id="dash-loading" class="loading">Loading your secure account overview…</div><section class="stat-grid" id="stats"></section><section class="panel" style="margin-top:17px"><div class="panel-head"><h3>Quick actions</h3><span class="panel-sub">Shortcuts for your account</span></div><div class="quick-actions" id="primary-actions"></div></section><div class="dash-grid"><section class="panel"><div class="panel-head"><h3>Activity overview</h3><span class="panel-sub">Illustrative weekly view</span></div><div class="chart" id="chart-area"></div><p class="panel-sub" style="margin:13px 0 0">Your chart will reflect verified platform records as analytics are connected.</p></section><section class="panel"><div class="panel-head"><h3>Recent activity</h3><span class="panel-sub">Latest updates</span></div><div id="recent-list"><div class="empty">Loading activity…</div></div></section></div><section class="panel" style="margin-top:17px"><div class="panel-head"><h3>Account workspace</h3><span class="panel-sub">QuickMax tools</span></div><div class="table-wrap"><table><thead><tr><th>AREA</th><th>ACCESS</th><th>STATUS</th></tr></thead><tbody><tr><td>Profile and account</td><td>Personal</td><td><span class="tag">Available</span></td></tr><tr><td>Orders and payments</td><td>Based on account permissions</td><td><span class="tag">Connected view</span></td></tr><tr><td>Advanced transactions</td><td>Requires configured database policies</td><td><span class="tag pending">Setup required</span></td></tr></tbody></table></div></section></div><button id="logout-hidden" class="hide" onclick="logout()"></button></main></div><nav class="mobile-nav" id="mobile-nav"><a class="active" href="/dashboard"><span>▦</span>Home</a><a href="/#services"><span>＋</span>Services</a><a href="/"><span>⌂</span>Website</a></nav>`;
      return new Response(page(role + " dashboard", body, "dashboard"), { headers: { "content-type": "text/html;charset=UTF-8" } });
    }

    if (path === "/reseller-apply") {
      const body = `${header}<section class="section"><div class="wrap" style="max-width:650px"><div class="section-head"><div class="kicker">QuickMax reseller programme</div><h2>Grow with QuickMax</h2><p>Submit your interest in becoming a reseller. Your application will be reviewed by the platform team.</p></div><div class="panel"><div id="message" class="notice hide"></div><div class="field"><label>Business or display name (optional)</label><input id="business-name" placeholder="Your business name"></div><div class="field"><label>Contact phone number</label><input id="phone" type="tel" placeholder="Your active phone number"></div><button class="btn btn-blue full" id="apply-btn">Submit reseller application</button><p class="panel-sub" style="margin:14px 0 0">You must be signed in. Do not submit payment or banking passwords in this form.</p></div></div></section>`;
      return new Response(page("Reseller application", body, "apply"), { headers: { "content-type": "text/html;charset=UTF-8" } });
    }

if (path === "/buy-airtime") {
  const body = `${header}
  <section class="section">
    <div class="wrap" style="max-width:650px">
      <div class="section-head">
        <div class="kicker">QUICKMAX SERVICES</div>
        <h2>Buy Airtime</h2>
        <p>Recharge any phone number quickly and securely.</p>
      </div>
      <div class="panel">
        <div class="field">
          <label>Select Network</label>
          <select id="airtime-network">
            <option value="MTN">MTN</option>
            <option value="Telecel">Telecel</option>
            <option value="AT Money">AT</option>
          </select>
        </div>
        <div class="field">
          <label>Recipient Phone Number</label>
          <input id="airtime-phone" type="tel" placeholder="Enter recipient number">
        </div>
        <div class="field">
          <label>Amount (GHS)</label>
          <input id="airtime-amount" type="number" min="1" placeholder="Enter amount">
        </div>
        <p class="panel-sub">Check the recipient number carefully before payment.</p>
        <button class="btn btn-blue full" type="button" disabled>Continue — Coming Soon</button>
      </div>
    </div>
  </section>`;
  return new Response(page("Buy Airtime", body, "buy"), {
    headers: { "content-type": "text/html;charset=UTF-8" }
  });
}

if (path === "/buy-data") {
  const body = `${header}
  <section class="section">
    <div class="wrap" style="max-width:650px">
      <div class="section-head">
        <div class="kicker">QUICKMAX SERVICES</div>
        <h2>Buy Data</h2>
        <p>Choose your network and enter the number receiving the data.</p>
      </div>
      <div class="panel">
        <div class="field">
          <label>Select Network</label>
          <select id="data-network">
            <option value="MTN">MTN</option>
            <option value="Telecel">Telecel</option>
            <option value="AT">AT</option>
          </select>
        </div>
        <div class="field">
          <label>Recipient Phone Number</label>
          <input id="data-phone" type="tel" placeholder="Enter recipient number">
        </div>
        <div class="field">
          <label>Select Bundle</label>
          <select id="data-bundle">
            <option value="1GB">1GB — GH₵6.00</option>
          </select>
        </div>
        <p class="panel-sub">Confirm the recipient number before proceeding.</p>
        <button class="btn btn-blue full" type="button" disabled>Continue — Coming Soon</button>
      </div>
    </div>
  </section>`;
  return new Response(page("Buy Data", body, "buy"), {
    headers: { "content-type": "text/html;charset=UTF-8" }
  });
}

    return new Response(page("Page not found", `${header}<section class="section"><div class="wrap" style="text-align:center"><h1 style="font:800 38px Manrope">Page not found</h1><p style="color:var(--muted)">The page you requested could not be found.</p><a class="btn btn-blue" href="/">Return to QuickMax</a></div></section>`), { status: 404, headers: { "content-type": "text/html;charset=UTF-8" } });
  }
};
