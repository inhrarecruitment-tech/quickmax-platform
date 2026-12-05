
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    const SUPABASE_URL = "https://grhmrrewetlfreidkxen.supabase.co";
    const SUPABASE_KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";

    // QUICKMAX APP ICON
    const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <rect width="512" height="512" rx="100" fill="#101b35"/>
      <rect x="45" y="45" width="422" height="422" rx="85" fill="#2563eb"/>
      <text x="256" y="350" font-size="330" font-family="Arial" font-weight="bold" text-anchor="middle" fill="white">Q</text>
    </svg>`;

    // APPLE HOME SCREEN ICON
    const appleIcon = "iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAIAAACyr5FlAAADfElEQVR42u3aP0iUcRjA8XvfO/9llleYgfRnlnCzpQhsEoWGaKs5";

    if (path === "/icon.svg") {
      return new Response(icon, {
        headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" }
      });
    }

    if (path === "/apple-touch-icon.png") {
      const binary = Uint8Array.from(atob(appleIcon), c => c.charCodeAt(0));
      return new Response(binary, {
        headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" }
      });
    }

    // INSTALLATION MANIFEST
    if (path === "/manifest.webmanifest") {
      return new Response(JSON.stringify({
        id: "/",
        name: "QuickMax",
        short_name: "QuickMax",
        description: "QuickMax digital services",
        start_url: "/?source=app",
        scope: "/",
        display: "standalone",
        background_color: "#f5f7fb",
        theme_color: "#101b35",
        orientation: "portrait",
        icons: [
          { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }
        ]
      }), {
        headers: {
          "Content-Type": "application/manifest+json",
          "Cache-Control": "no-cache"
        }
      });
    }

    // SERVICE WORKER
    if (path === "/sw.js") {
      const workerCode = `
        const CACHE_NAME = "quickmax-v1";

        self.addEventListener("install", event => {
          self.skipWaiting();
        });

        self.addEventListener("activate", event => {
          event.waitUntil(
            caches.keys().then(keys =>
              Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
            )
          );
          self.clients.claim();
        });

        self.addEventListener("fetch", event => {
          if (event.request.method !== "GET") return;
          const requestUrl = new URL(event.request.url);
          if (requestUrl.origin !== self.location.origin) return;

          if (event.request.mode === "navigate") {
            event.respondWith(
              fetch(event.request).catch(() =>
                caches.match("/")
              )
            );
          }
        });
      `;

      return new Response(workerCode, {
        headers: {
          "Content-Type": "application/javascript;charset=UTF-8",
          "Cache-Control": "no-cache"
        }
      });
    }

    const styles = `
      * { box-sizing: border-box; }
      body { margin:0; font-family:Arial,sans-serif; background:#f5f7fb; color:#14213d; }
      a { text-decoration:none; color:inherit; }
      .topbar { background:#101b35; color:white; padding:18px 6%; display:flex; justify-content:space-between; align-items:center; gap:15px; }
      .brand { font-size:25px; font-weight:800; }
      .brand span { color:#60a5fa; }
      .nav { display:flex; gap:18px; align-items:center; flex-wrap:wrap; }
      .nav a { color:white; font-size:14px; }
      .btn { display:inline-block; background:#2563eb; color:white!important; border:0; border-radius:9px; padding:13px 19px; font-weight:bold; cursor:pointer; }
      .btn:hover { background:#1d4ed8; }
      .btn-light { background:white; color:#1d4ed8!important; }
      .btn:disabled { opacity:.6; cursor:not-allowed; }
      .container { width:90%; max-width:1100px; margin:auto; }
      .hero { background:linear-gradient(120deg,#101b35,#1e40af); color:white; padding:80px 0; }
      .hero h1 { font-size:clamp(36px,6vw,58px); line-height:1.1; max-width:700px; margin:15px 0; }
      .hero p { color:#dbeafe; font-size:17px; line-height:1.7; max-width:570px; }
      .eyebrow { color:#60a5fa; font-size:12px; font-weight:bold; letter-spacing:2px; text-transform:uppercase; }
      .actions { display:flex; gap:12px; flex-wrap:wrap; margin-top:25px; }
      .section { padding:55px 0; }
      .section h2 { font-size:30px; margin-bottom:10px; }
      .muted { color:#64748b; line-height:1.7; }
      .cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:18px; margin-top:25px; }
      .card { background:white; border:1px solid #e5eaf2; border-radius:15px; padding:24px; box-shadow:0 8px 25px #14213d08; }
      .symbol { width:44px; height:44px; display:grid; place-items:center; border-radius:12px; background:#eaf1ff; color:#2563eb; font-size:22px; font-weight:bold; }
      .auth-wrap { min-height:75vh; display:grid; place-items:center; padding:35px 15px; }
      .auth-card { width:100%; max-width:440px; background:white; border:1px solid #e5eaf2; border-radius:17px; padding:30px; box-shadow:0 12px 40px #102b5012; }
      .auth-card h1 { margin-bottom:8px; }
      label { display:block; font-size:13px; font-weight:bold; margin:17px 0 7px; }
      input,select { width:100%; padding:13px; border:1px solid #cbd5e1; border-radius:9px; font-size:15px; background:white; }
      input:focus,select:focus { outline:2px solid #bfdbfe; border-color:#2563eb; }
      .password-row { display:flex; gap:8px; }
      .password-row input { flex:1; min-width:0; }
      .show-btn { background:white; border:1px solid #cbd5e1; border-radius:9px; padding:0 12px; cursor:pointer; }
      .full { width:100%; margin-top:22px; }
      .message { margin-top:15px; font-size:14px; line-height:1.6; overflow-wrap:anywhere; }
      .text-link { color:#2563eb; font-weight:bold; }
      .footer { background:#101b35; color:#cbd5e1; padding:25px; text-align:center; font-size:13px; }
      .install-box { background:white; border:1px solid #dbeafe; border-radius:15px; padding:22px; margin-top:25px; }
      .account-name { color:#bfdbfe!important; font-weight:bold; }
      @media(max-width:600px) {
        .topbar { padding:15px 5%; }
        .nav { gap:10px; }
        .nav a { font-size:12px; }
        .hero { padding:55px 0; }
        .auth-card { padding:23px; }
        .brand { font-size:22px; }
      }
    `;

    const header = `
      <header class="topbar">
        <a class="brand" href="/">Quick<span>Max</span></a>
        <nav class="nav" id="accountArea">
          <a href="/">Home</a>
          <a href="/login">Sign in</a>
          <a class="btn" href="/register">Create account</a>
        </nav>
      </header>
    `;

    const footer = `
      <footer class="footer">
        © 2026 QuickMax. Simple, reliable digital services.
      </footer>
    `;

    // AUTHENTICATION AND ACCOUNT DISPLAY
    const authScript = `
      <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
      <script>
        const client = window.supabase.createClient(
          "${SUPABASE_URL}",
          "${SUPABASE_KEY}"
        );

        function togglePassword(id, button) {
          const field = document.getElementById(id);
          field.type = field.type === "password" ? "text" : "password";
          button.textContent = field.type === "password" ? "Show" : "Hide";
        }

        // UPDATE HEADER WHEN A USER IS SIGNED IN
        async function updateAccountArea() {
          const area = document.getElementById("accountArea");
          if (!area) return;

          const result = await client.auth.getSession();
          if (result.error || !result.data.session) return;

          const user = result.data.session.user;
          const name = user.user_metadata?.full_name || user.email || "My account";

          area.innerHTML = '<a href="/">Home</a>';

          const account = document.createElement("span");
          account.className = "account-name";
          account.textContent = name;
          area.appendChild(account);

          const logout = document.createElement("button");
          logout.className = "btn";
          logout.textContent = "Sign out";
          logout.addEventListener("click", async () => {
            logout.disabled = true;
            const response = await client.auth.signOut();
            if (response.error) {
              alert(response.error.message);
              logout.disabled = false;
              return;
            }
            window.location.href = "/";
          });
          area.appendChild(logout);
        }

        updateAccountArea();

        client.auth.onAuthStateChange(() => {
          updateAccountArea();
        });

        // REGISTER
        const registerForm = document.getElementById("registerForm");

        if (registerForm) {
          registerForm.addEventListener("submit", async event => {
            event.preventDefault();
            const button = document.getElementById("registerButton");
            const message = document.getElementById("registerMessage");
            button.disabled = true;
            button.textContent = "Creating account...";

            try {
              const name = document.getElementById("fullName").value.trim();
              const email = document.getElementById("registerEmail").value.trim();
              const password = document.getElementById("registerPassword").value;
              const role = document.getElementById("accountType").value;

              if (password.length < 8) throw new Error("Your password must contain at least 8 characters.");

              const result = await client.auth.signUp({
                email,
                password,
                options: {
                  emailRedirectTo: location.origin + "/login",
                  data: { full_name: name, requested_role: role }
                }
              });

              if (result.error) throw result.error;

              message.style.color = "#15803d";
              message.textContent = result.data.session
                ? "Account created successfully! You can now sign in."
                : "Registration submitted. Check your email if confirmation is enabled.";
              registerForm.reset();
            } catch (error) {
              message.style.color = "#dc2626";
              message.textContent = error.message || "Registration failed.";
            } finally {
              button.disabled = false;
              button.textContent = "Create account";
            }
          });
        }

        // LOGIN
        const loginForm = document.getElementById("loginForm");

        if (loginForm) {
          loginForm.addEventListener("submit", async event => {
            event.preventDefault();
            const button = document.getElementById("loginButton");
            const message = document.getElementById("loginMessage");
            button.disabled = true;
            button.textContent = "Signing in...";

            try {
              const email = document.getElementById("loginEmail").value.trim();
              const password = document.getElementById("loginPassword").value;
              const result = await client.auth.signInWithPassword({ email, password });
              if (result.error) throw result.error;

              message.style.color = "#15803d";
              message.textContent = "Login successful! Welcome to QuickMax.";
              setTimeout(() => window.location.href = "/", 1000);
            } catch (error) {
              message.style.color = "#dc2626";
              message.textContent = error.message || "Sign in failed.";
            } finally {
              button.disabled = false;
              button.textContent = "Sign in";
            }
          });
        }

        // FORGOT PASSWORD
        const forgotForm = document.getElementById("forgotForm");

        if (forgotForm) {
          forgotForm.addEventListener("submit", async event => {
            event.preventDefault();
            const button = document.getElementById("forgotButton");
            const message = document.getElementById("forgotMessage");
            const email = document.getElementById("forgotEmail").value.trim();
            button.disabled = true;
            button.textContent = "Sending email...";

            try {
              const result = await client.auth.resetPasswordForEmail(email, {
                redirectTo: location.origin + "/reset-password"
              });
              if (result.error) throw result.error;
              message.style.color = "#15803d";
              message.textContent = "If an account exists for this email, a password reset link has been sent. Check your inbox and spam folder.";
            } catch (error) {
              message.style.color = "#dc2626";
              message.textContent = error.message || "Unable to send reset email.";
            } finally {
              button.disabled = false;
              button.textContent = "Send reset link";
            }
          });
        }

        // RESET PASSWORD
        const resetForm = document.getElementById("resetForm");

        if (resetForm) {
          const message = document.getElementById("resetMessage");
          const button = document.getElementById("resetButton");

          resetForm.addEventListener("submit", async event => {
            event.preventDefault();
            const password = document.getElementById("newPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            if (password.length < 8) {
              message.style.color = "#dc2626";
              message.textContent = "Your new password must contain at least 8 characters.";
              return;
            }

            if (password !== confirmPassword) {
              message.style.color = "#dc2626";
              message.textContent = "The two passwords do not match.";
              return;
            }

            button.disabled = true;
            button.textContent = "Updating password...";

            try {
              const session = await client.auth.getSession();
              if (session.error) throw session.error;
              if (!session.data.session) throw new Error("Your recovery link is missing or has expired. Please request a new password reset link.");

              const result = await client.auth.updateUser({ password });
              if (result.error) throw result.error;

              message.style.color = "#15803d";
              message.textContent = "Your password has been updated successfully. You can now sign in.";
              resetForm.reset();

              setTimeout(async () => {
                await client.auth.signOut();
                location.href = "/login";
              }, 1800);
            } catch (error) {
              message.style.color = "#dc2626";
              message.textContent = error.message || "Password update failed.";
              button.disabled = false;
              button.textContent = "Update password";
            }
          });
        }

        // REGISTER SERVICE WORKER FOR APP INSTALLATION
        if ("serviceWorker" in navigator) {
          window.addEventListener("load", () => {
            navigator.serviceWorker.register("/sw.js").catch(error => {
              console.log("App setup:", error);
            });
          });
        }

        // ANDROID INSTALL BUTTON
        let installPrompt = null;

        window.addEventListener("beforeinstallprompt", event => {
          event.preventDefault();
          installPrompt = event;
          const button = document.getElementById("installButton");
          if (button) button.style.display = "inline-block";
        });

        const installButton = document.getElementById("installButton");

        if (installButton) {
          installButton.addEventListener("click", async () => {
            if (!installPrompt) {
              alert("If installation is unavailable, open Chrome's menu and select Install app or Add to Home screen.");
              return;
            }
            installPrompt.prompt();
            await installPrompt.userChoice;
            installPrompt = null;
            installButton.style.display = "none";
          });
        }

        // IPHONE INSTALL INSTRUCTIONS
        const iphoneMessage = document.getElementById("iphoneMessage");
        if (iphoneMessage && /iphone|ipad|ipod/i.test(navigator.userAgent)) {
          iphoneMessage.style.display = "block";
        }
      </script>
    `;

    function makePage(title, content) {
      return `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#101b35">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <meta name="apple-mobile-web-app-title" content="QuickMax">
        <link rel="manifest" href="/manifest.webmanifest">
        <link rel="icon" href="/icon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <title>${title}</title>
        <style>${styles}</style>
      </head>
      <body>
        ${header}
        ${content}
        ${footer}
        ${authScript}
      </body>
      </html>`;
    }

    // REGISTRATION PAGE
    if (path === "/register") {
      const content = `
        <main class="auth-wrap">
          <section class="auth-card">
            <div class="brand" style="color:#101b35">Quick<span>Max</span></div>
            <h1>Create your account</h1>
            <p class="muted">Join QuickMax to access our digital services.</p>
            <form id="registerForm">
              <label for="fullName">Full name</label>
              <input id="fullName" type="text" autocomplete="name" placeholder="Your full name" required>
              <label for="accountType">Account type</label>
              <select id="accountType">
                <option value="customer">Customer</option>
                <option value="reseller">Reseller</option>
              </select>
              <label for="registerEmail">Email address</label>
              <input id="registerEmail" type="email" autocomplete="email" placeholder="you@example.com" required>
              <label for="registerPassword">Password</label>
              <div class="password-row">
                <input id="registerPassword" type="password" minlength="8" autocomplete="new-password" placeholder="Create a password" required>
                <button class="show-btn" type="button" onclick="togglePassword('registerPassword', this)">Show</button>
              </div>
              <button class="btn full" id="registerButton" type="submit">Create account</button>
              <div class="message" id="registerMessage" role="status"></div>
            </form>
            <p class="muted" style="text-align:center;margin-top:22px">Already registered? <a class="text-link" href="/login">Sign in</a></p>
            <p class="muted" style="text-align:center"><a href="/">Back to homepage</a></p>
          </section>
        </main>`;
      return new Response(makePage("Create Account | QuickMax", content), {
        headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "no-store" }
      });
    }

    // LOGIN PAGE
    if (path === "/login") {
      const content = `
        <main class="auth-wrap">
          <section class="auth-card">
            <div class="brand" style="color:#101b35">Quick<span>Max</span></div>
            <h1>Welcome back</h1>
            <p class="muted">Sign in to continue to your QuickMax account.</p>
            <form id="loginForm">
              <label for="loginEmail">Email address</label>
              <input id="loginEmail" type="email" autocomplete="email" placeholder="you@example.com" required>
              <label for="loginPassword">Password</label>
              <div class="password-row">
                <input id="loginPassword" type="password" autocomplete="current-password" placeholder="Your password" required>
                <button class="show-btn" type="button" onclick="togglePassword('loginPassword', this)">Show</button>
              </div>
              <p style="text-align:right;margin-top:12px"><a class="text-link" href="/forgot-password">Forgot password?</a></p>
              <button class="btn full" id="loginButton" type="submit">Sign in</button>
              <div class="message" id="loginMessage" role="status"></div>
            </form>
            <p class="muted" style="text-align:center;margin-top:22px">New to QuickMax? <a class="text-link" href="/register">Create account</a></p>
            <p class="muted" style="text-align:center"><a href="/">Back to homepage</a></p>
          </section>
        </main>`;
      return new Response(makePage("Sign In | QuickMax", content), {
        headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "no-store" }
      });
    }

    // FORGOT PASSWORD PAGE
    if (path === "/forgot-password") {
      const content = `
        <main class="auth-wrap">
          <section class="auth-card">
            <div class="brand" style="color:#101b35">Quick<span>Max</span></div>
            <h1>Forgot your password?</h1>
            <p class="muted">Enter the email address connected to your account. We will send you a password reset link.</p>
            <form id="forgotForm">
              <label for="forgotEmail">Email address</label>
              <input id="forgotEmail" type="email" autocomplete="email" placeholder="you@example.com" required>
              <button class="btn full" id="forgotButton" type="submit">Send reset link</button>
              <div class="message" id="forgotMessage" role="status"></div>
            </form>
            <p class="muted" style="text-align:center;margin-top:22px">Remember your password? <a class="text-link" href="/login">Sign in</a></p>
          </section>
        </main>`;
      return new Response(makePage("Forgot Password | QuickMax", content), {
        headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "no-store" }
      });
    }

    // RESET PASSWORD PAGE
    if (path === "/reset-password") {
      const content = `
        <main class="auth-wrap">
          <section class="auth-card">
            <div class="brand" style="color:#101b35">Quick<span>Max</span></div>
            <h1>Create a new password</h1>
            <p class="muted">Enter your new password below. Use at least 8 characters.</p>
            <form id="resetForm">
              <label for="newPassword">New password</label>
              <div class="password-row">
                <input id="newPassword" type="password" autocomplete="new-password" minlength="8" placeholder="New password" required>
                <button class="show-btn" type="button" onclick="togglePassword('newPassword', this)">Show</button>
              </div>
              <label for="confirmPassword">Confirm new password</label>
              <div class="password-row">
                <input id="confirmPassword" type="password" autocomplete="new-password" minlength="8" placeholder="Enter password again" required>
                <button class="show-btn" type="button" onclick="togglePassword('confirmPassword', this)">Show</button>
              </div>
              <button class="btn full" id="resetButton" type="submit">Update password</button>
              <div class="message" id="resetMessage" role="status">Open this page using the latest password reset link sent to your email.</div>
            </form>
            <p class="muted" style="text-align:center;margin-top:22px"><a class="text-link" href="/login">Return to sign in</a></p>
          </section>
        </main>`;
      return new Response(makePage("Reset Password | QuickMax", content), {
        headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "no-store" }
      });
    }

    // HOMEPAGE
    if (path === "/") {
      const homeContent = `
        <main>
          <section class="hero">
            <div class="container">
              <div class="eyebrow">Digital services, made simple</div>
              <h1>Your connection.<br>Our priority.</h1>
              <p>Buy mobile data and airtime through a simple and convenient experience. QuickMax brings essential digital services together in one place.</p>
              <div class="actions" id="homeActions">
                <a class="btn" href="/register">Get started</a>
                <a class="btn btn-light" href="/login">Sign in</a>
              </div>
            </div>
          </section>

          <section class="section">
            <div class="container">
              <div class="eyebrow">Our services</div>
              <h2>Everything you need, in one place</h2>
              <p class="muted">Explore our services. Sign in when you are ready to purchase.</p>
              <div class="cards">
                <article class="card">
                  <div class="symbol">▤</div>
                  <h3>Mobile data</h3>
                  <p class="muted">Explore mobile data services for supported networks.</p>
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
                  <p class="muted">Explore reseller opportunities with QuickMax.</p>
                  <a class="btn" href="/register">Join as reseller</a>
                </article>
              </div>

              <div class="install-box">
                <h2>Get the QuickMax app</h2>
                <p class="muted">Install QuickMax on your phone for quick access.</p>
                <button class="btn" id="installButton" style="display:none">Install QuickMax</button>
                <p id="iphoneMessage" class="muted" style="display:none">
                  On iPhone: open this website in Safari, tap the Share button, then choose Add to Home Screen.
                </p>
                <p class="muted">On Android, use Chrome and choose Install app or Add to Home screen from the browser menu.</p>
              </div>
            </div>
          </section>

          <section class="section" style="background:white">
            <div class="container">
              <div class="eyebrow">Supported networks</div>
              <h2>Networks in Ghana</h2>
              <div class="cards">
                <div class="card"><h3>MTN Ghana</h3><p class="muted">MTN</p></div>
                <div class="card"><h3>Telecel Ghana</h3><p class="muted">Telecel</p></div>
                <div class="card"><h3>AT Ghana</h3><p class="muted">AT</p></div>
              </div>
            </div>
          </section>

          <section class="section">
            <div class="container" style="text-align:center">
              <h2>Ready to get started?</h2>
              <p class="muted">Create an account or sign in to continue.</p>
              <div class="actions" style="justify-content:center">
                <a class="btn" href="/register">Create account</a>
                <a class="btn" href="/login">Sign in</a>
              </div>
            </div>
          </section>
        </main>`;

      return new Response(makePage("QuickMax | Digital Services", homeContent), {
        headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "no-store" }
      });
    }

    return new Response("Page not found", {
      status: 404,
      headers: { "Content-Type": "text/plain;charset=UTF-8" }
    });
  }
};
