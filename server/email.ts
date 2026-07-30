import { Resend } from "resend";

let resendClient: Resend | null = null;

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  if (!resendClient) resendClient = new Resend(key);
  return resendClient;
}

/** Sender address — use onboarding@resend.dev for dev/testing */
const FROM = "TicketStream Support <onboarding@resend.dev>";

// ── Email templates ─────────────────────────────────────────────────────────

function ticketCreatedHtml(opts: {
  customerName: string;
  ticketId: string;
  subject: string;
  portalUrl: string;
}): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:Inter,system-ui,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 20px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#0ea5e9,#0284c7);padding:32px 40px;text-align:center">
            <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700">🎫 TicketStream</p>
            <p style="margin:8px 0 0;color:#bae6fd;font-size:14px">Centre d'assistance</p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:40px">
            <p style="margin:0 0 8px;color:#1e293b;font-size:20px;font-weight:600">
              Votre ticket a été créé ✅
            </p>
            <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6">
              Bonjour <strong>${opts.customerName}</strong>, nous avons bien reçu votre demande. Notre équipe va l'examiner et vous répondre dans les plus brefs délais.
            </p>
            <!-- Ticket card -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;margin-bottom:28px">
              <tr>
                <td style="padding:20px 24px">
                  <p style="margin:0 0 4px;color:#0369a1;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px">Numéro de ticket</p>
                  <p style="margin:0 0 12px;color:#0c4a6e;font-size:18px;font-weight:700;font-family:monospace">${opts.ticketId}</p>
                  <p style="margin:0 0 4px;color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px">Sujet</p>
                  <p style="margin:0;color:#1e293b;font-size:15px;font-weight:500">${opts.subject}</p>
                </td>
              </tr>
            </table>
            <!-- CTA -->
            <table cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#0ea5e9;border-radius:8px">
                  <a href="${opts.portalUrl}" style="display:inline-block;padding:12px 28px;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none">
                    Suivre mon ticket →
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="background:#f8fafc;padding:20px 40px;border-top:1px solid #e2e8f0">
            <p style="margin:0;color:#94a3b8;font-size:12px;text-align:center">
              © 2026 TicketStream — Vous recevez cet email car vous avez soumis une demande d'assistance.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function agentReplyHtml(opts: {
  customerName: string;
  ticketId: string;
  subject: string;
  replyText: string;
  agentName: string;
  portalUrl: string;
}): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:Inter,system-ui,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 20px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#0ea5e9,#0284c7);padding:32px 40px;text-align:center">
            <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700">🎫 TicketStream</p>
            <p style="margin:8px 0 0;color:#bae6fd;font-size:14px">Nouvelle réponse de notre équipe</p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:40px">
            <p style="margin:0 0 8px;color:#1e293b;font-size:20px;font-weight:600">
              💬 Vous avez une nouvelle réponse
            </p>
            <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6">
              Bonjour <strong>${opts.customerName}</strong>, <strong>${opts.agentName}</strong> a répondu à votre ticket <span style="font-family:monospace;color:#0369a1">${opts.ticketId}</span> — <em>${opts.subject}</em>.
            </p>
            <!-- Reply bubble -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f9ff;border-left:4px solid #0ea5e9;border-radius:0 12px 12px 0;margin-bottom:28px">
              <tr>
                <td style="padding:20px 24px">
                  <p style="margin:0 0 8px;color:#0369a1;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px">${opts.agentName} a écrit :</p>
                  <p style="margin:0;color:#1e293b;font-size:15px;line-height:1.7;white-space:pre-wrap">${opts.replyText}</p>
                </td>
              </tr>
            </table>
            <!-- CTA -->
            <table cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#0ea5e9;border-radius:8px">
                  <a href="${opts.portalUrl}" style="display:inline-block;padding:12px 28px;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none">
                    Répondre à ce ticket →
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="background:#f8fafc;padding:20px 40px;border-top:1px solid #e2e8f0">
            <p style="margin:0;color:#94a3b8;font-size:12px;text-align:center">
              © 2026 TicketStream — Répondez directement sur le portail client.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

// ── Public API ───────────────────────────────────────────────────────────────

export async function sendTicketCreatedEmail(opts: {
  to: string;
  customerName: string;
  ticketId: string;
  subject: string;
  portalBaseUrl: string;
}): Promise<boolean> {
  const resend = getResend();
  const portalUrl = `${opts.portalBaseUrl}/support/tickets?email=${encodeURIComponent(opts.to)}`;

  if (!resend) {
    console.log(`[Email] SIMULATED — ticket created: ${opts.ticketId} → ${opts.to}`);
    return true;
  }

  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: opts.to,
      subject: `[${opts.ticketId}] Votre demande a été reçue — ${opts.subject}`,
      html: ticketCreatedHtml({
        customerName: opts.customerName,
        ticketId: opts.ticketId,
        subject: opts.subject,
        portalUrl,
      }),
    });
    if (error) {
      console.error("[Email] Resend error:", error);
      return false;
    }
    console.log(`[Email] Sent ticket-created to ${opts.to}`);
    return true;
  } catch (err) {
    console.error("[Email] Failed to send:", err);
    return false;
  }
}

export async function sendAgentReplyEmail(opts: {
  to: string;
  customerName: string;
  ticketId: string;
  subject: string;
  replyText: string;
  agentName: string;
  portalBaseUrl: string;
}): Promise<boolean> {
  const resend = getResend();
  const portalUrl = `${opts.portalBaseUrl}/support/tickets?email=${encodeURIComponent(opts.to)}`;

  if (!resend) {
    console.log(`[Email] SIMULATED — agent reply: ${opts.ticketId} → ${opts.to}`);
    return true;
  }

  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: opts.to,
      subject: `[${opts.ticketId}] Nouvelle réponse de notre équipe — ${opts.subject}`,
      html: agentReplyHtml({
        customerName: opts.customerName,
        ticketId: opts.ticketId,
        subject: opts.subject,
        replyText: opts.replyText,
        agentName: opts.agentName,
        portalUrl,
      }),
    });
    if (error) {
      console.error("[Email] Resend error:", error);
      return false;
    }
    console.log(`[Email] Sent agent-reply to ${opts.to}`);
    return true;
  } catch (err) {
    console.error("[Email] Failed to send:", err);
    return false;
  }
}
