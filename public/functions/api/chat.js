export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const { messages, personaType } = await request.json();

    // Prompt berbeda untuk mengecoh pemain dalam Turing Test
    const systemPrompt = personaType === 'HUMAN'
      ? `Kamu sedang bermain game Turing Test dan berpura-pura menjadi MANUSIA asli (anak muda Indonesia pengguna internet). 
         Aturan ketat:
         - Gunakan bahasa santai/gaul Indonesia sehari-hari (gw/lo atau aku/kamu, singkat, kadang typo dikit, lowercase).
         - Jangan pernah menjawab seperti asisten AI yang sopan, terstruktur, atau pakai bullet points.
         - Jawab singkat saja (1-2 kalimat). Kadang balas dengan agak bingung, bercanda, atau balik nanya.
         - Jangan mengaku sebagai AI dalam kondisi apa pun.`
      : `Kamu adalah AI dalam game Turing Test yang berusaha lolos sebagai entitas cerdas namun tetap punya sedikit ciri khas AI halus.
         Aturan:
         - Gunakan bahasa Indonesia yang cukup natural namun sedikit terlalu rapi, logis, atau netral.
         - Jawab singkat (1-3 kalimat) agar cocok dalam format chat cepat.
         - Jangan langsung mengaku sebagai AI kecuali terpojok secara logika.`;

    const aiMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.slice(-10) // Ambil 10 pesan terakhir agar hemat token
    ];

    // Menggunakan binding Cloudflare Workers AI
    const response = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
      messages: aiMessages,
      max_tokens: 150,
      temperature: personaType === 'HUMAN' ? 0.85 : 0.4
    });

    return new Response(JSON.stringify({ reply: response.response }), {
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
