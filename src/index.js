const SUPABASE_URL = "https://grhmrrewetlfreidkxen.supabase.co";
const SUPABASE_KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";
const APP_NAME = "QuickMax";
const SUPPORT_NUMBER = "16146989575";
const PIN_ITERATIONS = 310000;
const SESSION_DAYS = 30;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    try {
      if (path === "/api/health") {
        return json({ ok: true, app: APP_NAME }, 200, request);
      }

      if (path === "/api/otp/send" && request.method === "POST") return sendOtp(request, env);
      if (path === "/api/otp/verify" && request.method === "POST") return verifyOtp(request, env);
      if (path === "/api/customer/register" && request.method === "POST") return registerCustomer(request, env);
      if (path === "/api/customer/login" && request.method === "POST") return loginCustomer(request, env);
      if (path === "/api/customer/recover-pin" && request.method === "POST") return recoverPin(request, env);
      if (path === "/api/customer/migrate" && request.method === "POST") return migrateCustomer(request, env);

      if (path === "/api/customer/me" && request.method === "GET") {
        const auth = await requireSession(request, env);
        if (!auth.ok) return json({ error: auth.error }, auth.status, request);
        return json({ success: true, customer: auth.customer }, 200, request);
      }

      if (path === "/api/admin/overview" && request.method === "GET") return adminOverview(request, env);
if (path === "/api/admin/5sim-test" && request.method === "GET") {
  return test5Sim(request, env);
}
      if (path === "/api/paystack/status" && request.method === "GET") {
        return json({ configured: Boolean(env.PAYSTACK_SECRET_KEY), provider: "Paystack" }, 200, request);
      }
      if (path === "/api/paystack/initialize" && request.method === "POST") return initializePayment(request, env, url);
      if (path === "/api/paystack/verify" && request.method === "POST") return verifyPayment(request, env);

      if (path === "/manifest.webmanifest") {
        return new Response(JSON.stringify({
          id: "/", name: "QuickMax Smart Digital Services", short_name: "QuickMax",
          description: "Airtime and data made simple", start_url: "/", scope: "/",
          display: "standalone", background_color: "#071321", theme_color: "#071321",
          orientation: "portrait",
          icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }]
        }), { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "no-cache" } });
      }
      if (path === "/icon.svg") {
        return new Response(iconSvg(), { headers: { "Content-Type": "image/svg+xml" } });
      }
      if (path === "/sw.js") {
        return new Response(`self.addEventListener("install",e=>self.skipWaiting());self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));`, {
          headers: { "Content-Type": "application/javascript", "Cache-Control": "no-cache" }
        });
      }
      if (path.startsWith("/api/")) return json({ error: "API route not found." }, 404, request);

      return new Response(pageHtml(), {
        headers: {
          "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin"
        }
      });
    } catch (error) {
      console.error("QuickMax server error:", error);
      return json({ error: "QuickMax server error. Please try again." }, 500, request);
    }
  }
};

function corsHeaders(request) {
  const allowed = new URL(request.url).origin;
  return {
    "Access-Control-Allow-Origin": allowed,
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, apikey"
  };
}
function json(data, status, request) {
  return new Response(JSON.stringify(data), {
    status, headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(request) }
  });
}
async function readBody(request) {
  try { return await request.json(); } catch { throw new Error("Invalid request data."); }
}
function cleanPhone(value) {
  let n = String(value || "").replace(/[^\d+]/g, "");
  if (n.startsWith("+")) n = n.slice(1);
  if (n.startsWith("0") && n.length === 10) n = "233" + n.slice(1);
  if (n.startsWith("233") && n.length === 12) return n;
  return null;
}
function validPin(pin) { return /^\d{4}$/.test(String(pin || "")); }
function randomHex(bytes = 32) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return Array.from(a, x => x.toString(16).padStart(2, "0")).join("");
}
async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, "0")).join("");
}
async function pinHash(pin, salt) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: PIN_ITERATIONS, hash: "SHA-256" },
    material, 256
  );
  return Array.from(new Uint8Array(bits), x => x.toString(16).padStart(2, "0")).join("");
}
function adminHeaders(env) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Missing Cloudflare secret SUPABASE_SERVICE_ROLE_KEY.");
  return {
    "apikey": env.SUPABASE_SERVICE_ROLE_KEY,
    "Authorization": "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY,
    "Content-Type": "application/json"
  };
}
async function db(env, table, options = {}) {
  const { method = "GET", query = "", body, prefer = "return=representation" } = options;
  const response = await fetch(SUPABASE_URL + "/rest/v1/" + table + query, {
    method,
    headers: { ...adminHeaders(env), ...(method !== "GET" ? { Prefer: prefer } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch {}
  if (!response.ok) {
    console.error("Database request failed:", table, response.status, text.slice(0, 300));
    throw new Error("Database operation failed. Check the QuickMax database setup.");
  }
  return data;
}
async function authUserFromToken(token) {
  const response = await fetch(SUPABASE_URL + "/auth/v1/user", {
    headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + token }
  });
  if (!response.ok) return null;
  return response.json();
}
async function requireSession(request, env) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return { ok: false, status: 401, error: "Please log in again." };
  const tokenHash = await sha256(token);
  const rows = await db(env, "quickmax_sessions", {
    query: "?token_hash=eq." + encodeURIComponent(tokenHash) + "&select=user_id,expires_at"
  });
  const session = rows && rows[0];
  if (!session || new Date(session.expires_at).getTime() <= Date.now()) {
    return { ok: false, status: 401, error: "Your session has expired. Please log in again." };
  }
  const customers = await db(env, "quickmax_customers", {
    query: "?user_id=eq." + encodeURIComponent(session.user_id) + "&select=user_id,phone,full_name"
  });
  if (!customers || !customers[0]) return { ok: false, status: 401, error: "Customer account not found." };
  return { ok: true, userId: session.user_id, customer: customers[0], tokenHash };
}
async function createSession(env, userId) {
  const token = randomHex(32);
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  await db(env, "quickmax_sessions", {
    method: "POST", body: { token_hash: await sha256(token), user_id: userId, expires_at: expires }
  });
  return { access_token: token, expires_at: Math.floor(new Date(expires).getTime() / 1000) };
}async function sendOtp(request, env) {
  if (!env.ARKESEL_API_KEY) return json({ error: "Arkesel is not configured yet." }, 500, request);
  const body = await readBody(request);
  const phone = cleanPhone(body.phone);
  const purpose = String(body.purpose || "");
  if (!phone || !["register", "recover", "migrate"].includes(purpose)) {
    return json({ error: "Enter a valid Ghana phone number." }, 400, request);
  }
  const existing = await db(env, "quickmax_customers", {
    query: "?phone=eq." + phone + "&select=user_id"
  });
  if (purpose === "register" && existing.length) return json({ error: "This phone number is already registered. Please log in." }, 409, request);
  if (purpose !== "register" && !existing.length && purpose === "recover") {
    return json({ success: true, message: "If the number is registered, an OTP will be sent." }, 200, request);
  }
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const recent = await db(env, "quickmax_otp_log", {
    query: "?phone=eq." + phone + "&created_at=gte." + encodeURIComponent(since) + "&select=id"
  });
  if (recent.length >= 3) return json({ error: "Too many OTP requests. Try again in 10 minutes." }, 429, request);

  const send = await fetch("https://sms.arkesel.com/api/otp/generate", {
    method: "POST",
    headers: { "api-key": env.ARKESEL_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      expiry: 5, length: 6, medium: "sms", type: "numeric",
      number: phone, sender_id: env.ARKESEL_SENDER_ID || "QuickMax",
      message: "Your QuickMax verification code is %otp_code%. It expires in 5 minutes."
    })
  });
  const result = await send.json().catch(() => ({}));
  if (!send.ok || String(result.code) !== "1000") {
    console.error("Arkesel OTP send failed:", send.status, result);
    return json({ error: "OTP could not be sent. Check Sender ID approval and Arkesel balance." }, 502, request);
  }
  await db(env, "quickmax_otp_log", { method: "POST", body: { phone, purpose } });
  return json({ success: true, message: "Verification code sent." }, 200, request);
}
async function verifyOtp(request, env) {
  if (!env.ARKESEL_API_KEY) return json({ error: "Arkesel is not configured yet." }, 500, request);
  const body = await readBody(request);
  const phone = cleanPhone(body.phone);
  const code = String(body.code || "").trim();
  const purpose = String(body.purpose || "");
  if (!phone || !/^\d{6}$/.test(code) || !["register", "recover", "migrate"].includes(purpose)) {
    return json({ error: "Enter the six-digit code sent to your phone." }, 400, request);
  }
  const resultResponse = await fetch("https://sms.arkesel.com/api/otp/verify", {
    method: "POST",
    headers: { "api-key": env.ARKESEL_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ number: phone, code })
  });
  const result = await resultResponse.json().catch(() => ({}));
  if (!resultResponse.ok || String(result.code) !== "1100") {
    return json({ error: "That code is invalid or expired. Please try again." }, 400, request);
  }
  const proof = randomHex(24);
  await db(env, "quickmax_verified_phones", {
    method: "POST", body: {
      proof_hash: await sha256(proof), phone, purpose,
      expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString()
    }
  });
  return json({ success: true, proof }, 200, request);
}
async function consumeProof(env, proof, phone, purpose) {
  if (!proof) return false;
  const hash = await sha256(String(proof));
  const rows = await db(env, "quickmax_verified_phones", {
    query: "?proof_hash=eq." + hash + "&phone=eq." + phone + "&purpose=eq." + purpose + "&select=id,expires_at"
  });
  if (!rows || !rows[0] || new Date(rows[0].expires_at).getTime() < Date.now()) return false;
  await db(env, "quickmax_verified_phones", {
    method: "DELETE", query: "?id=eq." + rows[0].id, prefer: "return=minimal"
  });
  return true;
}
async function createAuthUser(env, phone, fullName) {
  const email = "customer-" + phone + "@quickmax.app";
  const password = randomHex(48);
  const response = await fetch(SUPABASE_URL + "/auth/v1/admin/users", {
    method: "POST",
    headers: adminHeaders(env),
    body: JSON.stringify({
      email, password, email_confirm: true,
      user_metadata: { full_name: fullName, phone, quickmax_customer: true }
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.id) {
    console.error("Supabase customer creation failed:", response.status, data);
    throw new Error("Could not create the customer account.");
  }
  return data;
}
async function registerCustomer(request, env) {
  const body = await readBody(request);
  const phone = cleanPhone(body.phone);
  const fullName = String(body.full_name || "").trim().slice(0, 80);
  const pin = String(body.pin || "");
  if (!phone || !fullName || !validPin(pin)) return json({ error: "Enter your name, Ghana phone number and a four-digit PIN." }, 400, request);
  if (!await consumeProof(env, body.proof, phone, "register")) return json({ error: "Please verify your phone number first." }, 400, request);
  const existing = await db(env, "quickmax_customers", { query: "?phone=eq." + phone + "&select=user_id" });
  if (existing.length) return json({ error: "This phone number is already registered." }, 409, request);
  const user = await createAuthUser(env, phone, fullName);
  const salt = randomHex(16);
  await db(env, "quickmax_customers", {
    method: "POST", body: {
      user_id: user.id, phone, full_name: fullName,
      pin_salt: salt, pin_hash: await pinHash(pin, salt)
    }
  });
  const session = await createSession(env, user.id);
  return json({ success: true, session, customer: { phone, full_name: fullName } }, 200, request);
}
async function loginCustomer(request, env) {
  const body = await readBody(request);
  const phone = cleanPhone(body.phone);
  const pin = String(body.pin || "");
  if (!phone || !validPin(pin)) return json({ error: "Enter your Ghana phone number and four-digit PIN." }, 400, request);
  const rows = await db(env, "quickmax_customers", {
    query: "?phone=eq." + phone + "&select=user_id,phone,full_name,pin_hash,pin_salt,failed_attempts,locked_until"
  });
  const customer = rows && rows[0];
  if (!customer) return json({ error: "Phone number or PIN is incorrect." }, 401, request);
  if (customer.locked_until && new Date(customer.locked_until).getTime() > Date.now()) {
    return json({ error: "Too many incorrect PIN attempts. Try again later." }, 429, request);
  }
  const candidate = await pinHash(pin, customer.pin_salt);
  if (candidate !== customer.pin_hash) {
    const failures = Number(customer.failed_attempts || 0) + 1;
    await db(env, "quickmax_customers", {
      method: "PATCH", query: "?user_id=eq." + customer.user_id,
      body: {
        failed_attempts: failures >= 5 ? 0 : failures,
        locked_until: failures >= 5 ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null
      }
    });
    return json({ error: "Phone number or PIN is incorrect." }, 401, request);
  }
  await db(env, "quickmax_customers", {
    method: "PATCH", query: "?user_id=eq." + customer.user_id,
    body: { failed_attempts: 0, locked_until: null }
  });
  const session = await createSession(env, customer.user_id);
  return json({ success: true, session, customer: { phone, full_name: customer.full_name } }, 200, request);
}
async function recoverPin(request, env) {
  const body = await readBody(request);
  const phone = cleanPhone(body.phone);
  const pin = String(body.pin || "");
  if (!phone || !validPin(pin)) return json({ error: "Enter your phone number and a new four-digit PIN." }, 400, request);
  if (!await consumeProof(env, body.proof, phone, "recover")) return json({ error: "Verify your phone number first." }, 400, request);
  const rows = await db(env, "quickmax_customers", { query: "?phone=eq." + phone + "&select=user_id" });
  if (!rows || !rows[0]) return json({ error: "Customer account not found." }, 404, request);
  const salt = randomHex(16);
  await db(env, "quickmax_customers", {
    method: "PATCH", query: "?user_id=eq." + rows[0].user_id,
    body: { pin_salt: salt, pin_hash: await pinHash(pin, salt), failed_attempts: 0, locked_until: null }
  });
  return json({ success: true, message: "Your PIN has been reset. Please log in." }, 200, request);
}
async function migrateCustomer(request, env) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ error: "Log in with your existing account first." }, 401, request);
  const oldUser = await authUserFromToken(token);
  if (!oldUser || !oldUser.id) return json({ error: "Your existing login is invalid." }, 401, request);
  const body = await readBody(request);
  const phone = cleanPhone(body.phone);
  const pin = String(body.pin || "");
  if (!phone || !validPin(pin)) return json({ error: "Enter a Ghana phone number and four-digit PIN." }, 400, request);
  if (!await consumeProof(env, body.proof, phone, "migrate")) return json({ error: "Verify your new phone number first." }, 400, request);
  const existing = await db(env, "quickmax_customers", { query: "?phone=eq." + phone + "&select=user_id" });
  if (existing.length && existing[0].user_id !== oldUser.id) return json({ error: "That phone number is already linked to another account." }, 409, request);
  const salt = randomHex(16);
  const payload = {
    user_id: oldUser.id, phone, full_name: String(oldUser.user_metadata?.full_name || oldUser.email || "QuickMax customer").slice(0, 80),
    pin_salt: salt, pin_hash: await pinHash(pin, salt), failed_attempts: 0, locked_until: null
  };
  const old = await db(env, "quickmax_customers", { query: "?user_id=eq." + oldUser.id + "&select=user_id" });
  await db(env, "quickmax_customers", { method: old.length ? "PATCH" : "POST", query: old.length ? "?user_id=eq." + oldUser.id : "", body: payload });
  const session = await createSession(env, oldUser.id);
  return json({ success: true, session, customer: { phone, full_name: payload.full_name } }, 200, request);
}
async function adminOverview(request, env) {
  const auth = await requireSession(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status, request);
  if (!env.ADMIN_USER_ID || auth.userId !== env.ADMIN_USER_ID) return json({ error: "Administrator access only." }, 403, request);
  const [customers, orders] = await Promise.all([
    db(env, "quickmax_customers", { query: "?select=user_id,phone,full_name,created_at&order=created_at.desc&limit=100" }),
    db(env, "orders", { query: "?select=id,customer_id,network,product,phone,amount,currency,status,created_at,payment_reference&order=created_at.desc&limit=100" })
  ]);
  return json({ success: true, customers, orders }, 200, request);
}async function test5Sim(request, env) {
  const auth = await requireSession(request, env);

  if (!auth.ok) {
    return json({ error: auth.error }, auth.status, request);
  }

  if (!env.ADMIN_USER_ID || auth.userId !== env.ADMIN_USER_ID) {
    return json({ error: "Administrator access only." }, 403, request);
  }

  if (!env.FIVESIM_API_KEY) {
    return json({ success: false, error: "FIVESIM_API_KEY is missing." }, 500, request);
  }

  try {
    const response = await fetch("https://5sim.net/v1/user/profile", {
      method: "GET",
      headers: {
        Authorization: "Bearer " + env.FIVESIM_API_KEY,
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      return json({
        success: false,
        connected: false,
        error: response.status === 401
          ? "5SIM rejected the API key. Check that you copied the 5SIM protocol key."
          : "5SIM returned an error. HTTP " + response.status
      }, 502, request);
    }

    const profile = await response.json();

    return json({
      success: true,
      connected: true,
      provider: "5SIM",
      balance: profile.balance,
      rating: profile.rating,
      message: "5SIM API connection successful."
    }, 200, request);

  } catch (error) {
    console.error("5SIM connection test failed:", error);

    return json({
      success: false,
      connected: false,
      error: "Could not reach 5SIM. Please try again."
    }, 502, request);
  }
}
async function initializePayment(request, env, url) {
  if (!env.PAYSTACK_SECRET_KEY) return json({ error: "Paystack is not configured." }, 500, request);
  const auth = await requireSession(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status, request);
  const body = await readBody(request);
  const amount = Number(body.amount);
  const network = String(body.network || "");
  const recipient = cleanPhone(body.recipient);
  const service = String(body.service || "");
  if (!Number.isFinite(amount) || amount < 1 || amount > 5000 ||
      !["MTN", "Telecel", "AT"].includes(network) ||
      !["airtime", "data"].includes(service) || !recipient) {
    return json({ error: "Check the network, recipient and amount." }, 400, request);
  }
  const userRows = await fetch(SUPABASE_URL + "/auth/v1/admin/users/" + auth.userId, {
    headers: adminHeaders(env)
  });
  const authUser = await userRows.json().catch(() => ({}));
  const email = authUser.email || ("customer-" + auth.customer.phone + "@quickmax.app");
  const pay = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: { Authorization: "Bearer " + env.PAYSTACK_SECRET_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      email, amount: Math.round(amount * 100), currency: "GHS",
      channels: ["mobile_money", "card"], callback_url: url.origin + "/?payment=return",
      metadata: {
        app: "QuickMax", customer_id: auth.userId, service, network,
        recipient, amount_ghs: amount, customer_phone: auth.customer.phone
      }
    })
  });
  const result = await pay.json().catch(() => ({}));
  if (!pay.ok || !result.status || !result.data?.authorization_url) {
    return json({ error: result.message || "Could not start Paystack checkout." }, 400, request);
  }
  return json({ success: true, authorization_url: result.data.authorization_url, reference: result.data.reference }, 200, request);
}
async function verifyPayment(request, env) {
  if (!env.PAYSTACK_SECRET_KEY) return json({ error: "Paystack is not configured." }, 500, request);
  const auth = await requireSession(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status, request);
  const body = await readBody(request);
  const reference = String(body.reference || "").trim();
  if (!reference || reference.length > 100) return json({ error: "Payment reference is missing." }, 400, request);
  const response = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference), {
    headers: { Authorization: "Bearer " + env.PAYSTACK_SECRET_KEY }
  });
  const result = await response.json().catch(() => ({}));
  const tx = result.data;
  const meta = tx?.metadata || {};
  const amount = Number(meta.amount_ghs);
  if (!response.ok || !result.status || !tx ||
      tx.status !== "success" || tx.currency !== "GHS" ||
      meta.app !== "QuickMax" || meta.customer_id !== auth.userId ||
      !Number.isFinite(amount) || tx.amount !== Math.round(amount * 100) ||
      !["MTN", "Telecel", "AT"].includes(meta.network) ||
      !["airtime", "data"].includes(meta.service)) {
    return json({ success: false, error: "Payment is not confirmed for this account." }, 400, request);
  }
  const existing = await db(env, "orders", {
    query: "?payment_reference=eq." + encodeURIComponent(reference) + "&select=id"
  });
  if (!existing.length) {
    await db(env, "orders", {
      method: "POST",
      body: {
        customer_id: auth.userId, reseller_id: null, network: meta.network,
        product: meta.service, phone: meta.recipient, amount,
        status: "paid_pending_delivery", currency: "GHS", payment_reference: reference
      }
    });
  }
  return json({
    success: true, payment_status: "successful", delivery_status: "pending",
    amount: tx.amount / 100, currency: tx.currency, reference,
    message: "Payment confirmed. Delivery is pending supplier integration."
  }, 200, request);
}
function iconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#ffe8a3"/><stop offset="1" stop-color="#a96d19"/></linearGradient></defs><rect width="512" height="512" rx="110" fill="#071321"/><rect x="12" y="12" width="488" height="488" rx="100" fill="none" stroke="url(#g)" stroke-width="12"/><path d="M256 105c-95 0-151 63-151 151s56 151 151 151c43 0 78-12 106-37l-45-48c-16 14-36 21-61 21-58 0-91-36-91-87s33-87 91-87c25 0 45 7 61 21l45-48c-28-25-63-37-106-37z" fill="url(#g)"/><path d="M275 175l-70 110h55l-25 75 90-120h-55z" fill="#fff"/></svg>`;
}function pageHtml() {
return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#071321"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icon.svg"><title>QuickMax</title>
<style>
:root{--bg:#071321;--panel:#10243a;--gold:#e8bd65;--muted:#a8b9cb;--line:#29435f}*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at top,#183a5c,var(--bg) 65%);color:white;font-family:Arial,system-ui,sans-serif;min-height:100vh}button,input,select{font:inherit}button{cursor:pointer}.shell{max-width:520px;margin:auto;padding:18px 17px 110px}header{display:flex;align-items:center;gap:12px;margin:12px 0 26px}.logo{width:50px;height:50px;border-radius:15px;background:linear-gradient(135deg,#ffe6a2,#bd8524);display:grid;place-items:center;color:#071321;font-size:30px;font-weight:900}.brand{font-size:22px;font-weight:950;letter-spacing:2px}.tag{font-size:10px;color:var(--gold);letter-spacing:1px}h1{font-size:29px;line-height:1.2}h2{font-size:20px}.muted{color:var(--muted);line-height:1.5}.card{background:linear-gradient(145deg,#142b44,#0c1b2d);border:1px solid var(--line);border-radius:20px;padding:18px;margin:16px 0;box-shadow:0 15px 40px #0003}.field{display:block;margin:14px 0}.field span{display:block;font-size:12px;color:#bdcde0;margin-bottom:7px}.field input,.field select{width:100%;padding:14px;background:#071523;color:white;border:1px solid #34516d;border-radius:12px;min-height:48px}.btn{width:100%;min-height:48px;padding:13px;border:0;border-radius:13px;margin-top:10px;background:linear-gradient(110deg,#ffe5a0,#d39a37);font-weight:900;color:#071321}.secondary{background:#173451;color:white;border:1px solid #34516d}.link{display:block;width:100%;border:0;background:none;color:#8bc5ff;padding:13px}.notice{padding:12px;border-radius:12px;background:#173451;margin:12px 0;font-size:13px;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere}.error{background:#48202c;color:#ffb8c1}.success{background:#123b30;color:#b6f4dc}.hidden{display:none!important}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.tile{background:linear-gradient(145deg,#183653,#0e2034);border:1px solid #b68c43;border-radius:18px;padding:16px;text-align:left;color:white;min-height:125px}.tile b{display:block;margin-top:12px}.tile small{display:block;color:var(--muted);margin-top:6px}.nav{position:fixed;bottom:0;left:0;right:0;display:flex;justify-content:center;gap:5px;padding:9px 8px calc(9px + env(safe-area-inset-bottom));background:#071321f5;border-top:1px solid #29435f}.nav button{flex:1;max-width:150px;border:0;background:none;color:#b6c6d8;padding:8px 3px;min-height:45px}.footer{text-align:center;color:#8497ad;font-size:11px;margin:30px 0}#installBtn{position:fixed;right:14px;bottom:85px;z-index:10;background:linear-gradient(110deg,#ffe5a0,#d39a37);border:0;border-radius:30px;padding:13px 17px;color:#071321;font-weight:900}#splash{position:fixed;inset:0;z-index:1000;background:radial-gradient(ellipse at center,#183a5c,#071321 72%);display:flex;align-items:center;justify-content:center;flex-direction:column;transition:opacity .4s}.splash-logo{width:100px;height:100px;border-radius:28px;background:linear-gradient(135deg,#ffe6a2,#bd8524);display:grid;place-items:center;color:#071321;font-size:70px;font-weight:1000}.splash-name{font-size:28px;font-weight:950;letter-spacing:4px;margin-top:20px}.splash-tag{color:var(--gold);font-size:10px;letter-spacing:2px;margin-top:9px}
</style></head><body>
<div id="splash"><div class="splash-logo">Q</div><div class="splash-name">QUICKMAX</div><div class="splash-tag">TOP UP • STAY CONNECTED</div></div>
<div class="shell"><header><div class="logo">Q</div><div><div class="brand">QUICKMAX</div><div class="tag">TOP UP • STAY CONNECTED</div></div></header>
<main>
<section id="authView"><p style="color:var(--gold);font-weight:bold">WELCOME TO QUICKMAX</p><h1>Everyday digital services.<br>Made simple.</h1><p class="muted">Your trusted digital services platform.</p>
<div class="card"><div id="notice" class="notice hidden" role="status"></div>
<div id="loginForm"><h2>Phone login</h2><label class="field"><span>Ghana phone number</span><input id="loginPhone" type="tel" inputmode="tel" placeholder="0241234567"></label><label class="field"><span>4-digit PIN</span><input id="loginPin" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></label><button class="btn" data-a="login">LOG IN</button><button class="link" data-a="showRegister">Create customer account</button><button class="link" data-a="showRecover">Forgot PIN?</button><button class="link" data-a="showMigrate">Upgrade an existing account</button></div>
<div id="registerForm" class="hidden"><h2>Create account</h2><label class="field"><span>Full name</span><input id="regName" autocomplete="name" placeholder="Full name"></label><label class="field"><span>Ghana phone number</span><input id="regPhone" type="tel" placeholder="0241234567"></label><button class="btn" data-a="sendRegisterOtp">SEND OTP</button><label class="field"><span>6-digit SMS code</span><input id="regOtp" inputmode="numeric" maxlength="6" placeholder="SMS code"></label><button class="btn secondary" data-a="verifyRegisterOtp">VERIFY PHONE</button><label class="field"><span>Create 4-digit PIN</span><input id="regPin" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></label><button class="btn" data-a="register">CREATE ACCOUNT</button><button class="link" data-a="showLogin">Back to login</button></div>
<div id="recoverForm" class="hidden"><h2>Reset PIN</h2><label class="field"><span>Registered phone number</span><input id="recPhone" type="tel" placeholder="0241234567"></label><button class="btn" data-a="sendRecoverOtp">SEND OTP</button><label class="field"><span>6-digit SMS code</span><input id="recOtp" inputmode="numeric" maxlength="6"></label><button class="btn secondary" data-a="verifyRecoverOtp">VERIFY OTP</button><label class="field"><span>New 4-digit PIN</span><input id="recPin" type="password" inputmode="numeric" maxlength="4"></label><button class="btn" data-a="recover">RESET PIN</button><button class="link" data-a="showLogin">Back to login</button></div>
<div id="migrateForm" class="hidden"><h2>Upgrade existing account</h2><p class="muted">Sign in once with your existing email and password to link your old account. Your existing account ID and records will be preserved.</p><label class="field"><span>Existing account email</span><input id="oldEmail" type="email" placeholder="Existing email"></label><label class="field"><span>Existing account password</span><input id="oldPassword" type="password" placeholder="Existing password"></label><button class="btn secondary" data-a="oldLogin">VERIFY EXISTING ACCOUNT</button><label class="field"><span>New Ghana phone number</span><input id="migPhone" type="tel" placeholder="0241234567"></label><button class="btn" data-a="sendMigOtp">SEND OTP</button><label class="field"><span>6-digit SMS code</span><input id="migOtp" inputmode="numeric" maxlength="6"></label><button class="btn secondary" data-a="verifyMigOtp">VERIFY PHONE</button><label class="field"><span>Create 4-digit PIN</span><input id="migPin" type="password" inputmode="numeric" maxlength="4"></label><button class="btn" data-a="migrate">COMPLETE UPGRADE</button><button class="link" data-a="showLogin">Back to login</button></div>
</div></section>
<section id="appView" class="hidden"><p style="color:var(--gold)">CUSTOMER DASHBOARD</p><h1>Welcome to QuickMax</h1><p class="muted" id="customerLabel"></p>
<div class="grid"><button class="tile" data-a="airtime"><div style="font-size:28px">▣</div><b>Buy Airtime</b><small>Recharge any Ghana number</small></button><button class="tile" data-a="data"><div style="font-size:28px">◉</div><b>Buy Data</b><small>Internet bundles</small></button></div>
<div class="card" id="servicePanel"><h2 id="serviceTitle">Choose a service</h2><div id="serviceForm" class="hidden"><label class="field"><span>Network</span><select id="network"><option value="">Choose network</option><option>MTN</option><option>Telecel</option><option>AT</option></select></label><label class="field"><span>Recipient phone number</span><input id="recipient" type="tel" placeholder="0241234567"></label><label class="field"><span>Amount (GHS)</span><input id="amount" type="number" min="1" max="5000" step=".01" placeholder="Amount"></label><div id="review" class="notice hidden"></div><button class="btn secondary" data-a="review">REVIEW DETAILS</button><button id="payBtn" class="btn hidden" data-a="pay">PAY NOW</button></div><p class="muted">Pay directly for each purchase. Supplier delivery integration is still pending.</p></div>
<div class="card"><h2>Customer care</h2><p class="muted">Need help with your account or purchase?</p><button class="btn" data-a="support">WHATSAPP CUSTOMER CARE</button></div>
<div class="card"><h2>Account</h2><p id="profileLabel" class="muted"></p><button class="btn secondary" data-a="admin">ADMIN DASHBOARD</button><button class="btn secondary" data-a="logout">LOG OUT</button></div>
<div id="adminPanel" class="card hidden"><h2>Admin dashboard</h2><div id="adminData" class="muted">Loading...</div><button class="btn secondary" data-a="closeAdmin">CLOSE</button></div>
</section></main><div class="footer">QUICKMAX · SMART DIGITAL SERVICES</div></div>
<button id="installBtn" data-a="install">⬇ INSTALL QUICKMAX</button><nav id="nav" class="nav hidden"><button data-a="home">⌂ Home</button><button data-a="airtime">▣ Airtime</button><button data-a="data">◉ Data</button><button data-a="support">♡ Support</button></nav>
<script>
"use strict";
let session=null, customer=null, service="", proofs={}, oldSession=null, installPrompt=null;
const $=id=>document.getElementById(id);
function notice(msg,type=""){const n=$("notice");n.textContent=msg;n.className="notice "+type;}
function review(msg,type=""){const n=$("review");n.textContent=msg;n.className="notice "+type;n.classList.remove("hidden");}
function phone(id){return $(id).value.trim();}
async function api(path,body,token){const r=await fetch(path,{method:body?"POST":"GET",headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},body:body?JSON.stringify(body):undefined});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Request failed.");return d;}
function showForm(which){["loginForm","registerForm","recoverForm","migrateForm"].forEach(id=>$(id).classList.toggle("hidden",id!==which));$("notice").classList.add("hidden");}
function setSession(s,c){session=s;customer=c;localStorage.setItem("qm_phone_session",JSON.stringify(s));$("authView").classList.add("hidden");$("appView").classList.remove("hidden");$("nav").classList.remove("hidden");$("customerLabel").textContent=(c.full_name||"QuickMax customer")+" · "+c.phone;$("profileLabel").textContent="Signed in with "+c.phone;}
function logout(){session=null;customer=null;localStorage.removeItem("qm_phone_session");$("appView").classList.add("hidden");$("nav").classList.add("hidden");$("authView").classList.remove("hidden");showForm("loginForm");}
async function sendOtp(purpose,phoneValue){const d=await api("/api/otp/send",{purpose,phone:phoneValue});notice(d.message||"OTP sent.","success");}
async function verifyOtp(purpose,phoneValue,code){const d=await api("/api/otp/verify",{purpose,phone:phoneValue,code});proofs[purpose]=d.proof;notice("Phone verified successfully.","success");}
async function doLogin(){const d=await api("/api/customer/login",{phone:phone("loginPhone"),pin:phone("loginPin")});setSession(d.session,d.customer);}
async function register(){const d=await api("/api/customer/register",{full_name:phone("regName"),phone:phone("regPhone"),pin:phone("regPin"),proof:proofs.register});setSession(d.session,d.customer);}
async function recover(){const d=await api("/api/customer/recover-pin",{phone:phone("recPhone"),pin:phone("recPin"),proof:proofs.recover});notice(d.message,"success");showForm("loginForm");}
async function migrate(){if(!oldSession)throw new Error("Verify your existing account first.");const d=await api("/api/customer/migrate",{phone:phone("migPhone"),pin:phone("migPin"),proof:proofs.migrate},oldSession.access_token);setSession(d.session,d.customer);}
async function oldLogin(){const r=await fetch("https://grhmrrewetlfreidkxen.supabase.co/auth/v1/token?grant_type=password",{method:"POST",headers:{"Content-Type":"application/json","apikey":"sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT"},body:JSON.stringify({email:phone("oldEmail"),password:phone("oldPassword")})});const d=await r.json();if(!r.ok||!d.access_token)throw new Error(d.msg||d.message||"Existing login could not be verified.");oldSession=d;notice("Existing account verified. Continue with your new phone number.","success");}
function choose(s){service=s;$("serviceTitle").textContent=s==="airtime"?"Buy Airtime":"Buy Data";$("serviceForm").classList.remove("hidden");$("servicePanel").scrollIntoView({behavior:"smooth"});}
function reviewPurchase(){const a=Number(phone("amount")),n=phone("network"),p=phone("recipient");if(!n||!p||!a||a<1||a>5000)throw new Error("Complete the network, recipient and amount fields.");$("payBtn").classList.remove("hidden");review("Confirm details\\nService: "+service+"\\nNetwork: "+n+"\\nRecipient: "+p+"\\nAmount: GHS "+a.toFixed(2),"success");}
async function pay(){const d=await api("/api/paystack/initialize",{service,network:phone("network"),recipient:phone("recipient"),amount:Number(phone("amount"))},session.access_token);location.href=d.authorization_url;}
async function verifyReturn(){const q=new URLSearchParams(location.search);if(q.get("payment")!=="return")return;const ref=q.get("reference")||q.get("trxref");if(!ref){review("Payment reference missing. Contact customer care.","error");return;}try{const d=await api("/api/paystack/verify",{reference:ref},session.access_token);review("PAYMENT SUCCESSFUL ✓\\nGHS "+Number(d.amount).toFixed(2)+"\\nDelivery: pending supplier integration.","success");}catch(e){review(e.message,"error");}finally{history.replaceState({},document.title,location.pathname);}}
async function admin(){const d=await api("/api/admin/overview",null,session.access_token);$("adminPanel").classList.remove("hidden");$("adminData").textContent="Customers: "+d.customers.length+"\\nRecent orders: "+d.orders.length+"\\n\\n"+d.orders.map(o=>o.created_at+" · "+o.product+" · "+o.network+" · "+o.phone+" · GHS "+o.amount+" · "+o.status).join("\\n");}
function install(){const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);if(installPrompt){installPrompt.prompt();installPrompt=null;return;}alert(ios?"To install QuickMax: open this page in Safari, tap Share, choose Add to Home Screen, then tap Add.":"Open QuickMax in Chrome, tap the three-dot menu, then choose Install app or Add to Home screen.");}
document.addEventListener("click",async e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a;try{switch(a){
case"login":await doLogin();break;case"showRegister":showForm("registerForm");break;case"showRecover":showForm("recoverForm");break;case"showMigrate":showForm("migrateForm");break;case"showLogin":showForm("loginForm");break;
case"sendRegisterOtp":await sendOtp("register",phone("regPhone"));break;case"verifyRegisterOtp":await verifyOtp("register",phone("regPhone"),phone("regOtp"));break;case"register":await register();break;
case"sendRecoverOtp":await sendOtp("recover",phone("recPhone"));break;case"verifyRecoverOtp":await verifyOtp("recover",phone("recPhone"),phone("recOtp"));break;case"recover":await recover();break;
case"oldLogin":await oldLogin();break;case"sendMigOtp":await sendOtp("migrate",phone("migPhone"));break;case"verifyMigOtp":await verifyOtp("migrate",phone("migPhone"),phone("migOtp"));break;case"migrate":await migrate();break;
case"airtime":choose("airtime");break;case"data":choose("data");break;case"review":reviewPurchase();break;case"pay":await pay();break;case"support":location.href="https://wa.me/${SUPPORT_NUMBER}";break;case"logout":logout();break;case"admin":await admin();break;case"closeAdmin":$("adminPanel").classList.add("hidden");break;case"home":$("servicePanel").scrollIntoView({behavior:"smooth"});break;case"install":install();break;
}}catch(err){if($("authView").classList.contains("hidden"))review(err.message,"error");else notice(err.message,"error");}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;});
async function start(){setTimeout(()=>{const s=$("splash");if(s){s.style.opacity="0";setTimeout(()=>s.remove(),450);}},1200);if("serviceWorker"in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});try{const saved=localStorage.getItem("qm_phone_session");if(saved){const s=JSON.parse(saved);const d=await api("/api/customer/me",null,s.access_token);setSession(s,d.customer);await verifyReturn();}}catch(e){localStorage.removeItem("qm_phone_session");}}
start();
</script></body></html>`;
}