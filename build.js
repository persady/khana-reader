const fs = require("fs");
fs.cpSync("src", "dist", { recursive: true });
fs.mkdirSync("dist/lib", { recursive: true });
fs.mkdirSync("dist/fonts", { recursive: true });
const copy = (a, b) => fs.copyFileSync("node_modules/" + a, "dist/" + b);
copy("@mozilla/readability/Readability.js", "lib/Readability.js");
copy("dompurify/dist/purify.min.js", "lib/purify.min.js");
copy("vazirmatn/fonts/webfonts/Vazirmatn[wght].woff2", "fonts/Vazirmatn.woff2");
