# AYUB BOT – pairing website (Vercel)

`index.html` is the page. `api/pair.js` and `api/status.js` are tiny Vercel functions that talk to your bot.
The page cannot call the bot directly: Vercel is HTTPS, a bot server on a plain IP:port is not (browsers block that).

## 1. Bot side (already in the new AYUB-MD.zip)
1. Upload the new bot, restart it. The console shows: `web pairing API listening on port 3000`.
2. Open the file `data/web-api-key.txt` in your hosting file manager and copy the key. (Or set `web.apiKey` in `config.js`.)
3. Your hosting must expose that port to the internet (on Optiklink: use the server's allocated port).
   Your API address will look like `http://SERVER_IP:PORT`. Test: open `http://SERVER_IP:PORT/api/health` -> `{"ok":true}`.

## 2. Vercel side
1. Put these files in a GitHub repo (or use `vercel` CLI from this folder).
2. Vercel -> Add New Project -> import it. Framework preset: **Other**. Root directory: this folder.
3. Settings -> Environment Variables:
   - `BOT_API_URL` = `http://SERVER_IP:PORT`  (no slash at the end)
   - `BOT_API_KEY` = the key from `data/web-api-key.txt`
4. Deploy. Open your `*.vercel.app` link, enter a number, get the code.

## Notes
- The bot limits requests: 6 codes per number per hour, 12 per visitor per hour.
- Anyone can ask for a code for any number, but only the owner of that WhatsApp account can finish linking it (they must type the code on their own phone).
- Never put `BOT_API_KEY` inside `index.html`.
