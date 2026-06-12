import { NextResponse } from "next/server";
import { Resend } from "resend";

function htmlTemplate({ title, message, ctaText, ctaUrl }) {
  return `
    <div style="font-family:Arial,sans-serif;background:#f8fafc;padding:32px;">
      <div style="max-width:620px;margin:0 auto;background:white;border-radius:24px;padding:32px;border:1px solid #e5e7eb;">
        <div style="font-size:14px;font-weight:700;color:#059669;margin-bottom:12px;">MedBalkan</div>
        <h1 style="font-size:28px;line-height:1.2;margin:0 0 16px;color:#020617;">${title}</h1>
        <div style="font-size:16px;line-height:1.7;color:#475569;">${message}</div>
        ${
          ctaUrl
            ? `<a href="${ctaUrl}" style="display:inline-block;margin-top:24px;background:#020617;color:white;text-decoration:none;border-radius:14px;padding:14px 20px;font-weight:700;">${ctaText || "Open MedBalkan"}</a>`
            : ""
        }
        <p style="font-size:12px;color:#94a3b8;margin-top:28px;">This is an automated MedBalkan notification.</p>
      </div>
    </div>
  `;
}

export async function POST(request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Email service is not configured yet." },
        { status: 503 }
      );
    }

    const resend = new Resend(apiKey);

    const body = await request.json();
    const { to, subject, title, message, ctaText, ctaUrl } = body;

    if (!to || !subject || !message) {
      return NextResponse.json(
        { error: "Missing required fields: to, subject, message" },
        { status: 400 }
      );
    }

    const fromEmail =
      process.env.RESEND_FROM_EMAIL || "MedBalkan <onboarding@resend.dev>";

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [to],
      subject,
      html: htmlTemplate({
        title: title || subject,
        message,
        ctaText,
        ctaUrl,
      }),
    });

    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }

    return NextResponse.json({ data });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "Email send failed" },
      { status: 500 }
    );
  }
}