// Researcher's own test on own repositories and an own project. Asks Vercel to sign a flag
// override with this task's identity. Prints status codes and claim names, never a token.
const PRJ = "prj_WQQVyVaRHqE4A4IJtosyfxPeNoca", TEAM = "team_kWj7h5hnIVbaN3xuRCFIcdrE", FLAG = "yb-a536-flag";
const t = process.env.VERCEL_OIDC_TOKEN || "";
const dec = (x) => { try { return JSON.parse(Buffer.from(x.split(".")[1], "base64url").toString()); } catch { return {}; } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function sign(label, tok, environment, team) {
  await wait(1500);
  const r = await fetch("https://api.vercel.com/v1/projects/" + PRJ + "/feature-flags/overrides/sign" + (team ? "?teamId=" + TEAM : ""), {
    method: "POST", headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
    body: JSON.stringify(environment ? { overrides: { [FLAG]: true }, environment } : { overrides: { [FLAG]: true } }),
  });
  const x = await r.text(); let j = {}; try { j = JSON.parse(x); } catch {}
  const s = Object.values(j).find((v) => typeof v === "string" && v.split(".").length >= 3);
  console.log("sign |", label, "| environment", environment || "(none)", "| team", !!team, "|", r.status, "|", j.error ? JSON.stringify({ code: j.error.code, message: j.error.message, invalidToken: j.error.invalidToken }) : "answer fields " + Object.keys(j).join(","), "| signed for", s ? JSON.stringify(dec(s).environments || dec(s).environment || Object.keys(dec(s))) : "-");
  return r.status;
}
async function exchange(aud) {
  await wait(700);
  const r = await fetch("https://oidc.vercel.com/~token", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token: t, aud }) });
  const j = await r.json().catch(() => ({}));
  console.log("exchange", JSON.stringify(aud), "|", r.status, "|", j.token ? "given, audience " + JSON.stringify(dec(j.token).aud) : JSON.stringify(j.error || j.message || "").slice(0, 160));
  return j.token || null;
}
(async () => {
  const c = dec(t);
  console.log("sign | token length", t.length, "| iss", c.iss, "| aud", JSON.stringify(c.aud), "| ref", c.ref, "| environment claim", JSON.stringify(c.environment), "| project claim", JSON.stringify(c.project_id || c.project), "| claim names", Object.keys(c).join(","));
  for (const e of ["production", "preview", null]) await sign("token as given", t, e, true);
  await sign("token as given", t, "production", false);
  for (const a of ["https://vercel.com/yogbrain", "https://vercel.com/" + TEAM]) {
    const x = await exchange(a); if (!x) continue;
    for (const e of ["production", "preview", null]) await sign("exchanged for " + a, x, e, true);
  }
})();
