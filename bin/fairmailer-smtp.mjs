#!/usr/bin/env node
import { createServer } from "node:net";
import { randomUUID } from "node:crypto";

const HOST = process.env.SMTP_HOST || "127.0.0.1";
const PORT = Number(process.env.SMTP_PORT || 2525);
const API_ORIGIN = (
  process.env.FAIRMAILER_API ||
  process.env.EMAIL_API ||
  "https://fairmailer.com"
).replace(/\/$/, "");
const DEFAULT_KEY = process.env.FAIRMAILER_API_KEY || process.env.EMAIL_KEY || "";
const MAX_MESSAGE_BYTES = 2 * 1024 * 1024;

function decodeQuotedPrintable(input) {
  const cleaned = input.replace(/=\r?\n/g, "");
  const bytes = [];
  for (let i = 0; i < cleaned.length; i++) {
    if (cleaned[i] === "=" && /^[0-9a-fA-F]{2}$/.test(cleaned.slice(i + 1, i + 3))) {
      bytes.push(parseInt(cleaned.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      bytes.push(cleaned.charCodeAt(i) & 0xff);
    }
  }
  return Buffer.from(bytes).toString("utf8");
}

function decodeRfc2047(value) {
  return value.replace(
    /=\?([^?]+)\?([bBqQ])\?([^?]+)\?=/g,
    (_, _charset, enc, payload) => {
      try {
        if (enc.toUpperCase() === "B") {
          return Buffer.from(payload, "base64").toString("utf8");
        }
        return decodeQuotedPrintable(payload.replace(/_/g, " "));
      } catch {
        return payload;
      }
    },
  );
}

function parseHeaders(rawHeaderBlock) {
  const unfolded = rawHeaderBlock.replace(/\r?\n[ \t]+/g, " ");
  const headers = {};
  for (const line of unfolded.split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = decodeRfc2047(line.slice(idx + 1).trim());
    if (!headers[key]) headers[key] = val;
  }
  return headers;
}

function decodePartBody(body, encoding) {
  const enc = (encoding || "").trim().toLowerCase();
  if (enc === "base64") {
    return Buffer.from(body.replace(/\s+/g, ""), "base64").toString("utf8");
  }
  if (enc === "quoted-printable") {
    return decodeQuotedPrintable(body);
  }
  return body;
}

function extractBodyParts(contentType, encoding, body) {
  const ct = (contentType || "text/plain").toLowerCase();
  const boundaryMatch = (contentType || "").match(/boundary=(?:"([^"]+)"|([^\s;]+))/i);
  if (ct.startsWith("multipart/") && boundaryMatch) {
    const boundary = boundaryMatch[1] || boundaryMatch[2];
    const sections = body.split(`--${boundary}`);
    let text = "";
    let html = "";
    for (const section of sections.slice(1)) {
      if (section.startsWith("--")) break;
      const trimmed = section.replace(/^\r?\n/, "");
      const sep = trimmed.match(/\r?\n\r?\n/);
      if (!sep) continue;
      const partHeaders = parseHeaders(trimmed.slice(0, sep.index));
      const partBody = trimmed
        .slice(sep.index + sep[0].length)
        .replace(/\r?\n$/, "");
      const sub = extractBodyParts(
        partHeaders["content-type"],
        partHeaders["content-transfer-encoding"],
        partBody,
      );
      if (sub.text && !text) text = sub.text;
      if (sub.html && !html) html = sub.html;
    }
    return { text, html };
  }
  const decoded = decodePartBody(body, encoding);
  if (ct.includes("text/html")) return { text: "", html: decoded };
  return { text: decoded, html: "" };
}

function parseMime(rawMessage) {
  const sep = rawMessage.match(/\r?\n\r?\n/);
  const rawHeaders = sep ? rawMessage.slice(0, sep.index) : "";
  const rawBody = sep ? rawMessage.slice(sep.index + sep[0].length) : rawMessage;
  const headers = parseHeaders(rawHeaders);
  const { text, html } = extractBodyParts(
    headers["content-type"],
    headers["content-transfer-encoding"],
    rawBody,
  );
  return { headers, text, html };
}

function extractAngleAddr(line) {
  const m = line.match(/<([^>]+)>/);
  if (m) return m[1].trim();
  const colon = line.indexOf(":");
  return (colon >= 0 ? line.slice(colon + 1) : line).trim().split(/\s+/)[0];
}

async function forwardToFairMailer(apiKey, from, rcpts, rawMessage) {
  if (!apiKey) {
    return { code: 535, text: "5.7.8 Authentication required (pass FairMailer API key as SMTP password)" };
  }
  const { headers, text, html } = parseMime(rawMessage);
  const payload = {
    from: headers.from || from,
    to: rcpts[0],
    subject: headers.subject || "(no subject)",
  };
  if (rcpts.length > 1) payload.cc = rcpts.slice(1);
  if (text) payload.text = text;
  if (html) payload.html = html;
  if (!payload.text && !payload.html) payload.text = " ";
  if (headers["reply-to"]) payload.reply_to = extractAngleAddr(headers["reply-to"]);

  const idem = (headers["message-id"] || randomUUID()).replace(/[<>]/g, "").slice(0, 200);
  try {
    const res = await fetch(`${API_ORIGIN}/v1/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idem,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      return { code: 250, text: `2.0.0 Queued ${data.id || "ok"}` };
    }
    const msg = data?.error?.message || data?.error?.code || `HTTP ${res.status}`;
    if (res.status === 401) return { code: 535, text: `5.7.8 ${msg}` };
    if (res.status === 429 || res.status >= 500) return { code: 451, text: `4.7.0 ${msg}` };
    return { code: 550, text: `5.7.1 ${msg}` };
  } catch (err) {
    return { code: 451, text: `4.4.1 Upstream FairMailer API error: ${err.message}` };
  }
}

const server = createServer((socket) => {
  let buf = "";
  let inData = false;
  let dataLines = [];
  let dataBytes = 0;
  let authStep = null;
  let apiKey = DEFAULT_KEY;
  let mailFrom = "";
  let rcptTo = [];

  const write = (line) => {
    if (!socket.destroyed) socket.write(`${line}\r\n`);
  };
  write("220 fairmailer-smtp ESMTP Ready");

  const handleLine = async (line) => {
    if (inData) {
      if (line === ".") {
        inData = false;
        const raw = dataLines.join("\r\n");
        dataLines = [];
        dataBytes = 0;
        const result = await forwardToFairMailer(apiKey, mailFrom, rcptTo, raw);
        mailFrom = "";
        rcptTo = [];
        write(`${result.code} ${result.text}`);
        return;
      }
      const unstuffed = line.startsWith("..") ? line.slice(1) : line;
      dataBytes += unstuffed.length + 2;
      if (dataBytes > MAX_MESSAGE_BYTES) {
        inData = false;
        dataLines = [];
        dataBytes = 0;
        write("552 5.3.4 Message size exceeds 2 MiB limit");
        return;
      }
      dataLines.push(unstuffed);
      return;
    }

    if (authStep === "user") {
      authStep = "pass";
      write("334 UGFzc3dvcmQ6");
      return;
    }
    if (authStep === "pass") {
      authStep = null;
      apiKey = Buffer.from(line.trim(), "base64").toString("utf8").trim() || apiKey;
      write("235 2.7.0 Authentication successful");
      return;
    }

    const upper = line.toUpperCase();
    if (upper.startsWith("EHLO")) {
      write("250-fairmailer-smtp");
      write("250-SIZE 2097152");
      write("250-AUTH PLAIN LOGIN");
      write("250 8BITMIME");
    } else if (upper.startsWith("HELO")) {
      write("250 fairmailer-smtp");
    } else if (upper.startsWith("AUTH PLAIN")) {
      const b64 = line.slice(10).trim();
      if (!b64) {
        write("334 ");
        authStep = "pass";
        return;
      }
      const parts = Buffer.from(b64, "base64").toString("utf8").split("\0");
      apiKey = (parts[2] || parts[1] || "").trim() || apiKey;
      write("235 2.7.0 Authentication successful");
    } else if (upper.startsWith("AUTH LOGIN")) {
      authStep = "user";
      write("334 VXNlcm5hbWU6");
    } else if (upper.startsWith("MAIL FROM:")) {
      mailFrom = extractAngleAddr(line);
      rcptTo = [];
      write("250 2.1.0 OK");
    } else if (upper.startsWith("RCPT TO:")) {
      const addr = extractAngleAddr(line);
      if (addr) rcptTo.push(addr);
      write("250 2.1.5 OK");
    } else if (upper === "DATA") {
      if (!mailFrom || rcptTo.length === 0) {
        write("503 5.5.1 Need MAIL FROM and RCPT TO first");
      } else {
        inData = true;
        dataLines = [];
        dataBytes = 0;
        write("354 End data with <CR><LF>.<CR><LF>");
      }
    } else if (upper === "RSET") {
      mailFrom = "";
      rcptTo = [];
      write("250 2.0.0 OK");
    } else if (upper === "NOOP") {
      write("250 2.0.0 OK");
    } else if (upper === "QUIT") {
      write("221 2.0.0 Bye");
      socket.end();
    } else {
      write("502 5.5.1 Command not implemented");
    }
  };

  let chain = Promise.resolve();
  socket.on("data", (chunk) => {
    buf += chunk.toString("utf8");
    let idx;
    while ((idx = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, idx).replace(/\r$/, "");
      buf = buf.slice(idx + 1);
      chain = chain.then(() => handleLine(line));
    }
  });
});

server.listen(PORT, HOST, () => {
  const addr = server.address();
  console.log(`fairmailer-smtp listening on ${addr.address}:${addr.port} -> ${API_ORIGIN}`);
});
