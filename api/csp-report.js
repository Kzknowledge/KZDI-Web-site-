const MAX_BYTES = 8192;
const MAX_REPORTS = 10;

function safeOrigin(value) {
  if (typeof value !== "string" || !value || value === "inline") return value === "inline" ? "inline" : undefined;
  try { return new URL(value).origin; } catch { return undefined; }
}

function sanitizeReport(report) {
  const body = report && (report["csp-report"] || report);
  if (!body || typeof body !== "object") return null;
  return {
    disposition: String(body.disposition || "").slice(0, 20),
    effectiveDirective: String(body.effectiveDirective || body["effective-directive"] || "").slice(0, 100),
    violatedDirective: String(body.violatedDirective || body["violated-directive"] || "").slice(0, 160),
    blockedOrigin: safeOrigin(body.blockedURL || body["blocked-uri"]),
    documentOrigin: safeOrigin(body.documentURL || body["document-uri"]),
    sourceOrigin: safeOrigin(body.sourceFile || body["source-file"]),
    statusCode: Number(body.statusCode || body["status-code"]) || undefined
  };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const declaredLength = Number(req.headers["content-length"] || 0);
  if (declaredLength > MAX_BYTES) return res.status(413).json({ error: "Report too large" });
  let raw = "";
  if (req.body !== undefined) raw = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
  else {
    for await (const chunk of req) {
      raw += chunk.toString("utf8");
      if (Buffer.byteLength(raw, "utf8") > MAX_BYTES) return res.status(413).json({ error: "Report too large" });
    }
  }
  if (Buffer.byteLength(raw, "utf8") > MAX_BYTES) return res.status(413).json({ error: "Report too large" });
  let payload;
  try { payload = JSON.parse(raw); } catch { return res.status(400).json({ error: "Invalid JSON" }); }
  const reports = (Array.isArray(payload) ? payload : [payload]).slice(0, MAX_REPORTS).map(sanitizeReport).filter(Boolean);
  if (!reports.length) return res.status(400).json({ error: "No valid CSP report" });
  for (const report of reports) console.info("KZDI_CSP_REPORT", JSON.stringify(report));
  return res.status(204).end();
}
