
const SUPABASE_URL = "https://grhmrrewetlfreidkxen.supabase.co";
const SUPABASE_KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";
const APP_NAME = "QuickMax";
const SUPPORT_NUMBER = "16146989575";

const EUROPE = [
  ["United Kingdom","england"],["Germany","germany"],
  ["France","france"],["Netherlands","netherlands"],
  ["Belgium","belgium"],["Spain","spain"],["Italy","italy"],
  ["Portugal","portugal"],["Poland","poland"],["Sweden","sweden"],
  ["Norway","norway"],["Finland","finland"],["Denmark","denmark"],
  ["Austria","austria"],["Switzerland","switzerland"],
  ["Ireland","ireland"],["Czech Republic","czech"],
  ["Greece","greece"],["Romania","romania"],["Hungary","hungary"]
];

const json = (data,status=200) => new Response(JSON.stringify(data),{
  status,
  headers:{
    "content-type":"application/json; charset=utf-8",
    "access-control-allow-origin":"*",
    "access-control-allow-headers":"content-type, authorization",
    "access-control-allow-methods":"GET, POST, PATCH, OPTIONS"
  }
});

async function db(env,table,{method="GET",query="",body,prefer="return=representation"}={}) {
  const response=await fetch(
    `${SUPABASE_URL}/rest/v1/${table}${query?"?"+query:""}`,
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
  const text=await response.text();
  let data;
  try{data=text?JSON.parse(text):null}catch{data=text}
  if(!response.ok) throw new Error(data?.message||data?.details||`Database error ${response.status}`);
  return data;
}

async function authUser(token) {
  if(!token) return null;
  const response=await fetch(`${SUPABASE_URL}/auth/v1/user`,{
    headers:{apikey:SUPABASE_KEY,Authorization:`Bearer ${token}`}
  });
  if(!response.ok) return null;
  return response.json();
}

function bearer(request) {
  return request.headers.get("authorization")?.replace(/^Bearer\s+/i,"")||"";
}

async function getCustomer(request,env) {
  const user=await authUser(bearer(request));
  if(!user?.id) return null;

  const rows=await db(env,"qm2_customers",{
    query:`select=*&auth_user_id=eq.${encodeURIComponent(user.id)}&limit=1`
  });

  return rows?.[0]||null;
}

async function requireAdmin(request,env) {
  const customer=await getCustomer(request,env);
  return customer?.is_admin===true?customer:null;
}

async function ensureAccount(request,env) {
  const user=await authUser(bearer(request));
  if(!user?.id) return {error:"Please log in again.",status:401};

  const email=String(user.email||"").trim().toLowerCase();
  const name=String(user.user_metadata?.full_name||user.user_metadata?.name||email.split("@")[0]).trim();

  if(!email) return {error:"Your account does not have an email address.",status:400};

  const existing=await db(env,"qm2_customers",{
    query:`select=*&auth_user_id=eq.${encodeURIComponent(user.id)}&limit=1`
  });

  const isAdmin=Boolean(env.ADMIN_USER_ID&&user.id===env.ADMIN_USER_ID);

  if(existing?.length) {
    const customer=existing[0];
    const updated=await db(env,"qm2_customers",{
      method:"PATCH",
      query:`id=eq.${customer.id}`,
      body:{
        email,
        full_name:name||customer.full_name,
        ...(isAdmin?{is_admin:true}:{})
      }
    });
    return {customer:updated?.[0]||customer};
  }

  const created=await db(env,"qm2_customers",{
    method:"POST",
    body:{
      email,
      full_name:name,
      auth_user_id:user.id,
      is_admin:isAdmin
    }
  });

  return {customer:created?.[0]};
}


async function fiveSim(env,path) {
  if(!env.FIVESIM_API_KEY)
    throw new Error("5SIM_API_KEY is not configured.");

  const response=await fetch(`https://5sim.net/v1/${path}`,{
    method:"GET",
    headers:{
      Authorization:`Bearer ${env.FIVESIM_API_KEY}`,
      Accept:"application/json"
    }
  });

  const text=await response.text();

  let data;
  try {
    data=text?JSON.parse(text):{};
  } catch {
    data={message:"Invalid response received from 5SIM."};
  }

  if(!response.ok) {
    const message=String(data.message||data.error||"5SIM request failed.");
    throw new Error(message.slice(0,250));
  }

  return data;
}

async function paystack(env,path,options={}) {
  if(!env.PAYSTACK_SECRET_KEY) throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  const response=await fetch(`https://api.paystack.co/${path}`,{
    method:options.method||"GET",
    headers:{
      Authorization:`Bearer ${env.PAYSTACK_SECRET_KEY}`,
      "Content-Type":"application/json"
    },
    body:options.body?JSON.stringify(options.body):undefined
  });
  const data=await response.json();
  if(!response.ok||!data.status) throw new Error(data.message||"Paystack request failed.");
  return data.data;
}

async function handleApi(request,env) {
  if(request.method==="OPTIONS") return new Response(null,{status:204});
  if(!env.SUPABASE_SERVICE_ROLE_KEY)
    return json({error:"SUPABASE_SERVICE_ROLE_KEY is missing from Worker secrets."},500);

  const url=new URL(request.url);
  const path=url.pathname;
  const method=request.method;

  if(path==="/api/health") {
    return json({
      success:true,
      app:APP_NAME,
      authentication:"Supabase email and password",
      fiveSim:Boolean(env.FIVESIM_API_KEY),
      paystack:Boolean(env.PAYSTACK_SECRET_KEY),
      exchangeRateConfigured:Boolean(env.USD_TO_GHS_RATE)
    });
  }

  // Create or link the customer record after Supabase email login.
  if(path==="/api/account/ensure"&&method==="POST") {
    const result=await ensureAccount(request,env);
    if(result.error) return json({error:result.error},result.status);
    return json({success:true,customer:result.customer});
  }

  if(path==="/api/me"&&method==="GET") {
    const customer=await getCustomer(request,env);
    if(!customer) return json({error:"Please log in again."},401);
    return json({success:true,customer});
  }

 
if(path==="/api/5sim/products"&&method==="GET") {
    if(!await getCustomer(request,env))
      return json({error:"Please log in."},401);

    if(!env.USD_TO_GHS_RATE||
       !Number.isFinite(Number(env.USD_TO_GHS_RATE))||
       Number(env.USD_TO_GHS_RATE)<=0)
      return json({error:"USD_TO_GHS_RATE is not configured correctly."},503);

    const country=String(url.searchParams.get("country")||"").toLowerCase();
    const operator=String(url.searchParams.get("operator")||"any").toLowerCase();

    if(!/^[a-z0-9_-]{2,30}$/.test(country)||
       !/^[a-z0-9_-]{2,30}$/.test(operator))
      return json({error:"Invalid country or operator."},400);

    const rawProducts=await fiveSim(
      env,
      `guest/products/${country}/${operator}`
    );

    const entries=Array.isArray(rawProducts)
      ?rawProducts.map(item=>[
          String(item.name||item.product||item.code||"").toLowerCase(),
          item
        ])
      :rawProducts&&typeof rawProducts==="object"
        ?Object.entries(rawProducts).map(([name,item])=>[
            String(name).toLowerCase(),
            item
          ])
        :[];

    const overrides=await db(env,"qm2_price_overrides",{
      query:`select=product,selling_price_ghs&country_code=eq.${country}&operator=eq.${operator}&limit=1000`
    });

    const overrideMap=new Map(
      (overrides||[]).map(item=>[
        String(item.product||"").toLowerCase(),
        Number(item.selling_price_ghs)
      ])
    );

    const rate=Number(env.USD_TO_GHS_RATE);

    const products=entries
      .filter(([name,item])=>
        name&&item&&typeof item==="object"
      )
      .map(([name,item])=>{
        const supplierCost=Number(item.Price??item.price);

        if(!Number.isFinite(supplierCost)||supplierCost<=0)
          return null;

        const automaticPrice=
          Math.ceil((supplierCost*rate+100)*100)/100;

        const manualPrice=overrideMap.get(name);

        const sellingPrice=
          manualPrice!==undefined&&
          Number.isFinite(manualPrice)&&
          manualPrice>0
            ?manualPrice
            :automaticPrice;

        return {
  name,
  Category:item.Category??item.category??"activation",
  Qty:item.Qty??item.qty??0,
  selling_price_ghs:sellingPrice
};
      })
      .filter(Boolean);

    return json({
  success:true,
  country,
  operator,
  currency:"GHS",
  products
});
  }

 
if(path==="/api/order/create"&&method==="POST") {
  const customer=await getCustomer(request,env);
  if(!customer)
    return json({error:"Please log in."},401);

  if(!env.PAYSTACK_SECRET_KEY)
    return json({error:"Paystack is not configured."},503);

  const rate=Number(env.USD_TO_GHS_RATE);

  if(!Number.isFinite(rate)||rate<=0)
    return json({error:"Set a valid USD_TO_GHS_RATE in Worker secrets."},503);

  const body=await request.json();

  const country=String(body.country||"").toLowerCase();
  const operator=String(body.operator||"any").toLowerCase();
  const product=String(body.product||"").toLowerCase();

  if(!/^[a-z0-9_-]{2,30}$/.test(country)||
     !/^[a-z0-9_-]{2,30}$/.test(operator)||
     !/^[a-z0-9_-]{1,50}$/.test(product))
    return json({error:"Invalid product selection."},400);

  const products=await fiveSim(
    env,
    `guest/products/${country}/${operator}`
  );

  let found=null;

  if(Array.isArray(products)) {
    found=products.find(item=>
      String(item.name||item.product||item.code||"")
        .toLowerCase()===product
    );
  } else if(products&&typeof products==="object") {
    const entry=Object.entries(products).find(([name])=>
      String(name).toLowerCase()===product
    );

    if(entry) found=entry[1];
  }

  if(!found||typeof found!=="object")
    return json({
      error:"This product is not currently available from 5SIM."
    },404);

  const supplierCost=Number(found.Price??found.price);

  if(!Number.isFinite(supplierCost)||supplierCost<=0)
    return json({error:"Invalid supplier product price."},400);

  const overrides=await db(env,"qm2_price_overrides",{
    query:`select=selling_price_ghs&country_code=eq.${country}&operator=eq.${operator}&product=eq.${product}&limit=1`
  });

  const automaticPrice=
    Math.ceil((supplierCost*rate+100)*100)/100;

  let sellingPrice=automaticPrice;

  if(overrides&&overrides.length) {
    const manualPrice=Number(overrides[0].selling_price_ghs);

    if(!Number.isFinite(manualPrice)||manualPrice<=0)
      return json({error:"The manual selling price is invalid."},500);

    sellingPrice=manualPrice;
  }

  const reference=
    "QM"+Date.now()+
    crypto.randomUUID().replace(/-/g,"").slice(0,10).toUpperCase();

  const order=await db(env,"qm2_orders",{
    method:"POST",
    body:{
      customer_id:customer.id,
      service:"virtual_number",
      country,
      country_code:country,
      operator,
      product,
      supplier:"5SIM",
      supplier_cost_usd:supplierCost,
      selling_price_ghs:sellingPrice,
      status:"awaiting_payment",
      payment_status:"pending",
      payment_reference:reference
    }
  });

  const checkout=await paystack(env,"transaction/initialize",{
    method:"POST",
    body:{
      email:customer.email,
      amount:Math.round(sellingPrice*100),
      currency:"GHS",
      reference,
      channels:["mobile_money","card"],
      callback_url:`${url.origin}/?payment=return`,
      metadata:{
        app:"QuickMax",
        order_id:order[0].id,
        customer_id:customer.id
      }
    }
  });

  return json({
    success:true,
    order_id:order[0].id,
    price_ghs:sellingPrice,
    checkout_url:checkout.authorization_url,
    reference
  });
}

  
if(path==="/api/order/verify"&&method==="POST") {
  const customer=await getCustomer(request,env);
  if(!customer)
    return json({error:"Please log in."},401);

  const body=await request.json();
  const reference=String(body.reference||"");

  if(!/^[A-Za-z0-9.=_-]{8,100}$/.test(reference))
    return json({error:"Invalid payment reference."},400);

  const orders=await db(env,"qm2_orders",{
    query:`select=*&payment_reference=eq.${reference}&customer_id=eq.${customer.id}&limit=1`
  });

  const order=orders?.[0];

  if(!order)
    return json({error:"Order not found."},404);

  if(order.status==="active"&&order.supplier_order_id)
    return json({
      success:true,
      order_id:order.id,
      phone:order.phone,
      message:"This order has already been processed."
    });

  if(order.status==="processing")
    return json({
      success:true,
      processing:true,
      message:"Your payment is confirmed and your number order is being processed. Please wait."
    });

  if(order.status==="supplier_failed")
    return json({
      success:false,
      paid:true,
      refund_required:true,
      message:"Your payment was received, but fulfilment failed. Please contact QuickMax support."
    },502);

  const payment=await paystack(
    env,
    `transaction/verify/${encodeURIComponent(reference)}`
  );

  if(payment.status!=="success"||
     payment.currency!=="GHS"||
     Number(payment.amount)!==Math.round(Number(order.selling_price_ghs)*100)||
     payment.reference!==reference)
    return json({
      error:"Payment has not been confirmed. Do not pay again yet."
    },402);

  // Atomically claim the order so only one request can fulfil it.
  let claimed=await db(env,"qm2_orders",{
    method:"PATCH",
    query:`id=eq.${order.id}&status=eq.awaiting_payment`,
    body:{
      payment_status:"success",
      status:"processing"
    }
  });

  // Support orders that were already marked paid by the previous version.
  if(!claimed?.length){
    claimed=await db(env,"qm2_orders",{
      method:"PATCH",
      query:`id=eq.${order.id}&status=eq.paid`,
      body:{
        payment_status:"success",
        status:"processing"
      }
    });
  }

  if(!claimed?.length)
    return json({
      success:true,
      processing:true,
      message:"This order is already being processed or needs support review. Please do not pay again."
    });

  let purchased;

  try {
    purchased=await fiveSim(
      env,
      `user/buy/activation/${encodeURIComponent(order.country)}/${encodeURIComponent(order.operator)}/${encodeURIComponent(order.product)}`
    );

    if(!purchased||!purchased.id)
      throw new Error("Supplier did not return a valid order ID.");

  } catch(error) {
    await db(env,"qm2_orders",{
      method:"PATCH",
      query:`id=eq.${order.id}&status=eq.processing`,
      body:{
        status:"supplier_failed",
        payment_status:"success",
        supplier_status:String(error.message||"Supplier fulfilment failed").slice(0,250)
      }
    });

    return json({
      success:false,
      paid:true,
      refund_required:true,
      message:"Payment was received, but the supplier order failed. Please contact QuickMax support for a refund review."
    },502);
  }

  await db(env,"qm2_orders",{
    method:"PATCH",
    query:`id=eq.${order.id}&status=eq.processing`,
    body:{
      supplier_order_id:String(purchased.id),
      phone:purchased.phone||null,
      supplier_status:purchased.status||"PENDING",
      status:"active",
      payment_status:"success"
    }
  });

  return json({
    success:true,
    phone:purchased.phone||null,
    order_id:order.id,
    supplier_status:purchased.status||"PENDING",
    message:"Your number has been ordered."
  });
}
if(path==="/api/customer/orders"&&method==="GET") {
  const customer=await getCustomer(request,env);

  if(!customer)
    return json({error:"Please log in."},401);

  const orders=await db(env,"qm2_orders",{
    query:
      "select=id,service,country,country_code,operator,product,phone,status,payment_status,verification_code,created_at"+
      "&customer_id=eq."+encodeURIComponent(customer.id)+
      "&order=created_at.desc&limit=50"
  });

  return json({
    success:true,
    orders:orders||[]
  });
}
  
if(path==="/api/order/check"&&method==="POST") {
  const customer=await getCustomer(request,env);
  if(!customer)
    return json({error:"Please log in."},401);

  const body=await request.json();
  const orderId=String(body.order_id||"");

  if(!/^[0-9a-f-]{36}$/i.test(orderId))
    return json({error:"Invalid order ID."},400);

  const orders=await db(env,"qm2_orders",{
    query:`select=id,customer_id,service,phone,supplier_order_id,supplier_status,verification_code,status,payment_status&id=eq.${encodeURIComponent(orderId)}&customer_id=eq.${customer.id}&limit=1`
  });

  const order=orders?.[0];

  if(!order||!order.supplier_order_id)
    return json({error:"Purchased number not found."},404);

  if(order.payment_status!=="success")
    return json({error:"Payment has not been confirmed."},403);

  if(order.status==="supplier_failed")
    return json({error:"This order needs support assistance."},409);

  const result=await fiveSim(
    env,
    `user/check/${encodeURIComponent(order.supplier_order_id)}`
  );

  const sms=Array.isArray(result.sms)?result.sms:[];
  const latest=sms.length?sms[sms.length-1]:null;
  const code=latest?.code?String(latest.code):null;

  const newStatus=result.status||"UNKNOWN";

  await db(env,"qm2_orders",{
    method:"PATCH",
    query:`id=eq.${order.id}&customer_id=eq.${customer.id}`,
    body:{
      supplier_status:newStatus,
      verification_code:code,
      status:newStatus==="FINISHED"?"completed":order.status
    }
  });

  return json({
    success:true,
    order_id:order.id,
    phone:order.phone,
    status:newStatus,
    sms_code:code,
    sms_message:latest?.text||null,
    message:code
      ?"SMS received successfully."
      :"Waiting for the verification SMS."
  });
}


  if(path==="/api/admin/5sim-test"&&method==="GET") {
    if(!await requireAdmin(request,env)) return json({error:"Admin access required."},403);
    return json({success:true,profile:await fiveSim(env,"user/profile")});
  }

  if(path==="/api/admin/price"&&method==="POST") {
    if(!await requireAdmin(request,env)) return json({error:"Admin access required."},403);
    const body=await request.json();
    const country=String(body.country||"").toLowerCase();
    const operator=String(body.operator||"any").toLowerCase();
    const product=String(body.product||"").toLowerCase();
    const price=Number(body.price);

    if(!/^[a-z0-9_-]{2,30}$/.test(country)||
       !/^[a-z0-9_-]{2,30}$/.test(operator)||
       !/^[a-z0-9_-]{1,50}$/.test(product)||
       !Number.isFinite(price)||price<=0||price>100000)
      return json({error:"Invalid price details."},400);

    const result=await db(env,"qm2_price_overrides",{
      method:"POST",
      query:"on_conflict=country_code,operator,product",
      prefer:"resolution=merge-duplicates,return=representation",
      body:{
        country_code:country,operator,product,
        selling_price_ghs:price,
        updated_at:new Date().toISOString()
      }
    });
    return json({success:true,price:result?.[0]});
  }

  if(path==="/api/admin/overview"&&method==="GET") {
    if(!await requireAdmin(request,env)) return json({error:"Admin access required."},403);
    const [customers,orders,prices]=await Promise.all([
      db(env,"qm2_customers",{query:"select=id,email,full_name,wallet_balance,is_admin,created_at&order=created_at.desc&limit=100"}),
      db(env,"qm2_orders",{query:"select=*&order=created_at.desc&limit=100"}),
      db(env,"qm2_price_overrides",{query:"select=*&order=updated_at.desc&limit=100"})
    ]);
    return json({success:true,customers,orders,prices});
  }

  return json({error:"API route not found."},404);
}

function pageHtml() {
return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#071321">
<meta name="description" content="QuickMax digital services and virtual numbers">
<link rel="manifest" href="/manifest.json">
<title>QuickMax — Digital Services</title>
<style>
:root {
  --bg:#050810;
  --panel:#0D1424;
  --panel2:#121E34;
  --line:#233653;
  --blue:#1677FF;
  --blue2:#3995FF;
  --white:#F7FAFF;
  --muted:#9AAAC2;
  --green:#42D6A0;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{
  margin:0;
  min-height:100vh;
  color:var(--white);
  background:
    radial-gradient(ellipse at 50% -15%,#153B70 0%,transparent 48%),
    #050810;
  font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
}
header{
  height:76px;
  padding:0 5%;
  display:flex;
  align-items:center;
  justify-content:space-between;
  border-bottom:1px solid #ffffff12;
  background:#070C17E8;
  backdrop-filter:blur(20px);
  position:sticky;
  top:0;
  z-index:20;
}
.logo{
  font-size:25px;
  font-weight:950;
  letter-spacing:-1px;
}
.logo span{color:var(--blue2)}
.header-right{
  color:#A9B9D0;
  font-size:11px;
  font-weight:800;
  letter-spacing:1.5px;
}
main{
  width:min(100% - 30px,1080px);
  margin:35px auto 75px;
}
.hero{
  padding:35px 8px 25px;
}
.eyebrow{
  color:#55A1FF;
  font-size:11px;
  font-weight:850;
  letter-spacing:2px;
  text-transform:uppercase;
}
h1{
  font-size:clamp(34px,7vw, sixty);
  font-size:clamp(34px,7vw, sixty);
  font-size:clamp(34px,7vw,60px);
  line-height:1.07;
  letter-spacing:-2px;
  margin:16px 0;
  font-weight:900;
}
h1 span{
  color:#438EFF;
}
h2{
  font-size:21px;
  letter-spacing:-.5px;
  margin:0 0 13px;
}
p{
  color:var(--muted);
  line-height:1.7;
}
.card{
  background:linear-gradient(145deg,#111E33,#0A1221);
  border:1px solid var(--line);
  border-radius:22px;
  padding:25px;
  margin:17px 0;
  box-shadow:0 18px 55px #0005;
}
.auth-grid{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:18px;
}
input,select{
  width:100%;
  padding:15px 16px;
  margin:8px 0 16px;
  border-radius:13px;
  border:1px solid #2A3E5E;
  background:#080F1D;
  color:white;
  font-size:15px;
  outline:none;
  transition:.2s;
}
input:focus,select:focus{
  border-color:var(--blue);
  box-shadow:0 0 0 4px #1677FF22;
}
label{
  display:block;
  font-size:12px;
  color:#C3D0E3;
  font-weight:750;
}
button{
  border:1px solid transparent;
  border-radius:13px;
  padding:15px 19px;
  background:linear-gradient(110deg,#1677FF,#0755D9);
  color:white;
  font-weight:850;
  font-size:14px;
  cursor:pointer;
  transition:transform .2s,filter .2s,box-shadow .2s;
  box-shadow:0 7px 22px #126BFF30;
}
button:hover{
  filter:brightness(1.12);
  transform:translateY(-2px);
  box-shadow:0 10px 28px #126BFF45;
}
button:disabled{
  opacity:.5;
  cursor:wait;
  transform:none;
}
button.secondary{
  background:#17243A;
  color:#EAF2FF;
  border-color:#304665;
  box-shadow:none;
}
button.ghost{
  background:transparent;
  color:#65A6FF;
  border-color:#315B91;
  box-shadow:none;
}
.full{width:100%}
.small{font-size:12px;color:var(--muted)}
.hidden{display:none!important}
#message{
  padding:15px 17px;
  border-radius:14px;
  background:#102A4C;
  border:1px solid #2865A8;
  margin:15px 0;
  white-space:pre-wrap;
  line-height:1.6;
}
.grid{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:15px;
}
.service{
  padding:23px;
  background:linear-gradient(145deg,#142744,#0B1527);
  border:1px solid #29456D;
  border-radius:19px;
  transition:.2s;
}
.service:hover{
  transform:translateY(-3px);
  border-color:#398BFF;
}
.service .symbol{
  font-size:30px;
  margin-bottom:12px;
}
.service strong{font-size:17px}
.topline{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
}
.pill{
  font-size:10px;
  font-weight:850;
  color:#67A9FF;
  background:#1677FF1C;
  border:1px solid #1677FF35;
  padding:7px 11px;
  border-radius:30px;
}
.stat{
  font-size:28px;
  font-weight:900;
  color:#4A99FF;
}
pre{
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  color:#D9E7FA;
  font-size:12px;
  max-height:330px;
  overflow:auto;
  background:#070D18;
  border:1px solid #233653;
  padding:15px;
  border-radius:13px;
}
a{color:#60A5FF}
hr{
  border:0;
  border-top:1px solid var(--line);
  margin:24px 0;
}
footer{
  text-align:center;
  padding:25px;
  color:#8294AF;
  font-size:12px;
  border-top:1px solid #ffffff10;
}
::selection{background:#1677FF66;color:white}
@media(max-width:650px){
  header{height:66px;padding:0 18px}
  .logo{font-size:22px}
  .header-right{font-size:9px;letter-spacing:1px}
  main{width:min(100% - 22px,1080px);margin:20px auto 55px}
  .auth-grid{grid-template-columns:1fr}
  .card{padding:20px;border-radius:18px}
  .hero{padding:18px 5px}
  .grid{gap:10px}
  .service{padding:17px}
}
.site-header{gap:18px}
.brand{
 color:white;text-decoration:none;font-size:25px;
 font-weight:950;letter-spacing:-1px
}
.brand span{color:#3995FF}
.main-nav{display:flex;gap:25px}
.main-nav a{
 color:#A9B9D0;text-decoration:none;
 font-size:13px;font-weight:700
}
.nav-actions{display:flex;gap:9px}
.nav-actions button{padding:11px 15px}
.home-hero{
 padding:75px 35px 65px;
 border:1px solid #29456D;
 border-radius:28px;
 background:
 radial-gradient(ellipse at 85% 20%,#1766C955,transparent 42%),
 linear-gradient(135deg,#12294A,#091322 75%);
 box-shadow:0 25px 80px #0005;
}
.home-hero h1{max-width:750px}
.home-hero>p{max-width:560px;font-size:16px}
.hero-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:25px}
.home-section{padding:65px 0 35px}
.home-services{
 display:grid;
 grid-template-columns:repeat(2,minmax(0,1fr));
 gap:20px;
 margin-top:25px;
 max-width:850px;
}
.home-service{
 background:linear-gradient(145deg,#111E33,#0A1221);
 border:1px solid #233653;
 border-radius:20px;padding:24px
}
.home-service.featured{
 border-color:#2679E8;
 background:linear-gradient(145deg,#15365F,#0B1729)
}
.home-icon{font-size:32px;margin-bottom:20px}
.home-service h2{margin-top:16px}
.home-service button{margin-top:12px}
.home-about{
 margin:30px 0;padding:35px;
 border:1px solid #233653;
 border-radius:22px;background:#0D1424
}
.home-about p{max-width:550px}
@media(max-width:700px){
 .main-nav{display:none}
 .brand{font-size:21px}
 .nav-actions{gap:6px}
 .nav-actions button{padding:10px 11px;font-size:12px}
 .home-hero{padding:45px 22px;border-radius:21px}
 .home-services{grid-template-columns:1fr}
 .home-section{padding-top:45px}
 .home-about{padding:25px}
}

.service-heading{
 display:flex;
 justify-content:space-between;
 align-items:center;
 gap:15px;
 margin:35px 0 20px;
}
.premium-services{
 display:grid;
 grid-template-columns:repeat(2,minmax(0,1fr));
 gap:20px;
 max-width:850px;
}
.premium-service{
 position:relative;
 min-width:0;
 padding:25px 21px;
 border:1px solid #263D5B;
 border-radius:22px;
 background:linear-gradient(145deg,#142641,#0A1425);
 transition:.25s ease;
 overflow:hidden;
}
.premium-service:hover{
 transform:translateY(-5px);
 border-color:#398EFF;
 box-shadow:0 18px 40px #006AFF20;
}
.virtual-service{
 background:linear-gradient(145deg,#15345D,#0A172A);
 border-color:#2875D2;
}
.premium-icon{
 width:57px;
 height:57px;
 display:grid;
 place-items:center;
 border-radius:17px;
 font-size:29px;
 margin-bottom:23px;
 background:#1677FF20;
 border:1px solid #398EFF35;
}
.airtime-icon{background:#1677FF20}
.data-icon{background:#16A6FF20}
.virtual-icon{background:#367EFF25}
.service-status{
 display:block;
 color:#69A9FF;
 font-size:10px;
 font-weight:850;
 letter-spacing:1.3px;
 margin-bottom:12px;
}
.premium-service h2{
 font-size:21px;
 margin:0 0 10px;
}
.premium-service p{
 min-height:55px;
 font-size:13px;
 line-height:1.7;
}
.service-action{
 width:100%;
 display:flex;
 justify-content:space-between;
 align-items:center;
 margin-top:15px;
 padding:14px;
 border-radius:12px;
 background:#176DE5;
 color:white;
 box-shadow:none;
}
.service-action span{font-size:20px}
@media(max-width:750px){
 .premium-services{
  grid-template-columns:1fr;
 }
 .premium-service{
  padding:22px;
 }
 .premium-service p{min-height:0}
}
.data-home-card{
  position:relative;
  overflow:hidden;
  background:
    radial-gradient(circle at 90% 5%,#1677FF25,transparent 40%),
    linear-gradient(145deg,#142744,#080F1D);
  border:1px solid #2865A8;
  border-radius:23px;
  padding:27px;
  box-shadow:0 15px 40px #0004;
}

.data-home-icon{
  width:64px;
  height:64px;
  display:grid;
  place-items:center;
  color:#55A1FF;
  background:#1677FF20;
  border:1px solid #398EFF45;
  border-radius:19px;
  margin-bottom:22px;
}

.data-home-icon svg{
  width:34px;
  height:34px;
}

.data-home-card h2{
  font-size:23px;
  margin:17px 0 10px;
}

.data-home-card p{
  font-size:14px;
  line-height:1.8;
  min-height:75px;
}

.data-home-card button:disabled{
  opacity:.75;
  cursor:not-allowed;
  transform:none;
}

.virtual-product-grid{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:16px;
  margin:22px 0;
}

.virtual-product-card{
  background:linear-gradient(145deg,#142744,#080F1D);
  border:1px solid #2865A8;
  border-radius:18px;
  padding:18px;
  min-width:0;
  box-shadow:0 12px 30px #0004;
}

.virtual-product-card h3{
  color:#F7FAFF;
  font-size:17px;
  margin:0 0 14px;
  text-transform:capitalize;
  overflow-wrap:anywhere;
}

.virtual-product-card p{
  color:#AFC1DA;
  font-size:13px;
  line-height:1.6;
  margin:8px 0;
  overflow-wrap:anywhere;
}

.virtual-product-card button{
  margin-top:14px;
}

.marketplace-empty{
  grid-column:1/-1;
  text-align:center;
  padding:30px 18px;
  border:1px dashed #2865A8;
  border-radius:18px;
  background:#101C30;
}

.marketplace-empty-icon{
  font-size:38px;
  margin-bottom:12px;
}

.marketplace-empty h3{
  color:#F7FAFF;
  margin:8px 0;
}

.marketplace-empty p{
  color:#9AAAC2;
  font-size:14px;
  line-height:1.7;
}

@media(max-width:600px){
  .virtual-product-grid{
    grid-template-columns:1fr;
  }
}
/* QUICKMAX VIRTUAL NUMBER MARKETPLACE */

.virtual-product-grid{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:15px;
  margin:22px 0;
}

.virtual-product-card{
  background:linear-gradient(145deg,#142744,#080F1D);
  border:1px solid #2865A8;
  border-radius:19px;
  padding:18px;
  min-width:0;
}

.virtual-product-card h3{
  color:#F7FAFF;
  font-size:16px;
  margin:12px 0 7px;
  text-transform:capitalize;
  overflow-wrap:anywhere;
}

.service-logo{
  width:52px;
  height:52px;
  display:grid;
  place-items:center;
  border-radius:15px;
  font-size:17px;
  font-weight:950;
  color:white;
  background:#1677FF;
  border:1px solid #ffffff20;
}

.virtual-price{
  font-size:22px;
  font-weight:900;
  color:#55A1FF;
  margin:14px 0;
}

.virtual-availability{
  color:#42D6A0;
  font-size:11px;
  font-weight:800;
}

.virtual-product-card button{
  width:100%;
  margin-top:12px;
}

.marketplace-empty{
  grid-column:1/-1;
  text-align:center;
  padding:30px 18px;
  border:1px dashed #2865A8;
  border-radius:18px;
  background:#101C30;
}

@media(max-width:600px){
  .virtual-product-grid{
    grid-template-columns:1fr;
  }
}

</style>
</head>
<body>
<header class="site-header">
 <a class="brand" href="#" onclick="showSection('home');return false">QUICK<span>MAX</span></a>
 <nav class="main-nav">
  <a href="#services">Services</a>
  <a href="#about">About</a>
 </nav>
 <div class="nav-actions">
  <button class="ghost" onclick="showSection('auth')">Log in</button>
  <button onclick="showSection('auth')">Sign up</button>
 </div>
</header>
<main>
 <div id="message" class="hidden"></div>
<section id="home">
 <div class="home-hero">
  <div class="eyebrow">THE WORLD, CONNECTED THROUGH QUICKMAX</div>
  <h1>Everything digital.<br><span>One powerful platform.</span></h1>
  <p>Discover virtual numbers and essential digital services through one simple, secure experience.</p>
  <div class="hero-actions">
   <button onclick="showSection('auth')">Get started →</button>
   <button class="secondary" onclick="document.getElementById('services').scrollIntoView({behavior:'smooth'})">Explore services</button>
  </div>
 </div>
 <div id="services" class="home-section">
  <div class="eyebrow">OUR SERVICES</div>
  <h2>Digital services, made simple.</h2>
  <div class="home-services">
   <div class="home-service featured">
    <div class="home-icon">🌍</div>
    <span class="pill">FEATURED</span>
    <h2>Virtual Numbers</h2>
    <p>Explore virtual numbers from European countries.</p>
    <button onclick="showSection('auth')">Explore numbers</button>
   </div>
   <div class="home-service data-home-card">
  <div class="home-icon data-home-icon">
    <svg viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="1.7"
         stroke-linecap="round" stroke-linejoin="round">
      <path d="M2 8.5a15 15 0 0 1 20 0"/>
      <path d="M5 12a10 10 0 0 1 14 0"/>
      <path d="M8.5 15.5a5 5 0 0 1 7 0"/>
      <path d="M12 19h.01"/>
    </svg>
  </div>

  <span class="pill">COMING SOON</span>
  <h2>Mobile Data</h2>
  <p>Stay connected with reliable mobile data bundles. A simple and secure way to access connectivity.</p>

  <button class="secondary full" disabled>
    Coming Soon
  </button>
</div>
  </div>
 </div>
 <div id="about" class="home-about">
  <div class="eyebrow">THE QUICKMAX EXPERIENCE</div>
  <h2>Your digital world, organised.</h2>
  <p>One account to explore services, manage orders and follow transactions.</p>
  <button onclick="showSection('auth')">Create your account</button>
 </div>
</section>
 <section id="auth">
  <div class="hero">
   <div class="eyebrow">Simple · Secure · Convenient</div>
   <h1>Your digital world.<br><span>One destination.</span></h1>
   <p>Access virtual numbers and digital services with your QuickMax account.</p>
  </div>
  <div class="auth-grid">
   <div class="card">
    <div class="eyebrow">New here?</div>
    <h2>Create your account</h2>
    <p class="small">Register with your name, email and password. No phone number or SMS verification required.</p>
    <label>Full name</label>
    <input id="signupName" autocomplete="name" placeholder="Your full name">
    <label>Email address</label>
    <input id="signupEmail" type="email" autocomplete="email" placeholder="you@example.com">
    <label>Password</label>
    <input id="signupPassword" type="password" autocomplete="new-password" placeholder="At least 8 characters">
    <button class="full" id="signupButton" onclick="register()">Create account</button>
   </div>
   <div class="card">
    <div class="eyebrow">Welcome back</div>
    <h2>Sign in</h2>
    <p class="small">Use the email and password connected to your QuickMax account.</p>
    <label>Email address</label>
    <input id="loginEmail" type="email" autocomplete="email" placeholder="you@example.com">
    <label>Password</label>
    <input id="loginPassword" type="password" autocomplete="current-password" placeholder="Your password">
    <button class="full" id="loginButton" onclick="login()">Sign in</button>
    <button class="ghost full" onclick="forgotPassword()">Forgot password?</button>
   </div>
  </div>
  <div class="card">
   <h2>Secure account access</h2>
   <p class="small">QuickMax uses Supabase secure email authentication. Your password is never stored in the QuickMax customer table.</p>
  </div>
 </section>

 <section id="app" class="hidden">
  <div class="hero">
   <div class="eyebrow">Your QuickMax account</div>
   <h1>Welcome, <span id="customerName">Customer</span></h1>
   <p id="customerEmail"></p>
  </div>
  
<div class="service-heading">
  <div>
    <div class="eyebrow">QUICKMAX SERVICES</div>
    <h2>What would you like to do?</h2>
    <p class="small">Choose a service to get started.</p>
  </div>
  <span class="pill">2 SERVICES</span>
</div>

<div class="premium-services">

  <div class="premium-service">
    <div class="premium-icon data-icon">📶</div>
    <span class="service-status">DATA BUNDLES</span>
    <h2>Mobile Data</h2>
    <p>Explore data bundles and stay connected.</p>
    <button class="service-action" onclick="openService('data')">
      Buy Data <span>→</span>
    </button>
  </div>

  <div class="premium-service virtual-service">
    <div class="premium-icon virtual-icon">🌍</div>
    <span class="service-status">GLOBAL CONNECTIVITY</span>
    <h2>Virtual Numbers</h2>
    <p>Explore virtual numbers from supported countries and services.</p>
    <button class="service-action" onclick="openService('virtualNumbers')">
      Explore Numbers <span>→</span>
    </button>
  </div>

</div>
  <div id="dataPage" class="card hidden">
    <div class="eyebrow">QUICKMAX DATA SERVICES</div>
    <h2>Mobile Data</h2>
    <p>Choose your mobile network and explore available data bundles.</p>

    <div class="premium-icon data-icon">📶</div>

    <span class="pill">COMING SOON</span>
    <p>Mobile data packages and secure payments will be available here soon.</p>

    <button class="secondary full" onclick="openService('home')">
      ← Back to services
    </button>
  </div>
    <div id="virtualNumbersPage" class="card hidden">
  <div class="topline">
    <h2>Explore Virtual Numbers</h2>
    <span class="pill">QUICKMAX</span>
  </div>

  <p>Select a country to discover available services and prices.</p>

  <label>Select country</label>
  <select id="country" onchange="checkProducts()"></select>

  <input id="operator" type="hidden" value="any">
  <input id="product" type="hidden">

  <div class="eyebrow">AVAILABLE SERVICES</div>
  <div id="products" class="virtual-product-grid">
    <div class="marketplace-empty">
      <div class="marketplace-empty-icon">🌍</div>
      <h3>Choose your country</h3>
      <p>Available services and prices will appear here.</p>
    </div>
  </div>

  <button class="secondary full" onclick="openService('home')">
    ← Back to services
  </button>
</div>

  <div id="admin" class="card hidden">
   <div class="topline"><h2>Owner dashboard</h2><span class="pill">ADMIN</span></div>
   <button class="full" onclick="adminTest()">Test 5SIM connection</button>
   <button class="secondary full" onclick="adminOverview()">Load dashboard data</button>
   <pre id="adminResult">Owner information will appear here.</pre>
   <hr>
   <h2>Set manual selling price</h2>
   <label>Country code</label><input id="priceCountry" placeholder="germany">
   <label>Operator</label><input id="priceOperator" value="any">
   <label>Product</label><input id="priceProduct" placeholder="telegram">
   <label>Selling price (GHS)</label><input id="priceValue" type="number" step="0.01" placeholder="150">
   <button class="full" onclick="savePrice()">Save selling price</button>
  </div>
  <div id="customerOrders" class="card">
   <h2>My Number Orders</h2>
   <p>Your purchased virtual numbers and SMS codes will appear here.</p>
  </div>

  <div class="card">
   <h2>Account</h2>
   <p id="accountStatus" class="small"></p>
   <button class="secondary full" onclick="logout()">Sign out</button>
  </div>
 </section>

 <section id="recovery" class="card hidden">
  <div class="eyebrow">Account recovery</div>
  <h2>Choose a new password</h2>
  <p>Enter your new password below.</p>
  <input id="newPassword" type="password" autocomplete="new-password" placeholder="New password (at least 8 characters)">
  <button class="full" onclick="updatePassword()">Save new password</button>
 </section>
</main>
<footer>Need help? WhatsApp <a href="https://wa.me/${SUPPORT_NUMBER}">QuickMax Support</a></footer>

<script>
const SUPABASE_URL="${SUPABASE_URL}";
const SUPABASE_KEY="${SUPABASE_KEY}";
const $=id=>document.getElementById(id);
let accessToken=localStorage.getItem("qm2_access_token")||"";
let refreshToken=localStorage.getItem("qm2_refresh_token")||"";
let me=null;

function showMessage(text){
 $("message").textContent=text;
 $("message").classList.remove("hidden");
 window.scrollTo({top:0,behavior:"smooth"});
}
function hideMessage(){$("message").classList.add("hidden")}
function showSection(section){
 ["home","auth","app","recovery"].forEach(id=>{
  $(id).classList.toggle("hidden",id!==section);
 });
}
function openService(service){
 const dataPage=$("dataPage");
 const virtualPage=$("virtualNumbersPage");
 const heading=document.querySelector(".service-heading");
 const cards=document.querySelector(".premium-services");

 dataPage.classList.add("hidden");
 virtualPage.classList.add("hidden");

 heading.classList.toggle("hidden",service!=="home");
 cards.classList.toggle("hidden",service!=="home");

 if(service==="data") dataPage.classList.remove("hidden");
 if(service==="virtualNumbers") virtualPage.classList.remove("hidden");

 window.scrollTo({top:0,behavior:"smooth"});
}
function saveSession(data){
 accessToken=data.access_token;
 refreshToken=data.refresh_token||"";
 localStorage.setItem("qm2_access_token",accessToken);
 localStorage.setItem("qm2_refresh_token",refreshToken);
}
function clearSession(){
 accessToken="";
 refreshToken="";
 me=null;
 localStorage.removeItem("qm2_access_token");
 localStorage.removeItem("qm2_refresh_token");
}
async function authRequest(path,body){
 const response=await fetch(SUPABASE_URL+"/auth/v1/"+path,{
  method:"POST",
  headers:{"content-type":"application/json",apikey:SUPABASE_KEY},
  body:JSON.stringify(body)
 });
 const data=await response.json();
 if(!response.ok) throw new Error(data.msg||data.message||data.error_description||"Authentication request failed.");
 return data;
}
async function api(path,method="GET",body=null){
 const headers={"content-type":"application/json"};
 if(accessToken) headers.authorization="Bearer "+accessToken;
 const response=await fetch(path,{
  method,headers,body:body===null?undefined:JSON.stringify(body)
 });
 const data=await response.json();
 if(!response.ok) throw new Error(data.error||"Request failed.");
 return data;
}
async function register(){
 hideMessage();
 const name=$("signupName").value.trim();
 const email=$("signupEmail").value.trim().toLowerCase();
 const password=$("signupPassword").value;
 if(name.length<2) return showMessage("Please enter your full name.");
 if(!email||!email.includes("@")) return showMessage("Please enter a valid email address.");
 if(password.length<8) return showMessage("Your password must be at least 8 characters.");
 $("signupButton").disabled=true;
 try{
  const data=await authRequest("signup",{
   email,password,
   data:{full_name:name}
  });
  if(data.access_token){
   saveSession(data);
   await finishLogin();
   showMessage("Your QuickMax account has been created.");
  }else{
   showMessage("Registration submitted. Check your email for the confirmation link, then return here and sign in.");
  }
 }catch(e){showMessage(e.message)}
 finally{$("signupButton").disabled=false}
}
async function login(){
 hideMessage();
 const email=$("loginEmail").value.trim().toLowerCase();
 const password=$("loginPassword").value;
 if(!email||!password) return showMessage("Enter your email and password.");
 $("loginButton").disabled=true;
 try{
  const data=await authRequest("token?grant_type=password",{email,password});
  saveSession(data);
  await finishLogin();
  showMessage("Welcome back to QuickMax.");
 }catch(e){showMessage(e.message)}
 finally{$("loginButton").disabled=false}
}
async function finishLogin(){
 const result=await api("/api/account/ensure","POST",{});
 me=result.customer;
 renderAccount();
 await loadCustomerOrders();
}
async function forgotPassword(){
 const email=$("loginEmail").value.trim().toLowerCase();
 if(!email||!email.includes("@")) return showMessage("Enter your email address in the sign-in email field first.");
 try{
  await authRequest("recover",{email,redirect_to:location.origin+"/"});
  showMessage("If an account exists for this email, Supabase will send a password reset link. Check your inbox and spam folder.");
 }catch(e){showMessage(e.message)}
}
async function updatePassword(){
 const password=$("newPassword").value;
 if(password.length<8) return showMessage("Use at least 8 characters for your new password.");
 try{
  const response=await fetch(SUPABASE_URL+"/auth/v1/user",{
   method:"PUT",
   headers:{
    "content-type":"application/json",
    apikey:SUPABASE_KEY,
    Authorization:"Bearer "+accessToken
   },
   body:JSON.stringify({password})
  });
  const data=await response.json();
  if(!response.ok) throw new Error(data.msg||data.message||"Password update failed.");
  history.replaceState({},document.title,location.pathname);
  showSection("auth");
  showMessage("Your password has been updated. Sign in using your new password.");
 }catch(e){showMessage(e.message)}
}
function renderAccount(){
 showSection("app");
 $("customerName").textContent=me.full_name||"Customer";
 $("customerEmail").textContent=me.email||"";
 $("accountStatus").textContent=me.is_admin?"Owner account":"Customer account";
 $("admin").classList.toggle("hidden",me.is_admin!==true);
}
function logout(){
 clearSession();
 showSection("auth");
 showMessage("You have signed out.");
}
function countryFlag(code){
  const flags = {
    england:"🇬🇧",
    germany:"🇩🇪",
    france:"🇫🇷",
    netherlands:"🇳🇱",
    belgium:"🇧🇪",
    spain:"🇪🇸",
    italy:"🇮🇹",
    portugal:"🇵🇹",
    poland:"🇵🇱",
    sweden:"🇸🇪",
    norway:"🇳🇴",
    finland:"🇫🇮",
    denmark:"🇩🇰",
    austria:"🇦🇹",
    switzerland:"🇨🇭",
    ireland:"🇮🇪",
    czech:"🇨🇿",
    greece:"🇬🇷",
    romania:"🇷🇴",
    hungary:"🇭🇺"
  };

  return flags[code] || "🌍";
}

function initCountries(){
  $("country").innerHTML = "";

  for(const [name,code] of ${JSON.stringify(EUROPE)}){
    const option = document.createElement("option");
    option.value = code;
    option.textContent = countryFlag(code) + " " + name;
    $("country").appendChild(option);
  }

  $("country").onchange = checkProducts;
  checkProducts();
}

function serviceLogo(name){
 const n=String(name).toLowerCase();

 if(n.includes("whatsapp")) return ["WA","#20A85A"];
 if(n.includes("telegram")) return ["TG","#249BD7"];
 if(n.includes("google")) return ["G","#4285F4"];
 if(n.includes("instagram")) return ["IG","#C13584"];
 if(n.includes("facebook")) return ["f","#1877F2"];
 if(n.includes("tiktok")) return ["♪","#111111"];
 if(n.includes("twitter")||n.includes("x")) return ["X","#111111"];
 if(n.includes("discord")) return ["DC","#5865F2"];
 if(n.includes("microsoft")) return ["M","#2675E8"];

 return ["QM","#1677FF"];
}

async function checkProducts(){
 const container=$("products");
 const country=$("country").value;

 container.innerHTML=
  '<div class="marketplace-empty">'+
  '<p>Loading available services and prices...</p>'+
  '</div>';

 $("product").value="";

 try{
  const data=await api(
   "/api/5sim/products?country="+encodeURIComponent(country)+
   "&operator=any"
  );

  const raw=data.products||{};

  const products=Array.isArray(raw)
   ?raw.map(item=>({
      name:item.name||item.product||item.code||"",
      ...item
    }))
   :Object.entries(raw).map(([name,item])=>({
      name,
      ...(typeof item==="object"&&item!==null?item:{})
    }));

  container.innerHTML="";

  let shown=0;

  products.forEach(item=>{
   const name=String(item.name||item.product||"").trim();
   if(!name) return;

   const price=item.selling_price_ghs ??
               item.sellingPriceGhs ??
               item.price_ghs;

   const card=document.createElement("div");
   card.className="virtual-product-card";

   const logo=document.createElement("div");
   logo.className="service-logo";

   const logoData=serviceLogo(name);
   logo.textContent=logoData[0];
   logo.style.background=logoData[1];

   const heading=document.createElement("h3");
   heading.textContent=name;

   const availability=document.createElement("div");
   availability.className="virtual-availability";
   availability.textContent="● Available";

   const priceBox=document.createElement("div");
   priceBox.className="virtual-price";

   if(price!==undefined && price!==null &&
      Number.isFinite(Number(price)) && Number(price)>0){
     priceBox.textContent="GHS "+Number(price).toFixed(2);
   }else{
     priceBox.textContent="Price unavailable";
     availability.textContent="Price not available";
     availability.style.color="#F0B45B";
   }

   const button=document.createElement("button");
   button.textContent="Buy Number";

   if(price===undefined || price===null ||
      !Number.isFinite(Number(price)) || Number(price)<=0){
     button.disabled=true;
     button.textContent="Unavailable";
   }else{
     button.addEventListener("click",async()=>{
       $("product").value=name;
       button.disabled=true;
       button.textContent="Please wait...";
       try{
         await buyNumber();
       }finally{
         button.disabled=false;
         button.textContent="Buy Number";
       }
     });
   }

   card.append(logo,heading,availability,priceBox,button);
   container.appendChild(card);
   shown++;
  });

  if(!shown){
   container.innerHTML=
    '<div class="marketplace-empty">'+
    '<h3>No available services</h3>'+
    '<p>There are currently no services with a displayed QuickMax price for this country. Please try another country.</p>'+
    '</div>';
  }

 }catch(e){
  container.innerHTML=
   '<div class="marketplace-empty">'+
   '<h3>Unable to load services</h3>'+
   '<p></p>'+
   '</div>';
  container.querySelector("p").textContent=e.message;
 }
}

async function loadCustomerOrders(){
 try{
  const data=await api("/api/customer/orders");
  const orders=Array.isArray(data.orders)?data.orders:[];

  const box=$("customerOrders");
  if(!box) return;

  box.innerHTML="<h3>My Number Orders</h3>";

  if(!orders.length){
   box.innerHTML+="<p>You have no number orders yet.</p>";
   return;
  }

  for(const order of orders){
   const item=document.createElement("div");
   item.style.cssText=
    "padding:14px;margin:12px 0;background:#172941;border-radius:10px;";

   const title=document.createElement("strong");
   title.textContent=order.country+" - "+order.product;

   const phone=document.createElement("p");
   phone.textContent="Phone: "+(order.phone||"Waiting for number");

   const status=document.createElement("p");
   status.textContent="Status: "+(order.status||"Pending");

   const code=document.createElement("p");
   code.textContent="SMS code: "+(order.verification_code||"Waiting for SMS");

   item.append(title,phone,status,code);

   const checkButton=document.createElement("button");
   checkButton.textContent="Check SMS";
   checkButton.disabled=!order.supplier_order_id||order.payment_status!=="paid";
   checkButton.style.opacity=checkButton.disabled?"0.5":"1";

   checkButton.onclick=async()=>{
    checkButton.disabled=true;

    try{
     const result=await api("/api/order/check","POST",{
      order_id:order.id
     });

     await loadCustomerOrders();

     if(result.sms_code){
      showMessage("SMS code received: "+result.sms_code);
     }else{
      showMessage(result.message||"No SMS received yet.");
     }
    }catch(e){
     showMessage(e.message);
     checkButton.disabled=false;
     checkButton.style.opacity="1";
    }
   };

   item.appendChild(checkButton);
   box.appendChild(item);
  }
 }catch(e){
  console.error("Order history:",e);
 }
}

async function buyNumber(){
 const product=$("product").value.trim().toLowerCase();
 if(!product) return showMessage("Enter a product name first.");
 try{
  const data=await api("/api/order/create","POST",{
   country:$("country").value,
   operator:$("operator").value,
   product
  });
  if(!data.checkout_url) throw new Error("Payment link was not returned.");
  location.href=data.checkout_url;
 }catch(e){showMessage(e.message)}
}
async function verifyPayment(){
 const params=new URLSearchParams(location.search);
 if(params.get("payment")!=="return") return;

 const reference=params.get("reference");

 if(!reference)
  return showMessage("Payment return received, but no transaction reference was provided.");

 try{
  const result=await api("/api/order/verify","POST",{reference});

  history.replaceState({},document.title,location.pathname);

  await loadCustomerOrders();

  showMessage(result.message||"Payment verified.");
 }catch(e){
  showMessage(e.message);
 }
}
async function adminTest(){
 try{$("adminResult").textContent=JSON.stringify(await api("/api/admin/5sim-test"),null,2)}
 catch(e){showMessage(e.message)}
}
async function adminOverview(){
 try{$("adminResult").textContent=JSON.stringify(await api("/api/admin/overview"),null,2)}
 catch(e){showMessage(e.message)}
}
async function savePrice(){
 try{
  await api("/api/admin/price","POST",{
   country:$("priceCountry").value,
   operator:$("priceOperator").value,
   product:$("priceProduct").value,
   price:Number($("priceValue").value)
  });
  showMessage("Manual selling price saved.");
 }catch(e){showMessage(e.message)}
}
async function refreshSession(){
 if(!refreshToken) return false;
 try{
  const data=await authRequest("token?grant_type=refresh_token",{refresh_token:refreshToken});
  saveSession(data);
  return true;
 }catch{return false}
}
async function start(){
 initCountries();
 const hash=new URLSearchParams(location.hash.replace(/^#/,""));
 if(hash.get("type")==="recovery"&&hash.get("access_token")){
  accessToken=hash.get("access_token");
  refreshToken=hash.get("refresh_token")||"";
  saveSession({access_token:accessToken,refresh_token:refreshToken});
  showSection("recovery");
  return;
 }
 if(!accessToken&&refreshToken) await refreshSession();
 if(accessToken){
  try{
   await finishLogin();
await verifyPayment();
  }catch{
   if(await refreshSession()){
    try{
      await finishLogin();
      await verifyPayment();
      return;
    }catch{}
}
   clearSession();
   showSection("auth");
  }
 }else{
  showSection("home");
 }
}
start();
</script>
</body>
</html>`;
}

export default {
  async fetch(request,env) {
    try {
      const url=new URL(request.url);
      if(url.pathname.startsWith("/api/")) return await handleApi(request,env);

      if(url.pathname==="/manifest.json") {
        return new Response(JSON.stringify({
          name:"QuickMax",
          short_name:"QuickMax",
          start_url:"/",
          display:"standalone",
          background_color:"#071321",
          theme_color:"#071321"
        }),{headers:{"content-type":"application/manifest+json"}});
      }

      return new Response(pageHtml(),{
        headers:{
          "content-type":"text/html; charset=utf-8",
          "cache-control":"no-store"
        }
      });
    }catch(error){
      return json({error:error.message||"Unexpected server error."},500);
    }
  }
};
