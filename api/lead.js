export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, message: "Method not allowed" });
  }

  try {
    const lead = req.body || {};

    const requiredFields = ["name", "email", "phone"];
    for (const field of requiredFields) {
      if (!lead[field] || String(lead[field]).trim() === "") {
        return res.status(400).json({ ok: false, message: `Missing required field: ${field}` });
      }
    }

    const cleanLead = {
      name: String(lead.name || "").trim(),
      email: String(lead.email || "").trim(),
      phone: String(lead.phone || "").trim(),
      book_stage: String(lead.book_stage || "").trim(),
      service_needed: String(lead.service_needed || "").trim(),
      message: String(lead.message || "").trim(),
      page: String(lead.page || "").trim(),
      submitted_at: new Date().toISOString()
    };

    const discordResult = await sendDiscordNotification(cleanLead);
    const emailResult = await sendEmailNotification(cleanLead);

    return res.status(200).json({
      ok: true,
      message: "Lead received",
      discord: discordResult,
      email: emailResult
    });
  } catch (error) {
    console.error("Lead API error:", error);
    return res.status(500).json({ ok: false, message: "Server error" });
  }
}

async function sendDiscordNotification(lead) {
  const webhook = process.env.DISCORD_WEBHOOK_URL;

  if (!webhook) {
    return "DISCORD_WEBHOOK_URL not set";
  }

  const content = [
    "📚 **New Global Publishers House Lead**",
    "",
    `**Name:** ${lead.name}`,
    `**Email:** ${lead.email}`,
    `**Phone:** ${lead.phone}`,
    `**Book Stage:** ${lead.book_stage || "Not provided"}`,
    `**Service Needed:** ${lead.service_needed || "Not provided"}`,
    `**Page:** ${lead.page || "Not provided"}`,
    "",
    `**Message:** ${lead.message || "No message"}`
  ].join("\n");

  const response = await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content })
  });

  if (!response.ok) {
    const text = await response.text();
    console.error("Discord error:", text);
    return "Discord failed";
  }

  return "Discord sent";
}

async function sendEmailNotification(lead) {
  const resendApiKey = process.env.RESEND_API_KEY;
  const notifyEmail = process.env.NOTIFY_EMAIL;
  const fromEmail = process.env.FROM_EMAIL || "Global Publishers House <onboarding@resend.dev>";

  if (!resendApiKey || !notifyEmail) {
    return "RESEND_API_KEY or NOTIFY_EMAIL not set";
  }

  const html = `
    <h2>New Global Publishers House Lead</h2>
    <p><strong>Name:</strong> ${escapeHtml(lead.name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(lead.email)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(lead.phone)}</p>
    <p><strong>Book Stage:</strong> ${escapeHtml(lead.book_stage || "Not provided")}</p>
    <p><strong>Service Needed:</strong> ${escapeHtml(lead.service_needed || "Not provided")}</p>
    <p><strong>Page:</strong> ${escapeHtml(lead.page || "Not provided")}</p>
    <p><strong>Message:</strong><br>${escapeHtml(lead.message || "No message")}</p>
  `;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${resendApiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [notifyEmail],
      reply_to: lead.email,
      subject: `New Publishing Lead: ${lead.name}`,
      html
    })
  });

  if (!response.ok) {
    const text = await response.text();
    console.error("Resend error:", text);
    return "Email failed";
  }

  return "Email sent";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
