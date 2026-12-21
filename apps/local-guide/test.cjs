const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const html=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
assert(html.includes("Local Guide"));
assert(!html.includes("innerHTML="));
assert(html.includes("window.mu.service"));
assert(html.includes("localStorage.setItem"));
new vm.Script(html.split("<script>")[1].split("</script>")[0]);
console.log("PASS: Local Guide source and SDK contract");
