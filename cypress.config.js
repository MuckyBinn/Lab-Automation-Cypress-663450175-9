// cypress.config.js
const { defineConfig } = require("cypress");
const fs = require("fs");
const path = require("path");

module.exports = defineConfig({
  e2e: {
    baseUrl: "https://robot-lab-five.vercel.app",
    setupNodeEvents(on, config) {
      // task เขียนไฟล์ JSON (append) สำหรับเก็บ request payloads
      on("task", {
        appendRegisterPayload(payload) {
          try {
            const outDir = path.join(process.cwd(), "cypress", "captures");
            if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
            const outFile = path.join(outDir, "register_requests.json");

            // อ่านของเดิม
            let arr = [];
            if (fs.existsSync(outFile)) {
              try { arr = JSON.parse(fs.readFileSync(outFile, "utf8") || "[]"); } catch (e) { arr = []; }
            }

            arr.push(payload);
            fs.writeFileSync(outFile, JSON.stringify(arr, null, 2));
            return null;
          } catch (err) {
            console.error("appendRegisterPayload error:", err);
            return null;
          }
        },
        writeRegisterFile(payloads) {
          try {
            const outDir = path.join(process.cwd(), "cypress", "captures");
            if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
            const outFile = path.join(outDir, "register_requests.json");
            fs.writeFileSync(outFile, JSON.stringify(payloads, null, 2));
            return null;
          } catch (err) {
            console.error("writeRegisterFile error:", err);
            return null;
          }
        }
      });
    },
    supportFile: false, // ถ้าพี่มี support file ให้ตั้งค่าเป็น path ของพี่แทน
  },
});
