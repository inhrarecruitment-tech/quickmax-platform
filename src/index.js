
const SUPABASE_URL = "https://grhmrrewetlfreidkxen.supabase.co";
const SUPABASE_KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";
const APP_NAME = "QuickMax";
const SUPPORT_NUMBER = "16146989575";
const PIN_ITERATIONS = 310000;
const SESSION_DAYS = 30;

const EUROPE = [
  ["United Kingdom", "england"],
  ["Germany", "germany"],
  ["France", "france"],
  ["Netherlands", "netherlands"],
  ["Belgium", "belgium"],
  ["Spain", "spain"],
  ["Italy", "italy"],
  ["Portugal", "portugal"],
  ["Poland", "poland"],
  ["Sweden", "sweden"],
  ["Norway", "norway"],
  ["Finland", "finland"],
  ["Denmark", "denmark"],
  ["Austria", "austria"],
  ["Switzerland", "switzerland"],
  ["Ireland", "ireland"],
  ["Czech Republic", "czech"],
  ["Greece", "greece"],
  ["Romania", "romania"],
  ["Hungary", "hungary"]
];

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "content-type, authorization",
      "access-control-allow-methods": "GET, POST, OPTIONS"
    }
  });

const hex = bytes =>
  [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");

const randomHex = (length = 32) => {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return hex(bytes);
};

async function sha256(value) {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

async function hashPin(pin, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pin),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: new TextEncoder().encode(salt),
      iterations: PIN_ITERATIONS,
      hash: "SHA-256"
    },
    key,
    256
  );

  return hex(bits);
}

function normalizePhone(value) {
  let phone = String(value || "").replace(/[^\d+]/g, "");
  if (phone.startsWith("00")) phone = "+" + phone.slice(2);
  if (/^0\d{9}$/.test(phone)) phone = "+233" + phone.slice(1);
  if (/^233\d{9}$/.test(phone)) phone = "+" + phone;
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) return null;
  return phone;
}

function envReady(env) {
  return Boolean(env.SUPABASE_SERVICE_ROLE_KEY);
}

async function db(env, table, options = {}) {
  const { method = "GET", query = "", body, prefer = "return=representation" } = options;

  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/${table}${query ? "?" + query : ""}`,
    {
      method,
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        Prefer: prefer
      },
      body: body === undefined ? undefined : JSON.stringify(body)
    }
  );

  const text = await response.text();
  let result;
  try { result = text ? JSON.parse(text) : null; }
  catch { result = text; }

  if (!response.ok) {
    throw new Error(
      result?.message || result?.hint || result?.details ||
      `Database error (${response.status})`
    );
  }

  return result;
}

async function getCustomer(request, env) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;

  const tokenHash = await sha256(token);
  const sessions = await db(
    env,
    "qm2_sessions",
    { query: `select=customer_id,expires_at&token_hash=eq.${tokenHash}&limit=1` }
  );

  if (!sessions?.length || new Date(sessions[0].expires_at) < new Date()) return null;

  const customers = await db(
    env,
    "qm2_customers",
    { query: `select=id,phone,full_name,wallet_balance,is_admin& id=eq.${sessions[0].customer_id}`.replace("& ", "&") + "&limit=1" }
  );

  return customers?.[0] || null;
}

async function createSession(env, customerId) {
  const token = randomHex(32);
  await db(env, "qm2_sessions", {
    method: "POST",
    body: {
      token_hash: await sha256(token),
      customer_id: customerId,
      expires_at: new Date(Date.now() + SESSION_DAYS * 86400000).toISOString()
    }
  });
  return token;
}

async function requireAdmin(request, env) {
  const customer = await getCustomer(request, env);
  if (!customer || customer.is_admin !== true) return null;
  return customer;
}

async function fiveSim(env, path) {
  if (!env.FIVESIM_API_KEY) throw new Error("5SIM_API_KEY is not configured.");

  const response = await fetch(`https://5sim.net/v1/${path}`, {
    headers: {
      Authorization: `Bearer ${env.FIVESIM_API_KEY}`,
      Accept: "application/json"
    }
  });

  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : {}; }
  catch { data = { message: text }; }

  if (!response.ok) {
    throw new Error(data.message || `5SIM returned ${response.status}`);
  }

  return data;
}

async function paystack(env, path, options = {}) {
  if (!env.PAYSTACK_SECRET_KEY) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  }

  const response = await fetch(`https://api.paystack.co/${path}`, {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json"
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const data = await response.json();

  if (!response.ok || !data.status) {
    throw new Error(data.message || "Paystack request failed.");
  }

  return data.data;
}

async function handleApi(request, env) {
  if (!envReady(env)) {
    return json({ error: "SUPABASE_SERVICE_ROLE_KEY is missing from Worker secrets." }, 500);
  }

  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  if (method === "OPTIONS") return new Response(null, { status: 204 });

  if (path === "/api/health") {
    return json({
      success: true,
      app: APP_NAME,
      database: "configured",
      fiveSim: Boolean(env.FIVESIM_API_KEY),
      paystack: Boolean(env.PAYSTACK_SECRET_KEY),
      exchangeRateConfigured: Boolean(env.USD_TO_GHS_RATE)
    });
  }

  // Customer registration: no OTP. Phone ownership is not verified.
  if (path === "/api/register" && method === "POST") {
    const body = await request.json();
    const phone = normalizePhone(body.phone);
    const name = String(body.name || "").trim();
    const pin = String(body.pin || "");

    if (!phone || name.length < 2 || !/^\d{4}$/.test(pin)) {
      return json({ error: "Enter your name, a valid phone number and a 4-digit PIN." }, 400);
    }

    const existing = await db(env, "qm2_customers", {
      query: `select=id&phone=eq.${encodeURIComponent(phone)}&limit=1`
    });

    if (existing?.length) return json({ error: "This phone number already has an account." }, 409);

    const salt = randomHex(16);
    const customer = await db(env, "qm2_customers", {
      method: "POST",
      body: {
        phone,
        full_name: name,
        pin_hash: await hashPin(pin, salt),
        pin_salt: salt
      }
    });

    const token = await createSession(env, customer[0].id);

    return json({
      success: true,
      token,
      customer: {
        name: customer[0].full_name,
        phone: customer[0].phone,
        wallet_balance: customer[0].wallet_balance
      }
    });
  }

  // Customer login
  if (path === "/api/login" && method === "POST") {
    const body = await request.json();
    const phone = normalizePhone(body.phone);
    const pin = String(body.pin || "");

    if (!phone || !/^\d{4}$/.test(pin)) {
      return json({ error: "Enter your phone number and 4-digit PIN." }, 400);
    }

    const rows = await db(env, "qm2_customers", {
      query: `select=*&phone=eq.${encodeURIComponent(phone)}&limit=1`
    });

    const customer = rows?.[0];
    if (!customer) return json({ error: "Account not found. Please register." }, 404);

    if (customer.locked_until && new Date(customer.locked_until) > new Date()) {
      return json({ error: "Too many attempts. Try again later." }, 423);
    }

    const valid = await hashPin(pin, customer.pin_salt) === customer.pin_hash;

    if (!valid) {
      const attempts = (customer.failed_attempts || 0) + 1;
      await db(env, "qm2_customers", {
        method: "PATCH",
        query: `id=eq.${customer.id}`,
        body: {
          failed_attempts: attempts >= 5 ? 0 : attempts,
          locked_until: attempts >= 5
            ? new Date(Date.now() + 15 * 60000).toISOString()
            : null
        }
      });
      return json({ error: "Incorrect PIN." }, 401);
    }

    await db(env, "qm2_customers", {
      method: "PATCH",
      query: `id=eq.${customer.id}`,
      body: { failed_attempts: 0, locked_until: null }
    });

    const token = await createSession(env, customer.id);
    return json({
      success: true,
      token,
      customer: {
        name: customer.full_name,
        phone: customer.phone,
        wallet_balance: customer.wallet_balance,
        is_admin: customer.is_admin
      }
    });
  }

  // Verify current session
  if (path === "/api/me" && method === "GET") {
    const customer = await getCustomer(request, env);
    if (!customer) return json({ error: "Please log in again." }, 401);
    return json({ success: true, customer });
  }

  // Owner bootstrap: authenticate using the existing Supabase Auth account.
  if (path === "/api/admin/bootstrap" && method === "POST") {
    if (!env.ADMIN_USER_ID) return json({ error: "ADMIN_USER_ID is missing." }, 500);

    const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (!bearer) return json({ error: "Owner authentication is required." }, 401);

    const authResponse = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${bearer}`
      }
    });

    if (!authResponse.ok) return json({ error: "Supabase owner login failed." }, 401);

    const authUser = await authResponse.json();
    if (authUser.id !== env.ADMIN_USER_ID) {
      return json({ error: "This Supabase account is not the configured owner." }, 403);
    }

    const body = await request.json();
    const phone = normalizePhone(body.phone);
    const name = String(body.name || "").trim();
    const pin = String(body.pin || "");

    if (!phone || name.length < 2 || !/^\d{4}$/.test(pin)) {
      return json({ error: "Enter your name, phone number and 4-digit PIN." }, 400);
    }

    const linked = await db(env, "qm2_customers", {
      query: `select=id&auth_user_id=eq.${authUser.id}&limit=1`
    });

    if (linked?.length) return json({ error: "Owner account has already been set up." }, 409);

    const salt = randomHex(16);
    const customer = await db(env, "qm2_customers", {
      method: "POST",
      body: {
        phone,
        full_name: name,
        pin_hash: await hashPin(pin, salt),
        pin_salt: salt,
        auth_user_id: authUser.id,
        is_admin: true
      }
    });

    const token = await createSession(env, customer[0].id);
    return json({ success: true, token, message: "Owner account created." });
  }

  // Admin: 5SIM account and balance test
  if (path === "/api/admin/5sim-test" && method === "GET") {
    if (!await requireAdmin(request, env)) return json({ error: "Admin access required." }, 403);
    const profile = await fiveSim(env, "user/profile");
    return json({ success: true, profile });
  }

  // Product availability and supplier prices
  if (path === "/api/5sim/products" && method === "GET") {
    if (!await getCustomer(request, env)) return json({ error: "Please log in." }, 401);

    const country = String(url.searchParams.get("country") || "").toLowerCase();
    const operator = String(url.searchParams.get("operator") || "any").toLowerCase();

    if (!/^[a-z0-9_-]{2,30}$/.test(country) || !/^[a-z0-9_-]{2,30}$/.test(operator)) {
      return json({ error: "Invalid country or operator." }, 400);
    }

    const products = await fiveSim(env, `guest/products/${country}/${operator}`);
    return json({ success: true, country, operator, products });
  }

  // Admin: set a selling price for a country/operator/product combination.
  if (path === "/api/admin/price" && method === "POST") {
    if (!await requireAdmin(request, env)) return json({ error: "Admin access required." }, 403);

    const body = await request.json();
    const country = String(body.country || "").toLowerCase();
    const operator = String(body.operator || "any").toLowerCase();
    const product = String(body.product || "").toLowerCase();
    const price = Number(body.price);

    if (!/^[a-z0-9_-]{2,30}$/.test(country) ||
        !/^[a-z0-9_-]{2,30}$/.test(operator) ||
        !/^[a-z0-9_-]{1,50}$/.test(product) ||
        !Number.isFinite(price) || price <= 0 || price > 100000) {
      return json({ error: "Invalid price details." }, 400);
    }

    const result = await db(env, "qm2_price_overrides", {
      method: "POST",
      query: "on_conflict=country_code,operator,product",
      prefer: "resolution=merge-duplicates,return=representation",
      body: {
        country_code: country,
        operator,
        product,
        selling_price_ghs: price,
        updated_at: new Date().toISOString()
      }
    });

    return json({ success: true, price: result?.[0] });
  }

  // Customer creates a paid order. Supplier purchase happens only after Paystack verification.
  if (path === "/api/order/create" && method === "POST") {
    const customer = await getCustomer(request, env);
    if (!customer) return json({ error: "Please log in." }, 401);

    if (!env.PAYSTACK_SECRET_KEY) return json({ error: "Paystack is not configured yet." }, 503);
    if (!env.USD_TO_GHS_RATE || !Number.isFinite(Number(env.USD_TO_GHS_RATE))) {
      return json({ error: "Set USD_TO_GHS_RATE in Worker secrets before accepting orders." }, 503);
    }

    const body = await request.json();
    const country = String(body.country || "").toLowerCase();
    const operator = String(body.operator || "any").toLowerCase();
    const product = String(body.product || "").toLowerCase();

    if (!/^[a-z0-9_-]{2,30}$/.test(country) ||
        !/^[a-z0-9_-]{2,30}$/.test(operator) ||
        !/^[a-z0-9_-]{1,50}$/.test(product)) {
      return json({ error: "Invalid product selection." }, 400);
    }

    const products = await fiveSim(env, `guest/products/${country}/${operator}`);
    let supplierCost = null;

    if (Array.isArray(products)) {
      const found = products.find(item => item.name === product || item.product === product);
      if (found) supplierCost = Number(found.price);
    } else if (products && typeof products === "object") {
      const found = products[product];
      if (found && typeof found === "object") supplierCost = Number(found.Price ?? found.price);
    }

    if (!Number.isFinite(supplierCost) || supplierCost <= 0) {
      return json({ error: "This product is not currently available from 5SIM." }, 404);
    }

    const overrides = await db(env, "qm2_price_overrides", {
      query: `select=selling_price_ghs&country_code=eq.${country}&operator=eq.${operator}&product=eq.${product}&limit=1`
    });

    const automaticPrice = supplierCost * Number(env.USD_TO_GHS_RATE) + 100;
    const sellingPrice = overrides?.length
      ? Number(overrides[0].selling_price_ghs)
      : Math.ceil(automaticPrice * 100) / 100;

    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
      return json({ error: "Could not calculate the selling price." }, 500);
    }

    const reference = "QM" + Date.now() + randomHex(5).toUpperCase();

    const order = await db(env, "qm2_orders", {
      method: "POST",
      body: {
        customer_id: customer.id,
        service: "virtual_number",
        country,
        country_code: country,
        operator,
        product,
        supplier: "5SIM",
        supplier_cost_usd: supplierCost,
        selling_price_ghs: sellingPrice,
        status: "awaiting_payment",
        payment_status: "pending",
        payment_reference: reference
      }
    });

    const checkout = await paystack(env, "transaction/initialize", {
      method: "POST",
      body: {
        email: `customer-${customer.id}@quickmax.app`,
        amount: Math.round(sellingPrice * 100),
        currency: "GHS",
        reference,
        channels: ["mobile_money", "card"],
        callback_url: `${url.origin}/?payment=return`,
        metadata: {
          app: "QuickMax",
          order_id: order[0].id,
          customer_id: customer.id
        }
      }
    });

    return json({
      success: true,
      order_id: order[0].id,
      price_ghs: sellingPrice,
      checkout_url: checkout.authorization_url,
      reference
    });
  }

  // Verify payment before purchasing the virtual number.
  if (path === "/api/order/verify" && method === "POST") {
    const customer = await getCustomer(request, env);
    if (!customer) return json({ error: "Please log in." }, 401);

    const body = await request.json();
    const reference = String(body.reference || "");

    if (!/^[A-Za-z0-9.=_-]{8,100}$/.test(reference)) {
      return json({ error: "Invalid payment reference." }, 400);
    }

    const orders = await db(env, "qm2_orders", {
      query: `select=*&payment_reference=eq.${reference}&customer_id=eq.${customer.id}&limit=1`
    });

    const order = orders?.[0];
    if (!order) return json({ error: "Order not found." }, 404);

    if (order.payment_status === "success" && order.supplier_order_id) {
      return json({ success: true, order, message: "This order has already been processed." });
    }

    const payment = await paystack(env, `transaction/verify/${encodeURIComponent(reference)}`);

    if (payment.status !== "success" ||
        payment.currency !== "GHS" ||
        Number(payment.amount) !== Math.round(Number(order.selling_price_ghs) * 100) ||
        payment.reference !== reference) {
      return json({ error: "Payment has not been confirmed. Do not pay again yet." }, 402);
    }

    await db(env, "qm2_orders", {
      method: "PATCH",
      query: `id=eq.${order.id}`,
      body: { payment_status: "success", status: "paid" }
    });

    let purchased;
    try {
      purchased = await fiveSim(
        env,
        `user/buy/activation/${encodeURIComponent(order.country)}/${encodeURIComponent(order.operator)}/${encodeURIComponent(order.product)}`
      );
    } catch (error) {
      await db(env, "qm2_orders", {
        method: "PATCH",
        query: `id=eq.${order.id}`,
        body: {
          status: "supplier_failed",
          supplier_status: String(error.message).slice(0, 250)
        }
      });

      return json({
        success: false,
        paid: true,
        refund_required: true,
        message: "Payment was received, but the supplier order failed. Contact support for a refund."
      }, 502);
    }

    await db(env, "qm2_orders", {
      method: "PATCH",
      query: `id=eq.${order.id}`,
      body: {
        supplier_order_id: String(purchased.id),
        phone: purchased.phone || null,
        supplier_status: purchased.status || "PENDING",
        status: "active"
      }
    });

    return json({
      success: true,
      phone: purchased.phone,
      order_id: order.id,
      supplier_status: purchased.status || "PENDING",
      message: "Your number has been ordered."
    });
  }

  // Customer checks SMS activation status.
  if (path === "/api/order/check" && method === "POST") {
    const customer = await getCustomer(request, env);
    if (!customer) return json({ error: "Please log in." }, 401);

    const body = await request.json();
    const orderId = String(body.order_id || "");

    const orders = await db(env, "qm2_orders", {
      query: `select=*&id=eq.${orderId}&customer_id=eq.${customer.id}&limit=1`
    });

    const order = orders?.[0];
    if (!order || !order.supplier_order_id) return json({ error: "Order not found." }, 404);

    const status = await fiveSim(env, `user/check/${encodeURIComponent(order.supplier_order_id)}`);

    await db(env, "qm2_orders", {
      method: "PATCH",
      query: `id=eq.${order.id}`,
      body: {
        supplier_status: status.status || "UNKNOWN",
        verification_code: status.sms?.[0]?.code || null,
        status: status.status === "FINISHED" ? "completed" : order.status
      }
    });

    return json({ success: true, status });
  }

  // Admin: reset a customer's PIN.
  if (path === "/api/admin/reset-pin" && method === "POST") {
    if (!await requireAdmin(request, env)) return json({ error: "Admin access required." }, 403);

    const body = await request.json();
    const phone = normalizePhone(body.phone);
    const pin = String(body.pin || "");

    if (!phone || !/^\d{4}$/.test(pin)) {
      return json({ error: "Enter the customer's phone and a new 4-digit PIN." }, 400);
    }

    const rows = await db(env, "qm2_customers", {
      query: `select=id&phone=eq.${encodeURIComponent(phone)}&limit=1`
    });

    if (!rows?.length) return json({ error: "Customer not found." }, 404);

    const salt = randomHex(16);
    await db(env, "qm2_customers", {
      method: "PATCH",
      query: `id=eq.${rows[0].id}`,
      body: {
        pin_hash: await hashPin(pin, salt),
        pin_salt: salt,
        failed_attempts: 0,
        locked_until: null
      }
    });

    return json({ success: true, message: "Customer PIN reset." });
  }

  // Admin overview
  if (path === "/api/admin/overview" && method === "GET") {
    if (!await requireAdmin(request, env)) return json({ error: "Admin access required." }, 403);

    const [customers, orders, prices] = await Promise.all([
      db(env, "qm2_customers", { query: "select=id,phone,full_name,wallet_balance,created_at&order=created_at.desc&limit=100" }),
      db(env, "qm2_orders", { query: "select=*&order=created_at.desc&limit=100" }),
      db(env, "qm2_price_overrides", { query: "select=*&order=updated_at.desc&limit=100" })
    ]);

    return json({ success: true, customers, orders, prices });
  }

  return json({ error: "API route not found." }, 404);
}

function pageHtml() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#071321">
<title>QuickMax</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#071321;color:#f5f7fb;font-family:Arial,sans-serif}
header{padding:22px 18px;background:#0b1c30;border-bottom:1px solid #20334b;display:flex;justify-content:space-between;align-items:center}
.logo{font-size:25px;font-weight:800;letter-spacing:.5px}.logo span{color:#e8bd65}
main{max-width:620px;margin:auto;padding:20px 16px 60px}
.card{background:#10243a;border:1px solid #263b52;border-radius:17px;padding:19px;margin:15px 0}
h2{font-size:20px;margin:0 0 14px}p{color:#b9c5d3;line-height:1.5}
input,select{width:100%;padding:14px;margin:7px 0 13px;border-radius:10px;border:1px solid #344b64;background:#091a2b;color:white;font-size:16px}
button{width:100%;border:0;border-radius:11px;padding:14px;background:#e8bd65;color:#071321;font-weight:800;font-size:15px;margin:6px 0;cursor:pointer}
button.secondary{background:#263c54;color:white}button:disabled{opacity:.5}
.small{font-size:13px;color:#a9b7c8}.gold{color:#e8bd65}.hidden{display:none!important}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.service{background:#142b43;border:1px solid #344b64;border-radius:13px;padding:18px;text-align:center}
#message{padding:12px;border-radius:10px;margin:12px 0;background:#172d43;white-space:pre-wrap}
a{color:#e8bd65}pre{white-space:pre-wrap;overflow-wrap:anywhere;color:#d4dfeb}
</style>
</head>
<body>
<header><div class="logo">QUICK<span>MAX</span></div><div class="small">Digital services</div></header>
<main>
<div id="message" class="hidden"></div>

<section id="auth">
<div class="card">
<h2>Welcome to QuickMax</h2>
<p>Register or sign in using your phone number and 4-digit PIN.</p>
<input id="name" placeholder="Full name">
<input id="phone" placeholder="Phone number (e.g. 0241234567)">
<input id="pin" type="password" inputmode="numeric" maxlength="4" placeholder="4-digit PIN">
<button onclick="register()">Create account</button>
<hr style="border-color:#263b52;margin:18px 0">
<h2>Customer login</h2>
<input id="loginPhone" placeholder="Phone number">
<input id="loginPin" type="password" inputmode="numeric" maxlength="4" placeholder="4-digit PIN">
<button class="secondary" onclick="login()">Log in</button>
</div>

<div class="card">
<h2>Owner setup</h2>
<p class="small">One-time setup using the existing Supabase owner account. This does not use OTP.</p>
<input id="ownerEmail" type="email" placeholder="Existing Supabase owner email">
<input id="ownerPassword" type="password" placeholder="Existing Supabase owner password">
<input id="ownerName" placeholder="Your name">
<input id="ownerPhone" placeholder="Your phone number">
<input id="ownerPin" type="password" inputmode="numeric" maxlength="4" placeholder="Choose 4-digit admin PIN">
<button class="secondary" onclick="bootstrap()">Set up owner account</button>
</div>
</section>

<section id="app" class="hidden">
<div class="card">
<h2>Hello, <span id="customerName" class="gold"></span></h2>
<p id="customerPhone"></p>
<p>Refund credit balance: <strong id="wallet">GHS 0.00</strong></p>
<button class="secondary" onclick="logout()">Log out</button>
</div>

<div class="grid">
<div class="service"><div style="font-size:27px">📱</div><strong>Airtime</strong><p class="small">Coming soon</p></div>
<div class="service"><div style="font-size:27px">📶</div><strong>Data</strong><p class="small">Coming soon</p></div>
</div>

<div class="card">
<h2>Virtual numbers</h2>
<p>Select a European country and service to check availability.</p>
<label class="small">Country</label>
<select id="country"></select>
<label class="small">Operator</label>
<select id="operator"><option value="any">Any operator</option></select>
<label class="small">Service name (5SIM product)</label>
<input id="product" placeholder="Example: telegram, whatsapp">
<button onclick="checkProducts()">Check availability</button>
<pre id="products"></pre>
<p class="small">Prices are calculated from the supplier's USD price, the configured USD/GHS rate and the GHS 100 target margin, unless an admin price override exists.</p>
</div>

<div id="admin" class="card hidden">
<h2>Owner dashboard</h2>
<button onclick="adminTest()">Test 5SIM connection</button>
<button class="secondary" onclick="adminOverview()">Load dashboard data</button>
<pre id="adminResult"></pre>
<h2>Manual selling price</h2>
<input id="priceCountry" placeholder="Country code, e.g. germany">
<input id="priceOperator" placeholder="Operator (any if unsure)" value="any">
<input id="priceProduct" placeholder="Product name">
<input id="priceValue" type="number" step="0.01" placeholder="Selling price in GHS">
<button onclick="savePrice()">Save price override</button>
<h2>Reset customer PIN</h2>
<input id="resetPhone" placeholder="Customer phone number">
<input id="resetPin" maxlength="4" inputmode="numeric" placeholder="New 4-digit PIN">
<button class="secondary" onclick="resetPin()">Reset PIN</button>
</div>
</section>

<p class="small" style="text-align:center">Need help? WhatsApp <a href="https://wa.me/${SUPPORT_NUMBER}">QuickMax Support</a></p>
</main>
<script>
let token = localStorage.getItem("qm2_token") || "";
let me = null;
const $ = id => document.getElementById(id);
function message(text){$("message").textContent=text;$("message").classList.remove("hidden");window.scrollTo(0,0)}
function clearMessage(){$("message").classList.add("hidden")}
async function api(path,method="GET",body=null,auth=true){
 const headers={"content-type":"application/json"};
 if(auth && token) headers.authorization="Bearer "+token;
 const res=await fetch(path,{method,headers,body:body?JSON.stringify(body):undefined});
 const data=await res.json();
 if(!res.ok) throw new Error(data.error||"Request failed");
 return data;
}
async function register(){
 try{
  const data=await api("/api/register","POST",{name:$("name").value,phone:$("phone").value,pin:$("pin").value},false);
  token=data.token;localStorage.setItem("qm2_token",token);await loadMe();message("Your QuickMax account is ready.");
 }catch(e){message(e.message)}
}
async function login(){
 try{
  const data=await api("/api/login","POST",{phone:$("loginPhone").value,pin:$("loginPin").value},false);
  token=data.token;localStorage.setItem("qm2_token",token);await loadMe();message("Welcome back.");
 }catch(e){message(e.message)}
}
async function bootstrap(){
 try{
  const auth=await fetch("${SUPABASE_URL}/auth/v1/token?grant_type=password",{
   method:"POST",headers:{"content-type":"application/json",apikey:"${SUPABASE_KEY}"},
   body:JSON.stringify({email:$("ownerEmail").value,password:$("ownerPassword").value})
  });
  const authData=await auth.json();
  if(!auth.ok||!authData.access_token) throw new Error(authData.msg||authData.message||"Supabase owner login failed.");
  const data=await api("/api/admin/bootstrap","POST",{
   name:$("ownerName").value,phone:$("ownerPhone").value,pin:$("ownerPin").value
  },false);
  // Bootstrap requires the Supabase access token, not a customer session.
  const result=await fetch("/api/admin/bootstrap",{method:"POST",headers:{
   "content-type":"application/json",authorization:"Bearer "+authData.access_token
  },body:JSON.stringify({
   name:$("ownerName").value,phone:$("ownerPhone").value,pin:$("ownerPin").value
  })});
  const finalData=await result.json();
  if(!result.ok) throw new Error(finalData.error||"Owner setup failed.");
  token=finalData.token;localStorage.setItem("qm2_token",token);
  await loadMe();message("Owner account successfully created.");
 }catch(e){message(e.message)}
}
async function loadMe(){
 const data=await api("/api/me");me=data.customer;
 $("auth").classList.add("hidden");$("app").classList.remove("hidden");
 $("customerName").textContent=me.full_name;$("customerPhone").textContent=me.phone;
 $("wallet").textContent="GHS "+Number(me.wallet_balance||0).toFixed(2);
 $("admin").classList.toggle("hidden",me.is_admin!==true);
}
function logout(){token="";me=null;localStorage.removeItem("qm2_token");location.reload()}
function initCountries(){
 $("country").innerHTML="";
 for(const [name,code] of ${JSON.stringify(EUROPE)}){
  const option=document.createElement("option");option.value=code;option.textContent=name;$("country").appendChild(option);
 }
}
async function checkProducts(){
 try{
  const data=await api("/api/5sim/products?country="+encodeURIComponent($("country").value)+"&operator="+encodeURIComponent($("operator").value));
  $("products").textContent=JSON.stringify(data.products,null,2);
 }catch(e){message(e.message)}
}
async function adminTest(){
 try{$("adminResult").textContent=JSON.stringify(await api("/api/admin/5sim-test"),null,2)}
 catch(e){message(e.message)}
}
async function adminOverview(){
 try{$("adminResult").textContent=JSON.stringify(await api("/api/admin/overview"),null,2)}
 catch(e){message(e.message)}
}
async function savePrice(){
 try{
  const data=await api("/api/admin/price","POST",{
   country:$("priceCountry").value,operator:$("priceOperator").value,
   product:$("priceProduct").value,price:Number($("priceValue").value)
  });
  message("Selling price saved.");
 }catch(e){message(e.message)}
}
async function resetPin(){
 try{
  await api("/api/admin/reset-pin","POST",{phone:$("resetPhone").value,pin:$("resetPin").value});
  message("Customer PIN reset.");
 }catch(e){message(e.message)}
}
initCountries();
if(token){loadMe().catch(()=>{logout()})}
</script>
</body></html>`;
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);

      if (url.pathname.startsWith("/api/")) {
        return await handleApi(request, env);
      }

      if (url.pathname === "/manifest.json") {
        return new Response(JSON.stringify({
          name: "QuickMax",
          short_name: "QuickMax",
          start_url: "/",
          display: "standalone",
          background_color: "#071321",
          theme_color: "#071321"
        }), {
          headers: { "content-type": "application/manifest+json" }
        });
      }

      return new Response(pageHtml(), {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store"
        }
      });
    } catch (error) {
      return json({ error: error.message || "Unexpected server error." }, 500);
    }
  }
};
