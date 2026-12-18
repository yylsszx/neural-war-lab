// 神经战争实验室 · Pages 同源代理
// 作用：api.naive.ai 对 *.pages.dev 源返回 "Disallowed CORS origin"，浏览器无法直连。
// 本 worker 把 POST /api/naive 中继到 api.naive.ai，密钥由浏览器侧持有并仅在请求头中透传，
// 不存储、不落盘；上游路径与模型固定，仅转发 messages，请求体限 8KB。
export default{async fetch(r,e){
const u=new URL(r.url);
if(u.pathname=='/api/naive'){
if(r.method!='POST')return new Response('POST only',{status:405});
const b=await r.text();if(b.length>8192)return new Response('payload too large',{status:413});
let j=null;try{j=JSON.parse(b)}catch(_){return new Response('bad json',{status:400})}
if(!j||!Array.isArray(j.messages))return new Response('bad body',{status:400});
const a=r.headers.get('Authorization');
const MOD=/^naive-[a-z0-9.\-]{1,40}$/,model=MOD.test(j.model||'')?j.model:'naive-n0.5-lite';
const q=await fetch('https://api.naive.ai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',...(a?{Authorization:a}:{})},body:JSON.stringify({model,messages:j.messages,temperature:0})});
const t=await q.text();
return new Response(t,{status:q.status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})}
return e.ASSETS.fetch(r)}}