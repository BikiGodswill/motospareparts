// Server only. Add a provider by adding one entry here.
const providers = {
  resend: ({ from, to, subject, html, replyTo }) => ["https://api.resend.com/emails",
    { Authorization: `Bearer ${process.env.RESEND_API_KEY}` }, { from, to: [to], subject, html, reply_to: replyTo }],
  postmark: ({ from, to, subject, html, replyTo }) => ["https://api.postmarkapp.com/email",
    { "X-Postmark-Server-Token": process.env.POSTMARK_API_KEY }, { From: from, To: to, Subject: subject, HtmlBody: html, ReplyTo: replyTo }],
  sendgrid: ({ from, to, subject, html, replyTo }) => {
    const [, name, email] = from.match(/^(.*)<(.+)>$/) || [null, "", from];
    return ["https://api.sendgrid.com/v3/mail/send", { Authorization: `Bearer ${process.env.SENDGRID_API_KEY}` }, {
      personalizations: [{ to: [{ email: to }] }], from: { email: email.trim(), ...(name.trim() && { name: name.trim() }) },
      ...(replyTo && { reply_to: { email: replyTo } }), subject, content: [{ type: "text/html", value: html }] }];
  },
};

export async function sendEmail(message, settings = {}) {
  const build = providers[process.env.EMAIL_PROVIDER || "resend"];
  if (!build) throw new Error("Unknown EMAIL_PROVIDER");
  const address = settings.sender_email || process.env.EMAIL_FROM;
  if (!address) throw new Error("No sender address: set EMAIL_FROM or configure it in settings");
  const name = (settings.sender_name || "").replace(/[<>\r\n"]/g, "");
  const [url, headers, body] = build({ ...message, from: name ? `${name} <${address}>` : address });
  const res = await fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", ...headers },
    body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Email provider error ${res.status}: ${(await res.text()).slice(0, 200)}`);
}
