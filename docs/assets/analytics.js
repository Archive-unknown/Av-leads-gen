/* Private-preview analytics: no network requests, identity, PII or query strings.
   Counts only the current browser and excludes the private admin/design pages. */
(()=> {
 const KEY='sintech-traffic-v1', SESSION='sintech-traffic-session-v1', DAY=86400000;
 const route=location.pathname.replace(/^\/Av-leads-gen(?=\/|$)/i,'').replace(/\/+$/,'')||'/';
 const allowed=route==='/'||/^\/(find-work|careers|request|services|guides|profile|register|about|privacy)(\/[^/?#]+)?$/.test(route);
 const path=route==='/'?'/':route+'/';
 const own=location.origin;
 const device=()=>innerWidth<600?'Mobile width':innerWidth<1000?'Tablet width':'Desktop width';
 function channel(){try{if(!document.referrer)return 'Direct / unknown';const u=new URL(document.referrer);if(u.origin===own)return 'Internal';const h=u.hostname.toLowerCase();if(/(^|\.)(google\.|bing\.|duckduckgo\.|search\.yahoo\.)/.test(h))return 'Search';if(/(^|\.)(facebook\.com|instagram\.com|linkedin\.com|tiktok\.com|x\.com|twitter\.com|reddit\.com)$/.test(h))return 'Social';return 'External referral'}catch{return 'Direct / unknown'}}
 function read(){try{const d=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(d)?d.filter(e=>e&&typeof e.t==='number'&&e.t>=Date.now()-90*DAY):[]}catch{return []}}
 function session(){let s;try{s=JSON.parse(sessionStorage.getItem(SESSION)||'null')}catch{};const now=Date.now();if(!s||!s.id||now-s.at>30*60000){s={id:globalThis.crypto?.randomUUID?.()||String(now+Math.random()),source:channel(),device:device()}}s.at=now;try{sessionStorage.setItem(SESSION,JSON.stringify(s))}catch{};return s}
 function record(type){if(!allowed)return;try{const s=session(),events=read();events.push({t:Date.now(),type,path,sid:s.id,source:s.source,device:s.device});localStorage.setItem(KEY,JSON.stringify(events.slice(-12000)))}catch{}}
 function report(days){
  const now=new Date(),start=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(days-1)).getTime();
  const events=read().filter(e=>e.t>=start),views=events.filter(e=>e.type==='view'),sessions=new Map();
  views.forEach(e=>{if(!sessions.has(e.sid))sessions.set(e.sid,e)});
  const count=(arr,key)=>Object.entries(arr.reduce((o,e)=>{const k=e[key]||'Unknown';o[k]=(o[k]||0)+1;return o},Object.create(null))).sort((a,b)=>b[1]-a[1]);
  const bucketSize=days===90?7:1,buckets=[];
  for(let offset=0;offset<days;offset+=bucketSize){
   const a=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(days-1)+offset),b=new Date(a.getFullYear(),a.getMonth(),a.getDate()+bucketSize);
   const v=views.filter(e=>e.t>=a.getTime()&&e.t<b.getTime());buckets.push({label:a.toLocaleDateString('en-GB',{day:'numeric',month:'short'}),views:v.length,conversions:events.filter(e=>e.type!=='view'&&e.t>=a.getTime()&&e.t<b.getTime()).length})
  }
  const conversions=events.filter(e=>e.type!=='view'),matched=new Set(conversions.filter(e=>sessions.has(e.sid)).map(e=>e.sid));
  return {views:views.length,sessions:sessions.size,viewsPerSession:sessions.size?views.length/sessions.size:0,convertedSessions:matched.size,rate:sessions.size?matched.size/sessions.size*100:0,conversions:conversions.length,buckets,pages:count(views,'path'),sources:count([...sessions.values()],'source'),devices:count([...sessions.values()],'device'),actions:count(conversions,'type')};
 }
 window.sintechAnalytics={report,record,clear(){try{localStorage.removeItem(KEY);sessionStorage.removeItem(SESSION)}catch{}}};
 if(allowed){record('view');addEventListener('pageshow',e=>{if(e.persisted)record('view')})}
})();
