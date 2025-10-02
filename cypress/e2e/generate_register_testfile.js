// generate_register_testfile.js
const fs = require("fs");
const path = require("path");

const outDir = path.join(process.cwd(), "cypress", "captures");
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const outFile = path.join(outDir, "register_requests.json");

const payloads = [];
for (let i = 1; i <= 10; i++) {
  payloads.push({
    timestamp: new Date().toISOString(),
    url: "https://robot-lab.onrender.com/api/auth/register", 
    method: "POST",
    body: {
      name: `Test User ${i}`,
      email: `cypress_test_${i}_${Date.now()}@example.com`,
      password: "Aa123456!"
    },
    note: "generated for batch test"
  });
}

fs.writeFileSync(outFile, JSON.stringify(payloads, null, 2));
console.log("✅ Wrote", outFile);
