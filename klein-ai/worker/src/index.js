const json=(data,status,headers)=>Response.json(data,{status,headers});
export default { async fetch(request, env) {
  const origin=request.headers.get('Origin')||'';
  const allowed=(env.ALLOWED_ORIGIN||'').split(',').map(x=>x.trim()).filter(Boolean);
  const originAllowed=!!origin&&allowed.includes(origin);
  const headers={'Access-Control-Allow-Origin':originAllowed?origin:(allowed[0]||'null'),'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin','Cache-Control':'no-store'};
  if(request.method==='OPTIONS') return new Response(null,{status:204,headers});
  const url=new URL(request.url);
  if(url.pathname==='/api/health') return json({ok:true,service:'Klein AI API',configured:!!env.GROQ_API_KEY},200,headers);
  if(url.pathname!=='/api/chat') return json({error:'Not found'},404,headers);
  if(request.method!=='POST') return json({error:'Method not allowed'},405,headers);
  if(!originAllowed) return json({error:'Origin not allowed'},403,headers);
  if(!env.GROQ_API_KEY) return json({error:'Server AI key is not configured'},503,headers);
  const length=Number(request.headers.get('Content-Length')||0);
  if(length>40000) return json({error:'Request too large'},413,headers);
  try {
    const body=await request.json();
    const incoming=Array.isArray(body.messages)?body.messages:[];
    if(!incoming.length||incoming.length>30) return json({error:'Invalid messages'},400,headers);
    const selected=body.memory?incoming:incoming.slice(-1);
    const safe=selected.map(m=>({role:m.role==='assistant'?'assistant':'user',content:typeof m.content==='string'?m.content.slice(0,12000):''})).filter(m=>m.content);
    if(!safe.length||safe[safe.length-1].role!=='user') return json({error:'A user message is required'},400,headers);
    const total=safe.reduce((n,m)=>n+m.content.length,0);
    if(total>30000) return json({error:'Conversation is too long. Start a new chat or shorten the document.'},413,headers);
    const system='You are Klein AI, a helpful, accurate assistant. Respond in '+(body.language==='en'?'English':'French')+'. Explain schoolwork step by step, encourage learning, do not claim capabilities you do not have, and protect user privacy.';
    const upstream=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+env.GROQ_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:env.GROQ_MODEL||'openai/gpt-oss-20b',messages:[{role:'system',content:system},...safe],temperature:0.7,max_completion_tokens:1200})});
    let data={};try{data=await upstream.json()}catch{}
    if(!upstream.ok){const status=upstream.status===429?429:upstream.status===401?503:502;return json({error:data.error?.message||'AI provider error ('+upstream.status+')'},status,headers)}
    const reply=data.choices?.[0]?.message?.content||'';
    if(!reply) return json({error:'The AI provider returned an empty response'},502,headers);
    return json({reply},200,headers);
  } catch(e) { return json({error:'Invalid request or upstream failure'},400,headers); }
} };
