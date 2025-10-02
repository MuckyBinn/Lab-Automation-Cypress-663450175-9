// replay_requests.js
const fs = require("fs");
const path = require("path");
const axios = require("axios");

const filePath = path.join(process.cwd(), "cypress", "captures", "register_requests.json");

async function main() {
  if (!fs.existsSync(filePath)) {
    console.error("No register_requests.json found at", filePath);
    process.exit(1);
  }
  const raw = fs.readFileSync(filePath, "utf8");
  const arr = JSON.parse(raw);
  console.log("Loaded requests:", arr.length);

  const replayCount = 10;

  for (let i = 0; i < replayCount; i++) {
    for (const item of arr) {
      try {
        const url = item.url || "https://robot-lab.onrender.com/api/auth/register";
        const method = (item.method || "POST").toLowerCase();
        const data = item.body || item;

        console.log(`Replaying ${method.toUpperCase()} ${url} (iteration ${i + 1}) with email: ${data.email || "N/A"}`);

        const res = await axios({
          url,
          method,
          data,
          validateStatus: () => true, 
        });

        console.log(` -> status ${res.status} ${res.statusText}`);
      } catch (err) {
        console.error("Request failed:", err.message);
      }

      await new Promise((r) => setTimeout(r, 200));
    }
  }
  console.log("Replay finished");
}

main();
