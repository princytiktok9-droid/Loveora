/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GmailReceiptParams {
  to: string;
  recipientName: string;
  txReference: string;
  txDate: string;
  planName: string;
  amount: string;
  paymentMethod: string;
  billingCountry: string;
}

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  snippet: string;
  subject: string;
  date: string;
  from: string;
}

function encodeBase64Url(str: string): string {
  return btoa(unescape(encodeURIComponent(str)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function buildReceiptHtml(params: GmailReceiptParams): {
  subject: string;
  html: string;
} {
  const subject = `LOVEORA — Confirmation de paiement & Reçu officiel (${params.txReference})`;

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 24px;">
  <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);">
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%); padding: 32px 28px; text-align: center; color: #ffffff;">
      <div style="display: inline-block; width: 44px; height: 44px; line-height: 44px; background: rgba(255, 255, 255, 0.2); border-radius: 50%; font-size: 24px; margin-bottom: 12px;">💙</div>
      <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 1px;">LOVEORA</h1>
      <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.9;">Afrique · Europe · Diaspora — Reçu officiel de paiement</p>
    </div>

    <!-- Body -->
    <div style="padding: 28px;">
      <p style="font-size: 15px; margin-top: 0;">Bonjour <strong>${params.recipientName || 'Membre Loveora'}</strong>,</p>
      <p style="font-size: 14px; color: #475569; line-height: 1.6;">
        Nous vous confirmons la bonne réception de votre paiement. Votre abonnement et vos privilèges VIP sont d’ores et déjà actifs sur votre compte LOVEORA.
      </p>

      <!-- Receipt Card -->
      <div style="background-color: #f1f5f9; border-radius: 14px; padding: 20px; margin: 24px 0;">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Référence :</td>
            <td style="padding: 6px 0; text-align: right; font-weight: 600; font-family: monospace;">${params.txReference}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Date :</td>
            <td style="padding: 6px 0; text-align: right; font-weight: 500;">${params.txDate}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Prestation :</td>
            <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #1d4ed8;">${params.planName}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Moyen de paiement :</td>
            <td style="padding: 6px 0; text-align: right; font-weight: 500;">${params.paymentMethod}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Pays de facturation :</td>
            <td style="padding: 6px 0; text-align: right; font-weight: 500;">${params.billingCountry}</td>
          </tr>
          <tr style="border-top: 1px dashed #cbd5e1;">
            <td style="padding: 12px 0 4px; font-weight: 700; font-size: 14px;">Montant Total (TTC) :</td>
            <td style="padding: 12px 0 4px; text-align: right; font-weight: 700; font-size: 18px; color: #0f172a;">${params.amount}</td>
          </tr>
          <tr>
            <td colspan="2" style="padding-top: 4px; text-align: right; font-size: 11px; color: #16a34a; font-weight: 600;">✓ Paiement sécurisé validé</td>
          </tr>
        </table>
      </div>

      <!-- Perks Summary -->
      <div style="border-left: 3px solid #2563eb; padding-left: 14px; margin: 20px 0;">
        <p style="margin: 0; font-size: 13px; font-weight: 600; color: #1e293b;">Vos avantages activés immédiatement :</p>
        <ul style="margin: 8px 0 0; padding-left: 18px; font-size: 13px; color: #475569; line-height: 1.6;">
          <li>Messagerie et traduction instantanée en illimité</li>
          <li>Visibilité sur les profils qui vous ont aimé</li>
          <li>Filtres avancés sur 99 pays et villes cibles (Paris, Douala, Abidjan, Dakar, Montréal)</li>
          <li>Badge VIP certifié et boosts de visibilité</li>
        </ul>
      </div>

      <p style="font-size: 12px; color: #64748b; line-height: 1.5; margin-top: 24px;">
        Ce document tient lieu de reçu officiel de paiement. Pour toute question ou assistance, contactez notre équipe via l’application ou à support@loveora.app.
      </p>
    </div>

    <!-- Footer -->
    <div style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 18px 24px; text-align: center; font-size: 11px; color: #94a3b8;">
      LOVEORA SAS — Rencontres Afrique, Europe & Diaspora · Paiement sécurisé TLS · Tous droits réservés.
    </div>
  </div>
</body>
</html>`;

  return { subject, html };
}

/**
 * Sends an email using the Gmail REST API (users.messages.send)
 */
export async function sendGmailMessage(
  accessToken: string,
  to: string,
  subject: string,
  htmlContent: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const utf8Subject = `=?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`;
    const messageParts = [
      `To: ${to}`,
      'Content-Type: text/html; charset=utf-8',
      'MIME-Version: 1.0',
      `Subject: ${utf8Subject}`,
      '',
      htmlContent,
    ];
    const message = messageParts.join('\r\n');
    const raw = encodeBase64Url(message);

    const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw }),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      const errDetail =
        errJson?.error?.message || `Erreur Gmail API (${res.status} ${res.statusText})`;
      return { success: false, error: errDetail };
    }

    const data = await res.json();
    return { success: true, messageId: data.id };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { success: false, error: msg };
  }
}

/**
 * Fetches recent emails related to LOVEORA or invoices from the user's Gmail mailbox
 */
export async function fetchRecentLoveoraEmails(
  accessToken: string
): Promise<GmailMessageSummary[]> {
  try {
    const listRes = await fetch(
      'https://gmail.googleapis.com/gmail/v1/users/me/messages?q=LOVEORA&maxResults=5',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!listRes.ok) return [];

    const listData = await listRes.json();
    if (!Array.isArray(listData.messages) || listData.messages.length === 0) {
      return [];
    }

    const summaries: GmailMessageSummary[] = [];
    for (const item of listData.messages.slice(0, 5)) {
      try {
        const detailRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${item.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );
        if (detailRes.ok) {
          const detail = await detailRes.json();
          const headers = (detail.payload?.headers ?? []) as Array<{ name: string; value: string }>;
          const getHeader = (name: string) =>
            headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

          summaries.push({
            id: detail.id,
            threadId: detail.threadId,
            snippet: detail.snippet || '',
            subject: getHeader('Subject') || 'Sans objet',
            from: getHeader('From') || '',
            date: getHeader('Date') || '',
          });
        }
      } catch {
        // Skip failed single item
      }
    }
    return summaries;
  } catch {
    return [];
  }
}
