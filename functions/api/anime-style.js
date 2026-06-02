const ARK_API_URL = 'https://ark.cn-beijing.volces.com/api/v3/images/generations';
const ARK_API_KEY = 'ark-a96e2e62-25aa-4f6f-9f97-db20554f5745-1e4af';
const PROMPT = '将攀岩墙图片转换为日式动漫风（日系卡通 / 平涂插画风格），clean anime style，保持画面原有构图和所有物体位置完全不变，清晰轮廓线条与平涂上色质感';

export async function onRequestPost(context) {
  const { request } = context;

  try {
    const body = await request.json();
    const { image_base64 } = body;

    if (!image_base64) {
      return jsonResponse({ error: 'missing image_base64' }, 400);
    }

    const resp = await fetch(ARK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ARK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'doubao-seedream-5-0-260128',
        prompt: PROMPT,
        image: `data:image/jpeg;base64,${image_base64}`,
        response_format: 'b64_json',
        size: '2K',
        stream: false,
        watermark: false,
      }),
    });

    const data = await resp.json();

    if (data.error) {
      throw new Error(data.error.message || JSON.stringify(data.error));
    }

    const result = data.data?.[0];
    if (result?.b64_json) {
      return jsonResponse({ success: true, binary_data_base64: result.b64_json });
    } else if (result?.url) {
      return jsonResponse({ success: true, image_url: result.url });
    }

    throw new Error('no image in response');
  } catch (e) {
    return jsonResponse({ error: e.message }, 500);
  }
}

export async function onRequestOptions() {
  return new Response(null, { headers: corsHeaders() });
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders() },
  });
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}
