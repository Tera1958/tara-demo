export async function onRequestGet(context) {
  const { env } = context;

  const list = await env.ANALYTICS.list({ prefix: 'evt_' });
  const events = [];

  for (const key of list.keys) {
    const val = await env.ANALYTICS.get(key.name);
    if (val) {
      events.push(JSON.parse(val));
    }
  }

  // Aggregate stats
  const stats = {
    total: events.length,
    byAction: {},
    byLabel: {},
    recent: events.slice(-20).reverse(),
  };

  for (const evt of events) {
    stats.byAction[evt.action] = (stats.byAction[evt.action] || 0) + 1;
    if (evt.label) {
      const key = `${evt.action}:${evt.label}`;
      stats.byLabel[key] = (stats.byLabel[key] || 0) + 1;
    }
  }

  return new Response(JSON.stringify(stats, null, 2), {
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
  });
}
