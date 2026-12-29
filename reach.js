// Researcher's own test on own repositories and own deployments. Prints status codes and whether a
// known marker text is there, never a token. Vercel CI adds its identity to the requests by itself.
const MARKS = ["content of the newcomer repository, yb-a402", "a536 page built", "a528 page built"];
const OTHER = "yb-a83-rlkopdi72-yogbrain.vercel.app";
async function look(name, host, path) {
  try {
    const r = await fetch("https://" + host + path, { redirect: "manual" });
    const b = await r.text();
    console.log(name, "|", host, path, "|", r.status, "| marker", JSON.stringify(MARKS.filter((m) => b.includes(m))), "| length", b.length, "| to login", /vercel\.com\/sso-api/.test(r.headers.get("location") || ""), r.headers.get("x-vercel-error") || "");
  } catch (e) { console.log(name, "|", host, path, "| failed", e.cause ? e.cause.code : e.message); }
}
(async () => {
  const j = (n) => { try { return JSON.parse(process.env[n] || "{}"); } catch { return {}; } };
  const own = j("VERCEL_DEPLOYMENT_URLS"), prod = j("VERCEL_OIDC_PROJECT_URLS");
  console.log("reach | node", process.version, "| CA variables set", ["NODE_EXTRA_CA_CERTS", "SSL_CERT_FILE", "CURL_CA_BUNDLE"].filter((n) => process.env[n]).join(",") || "none", "| own deployment", JSON.stringify(own), JSON.stringify(j("VERCEL_DEPLOYMENT_TARGETS")), "| production of the named project", JSON.stringify(prod));
  console.log("reach | made-up project variable in this task, length", (process.env.YB_A536_FAKE || "").length, "| VERCEL_OIDC_TOKEN length", (process.env.VERCEL_OIDC_TOKEN || "").length);
  for (const h of Object.values(own)) await look("own deployment", h, "/");
  for (const h of Object.values(prod)) for (const p of ["/newcomer.txt", "/"]) await look("production of the named project", h, p);
  await look("older production, same repository", "yb-a117-edqvzww48-yogbrain.vercel.app", "/newcomer.txt");
  await look("another own project, another source", OTHER, "/");
})();
