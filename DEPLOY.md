# Deploying POWERCORE ENERGY to `powercore-energy.com`

This application is a full-stack **Node 22 + Express + React/Vite** app (`server.ts` serves the built frontend and handles enquiries, dealer registrations, admin records, and Gemini AI chat/voice endpoints).

---

## 1. Push Code to GitHub
Use the **GitHub** button in chat to connect and push this project to your GitHub repository.

---

## 2. Deploy to Your Node.js Hosting Provider
Because the backend API handles enquiries, database persistence, and Gemini AI requests, deploy to a **Node 22 / Docker host** (not static-only GitHub Pages). Recommended options:
- **Render** (Web Service connected to your GitHub repo — Docker or Node 22)
- **Railway** (Deploy directly from GitHub repo)
- **Google Cloud Run / Fly.io / VPS** (Uses the included `Dockerfile`)

### Build & Start Commands (if not using `Dockerfile`)
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`
- **Node Version**: `22` (required for native TypeScript execution of `server.ts`)
- **Health Check Path**: `/api/health`

### Required Environment Variables
Set these in your host's environment settings:
- `NODE_ENV=production`
- `PORT=3000` (or your host's injected port)
- `APP_URL=https://powercore-energy.com`
- `GEMINI_API_KEY=<your Google Gemini API key>`
- `SESSION_SECRET=<random 64-character hex string>`
- `ADMIN_PASSCODE=<your admin passcode for the Enquiry Records Portal>`
- `MONGODB_URI=<optional MongoDB Atlas URI>` *(recommended on ephemeral container hosts so enquiry/dealer records persist across redeploys; otherwise stored in `./data/powercore.db`)*

---

## 3. Connect `powercore-energy.com` (DNS & SSL)
1. In your hosting provider's dashboard (Render / Railway / Cloud Run), open **Custom Domains** and add:
   - `powercore-energy.com`
   - `www.powercore-energy.com`
2. In your domain registrar's DNS settings, create the exact **A / ALIAS** record (for `@` apex) and **CNAME** record (for `www`) shown by your host.
3. Wait for DNS propagation and automatic HTTPS/TLS certificate issuance. Once active, `https://powercore-energy.com` will serve the site directly with no third-party builder domain or mention.
