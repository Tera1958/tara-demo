export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.json();
    const { action, label } = body;

    if (!action) {
      return new Response(JSON.stringify({ error: 'missing action' }), { status: 400 });
    }

    const event = {
      action,
      label: label || '',
      time: new Date().toISOString(),
      ua: request.headers.get('user-agent') || '',
    };

    // Store in KV: key = timestamp + random suffix for uniqueness
    const key = `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await env.ANALYTICS.put(key, JSON.stringify(event), { expirationTtl: 60 * 60 * 24 * 90 });

    return new Response(JSON.stringify({ ok: true }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500 });
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
