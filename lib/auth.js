const REALM = 'Social Media Tracking Dashboard';

function unauthorized() {
  return new Response('Authentication required.', {
    status: 401,
    headers: {
      'WWW-Authenticate': `Basic realm="${REALM}", charset="UTF-8"`,
      'Cache-Control': 'no-store',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}

function unavailable() {
  return new Response('Dashboard password is not configured.', {
    status: 503,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}

function decodeBasicCredentials(header) {
  if (!header) return null;
  const match = /^Basic\s+(\S+)\s*$/i.exec(header.trim());
  if (!match) return null;

  try {
    const binary = atob(match[1]);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);
    const separator = decoded.indexOf(':');
    if (separator === -1) return null;
    return decoded.slice(separator + 1);
  } catch {
    return null;
  }
}

async function sha256(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return new Uint8Array(digest);
}

async function passwordsMatch(provided, expected) {
  const [left, right] = await Promise.all([sha256(provided), sha256(expected)]);
  let diff = 0;
  for (let i = 0; i < left.length; i += 1) {
    diff |= left[i] ^ right[i];
  }
  return diff === 0;
}

/**
 * Returns a Response when the request must be rejected, or null when it may continue.
 * Any username is accepted. The password must match DASHBOARD_PASSWORD.
 * Missing or empty DASHBOARD_PASSWORD fails closed with 503.
 */
export async function authorize(request, dashboardPassword) {
  const expected = typeof dashboardPassword === 'string' ? dashboardPassword : '';
  if (!expected) {
    return unavailable();
  }

  const provided = decodeBasicCredentials(request.headers.get('authorization'));
  if (provided === null || !(await passwordsMatch(provided, expected))) {
    return unauthorized();
  }

  return null;
}
