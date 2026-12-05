
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    const SUPABASE_URL = "https://grhmrrewetlfreidkxen.supabase.co";
    const SUPABASE_KEY = "sb_publishable_hVZteFWqf4NgGKhadXGbhQ_h3N6QwhT";

    const styles = `
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: Arial, sans-serif;
        background: #f5f7fb;
        color: #14213d;
      }
      a { text-decoration: none; color: inherit; }
      .topbar {
        background: #101b35;
        color: white;
        padding: 18px 6%;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 15px;
      }
      .brand { font-size: 25px; font-weight: 800; }
      .brand span { color: #60a5fa; }
      .nav { display: flex; gap: 18px; align-items: center; }
      .nav a { color: white; font-size: 14px; }
      .btn {
        display: inline-block;
        background: #2563eb;
        color: white !important;
        border: 0;
        border-radius: 9px;
        padding: 13px 19px;
        font-weight: bold;
        cursor: pointer;
      }
      .btn:hover { background: #1d4ed8; }
      .btn-light { background: white; color: #1d4ed8 !important; }
      .container { width: 90%; max-width: 1100px; margin: auto; }
      .hero {
        background: linear-gradient(120deg, #101b35, #1e40af);
        color: white;
        padding: 80px 0;
      }
      .hero h1 {
        font-size: clamp(36px, 6vw, 58px);
        line-height: 1.1;
        max-width: 700px;
        margin: 15px 0;
      }
      .hero p {
        color: #dbeafe;
        font-size: 17px;
        line-height: 1.7;
        max-width: 570px;
      }
      .eyebrow {
        color: #60a5fa;
        font-size: 12px;
        font-weight: bold;
        letter-spacing: 2px;
        text-transform: uppercase;
      }
      .actions { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 25px; }
      .section { padding: 55px 0; }
      .section h2 { font-size: 30px; margin-bottom: 10px; }
      .muted { color: #64748b; line-height: 1.7; }
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 18px;
        margin-top: 25px;
      }
      .card {
        background: white;
        border: 1px solid #e5eaf2;
        border-radius: 15px;
        padding: 24px;
        box-shadow: 0 8px 25px #14213d08;
      }
      .card h3 { margin-bottom: 8px; }
      .symbol {
        width: 44px;
        height: 44px;
        display: grid;
        place-items: center;
        border-radius: 12px;
        background: #eaf1ff;
        color: #2563eb;
        font-size: 22px;
        font-weight: bold;
      }
      .auth-wrap {
        min-height: 75vh;
        display: grid;
        place-items: center;
        padding: 35px 15px;
      }
      .auth-card {
        width: 100%;
        max-width: 440px;
        background: white;
        border: 1px solid #e5eaf2;
        border-radius: 17px;
        padding: 30px;
        box-shadow: 0 12px 40px #102b5012;
      }
      .auth-card h1 { margin-bottom: 8px; }
      label {
        display: block;
        font-size: 13px;
        font-weight: bold;
        margin: 17px 0 7px;
      }
      input, select {
        width: 100%;
        padding: 13px;
        border: 1px solid #cbd5e1;
        border-radius: 9px;
        font-size: 15px;
      }
      input:focus, select:focus {
        outline: 2px solid #bfdbfe;
        border-color: #2563eb;
      }
      .password-row { display: flex; gap: 8px; }
      .password-row input { flex: 1; min-width: 0; }
      .show-btn {
        background: white;
        border: 1px solid #cbd5e1;
        border-radius: 9px;
        padding: 0 12px;
        cursor: pointer;
      }
      .full { width: 100%; margin-top: 22px; }
      .message { margin-top: 15px; font-size: 14px; line-height: 1.5; }
      .footer {
        background: #101b35;
        color: #cbd5e1;
        padding: 25px;
        text-align: center;
        font-size: 13px;
      }
      @media(max-width: 600px) {
        .topbar { padding: 15px 5%; }
        .nav { gap: 10px; }
        .nav a { font-size: 12px; }
        .hero { padding: 55px 0; }
        .auth-card { padding: 23px; }
      }
    `;

    const header = `
      <header class="topbar">
        <a class="brand" href="/">Quick<span>Max</span></a>
        <nav class="nav">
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

    function makePage(title, content, useAuth = false) {
      return `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#101b35">
        <title>${title}</title>
        <style>${styles}</style>
      </head>
      <body>
        ${header}
        ${content}
        ${footer}
        ${useAuth ? authScript : ""}
      </body>
      </html>`;
    }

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

        const registerForm = document.getElementById("registerForm");

        if (registerForm) {
          registerForm.addEventListener("submit", async function(event) {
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

              const result = await client.auth.signUp({
                email: email,
                password: password,
                options: {
                  data: {
                    full_name: name,
                    requested_role: role
                  }
                }
              });

              if (result.error) throw result.error;

              message.style.color = "#15803d";
              message.textContent = result.data.session
                ? "Account created successfully! You can now sign in."
                : "Account submitted. Check your account access settings before signing in.";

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

        const loginForm = document.getElementById("loginForm");

        if (loginForm) {
          loginForm.addEventListener("submit", async function(event) {
            event.preventDefault();

            const button = document.getElementById("loginButton");
            const message = document.getElementById("loginMessage");

            button.disabled = true;
            button.textContent = "Signing in...";

            try {
              const email = document.getElementById("loginEmail").value.trim();
              const password = document.getElementById("loginPassword").value;

              const result = await client.auth.signInWithPassword({
                email: email,
                password: password
              });

              if (result.error) throw result.error;

              message.style.color = "#15803d";
              message.textContent = "Login successful! Welcome to QuickMax.";

              setTimeout(function() {
                window.location.href = "/";
              }, 1200);

            } catch (error) {
              message.style.color = "#dc2626";
              message.textContent = error.message || "Sign in failed.";
            } finally {
              button.disabled = false;
              button.textContent = "Sign in";
            }
          });
        }
      </script>
    `;

    if (path === "/register") {
      const content = `
        <main class="auth-wrap">
          <section class="auth-card">
            <div class="brand" style="color:#101b35">Quick<span>Max</span></div>
            <h1>Create your account</h1>
            <p class="muted">Join QuickMax to access our digital services.</p>

            <form id="registerForm">
              <label for="fullName">Full name</label>
              <input id="fullName" type="text" placeholder="Your full name" required>

              <label for="accountType">Account type</label>
              <select id="accountType">
                <option value="customer">Customer</option>
                <option value="reseller">Reseller</option>
              </select>

              <label for="registerEmail">Email address</label>
              <input id="registerEmail" type="email" placeholder="you@example.com" required>

              <label for="registerPassword">Password</label>
              <div class="password-row">
                <input id="registerPassword" type="password" minlength="6" placeholder="Create a password" required>
                <button class="show-btn" type="button" onclick="togglePassword('registerPassword', this)">Show</button>
              </div>

              <button class="btn full" id="registerButton" type="submit">Create account</button>
              <div class="message" id="registerMessage" role="status"></div>
            </form>

            <p class="muted" style="text-align:center;margin-top:22px">
              Already registered? <a href="/login" style="color:#2563eb;font-weight:bold">Sign in</a>
            </p>
            <p class="muted" style="text-align:center"><a href="/">Back to homepage</a></p>
          </section>
        </main>
      `;

      return new Response(makePage("Create Account | QuickMax", content, true), {
        headers: { "Content-Type": "text/html;charset=UTF-8" }
      });
    }

    if (path === "/login") {
      const content = `
        <main class="auth-wrap">
          <section class="auth-card">
            <div class="brand" style="color:#101b35">Quick<span>Max</span></div>
            <h1>Welcome back</h1>
            <p class="muted">Sign in to continue to your QuickMax account.</p>

            <form id="loginForm">
              <label for="loginEmail">Email address</label>
              <input id="loginEmail" type="email" placeholder="you@example.com" required>

              <label for="loginPassword">Password</label>
              <div class="password-row">
                <input id="loginPassword" type="password" placeholder="Your password" required>
                <button class="show-btn" type="button" onclick="togglePassword('loginPassword', this)">Show</button>
              </div>

              <button class="btn full" id="loginButton" type="submit">Sign in</button>
              <div class="message" id="loginMessage" role="status"></div>
            </form>

            <p class="muted" style="text-align:center;margin-top:22px">
              New to QuickMax? <a href="/register" style="color:#2563eb;font-weight:bold">Create account</a>
            </p>
            <p class="muted" style="text-align:center"><a href="/">Back to homepage</a></p>
          </section>
        </main>
      `;

      return new Response(makePage("Sign In | QuickMax", content, true), {
        headers: { "Content-Type": "text/html;charset=UTF-8" }
      });
    }

    if (path !== "/") {
      return new Response("Page not found", {
        status: 404,
        headers: { "Content-Type": "text/plain;charset=UTF-8" }
      });
    }

    const homeContent = `
      <main>
        <section class="hero">
          <div class="container">
            <div class="eyebrow">Digital services, made simple</div>
            <h1>Your connection.<br>Our priority.</h1>
            <p>
              Buy mobile data and airtime through a simple and convenient
              experience. QuickMax brings essential digital services together
              in one place.
            </p>
            <div class="actions">
              <a class="btn" href="/register">Get started</a>
              <a class="btn btn-light" href="/login">Sign in</a>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="eyebrow">Our services</div>
            <h2>Everything you need, in one place</h2>
            <p class="muted">
              Explore our services. Sign in when you are ready to purchase.
            </p>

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
      </main>
    `;

    return new Response(makePage("QuickMax | Digital Services", homeContent), {
      headers: { "Content-Type": "text/html;charset=UTF-8" }
    });
  }
};
