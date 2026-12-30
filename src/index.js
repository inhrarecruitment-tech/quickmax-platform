const SUPABASE_URL = "https://grhmrrewetlfreidkxen.supabase.co";
const SUPABASE_KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";
const APP_NAME = "QuickMax";

const EUROPE = [
  ["United Kingdom","england","🇬🇧"],["Germany","germany","🇩🇪"],["France","france","🇫🇷"],
  ["Netherlands","netherlands","🇳🇱"],["Belgium","belgium","🇧🇪"],["Spain","spain","🇪🇸"],
  ["Italy","italy","🇮🇹"],["Portugal","portugal","🇵🇹"],["Poland","poland","🇵🇱"],
  ["Sweden","sweden","🇸🇪"],["Norway","norway","🇳🇴"],["Finland","finland","🇫🇮"],
  ["Denmark","denmark","🇩🇰"],["Austria","austria","🇦🇹"],["Switzerland","switzerland","🇨🇭"],
  ["Ireland","ireland","🇮🇪"],["Czech Republic","czech","🇨🇿"],["Greece","greece","🇬🇷"],
  ["Romania","romania","🇷🇴"],["Hungary","hungary","🇭🇺"]
];

const SUPPORT = {
  whatsapp: "+16146989575",
  whatsapp_secondary: "+233249530892",
  email: "Inhra.recruitment@gmail.com",
  hours: "Mon-Sat, 8:00 AM - 8:00 PM GMT"
};

const cors = {
  "access-control-allow-origin":"*",
  "access-control-allow-headers":"content-type, authorization",
  "access-control-allow-methods":"GET, POST, PUT, PATCH, OPTIONS"
};

const json = (data, status=200) =>
  new Response(JSON.stringify(data), {
    status,
    headers:{...cors,"content-type":"application/json; charset=utf-8"}
  });

const enc = v => encodeURIComponent(String(v));
const money = n => Math.round(Number(n)*100)/100;
const safe = (v,max=200) => String(v ?? "").trim().slice(0,max);

async function bodyOf(req) {
  try { return await req.json(); }
  catch { return {}; }
}

async function db(env,table,{method="GET",query="",body,prefer="return=representation"}={}) {
  if(!env.SUPABASE_SERVICE_ROLE_KEY)
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing.");

  const r = await fetch(
    `${SUPABASE_URL}/rest/v1/${table}${query?`?${query}`:""}`,
    {
      method,
      headers:{
        apikey:env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization:`Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type":"application/json",
        Prefer:prefer
      },
      body:body===undefined?undefined:JSON.stringify(body)
    }
  );

  const t = await r.text();
  let d;
  try { d=t?JSON.parse(t):null; }
  catch { d=t; }

  if(!r.ok)
    throw new Error(d?.message||d?.details||d?.hint||`Database ${table} error (${r.status})`);

  return d;
}

async function authRequest(path,options={}) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/${path}`,{
    ...options,
    headers:{
      apikey:SUPABASE_KEY,
      "Content-Type":"application/json",
      ...(options.headers||{})
    }
  });

  const d = await r.json().catch(()=>({}));
  if(!r.ok)
    throw new Error(d.msg||d.message||d.error_description||d.error||"Authentication failed.");

  return d;
}

function token(req) {
  return (req.headers.get("authorization")||"")
    .replace(/^Bearer\s+/i,"").trim();
}

async function authUser(req) {
  const t=token(req);
  if(!t) return null;

  const r=await fetch(`${SUPABASE_URL}/auth/v1/user`,{
    headers:{
      apikey:SUPABASE_KEY,
      Authorization:`Bearer ${t}`
    }
  });

  return r.ok?r.json():null;
}

async function ensureCustomer(user,env) {
  const email=safe(user.email,254).toLowerCase();
  if(!email) throw new Error("Your account has no email address.");

  const rows=await db(env,"qm2_customers",{
    query:`select=*&auth_user_id=eq.${enc(user.id)}&limit=1`
  });

  const admin=Boolean(env.ADMIN_USER_ID&&user.id===env.ADMIN_USER_ID);
  const name=safe(
    user.user_metadata?.full_name||
    user.user_metadata?.name||
    email.split("@")[0],120
  );

  let customer;

  if(rows?.length) {
    const patch=await db(env,"qm2_customers",{
      method:"PATCH",
      query:`id=eq.${rows[0].id}`,
      body:{
        email,
        full_name:name,
        ...(admin?{is_admin:true}:{})
      }
    });
    customer=patch?.[0]||rows[0];
  } else {
    const created=await db(env,"qm2_customers",{
      method:"POST",
      body:{
        email,
        full_name:name,
        auth_user_id:user.id,
        is_admin:admin
      }
    });
    customer=created?.[0];
  }

  try {
    const p=await db(env,"profiles",{
      query:`select=id,full_name,phone,referral_code&id=eq.${enc(user.id)}&limit=1`
    });

    if(!p?.length) {
      const code=`QM${crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase()}`;

      await db(env,"profiles",{
        method:"POST",
        body:{
          id:user.id,
          full_name:name,
          phone:user.user_metadata?.phone||null,
          role:admin?"admin":"customer",
          referral_code:code
        }
      });
    }
  } catch(e) {
    console.log("Profile/referral code setup:",e.message);
  }

  return customer;
}

async function current(req,env) {
  const u=await authUser(req);
  if(!u?.id) return null;

  const c=await ensureCustomer(u,env);
  return {user:u,customer:c};
}

async function requireAdmin(req,env) {
  const x=await current(req,env);
  return x&&x.customer?.is_admin===true?x:null;
}

async function fiveSim(env,path,method="GET",payload) {
  if(!env.FIVESIM_API_KEY)
    throw new Error("FIVESIM_API_KEY is not configured.");

  const r=await fetch(`https://5sim.net/v1/${path}`,{
    method,
    headers:{
      Authorization:`Bearer ${env.FIVESIM_API_KEY}`,
      Accept:"application/json",
      "Content-Type":"application/json"
    },
    body:payload?JSON.stringify(payload):undefined
  });

  const t=await r.text();
  let d;
  try { d=t?JSON.parse(t):{}; }
  catch { d={message:t}; }

  if(!r.ok)
    throw new Error(safe(d.message||d.error||`5SIM error ${r.status}`,250));

  return d;
}

async function paystack(env,path,method="GET",payload) {
  if(!env.PAYSTACK_SECRET_KEY)
    throw new Error("PAYSTACK_SECRET_KEY is not configured.");

  const r=await fetch(`https://api.paystack.co/${path}`,{
    method,
    headers:{
      Authorization:`Bearer ${env.PAYSTACK_SECRET_KEY}`,
      "Content-Type":"application/json"
    },
    body:payload?JSON.stringify(payload):undefined
  });

  const d=await r.json().catch(()=>({}));

  if(!r.ok||!d.status)
    throw new Error(d.message||"Paystack request failed.");

  return d.data;
}

async function setting(env,key,fallback=null) {
  const rows=await db(env,"qm2_settings",{
    query:`select=setting_value&setting_key=eq.${enc(key)}&limit=1`
  });
  return rows?.[0]?.setting_value??fallback;
}

async function putSetting(env,key,value) {
  const found=await db(env,"qm2_settings",{
    query:`select=setting_key&setting_key=eq.${enc(key)}&limit=1`
  });

  if(found?.length) {
    return db(env,"qm2_settings",{
      method:"PATCH",
      query:`setting_key=eq.${enc(key)}`,
      body:{
        setting_value:value,
        updated_at:new Date().toISOString()
      }
    });
  }

  return db(env,"qm2_settings",{
    method:"POST",
    body:{setting_key:key,setting_value:value}
  });
}

async function getProducts(env,country) {
  const raw=await fiveSim(env,`guest/products/${enc(country)}/any`);
  const entries=Array.isArray(raw)
    ?raw.map(x=>[x.name||x.product||x.code,x])
    :Object.entries(raw||{});

  const rate=Number(
    env.USD_TO_GHS_RATE||
    await setting(env,"fx",{}).then(x=>x?.fallback_rate)
  );

  if(!Number.isFinite(rate)||rate<=0)
    throw new Error("Set a valid USD_TO_GHS_RATE Cloudflare secret or fallback FX rate.");

  const overrides=await db(env,"qm2_price_overrides",{
    query:`select=product,operator,selling_price_ghs&country_code=eq.${enc(country)}&limit=1000`
  });

  const ruleSet=await setting(env,"pricing_rules",[
    {scope:"default",profit_markup_ghs:100}
  ]);

  return entries.map(([name,item])=>{
    if(!name||!item||typeof item!=="object") return null;

    const operator=safe(item.operator||item.Operator||"any",60).toLowerCase();
    const cost=Number(item.Price??item.price);

    if(!Number.isFinite(cost)||cost<=0) return null;

    const slug=String(name).toLowerCase()
      .replace(/[^a-z0-9_-]/g,"-")
      .replace(/-+/g,"-")
      .replace(/^-|-$/g,"");

    const over=overrides.find(x=>
      String(x.product).toLowerCase()===String(name).toLowerCase()&&
      (x.operator===operator||x.operator==="any")
    );

    const rule=ruleSet.find(r=>
      (r.scope==="product"&&r.country_slug===country&&r.service_slug===slug)||
      (r.scope==="country"&&r.country_slug===country)||
      (r.scope==="service"&&r.service_slug===slug)
    )||ruleSet.find(r=>r.scope==="default")||{profit_markup_ghs:100};

    const price=over
      ?Number(over.selling_price_ghs)
      :rule.override_selling_price_ghs
        ?Number(rule.override_selling_price_ghs)
        :money(cost*rate+Number(rule.profit_markup_ghs||100));

    return {
      service_name:String(name),
      service_slug:String(name),
      operator,
      stock:Number(item.Qty??item.qty??0),
      selling_price_ghs:price,
      country_slug:country,
      supplier_price_usd:cost
    };
  }).filter(Boolean);
}

async function referralSummary(customer,env) {
  const codeRows=await db(env,"profiles",{
    query:`select=referral_code&id=eq.${enc(customer.auth_user_id)}&limit=1`
  });

  const code=codeRows?.[0]?.referral_code||"";

  const rows=await db(env,"qm2_referrals",{
    query:`select=*&referrer_user_id=eq.${enc(customer.id)}&order=created_at.desc`
  });

  const payouts=await db(env,"qm2_referral_payouts",{
    query:`select=*&customer_id=eq.${enc(customer.id)}`
  });

  const history=[];

  for(const r of rows) {
    let name="Customer";
    try {
      const c=await db(env,"qm2_customers",{
        query:`select=full_name&id=eq.${enc(r.referred_user_id)}&limit=1`
      });
      name=c?.[0]?.full_name||name;
    } catch {}

    history.push({...r,profiles:{name}});
  }

  const qualified=rows.filter(x=>
    x.status==="qualified"||x.status==="paid"
  );

  const earned=qualified.reduce(
    (s,x)=>s+Number(x.reward_ghs||0),0
  );

  const reserved=payouts.filter(x=>
    ["pending","approved","paid"].includes(x.status)
  ).reduce((s,x)=>s+Number(x.amount_ghs||0),0);

  return {
    referralCode:code,
    rewardPerReferralGhs:10,
    totalReferredUsers:rows.length,
    qualifiedPurchases:qualified.length,
    totalEarnedGhs:money(earned),
    availableToRequestGhs:money(Math.max(0,earned-reserved)),
    history
  };
}

async function qualifyReferral(customer,order,env) {
  const exists=await db(env,"qm2_referrals",{
    query:`select=id&referred_user_id=eq.${enc(customer.id)}&limit=1`
  });

  if(exists?.length) return;

  const profiles=await db(env,"profiles",{
    query:`select=referral_code&id=eq.${enc(customer.auth_user_id)}&limit=1`
  });

  const code=profiles?.[0]?.referral_code;
  const meta=await setting(env,`referral_for_${customer.id}`,null);
  const refCode=meta||code;

  if(!refCode) return;

  const refProfile=await db(env,"profiles",{
    query:`select=id&referral_code=eq.${enc(refCode)}&limit=1`
  });

  if(!refProfile?.length) return;

  const refCustomers=await db(env,"qm2_customers",{
    query:`select=id&auth_user_id=eq.${enc(refProfile[0].id)}&limit=1`
  });

  if(!refCustomers?.length||refCustomers[0].id===customer.id) return;

  await db(env,"qm2_referrals",{
    method:"POST",
    body:{
      referrer_user_id:refCustomers[0].id,
      referred_user_id:customer.id,
      referral_code:refCode,
      eligible_order_id:order.id,
      reward_ghs:10,
      status:"qualified",
      qualified_at:new Date().toISOString()
    }
  });
}

async function api(req,env) {
  if(req.method==="OPTIONS")
    return new Response(null,{status:204,headers:cors});

  const u=new URL(req.url);
  const p=u.pathname;
  const m=req.method;

  if(p==="/api/health")
    return json({
      success:true,
      app:APP_NAME,
      authentication:"Supabase email/password",
      fiveSim:!!env.FIVESIM_API_KEY,
      paystack:!!env.PAYSTACK_SECRET_KEY,
      exchangeRateConfigured:!!env.USD_TO_GHS_RATE
    });

  if(p==="/api/config/public"&&m==="GET") {
    const ps=await setting(env,"platform_settings",{});
    const reward=Number(await setting(env,"referral_reward_ghs",10));

    return json({
      currencySymbol:"GH₵",
      paystackPublicKey:env.PAYSTACK_PUBLIC_KEY||"",
      paystackConfigured:!!(env.PAYSTACK_PUBLIC_KEY&&env.PAYSTACK_SECRET_KEY),
      dataStorefrontUrl:"https://quickmax.datagod.store",
      dataCatalog:{},
      referralRewardGhs:reward,
      supportInfo:{...SUPPORT,...ps,hours:SUPPORT.hours}
    });
  }

  if(p==="/api/auth/register"&&m==="POST") {
    const b=await bodyOf(req);
    const name=safe(b.name,120);
    const email=safe(b.email,254).toLowerCase();
    const password=String(b.password||"");

    if(!name||!email||password.length<6)
      return json({error:"Enter your name, a valid email and a password of at least 6 characters."},400);

    const a=await authRequest("signup",{
      method:"POST",
      body:JSON.stringify({
        email,
        password,
        data:{full_name:name,phone:safe(b.phone,40)}
      })
    });

    if(!a.access_token||!a.user)
      return json({error:"Account created. Check your email to confirm it, then log in."},202);

    const c=await ensureCustomer(a.user,env);

    if(b.referralCode) {
      const ref=safe(b.referralCode,30).toUpperCase();
      await putSetting(env,`referral_for_${c.id}`,ref);
    }

    return json({
      access_token:a.access_token,
      user:{
        id:a.user.id,
        email:a.user.email,
        name:c.full_name,
        phone:c.phone||b.phone||"",
        created_at:a.user.created_at,
        isAdmin:c.is_admin===true
      }
    });
  }

  if(p==="/api/auth/login"&&m==="POST") {
    const b=await bodyOf(req);
    const email=safe(b.email,254).toLowerCase();
    const password=String(b.password||"");

    const a=await authRequest("token?grant_type=password",{
      method:"POST",
      body:JSON.stringify({email,password})
    });

    const c=await ensureCustomer(a.user,env);

    return json({
      access_token:a.access_token,
      user:{
        id:a.user.id,
        email:a.user.email,
        name:c.full_name,
        phone:c.phone||"",
        created_at:a.user.created_at,
        isAdmin:c.is_admin===true
      }
    });
  }

  if(p==="/api/auth/forgot-password"&&m==="POST") {
    const b=await bodyOf(req);
    if(!b.email)
      return json({error:"Enter your email address."},400);

    await authRequest("recover",{
      method:"POST",
      body:JSON.stringify({
        email:safe(b.email,254).toLowerCase(),
        redirect_to:`${u.origin}/`
      })
    });

    return json({
      message:"If an account exists for that email, password reset instructions have been sent."
    });
  }

  const session=await current(req,env);

  if(p==="/api/auth/me"&&m==="GET") {
    if(!session) return json({error:"Please log in again."},401);

    return json({
      user:{
        id:session.user.id,
        email:session.user.email,
        name:session.customer.full_name,
        phone:session.customer.phone||"",
        created_at:session.user.created_at,
        isAdmin:session.customer.is_admin===true
      }
    });
  }

  if(!session) return json({error:"Please log in."},401);
  const c=session.customer;

  if(p==="/api/deposits/upload"&&m==="POST") {
    const serviceKey=env.SUPABASE_SERVICE_ROLE_KEY;
    if(!serviceKey)
      return json({error:"Receipt storage is not configured. Contact QuickMax support."},503);

    const form=await req.formData();
    const file=form.get("receipt");
    if(!file||typeof file.arrayBuffer!=="function")
      return json({error:"Choose a receipt image or PDF."},400);

    const allowed=["image/jpeg","image/png","image/webp","application/pdf"];
    if(!allowed.includes(file.type))
      return json({error:"Receipt must be a JPG, PNG, WEBP or PDF file."},400);
    if(file.size<=0||file.size>8*1024*1024)
      return json({error:"Receipt must be larger than 0 bytes and no more than 8 MB."},400);

    const bucket="qm2-deposit-receipts";
    const storageHeaders={
      apikey:serviceKey,
      Authorization:"Bearer "+serviceKey
    };
    const bucketCheck=await fetch(SUPABASE_URL+"/storage/v1/bucket/"+bucket,{
      headers:storageHeaders
    });

    if(bucketCheck.status===404) {
      const created=await fetch(SUPABASE_URL+"/storage/v1/bucket",{
        method:"POST",
        headers:{...storageHeaders,"Content-Type":"application/json"},
        body:JSON.stringify({
          id:bucket,
          name:bucket,
          public:false,
          file_size_limit:8*1024*1024,
          allowed_mime_types:allowed
        })
      });
      if(!created.ok&&created.status!==409)
        throw new Error("Could not prepare private receipt storage.");
    } else if(!bucketCheck.ok) {
      throw new Error("Could not check private receipt storage.");
    }

    const original=safe(file.name,100).replace(/[^a-zA-Z0-9._-]/g,"_")||"receipt";
    const objectPath=session.user.id+"/"+Date.now()+"-"+crypto.randomUUID()+"-"+original;
    const encodedPath=objectPath.split("/").map(enc).join("/");
    const uploaded=await fetch(SUPABASE_URL+"/storage/v1/object/"+bucket+"/"+encodedPath,{
      method:"POST",
      headers:{
        ...storageHeaders,
        "Content-Type":file.type,
        "x-upsert":"false"
      },
      body:await file.arrayBuffer()
    });

    if(!uploaded.ok) {
      const detail=await uploaded.json().catch(()=>({}));
      throw new Error(detail.message||"Receipt upload failed. Please try again.");
    }

    const signed=await fetch(SUPABASE_URL+"/storage/v1/object/sign/"+bucket+"/"+encodedPath,{
      method:"POST",
      headers:{...storageHeaders,"Content-Type":"application/json"},
      body:JSON.stringify({expiresIn:604800})
    });
    const signedData=await signed.json().catch(()=>({}));
    if(!signed.ok||!(signedData.signedURL||signedData.signedUrl))
      throw new Error("Receipt uploaded, but a secure sharing link could not be created. Contact support.");

    const signedPath=signedData.signedURL||signedData.signedUrl;
    const receiptUrl=signedPath.startsWith("http")
      ?signedPath
      :SUPABASE_URL+"/storage/v1"+(signedPath.startsWith("/")?signedPath:"/"+signedPath);

    return json({
      success:true,
      receiptUrl,
      fileName:original,
      expiresInSeconds:604800
    });
  }

  if(p==="/api/marketplace/countries"&&m==="GET") {
    const disabled=await setting(env,"disabled_countries",[]);

    return json({
      countries:EUROPE.filter(x=>!disabled.includes(x[1])).map(x=>({
        country_name:x[0],
        country_slug:x[1],
        flag:x[2],
        enabled:true
      }))
    });
  }

  if(p==="/api/marketplace/products"&&m==="GET") {
    const country=safe(u.searchParams.get("country"),30).toLowerCase();

    if(!EUROPE.some(x=>x[1]===country))
      return json({error:"Country is not supported."},400);

    const products=await getProducts(env,country);
    const disabled=await setting(env,"disabled_services",[]);

    return json({
      products:products.filter(x=>
        !disabled.includes(`${country}:${x.service_slug}`)
      )
    });
  }

  if(p==="/api/orders"&&m==="GET") {
    const orders=await db(env,"qm2_orders",{
      query:`select=*&customer_id=eq.${enc(c.id)}&order=created_at.desc&limit=100`
    });

    const sms=[];
    const countries=Object.fromEntries(EUROPE.map(x=>[x[1],x[0]]));

    return json({
      orders:(orders||[]).map(o=>({
        id:o.id,
        order_code:o.payment_reference||String(o.id).slice(0,8),
        phone_number:o.phone||"Pending",
        country_name:countries[o.country]||o.country,
        service_name:o.product||o.service,
        selling_price_ghs:Number(o.selling_price_ghs||0),
        status:o.status,
        created_at:o.created_at
      })),
      sms
    });
  }

  if(p==="/api/orders/initialize-payment"&&m==="POST") {
    const b=await bodyOf(req);
    const country=safe(b.country_slug,30).toLowerCase();
    const service=safe(b.service_slug,80);
    const operator=safe(b.operator||"any",60).toLowerCase();

    if(!EUROPE.some(x=>x[1]===country)||!service)
      return json({error:"Choose a valid country and service."},400);

    const products=await getProducts(env,country);
    const found=products.find(x=>
      x.service_name.toLowerCase()===service.toLowerCase()&&
      (x.operator===operator||operator==="any")
    );

    if(!found)
      return json({error:"This service is no longer available. Refresh the list."},404);

    if(found.stock<=0)
      return json({error:"This service is currently out of stock."},409);

    const reference=`QM${Date.now()}${crypto.randomUUID().replace(/-/g,"").slice(0,10).toUpperCase()}`;

    const rows=await db(env,"qm2_orders",{
      method:"POST",
      body:{
        customer_id:c.id,
        service:"virtual_number",
        country,
        country_code:country,
        operator,
        product:found.service_name,
        supplier:"5SIM",
        supplier_cost_usd:found.supplier_price_usd,
        selling_price_ghs:found.selling_price_ghs,
        status:"awaiting_payment",
        payment_status:"pending",
        payment_reference:reference
      }
    });

    const order=rows?.[0];

    try {
      await paystack(env,"transaction/initialize","POST",{
        email:c.email,
        amount:Math.round(found.selling_price_ghs*100),
        currency:"GHS",
        reference,
        channels:["mobile_money","card"],
        callback_url:`${u.origin}/?payment=return`,
        metadata:{
          app:"QuickMax",
          order_id:order.id,
          customer_id:c.id
        }
      });
    } catch(e) {
      await db(env,"qm2_orders",{
        method:"PATCH",
        query:`id=eq.${enc(order.id)}`,
        body:{
          status:"payment_init_failed",
          supplier_status:e.message
        }
      });
      throw e;
    }

    return json({
      amountPesewas:Math.round(found.selling_price_ghs*100),
      reference
    });
  }

  if(p==="/api/orders/verify-and-fulfill"&&m==="POST") {
    const b=await bodyOf(req);
    const reference=safe(b.reference,100);

    if(!reference)
      return json({error:"Payment reference is missing."},400);

    const list=await db(env,"qm2_orders",{
      query:`select=*&customer_id=eq.${enc(c.id)}&payment_reference=eq.${enc(reference)}&limit=1`
    });

    const o=list?.[0];
    if(!o) return json({error:"Order not found."},404);

    if(o.supplier_order_id&&o.phone)
      return json({order:{phone_number:o.phone}});

    const paid=await paystack(env,`transaction/verify/${enc(reference)}`);

    if(
      paid.status!=="success"||
      paid.currency!=="GHS"||
      Number(paid.amount)!==Math.round(Number(o.selling_price_ghs)*100)||
      paid.reference!==reference||
      paid.metadata?.order_id!==o.id||
      paid.metadata?.customer_id!==c.id
    ) {
      return json({
        error:"Payment could not be verified. Do not pay again; contact support if money was deducted."
      },402);
    }

    const claim=await db(env,"qm2_orders",{
      method:"PATCH",
      query:`id=eq.${enc(o.id)}&status=eq.awaiting_payment`,
      body:{
        status:"processing",
        payment_status:"success"
      }
    });

    if(!claim?.length) {
      const latest=await db(env,"qm2_orders",{
        query:`select=*&id=eq.${enc(o.id)}&limit=1`
      });

      if(latest?.[0]?.supplier_order_id)
        return json({order:{phone_number:latest[0].phone}});

      return json({
        error:"Payment is confirmed and your order is being processed. Please refresh shortly; do not pay again."
      },409);
    }

    try {
      const purchased=await fiveSim(
        env,
        `user/buy/activation/${enc(o.country)}/${enc(o.operator)}/${enc(o.product)}`
      );

      if(!purchased?.id||!purchased?.phone)
        throw new Error("5SIM did not return a phone number and order ID.");

      await db(env,"qm2_orders",{
        method:"PATCH",
        query:`id=eq.${enc(o.id)}`,
        body:{
          supplier_order_id:String(purchased.id),
          phone:purchased.phone,
          supplier_status:purchased.status||"PENDING",
          status:"active",
          payment_status:"success"
        }
      });

      await qualifyReferral(c,o,env);

      return json({order:{phone_number:purchased.phone}});
    } catch(e) {
      await db(env,"qm2_orders",{
        method:"PATCH",
        query:`id=eq.${enc(o.id)}`,
        body:{
          status:"supplier_failed",
          payment_status:"success",
          supplier_status:safe(e.message,240)
        }
      });

      return json({
        error:"Payment was received, but the number supplier could not complete the order. Contact QuickMax support for a refund review. Do not pay again."
      },502);
    }
  }

  const smsMatch=p.match(/^\/api\/orders\/([0-9a-f-]+)\/check-sms$/i);

  if(smsMatch&&m==="POST") {
    const rows=await db(env,"qm2_orders",{
      query:`select=*&id=eq.${enc(smsMatch[1])}&customer_id=eq.${enc(c.id)}&limit=1`
    });

    const o=rows?.[0];
    if(!o) return json({error:"Order not found."},404);
    if(!o.supplier_order_id) return json({sms:[]});

    const result=await fiveSim(env,`user/check/${enc(o.supplier_order_id)}`);

    const msgs=(result.sms||[]).map(x=>({
      sender:x.sender||"",
      otp_code:x.code||"",
      message_text:x.text||"",
      received_at:x.date||new Date().toISOString()
    }));

    if(result.status==="FINISHED") {
      await db(env,"qm2_orders",{
        method:"PATCH",
        query:`id=eq.${enc(o.id)}`,
        body:{
          status:"completed",
          supplier_status:"FINISHED",
          verification_code:msgs[0]?.otp_code||o.verification_code
        }
      });
    }

    return json({sms:msgs});
  }

  if(p==="/api/referrals"&&m==="GET")
    return json(await referralSummary(c,env));

  if(p==="/api/referrals/request-payout"&&m==="POST") {
    const b=await bodyOf(req);
    const network=safe(b.network,40);
    const number=safe(b.momoNumber,40);

    if(!network||!number)
      return json({error:"Enter your MoMo network and number."},400);

    const summary=await referralSummary(c,env);

    if(summary.availableToRequestGhs<=0)
      return json({error:"You have no referral earnings available for payout."},400);

    if(summary.availableToRequestGhs<10)
      return json({error:"Minimum referral payout is GH₵10."},400);

    await db(env,"qm2_referral_payouts",{
      method:"POST",
      body:{
        customer_id:c.id,
        amount_ghs:summary.availableToRequestGhs,
        network,
        momo_number:number,
        status:"pending"
      }
    });

    return json({success:true});
  }

  if(p==="/api/account/profile"&&m==="PUT") {
    const b=await bodyOf(req);
    const name=safe(b.name,120);
    const phone=safe(b.phone,40);

    if(!name)
      return json({error:"Name is required."},400);

    const rows=await db(env,"qm2_customers",{
      method:"PATCH",
      query:`id=eq.${enc(c.id)}`,
      body:{full_name:name,phone}
    });

    return json({
      user:{
        id:session.user.id,
        email:session.user.email,
        name:rows?.[0]?.full_name||name,
        phone:rows?.[0]?.phone||phone,
        created_at:session.user.created_at,
        isAdmin:c.is_admin===true
      }
    });
  }

  if(p==="/api/support/tickets"&&m==="GET") {
    const tickets=await db(env,"qm2_support_tickets",{
      query:`select=id,subject,status,created_at,updated_at,admin_reply&customer_id=eq.${enc(c.id)}&order=created_at.desc&limit=50`
    });

    return json({tickets});
  }

  if(p==="/api/support/tickets"&&m==="POST") {
    const b=await bodyOf(req);
    const subject=safe(b.subject,150);
    const message=safe(b.message,4000);

    if(!subject||!message)
      return json({error:"Enter a subject and message."},400);

    await db(env,"qm2_support_tickets",{
      method:"POST",
      body:{
        customer_id:c.id,
        subject,
        message,
        status:"open"
      }
    });

    return json({success:true});
  }

  if(p.startsWith("/api/admin/")) {
    const admin=await requireAdmin(req,env);
    if(!admin) return json({error:"Owner access only."},403);

    if(p==="/api/admin/overview"&&m==="GET") {
      const orders=await db(env,"qm2_orders",{
        query:"select=selling_price_ghs,supplier_cost_usd,status,payment_status,created_at&limit=5000"
      });

      const done=orders.filter(x=>x.payment_status==="success");
      const sales=done.reduce((s,x)=>s+Number(x.selling_price_ghs||0),0);
      const cost=done.reduce((s,x)=>s+Number(x.supplier_cost_usd||0)*Number(env.USD_TO_GHS_RATE||0),0);

      const rules=await setting(env,"pricing_rules",[
        {scope:"default",profit_markup_ghs:100}
      ]);

      const fx=await setting(env,"fx",{
        fallback_rate:Number(env.USD_TO_GHS_RATE||12),
        use_fallback_only:false
      });

      const ps=await setting(env,"platform_settings",{});
      const disabled=await setting(env,"disabled_countries",[]);

      return json({
        financials:{
          totalSalesGhs:money(sales),
          totalSupplierGhs:money(cost),
          totalGrossProfitGhs:money(sales-cost),
          totalFeesGhs:0,
          netProfitEstimateGhs:money(sales-cost),
          successfulPurchases:done.length,
          pendingOrders:orders.filter(x=>x.payment_status==="pending").length,
          failedOrders:orders.filter(x=>["supplier_failed","failed"].includes(x.status)).length
        },
        platformSettings:ps,
        rules,
        fx:{
          ...fx,
          rate:Number(env.USD_TO_GHS_RATE||fx.fallback_rate)
        },
        countries:EUROPE.map(x=>({
          country_name:x[0],
          country_slug:x[1],
          flag:x[2],
          enabled:!disabled.includes(x[1])
        })),
        services:[]
      });
    }

    if(p==="/api/admin/supplier-status"&&m==="GET") {
      try {
        const b=await fiveSim(env,"user/profile");
        return json({
          connected:true,
          balance:b.balance??null,
          supplier_currency:b.currency||"USD"
        });
      } catch(e) {
        return json({
          connected:false,
          error:e.message,
          balance:null,
          supplier_currency:"USD"
        });
      }
    }

    if(p==="/api/admin/pricing-preview"&&m==="GET") {
      const country=safe(u.searchParams.get("country"),30).toLowerCase();
      const products=await getProducts(env,country);

      const orders=await db(env,"qm2_orders",{
        query:`select=product,selling_price_ghs,supplier_cost_usd,status,country&country=eq.${enc(country)}&payment_status=eq.success&limit=1000`
      });

      const rate=Number(env.USD_TO_GHS_RATE||12);

      const rows=products.map(x=>{
        const sales=orders.filter(o=>o.product===x.service_name);

        return {
          service_slug:x.service_slug,
          operator:x.operator,
          availability:x.stock,
          supplier_price_usd:x.supplier_price_usd,
          supplier_cost_ghs:money(x.supplier_price_usd*rate),
          profit_markup_ghs:money(x.selling_price_ghs-x.supplier_price_usd*rate),
          selling_price_ghs:x.selling_price_ghs,
          completed_sales:sales.length,
          gross_profit_ghs:money(
            sales.reduce((s,o)=>
              s+Number(o.selling_price_ghs||0)-Number(o.supplier_cost_usd||0)*rate,0
            )
          )
        };
      });

      return json({rows});
    }

    if(p==="/api/admin/pricing-rules"&&m==="POST") {
      const b=await bodyOf(req);
      let rules=await setting(env,"pricing_rules",[
        {scope:"default",profit_markup_ghs:100}
      ]);

      const rule={
        scope:safe(b.scope,20),
        country_slug:safe(b.country_slug,30),
        service_slug:safe(b.service_slug,80),
        profit_markup_ghs:Math.max(0,Number(b.profit_markup_ghs||0)),
        override_selling_price_ghs:b.override_selling_price_ghs
          ?Number(b.override_selling_price_ghs):null
      };

      if(
        !["default","country","service","product"].includes(rule.scope)||
        !Number.isFinite(rule.profit_markup_ghs)||
        (rule.override_selling_price_ghs!==null&&
          (!Number.isFinite(rule.override_selling_price_ghs)||rule.override_selling_price_ghs<=0))
      ) {
        return json({error:"Invalid pricing rule."},400);
      }

      rules=rules.filter(x=>
        !(x.scope===rule.scope&&
          x.country_slug===rule.country_slug&&
          x.service_slug===rule.service_slug)
      );

      rules.push(rule);
      await putSetting(env,"pricing_rules",rules);

      return json({success:true});
    }

    if(p==="/api/admin/fx-settings"&&m==="PUT") {
      const b=await bodyOf(req);
      const rate=Number(b.fallback_rate);

      if(!Number.isFinite(rate)||rate<=0)
        return json({error:"Enter a valid exchange rate."},400);

      await putSetting(env,"fx",{
        fallback_rate:rate,
        use_fallback_only:!!b.use_fallback_only
      });

      return json({success:true});
    }

    if(p==="/api/admin/platform-settings"&&m==="PUT") {
      const b=await bodyOf(req);

      await putSetting(env,"platform_settings",{
        support_whatsapp:safe(b.support_whatsapp,40),
        support_email:safe(b.support_email,254)
      });

      return json({success:true});
    }

    if(p==="/api/admin/toggle-availability"&&m==="PUT") {
      const b=await bodyOf(req);

      if(b.type==="country") {
        let d=await setting(env,"disabled_countries",[]);
        d=b.enabled?d.filter(x=>x!==b.slug):[...new Set([...d,safe(b.slug,30)])];
        await putSetting(env,"disabled_countries",d);
      } else if(b.type==="service") {
        let d=await setting(env,"disabled_services",[]);
        const key=`${safe(b.country_slug,30)}:${safe(b.slug,80)}`;
        d=b.enabled?d.filter(x=>x!==key):[...new Set([...d,key])];
        await putSetting(env,"disabled_services",d);
      } else {
        return json({error:"Unknown availability type."},400);
      }

      return json({success:true});
    }

    if(p==="/api/admin/sync-5sim-countries"&&m==="POST") {
      const raw=await fiveSim(env,"guest/countries");

      return json({
        success:true,
        availableCountries:Object.keys(raw||{}).length,
        message:"5SIM country availability checked."
      });
    }
  }

  return json({error:"API route not found."},404);
}

export default {
  async fetch(request,env,ctx) {
    try {
      const url=new URL(request.url);

      if(url.pathname.startsWith("/api/"))
        return await api(request,env);

      if(env.ASSETS)
        return env.ASSETS.fetch(request);

      return new Response("QuickMax assets binding is not configured.",{status:503});
    } catch(e) {
      console.error("QuickMax Worker error:",e);
      return json({error:safe(e.message||"Unexpected server error.",300)},500);
    }
  }
};