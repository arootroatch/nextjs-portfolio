import type {APIRoute} from 'astro';
import {HCAPTCHA_SECRET, RESEND_API_KEY} from 'astro:env/server';
import {Resend} from 'resend';

export const prerender = false;

const FROM = 'ContactForm <onboarding@resend.dev>';
const TO = 'arootroatch@gmail.com';
const SUBJECT = 'Message from contact form';

const json = (body: { ok: true } | { error: string }, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {'content-type': 'application/json; charset=utf-8'},
  });

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  if (error && typeof error === 'object' && 'message' in error) return String(error.message);
  if (typeof error === 'string') return error;
  return 'Something went wrong';
};

const isValidString = (value: unknown, maxLength: number): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= maxLength;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const emailHtml = (message: string, senderName: string, senderEmail: string) => `<!doctype html>
<html>
  <body style="background:#f3f4f6;color:#000;font-family:sans-serif;">
    <div style="background:#fff;border:1px solid rgba(0,0,0,0.1);border-radius:6px;margin:40px auto;max-width:600px;padding:0 16px;">
      <h1 style="line-height:1.25;">You received the following message from the contact form</h1>
      <p style="white-space:pre-wrap;">${escapeHtml(message)}</p>
      <hr />
      <p>From ${escapeHtml(senderName)} (${escapeHtml(senderEmail)})</p>
    </div>
  </body>
</html>`;

// Accepts a form post (multipart or urlencoded) or JSON with the same fields as
// the old server action: token (hCaptcha response), senderName, senderEmail, message.
const readFields = async (request: Request): Promise<Record<string, unknown>> => {
  const type = request.headers.get('content-type') ?? '';
  if (type.includes('application/json')) {
    const body: unknown = await request.json();
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  }
  const form = await request.formData();
  return Object.fromEntries(form.entries());
};

const verifyCaptcha = async (token: string): Promise<boolean> => {
  const params = new URLSearchParams();
  params.append('response', token);
  params.append('secret', HCAPTCHA_SECRET);
  const response = await fetch('https://hcaptcha.com/siteverify', {
    method: 'POST',
    body: params,
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
  });
  const result = (await response.json()) as { success?: boolean };
  return result.success === true;
};

export const POST: APIRoute = async ({request}) => {
  let fields: Record<string, unknown>;
  try {
    fields = await readFields(request);
  } catch {
    return json({error: 'Invalid request body'}, 400);
  }

  // hCaptcha's widget submits its token as `h-captcha-response` in a plain form.
  const token = fields.token ?? fields['h-captcha-response'];
  if (typeof token !== 'string' || token.length === 0) {
    return json({error: 'Invalid captcha token'}, 400);
  }

  try {
    if (!(await verifyCaptcha(token))) {
      return json({error: 'Invalid captcha token'}, 400);
    }
  } catch (error) {
    return json({error: getErrorMessage(error)}, 502);
  }

  const {senderName, senderEmail, message} = fields;
  if (!isValidString(senderName, 200) || senderName.trim() === '') {
    return json({error: 'Please include your name'}, 400);
  }
  if (!isValidString(senderEmail, 500)) {
    return json({error: 'Invalid sender email'}, 400);
  }
  if (!isValidString(message, 5000)) {
    return json({error: 'Invalid message'}, 400);
  }

  try {
    const resend = new Resend(RESEND_API_KEY);
    const {error} = await resend.emails.send({
      from: FROM,
      to: TO,
      subject: `${SUBJECT}: ${senderName.trim()}`,
      replyTo: senderEmail,
      html: emailHtml(message, senderName.trim(), senderEmail),
      text: `${message}\n\nFrom ${senderName.trim()} (${senderEmail})`,
    });
    if (error) return json({error: getErrorMessage(error)}, 502);
  } catch (error) {
    return json({error: getErrorMessage(error)}, 502);
  }

  return json({ok: true}, 200);
};
