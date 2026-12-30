const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const key='sintech-demo-v1';
const seed={candidates:[{id:'sample1',name:'Alex Morgan (demo)',email:'alex@example.test',location:'London',path:'Experienced AV engineer',work:'Freelance',skills:'Installation, rack build, networking',availability:'Available now',status:'New',source:'/find-work/',notes:'',shortlisted:false},{id:'sample2',name:'Sam Patel (demo)',email:'sam@example.test',location:'Reading',path:'IT or trade experience',work:'Trainee or informal training',skills:'Data cabling, IT support',availability:'Within 2 weeks',status:'Reviewed',source:'/careers/',notes:'',shortlisted:true}],leads:[{id:'sample3',name:'Jordan Taylor (demo)',company:'Example Integrator',email:'jordan@example.test',location:'Birmingham',service:'AV installation team',details:'Two installers for a meeting room project.',status:'New enquiry',source:'/services/av-installation/' }],profile:null,messages:[]};
function get(){let db;try{db=JSON.parse(localStorage.getItem(key))||structuredClone(seed)}catch(e){db=structuredClone(seed)}return {...db,subscribers:db.subscribers||[],alerts:db.alerts||[],messages:db.messages||[],settings:{alertEmail:'',candidateAlerts:true,companyAlerts:true,newsletterDay:'Friday',newsletterTime:'09:00',...db.settings},newsletter:{subject:'Sintech AV weekly',opportunities:'',market:'',products:'',...db.newsletter}}}
function put(v){localStorage.setItem(key,JSON.stringify(v))}
// A local demo session is not an authenticated account.
const demoSessionKey='sintech-demo-profile-session';
function demoActive(db=get()){try{return db.candidates.find(c=>c.id===sessionStorage.getItem(demoSessionKey)&&c.account_complete)}catch{return undefined}}
function setDemoSession(id){try{if(id)sessionStorage.setItem(demoSessionKey,id);else sessionStorage.removeItem(demoSessionKey)}catch{}}
function esc(v){return String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))}
const uid=()=>globalThis.crypto?.randomUUID?.()||String(Date.now()+Math.random());
const themeToggle=$('#theme-toggle');
function applyTheme(mode){const dark=mode==='dark';document.documentElement.dataset.theme=dark?'dark':'light';const label=dark?'Switch to light theme':'Switch to dark theme';themeToggle?.setAttribute('aria-label',label);themeToggle?.setAttribute('title',label);document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#111713':'#080a09')}
applyTheme(document.documentElement.dataset.theme==='dark'?'dark':'light');
themeToggle?.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';applyTheme(next);try{localStorage.setItem('sintech-theme',next)}catch(e){}});
const menu=$('.menu');menu?.addEventListener('click',()=>{let open=$('.navlinks').classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
let source=sessionStorage.getItem('sintech-source');if(!source){source=location.pathname.replace(/^\/Av-leads-gen(?=\/|$)/i,'')||'/';sessionStorage.setItem('sintech-source',source)}
// Subscriptions in the private preview are local, opt-in and never sent.
const newsletterForm=$('#newsletter-form');if(newsletterForm){newsletterForm.addEventListener('submit',e=>{e.preventDefault();const email=new FormData(newsletterForm).get('email').trim().toLowerCase(),out=$('#newsletter-result');if(!newsletterForm.reportValidity())return;try{const db=get();if(db.subscribers.some(x=>x.email===email&&x.status==='Subscribed')){out.textContent='This email is already subscribed in the preview.'}else{const existing=db.subscribers.find(x=>x.email===email);if(existing){existing.status='Subscribed';existing.created=new Date().toISOString()}else db.subscribers.unshift({id:uid(),email,status:'Subscribed',created:new Date().toISOString(),source:'Homepage'});put(db);window.sintechAnalytics?.record('Newsletter signup');out.textContent='Subscription saved in this preview. No email has been sent.';newsletterForm.reset()}}catch{out.textContent='Could not save your subscription. Please try again.'}out.hidden=false})}
function leadAlert(db,row,kind){const enabled=kind==='candidate'?db.settings.candidateAlerts:db.settings.companyAlerts;db.alerts.unshift({id:uid(),record:row.id,kind,name:row.company||row.name,location:row.location,created:row.created,subject:kind==='candidate'?'New candidate registration':'New business enquiry',status:enabled?'Email not connected':'Alert disabled',read:false})}
const dashboard=$('#dashboard');
if(dashboard){
 let tab='Overview',query='',filter='All',type='All',experience='All',sort='recent',range=30;
 const modal=$('#detail-modal'),body=$('#detail-body'),table=$('#table'),filters=$('#dash-filters'),expFilter=$('#experience-filter'),typeFilter=$('#type-filter');
 let lastFocus=null,visibleRows=[];
 const states={candidate:['New','Reviewed','Contacted','Shortlisted','Training candidate','Archived'],lead:['New enquiry','Contacted','Qualified','Proposal sent','Won','Lost']};
 const date=x=>x?new Date(x).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'Sample record';
 const kind=()=>tab==='Business enquiries'?'lead':'candidate';
 const records=(db,k)=>k==='lead'?db.leads:db.candidates;
 function changeTab(next){tab=next;query='';filter=type=experience='All';sort='recent';$('#dash-search').value='';$('#sort-filter').value=sort;render();window.scrollTo({top:0,behavior:'auto'})}
 function selectOptions(el,values,value,label){el.innerHTML='<option value="All">'+esc(label)+'</option>'+values.map(v=>'<option>'+esc(v)+'</option>').join('');el.value=values.includes(value)?value:'All'}
 function empty(t){return '<div class="admin-empty">'+esc(t)+'</div>'}
 const subtitles={'Overview':'Your workforce and business at a glance.','Candidates':'Review engineer profiles and manage your talent pipeline.','Business enquiries':'Track requests and follow up on project opportunities.','Shortlist':'Your saved candidates, ready for follow-up.','Analytics':'Understand site visits, popular pages and registrations.','Newsletter':'Manage subscribers and prepare your weekly edition.','Notifications':'New registrations, enquiries and notification preferences.','Settings':'Manage preview data and integration status.'};
 const labels={'/':'Home','/find-work/':'Find work','/request/':'Find engineers','/profile/':'My account','/register/':'Register interest','/careers/':'Start a career','/guides/':'Career guides','/services/':'Our services','/about/':'About','/privacy/':'Privacy'};
 const routeLabel=p=>labels[p]||p.split('/').filter(Boolean).pop()?.replaceAll('-',' ')||p;
 const fmt=n=>Number(n||0).toLocaleString('en-GB');
 const initials=s=>String(s||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();
 function avatar(r,k){const title=k==='lead'?r.company:r.name;return '<span class="ops-avatar '+(k==='lead'?'ops-company':'')+'">'+(k==='candidate'&&typeof r.profile_photo==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r.profile_photo)?'<img alt="" src="'+esc(r.profile_photo)+'">':esc(initials(title)))+'</span>'}
 function statusClass(s){return ['New','New enquiry'].includes(s)?'new':['Won','Shortlisted','Qualified'].includes(s)?'positive':['Lost','Archived'].includes(s)?'closed':'progress'}
 function rowHTML(r,k){
  const title=k==='lead'?r.company:r.name,summary=k==='lead'?[r.name,r.service]:[r.target_role||r.path,r.work],secondary=[r.location,r.created?date(r.created):'Sample'].filter(Boolean).join(' · ');
  return '<article class="admin-row ops-record">'+avatar(r,k)+'<div class="admin-row-main"><strong>'+esc(title)+'</strong><p>'+esc(summary.filter(Boolean).join(' · '))+'</p><p class="ops-record-meta">'+esc(secondary)+'</p></div><div class="admin-row-side"><span class="ops-status '+statusClass(r.status)+'">'+esc(r.status||'New')+'</span>'+(k==='candidate'?'<button type="button" class="ops-star '+(r.shortlisted?'starred':'')+'" data-star="'+esc(r.id)+'" aria-label="'+(r.shortlisted?'Remove from shortlist':'Add to shortlist')+'" aria-pressed="'+Boolean(r.shortlisted)+'">☆</button>':'')+'<button type="button" class="ops-open" data-open="'+esc(r.id)+'" data-kind="'+k+'" aria-label="View '+esc(title)+'">View</button></div></article>'
 }
 function rowsHTML(list){return list.length?'<div class="admin-list">'+list.join('')+'</div>':empty('No matching records.')}
 function bindRows(){
  $$('[data-open]',table).forEach(b=>b.onclick=()=>open(b.dataset.open,b.dataset.kind));
  $$('[data-star]',table).forEach(b=>b.onclick=()=>{const d=get(),r=d.candidates.find(x=>x.id===b.dataset.star);if(!r)return;r.shortlisted=!r.shortlisted;put(d);render()})
 }
 function bindActions(){$$('[data-go]').forEach(x=>x.onclick=()=>{changeTab(x.dataset.go);if(x.dataset.filter){filter=x.dataset.filter;render()}if(x.dataset.type){type=x.dataset.type;render()}})}
 function miniMetric(label,value,sub,target,extra=''){return '<button type="button" class="admin-stat ops-metric" data-go="'+esc(target)+'" '+extra+'><span>'+esc(label)+'</span><strong>'+fmt(value)+'</strong><small>'+esc(sub)+'</small></button>'}
 function panel(title,content,action=''){return '<section class="ops-panel"><div class="ops-panel-head"><h2>'+esc(title)+'</h2>'+action+'</div>'+content+'</section>'}
 function chart(r,days){
  const max=Math.max(1,...r.buckets.map(b=>b.views));
  return '<div class="ops-chart-meta"><div><strong>'+fmt(r.views)+'</strong><span>page views</span></div><span>Last '+days+' days</span></div><div class="ops-chart" role="img" aria-label="'+esc(r.buckets.map(b=>b.label+': '+b.views+' page views').join(', '))+'"><div class="ops-chart-y"><span>'+fmt(max)+'</span><span>0</span></div><div class="ops-plot"><div class="ops-bars">'+r.buckets.map(b=>'<div class="ops-bar-slot" title="'+esc(b.label)+': '+b.views+' views"><div class="ops-bar '+(b.views?'':'zero')+'" style="height:'+Math.max(1,b.views/max*100)+'%"></div></div>').join('')+'</div><div class="ops-axis"><span>'+esc(r.buckets[0]?.label||'')+'</span><span>'+esc(r.buckets[Math.floor((r.buckets.length-1)/2)]?.label||'')+'</span><span>'+esc(r.buckets.at(-1)?.label||'')+'</span></div></div></div>'+(r.views?'':'<p class="ops-chart-empty">No traffic recorded in this period yet.</p>')
 }
 function breakdown(items,labelFor,total){
  if(!items.length)return empty('No activity recorded yet.');
  return '<div class="ops-breakdown">'+items.slice(0,7).map(([label,n])=>'<div class="ops-breakdown-row"><div><span title="'+esc(label)+'">'+esc(labelFor(label))+'</span><strong>'+fmt(n)+'</strong></div><div class="ops-track"><span style="width:'+Math.min(100,total?n/total*100:0)+'%"></span></div></div>').join('')+'</div>'
 }
 function overview(db,newPeople,newEnquiries,subscribers){
  const a=window.sintechAnalytics.report(7);
  $('#stats').innerHTML=miniMetric('Candidates',db.candidates.length,newPeople+' awaiting review','Candidates')+miniMetric('Business leads',db.leads.length,newEnquiries+' new enquiries','Business enquiries')+miniMetric('Shortlisted',db.candidates.filter(x=>x.shortlisted).length,'Saved candidates','Shortlist')+miniMetric('Site sessions',a.sessions,'Last 7 days · local','Analytics');
  const recent=[...db.candidates.map(r=>({r,k:'candidate'})),...db.leads.map(r=>({r,k:'lead'}))].sort((a,b)=>(b.r.created||'').localeCompare(a.r.created||'')).slice(0,5);
  const unread=db.alerts.filter(x=>!x.read).length;
  const task=(label,count,target,status='')=>'<button class="ops-task" data-go="'+esc(target)+'" '+(status?'data-filter="'+esc(status)+'"':'')+'><span>'+esc(label)+'</span><strong>'+fmt(count)+'</strong></button>';
  const tasks=task('Candidates to review',newPeople,'Candidates','New')+task('New business enquiries',newEnquiries,'Business enquiries','New enquiry')+task('Unread notifications',unread,'Notifications');
  const pipe=states.candidate.map(s=>[s,db.candidates.filter(x=>x.status===s).length]).filter(([,n])=>n);
  table.innerHTML='<div class="ops-overview-grid">'+panel('Action centre','<div class="ops-tasks">'+tasks+'</div>')+panel('Traffic snapshot',chart(a,7),'<button class="ops-text-btn" data-go="Analytics">Full analytics</button>')+panel('Recent activity',rowsHTML(recent.map(({r,k})=>rowHTML(r,k))),'<button class="ops-text-btn" data-go="Candidates">Candidates</button>')+panel('Talent pipeline',breakdown(pipe,x=>x,db.candidates.length)+'<div class="ops-news-summary"><span>Training interests <strong>'+db.candidates.filter(x=>x.work==='Trainee or informal training').length+'</strong></span><span>Newsletter subscribers <strong>'+subscribers+'</strong></span><button class="ops-text-btn" data-go="Newsletter">Manage newsletter</button></div>')+'</div>';
  bindActions();bindRows()
 }
 function renderAnalytics(){
  const a=window.sintechAnalytics.report(range);
  const metric=(l,v,s)=>'<div class="ops-metric ops-analytics-metric"><span>'+esc(l)+'</span><strong>'+esc(v)+'</strong><small>'+esc(s)+'</small></div>';
  const selector='<div class="ops-range" role="group" aria-label="Traffic date range">'+[7,30,90].map(d=>'<button type="button" data-range="'+d+'" aria-pressed="'+(range===d)+'">'+d+'D</button>').join('')+'</div>';
  table.innerHTML='<div class="ops-analytics-toolbar"><div><strong>Traffic performance</strong><small>Measured from this browser only, not site-wide</small></div>'+selector+'</div><div class="ops-analytics-metrics">'+metric('Page views',fmt(a.views),'Total page loads')+metric('Sessions',fmt(a.sessions),'30-minute inactivity window')+metric('Views per session',a.viewsPerSession.toFixed(1),'Average pages visited')+metric('Conversion rate',a.rate.toFixed(1)+'%',fmt(a.convertedSessions)+' converting sessions')+'</div>'+panel('Page views over time',chart(a,range))+'<div class="ops-analytics-grid">'+panel('Most visited pages',breakdown(a.pages,routeLabel,a.views))+panel('Traffic sources',breakdown(a.sources,x=>x,a.sessions))+panel('Screen sizes',breakdown(a.devices,x=>x,a.sessions))+panel('Completed actions',breakdown(a.actions,x=>x,a.conversions)+'<p class="ops-mini-note">Includes work registrations, completed accounts, business enquiries and newsletter signups. Multiple actions may occur in one session.</p>')+'</div><p class="ops-mini-note">Admin visits and design previews are excluded. Data begins when this update is opened; previous traffic is not available. Shared analytics require a backend integration.</p>';
  $$('[data-range]',table).forEach(b=>b.onclick=()=>{range=Number(b.dataset.range);renderAnalytics()})
 }
 function renderSettings(){
  const cards=[['Candidate & enquiry storage','Browser only','Shared database not connected'],['Account authentication','Preview only','Secure login and verification not connected'],['Email delivery','Not connected','Notification and newsletter drafts are saved locally'],['Traffic tracking','Local measurement','Tracks page views and sessions from this browser only']];
  table.innerHTML=panel('Connections','<div class="ops-integrations">'+cards.map(([name,state,desc])=>'<div><div><strong>'+esc(name)+'</strong><p>'+esc(desc)+'</p></div><span class="ops-status progress">'+esc(state)+'</span></div>').join('')+'</div>')+panel('Demo data','<p class="admin-help">Resetting demo data removes records and settings stored on this browser. Traffic data is managed separately.</p><div class="ops-settings-actions"><button type="button" class="btn outline small" id="reset-demo">Reset demo records</button><button type="button" class="btn outline small" id="clear-traffic">Clear local traffic</button></div>');
   $('#clear-traffic').onclick=()=>{if(confirm('Clear traffic history stored on this browser?')){window.sintechAnalytics.clear();render()}}
 }
 function render(){
  const db=get(),newPeople=db.candidates.filter(x=>x.status==='New').length,newEnquiries=db.leads.filter(x=>x.status==='New enquiry').length,subscriberCount=db.subscribers.filter(x=>x.status==='Subscribed').length;
  $('#ops-date').textContent=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  $('#dash-heading').textContent=tab;$('#ops-subtitle').textContent=subtitles[tab];
  $$('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false')});
  const counts={'Candidates':newPeople,'Business enquiries':newEnquiries,'Shortlist':db.candidates.filter(x=>x.shortlisted).length,'Notifications':db.alerts.filter(x=>!x.read).length};
  $$('[data-count]').forEach(b=>{const n=counts[b.dataset.count]||0;b.hidden=!n;b.textContent=n});
  const isRecords=['Candidates','Business enquiries','Shortlist'].includes(tab);
  filters.hidden=!isRecords;$('#ops-tools').hidden=!isRecords;$('#export-leads').hidden=!isRecords;$('#stats').hidden=tab!=='Overview';
  if(tab==='Overview'){overview(db,newPeople,newEnquiries,subscriberCount);return}
  if(tab==='Analytics'){renderAnalytics();return}
  if(tab==='Settings'){renderSettings();return}
  if(tab==='Notifications'){renderAlerts(db);return}
  if(tab==='Newsletter'){renderNewsletter(db);return}
  const k=kind(),rows=records(db,k);
  selectOptions($('#status-filter'),states[k],filter,'All statuses');
  selectOptions(typeFilter,[...new Set(rows.map(r=>k==='lead'?r.service:r.work).filter(Boolean))].sort(),type,k==='lead'?'All services':'All work types');
  expFilter.hidden=k==='lead';
  selectOptions(expFilter,k==='candidate'?[...new Set(rows.map(r=>r.path).filter(Boolean))].sort():[],experience,'All experience');
  visibleRows=rows.filter(r=>(tab!=='Shortlist'||r.shortlisted)&&Object.entries(r).filter(([k])=>k!=='profile_photo').map(([,v])=>v).join(' ').toLowerCase().includes(query.toLowerCase())&&(filter==='All'||r.status===filter)&&(type==='All'||(k==='lead'?r.service:r.work)===type)&&(k==='lead'||experience==='All'||r.path===experience));
  visibleRows.sort((a,b)=>sort==='name'?String(k==='lead'?a.company:a.name).localeCompare(String(k==='lead'?b.company:b.name)):sort==='oldest'?(a.created||'').localeCompare(b.created||''):(b.created||'').localeCompare(a.created||''));
  $('#ops-result-count').textContent=visibleRows.length+' '+(visibleRows.length===1?'record':'records');
  table.innerHTML=rowsHTML(visibleRows.map(r=>rowHTML(r,k)));bindRows()
 }
 function open(id,k){const r=records(get(),k).find(x=>x.id===id);if(!r)return;lastFocus=document.activeElement;
  const values=k==='lead'?[['Company',r.company],['Service',r.service],['Support',r.engagement],['Number of people',r.headcount],['When needed',r.start_when],['Project details',r.details]]:[['Experience',r.path],['Years of AV experience',r.years_experience],['Qualifications',r.qualifications],['Work type',r.work],['Role',r.target_role],['Skills',r.skills],['Technologies',r.technologies],['Travel',r.travel],['Driving licence',r.driving_licence],['Availability',r.availability],['Bio',r.bio]];
  body.innerHTML='<div class="ops-detail-head">'+avatar(r,k)+'<div><h2>'+esc(k==='lead'?r.company:r.name)+'</h2><p>'+esc(k==='lead'?r.name:r.target_role||r.path||'Candidate')+'</p></div><button type="button" class="ops-detail-close" id="close-detail-top" aria-label="Close details">×</button></div><p>'+esc(r.email)+'<br>'+esc([r.location,r.phone].filter(Boolean).join(' · '))+'</p><p class="admin-date">'+esc(date(r.created))+' · '+esc(r.source||'')+'</p><div class="admin-settings" style="margin-top:16px"><div>'+values.filter(([,v])=>v).map(([l,v])=>'<p><strong>'+esc(l)+':</strong> '+esc(v)+'</p>').join('')+'</div><div class="field"><label for="record-status">Status</label><select id="record-status">'+states[k].map(s=>'<option '+(s===r.status?'selected':'')+'>'+s+'</option>').join('')+'</select></div><div class="field"><label for="record-notes">Private notes</label><textarea id="record-notes">'+esc(r.notes)+'</textarea></div>'+(k==='candidate'?'<label><input id="record-shortlist" type="checkbox" '+(r.shortlisted?'checked':'')+'> Add to shortlist</label>':'')+'<div class="field"><label for="draft-msg">Follow-up email draft</label><textarea id="draft-msg" placeholder="Write an email draft. It will not be sent.">'+esc(r.draft||'')+'</textarea></div><div class="actions"><button type="button" id="save-record" class="btn green">Save changes</button><button type="button" id="close-record" class="btn outline">Close</button></div></div>';
  modal.hidden=false;$('#record-status').focus();$('#close-record').onclick=close;$('#close-detail-top').onclick=close;
  $('#save-record').onclick=()=>{const db=get(),x=records(db,k).find(y=>y.id===id);if(!x)return;x.status=$('#record-status').value;x.notes=$('#record-notes').value;x.draft=$('#draft-msg').value.trim();if(k==='candidate')x.shortlisted=$('#record-shortlist').checked;put(db);close();render()}
 }
 function close(){modal.hidden=true;lastFocus?.focus()}
 function renderAlerts(db){
  table.innerHTML='<form id="alert-settings" class="admin-settings"><p class="admin-help">Choose which new leads should trigger an email once your email service has been connected.</p><div class="field"><label for="alert-email">Notification email</label><input name="alertEmail" id="alert-email" type="email" placeholder="you@example.test" value="'+esc(db.settings.alertEmail)+'"></div><label><input type="checkbox" name="candidateAlerts" '+(db.settings.candidateAlerts?'checked':'')+'> New candidate registration</label><label><input type="checkbox" name="companyAlerts" '+(db.settings.companyAlerts?'checked':'')+'> New company enquiry</label><div><button class="btn green small" type="submit">Save settings</button></div><p id="alert-saved" role="status" hidden></p></form><h3 class="admin-subhead">Recent alerts</h3>'+(db.alerts.length?'<div class="admin-list">'+db.alerts.map(x=>'<article class="admin-row"><div class="admin-row-main"><strong>'+esc(x.subject)+'</strong><p>'+esc(x.name)+' · '+esc(x.location)+'</p><p>'+esc(date(x.created))+' · '+esc(x.status)+(x.read?' · Read':' · Unread')+'</p></div><div class="admin-row-side"><button type="button" class="btn outline small" data-alert="'+esc(x.id)+'">Mark '+(x.read?'unread':'read')+'</button><button type="button" class="btn black small" data-open="'+esc(x.record)+'" data-kind="'+esc(x.kind)+'">View</button></div></article>').join('')+'</div>':empty('No alerts yet. New candidate registrations and company enquiries will appear here.'));
  $('#alert-settings').onsubmit=e=>{e.preventDefault();const d=get(),f=e.target;d.settings.alertEmail=f.elements.alertEmail.value.trim();d.settings.candidateAlerts=f.elements.candidateAlerts.checked;d.settings.companyAlerts=f.elements.companyAlerts.checked;put(d);$('#alert-saved').textContent='Settings saved locally. Email delivery is not connected.';$('#alert-saved').hidden=false};
  $$('[data-alert]',table).forEach(b=>b.onclick=()=>{const d=get(),alert=d.alerts.find(x=>x.id===b.dataset.alert);alert.read=!alert.read;put(d);render()});bindRows()
 }
 function renderNewsletter(db){
  const n=db.newsletter,options=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  table.innerHTML='<div class="admin-two"><div><h3 class="admin-subhead" style="margin-top:0">Weekly edition</h3><form id="edition-form" class="admin-settings"><div class="field"><label for="edition-subject">Email subject</label><input id="edition-subject" name="subject" required value="'+esc(n.subject)+'"></div>'+[['opportunities','Work opportunities'],['market','Industry and market updates'],['products','New products and technology']].map(([k,l])=>'<div class="field"><label for="edition-'+k+'">'+l+'</label><textarea id="edition-'+k+'" name="'+k+'" placeholder="Add your update">'+esc(n[k])+'</textarea></div>').join('')+'<div class="field"><label for="newsletter-day">Preferred send day</label><select id="newsletter-day" name="day">'+options.map(x=>'<option '+(db.settings.newsletterDay===x?'selected':'')+'>'+x+'</option>').join('')+'</select></div><div class="field"><label for="newsletter-time">UK time</label><input id="newsletter-time" name="time" type="time" required value="'+esc(db.settings.newsletterTime)+'"></div><p class="admin-help">Save the edition for review. Weekly sending is inactive until email delivery is connected.</p><div class="actions"><button type="submit" class="btn green small">Save draft</button><button type="button" class="btn outline small" id="preview-edition">Preview</button></div><p id="edition-saved" role="status" hidden></p></form><div id="edition-preview" class="admin-draft-preview" hidden></div></div><div><h3 class="admin-subhead" style="margin-top:0">Subscribers</h3>'+rowsHTML(db.subscribers.map(x=>'<article class="admin-row"><div class="admin-row-main"><strong>'+esc(x.email)+'</strong><p>'+esc(x.status)+' · '+esc(date(x.created))+'</p></div>'+(x.status==='Subscribed'?'<button type="button" class="btn outline small" data-sub="'+esc(x.id)+'">Unsubscribe</button>':'')+'</article>'))+'</div></div>';
  const f=$('#edition-form');const read=()=>Object.fromEntries(new FormData(f));
  f.onsubmit=e=>{e.preventDefault();const d=get(),v=read();d.newsletter={subject:v.subject,opportunities:v.opportunities,market:v.market,products:v.products};d.settings.newsletterDay=v.day;d.settings.newsletterTime=v.time;put(d);$('#edition-saved').textContent='Draft and preferred schedule saved. Nothing has been sent.';$('#edition-saved').hidden=false};
  $('#preview-edition').onclick=()=>{const v=read(),box=$('#edition-preview');box.textContent=[v.subject,'Work opportunities',v.opportunities||'No update','Industry and market updates',v.market||'No update','New products and technology',v.products||'No update','You can unsubscribe at any time.'].join('\n\n');box.hidden=false};
  $$('[data-sub]',table).forEach(b=>b.onclick=()=>{const d=get(),x=d.subscribers.find(y=>y.id===b.dataset.sub);if(x.status==='Subscribed'){x.status='Unsubscribed';put(d);render()}else{alert('A subscriber must opt in again using the homepage form.')}})
 }
 $$('[data-tab]').forEach(b=>b.onclick=()=>changeTab(b.dataset.tab));
 $('#dash-search').oninput=e=>{query=e.target.value;render()};
 $('#status-filter').onchange=e=>{filter=e.target.value;render()};
 typeFilter.onchange=e=>{type=e.target.value;render()};
 expFilter.onchange=e=>{experience=e.target.value;render()};$('#sort-filter').onchange=e=>{sort=e.target.value;render()};
 $('#export-leads').onclick=()=>{const cols=kind()==='lead'?['name','company','email','phone','location','service','engagement','headcount','start_when','details','status','created','notes']:['name','email','phone','location','path','years_experience','qualifications','work','target_role','skills','technologies','travel','driving_licence','availability','bio','status','created','notes'];const csv=v=>{let s=String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};const blob=new Blob([[cols.join(','),...visibleRows.map(r=>cols.map(c=>csv(r[c])).join(','))].join('\r\n')],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='sintech-'+(kind()==='lead'?'business-leads':'candidates')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 modal.onclick=e=>{if(e.target===modal)close()};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)close()});render()
}
// Homepage search and route selection.
const navPanel=$('#main-nav');
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navPanel?.classList.contains('open')){navPanel.classList.remove('open');menu?.setAttribute('aria-expanded','false');menu?.focus()}});
document.addEventListener('click',e=>{if(navPanel?.classList.contains('open')&&!navPanel.contains(e.target)&&!menu?.contains(e.target)){navPanel.classList.remove('open');menu?.setAttribute('aria-expanded','false')}});
const searchForm=$('#home-search-form');
if(searchForm){
 const role=$('#hero-role'),roleLabel=$('#hero-role-label');
 const workOptions=[['','All AV roles'],['AV installation','AV installation'],['AV commissioning','AV commissioning'],['AV programming','AV programming'],['AV support','AV support'],['Trainee or informal training','Trainee / new to AV'],['Other technical work','Other technical work']];
 const serviceOptions=[['','All engineering services'],['AV installation engineers','AV installation engineers'],['AV commissioning engineers','AV commissioning engineers'],['AV installation team','AV installation team'],['AV subcontracting','AV subcontracting'],['Rack build and cabling','Rack build and cabling'],['Freelance AV engineers','Freelance AV engineers'],['AV technicians and support','AV technicians and support'],['Permanent staff','Permanent staff'],['Other project support','Other project support']];
 function setMode(mode){
  $$('[data-search-mode]').forEach(t=>{const selected=t.dataset.searchMode===mode;t.classList.toggle('active',selected);t.setAttribute('aria-pressed',String(selected))});
  const hire=mode==='engineers';searchForm.action=hire?'/request/':'/find-work/';role.name=hire?'service':'role';roleLabel.textContent=hire?'Service':'Role';role.innerHTML=(hire?serviceOptions:workOptions).map(([v,l])=>'<option value="'+esc(v)+'">'+esc(l)+'</option>').join('');
 }
 $$('[data-search-mode]').forEach(t=>t.onclick=()=>setMode(t.dataset.searchMode));
}
const params=new URLSearchParams(location.search);
// Shared four-step candidate and employer enquiries.
const intake=$('#work-wizard')||$('#lead-wizard');
if(intake){
 const isLead=intake.id==='lead-wizard';
 const answers=isLead?{service:'',engagement:''}:{work:'',path:'',target_role:''};
 const panels=$$('[data-intake-panel]',intake);
 const progress=$('#intake-progress'),progressLabel=$('#intake-progress-label'),progressSegments=$$('.intake-progress-track span',intake);
 const context=$('#intake-search-context'),roleFromSearch=(params.get('role')||'').slice(0,100),placeFromSearch=(params.get('location')||'').slice(0,80),workFromSearch=params.get('work')||'';
 const mappedWork={'Freelance':'Freelance and contract','Contract':'Freelance and contract','Permanent':'Permanent','Trainee':'Trainee or informal training','Trainee or informal training':'Trainee or informal training'};
 const serviceFromSearch=params.get('service')||'';
 const serviceMap={'av-installation':'AV installation engineers','av-commissioning':'AV commissioning engineers','av-subcontractors':'AV subcontracting','freelance-av-engineers':'Freelance AV engineers','av-rack-build':'Rack build and cabling','london-av-engineers':'Other project support'};
 let selectedService='';
 if(isLead){
  selectedService=serviceMap[serviceFromSearch]||serviceFromSearch;
  if($$('[data-choice]',intake).some(b=>b.dataset.choice===selectedService))answers.service=selectedService;
 }else{
  if(mappedWork[workFromSearch])answers.work=mappedWork[workFromSearch];
  if(roleFromSearch==='Trainee or informal training')answers.work='Trainee or informal training';
  else if(['AV installation','AV commissioning','AV programming','AV support','Other technical work'].includes(roleFromSearch))answers.target_role=roleFromSearch;
 }
 if(!isLead){
  const db=get(),active=demoActive(db);
  if(active)for(const k of ['name','email','location','phone'])intake.elements.namedItem(k).value=active[k]||'';
 }
 if(placeFromSearch)intake.elements.namedItem('location').value=placeFromSearch;
 const searchContext=[isLead?answers.service:roleFromSearch&&roleFromSearch!=='All AV roles'?roleFromSearch:'',placeFromSearch].filter(Boolean);
 if(searchContext.length){context.textContent=searchContext.join(' · ');context.hidden=false}
 let current=0,saved=false;
 function show(step){
  current=step;
  panels.forEach(panel=>{panel.hidden=Number(panel.dataset.intakePanel)!==step});
  progress.hidden=step===0||step===5;
  context.hidden=!searchContext.length||step!==0;
  if(step>=1&&step<=4){
   progressLabel.textContent='Step '+step+' of 4';
   progressSegments.forEach((s,i)=>s.classList.toggle('complete',i<step));
   const active=panels.find(p=>Number(p.dataset.intakePanel)===step);
   if(active.dataset.answer)$$('[data-choice]',active).forEach(b=>b.classList.toggle('selected',answers[active.dataset.answer]===b.dataset.choice));
   active.querySelector('h2')?.focus({preventScroll:true});
  }
  if(step===5)panels[5].querySelector('h2')?.focus({preventScroll:true});
  // Start each step at the top, rather than leaving a mobile user mid-page.
  if(step!==0||window.scrollY>100)window.scrollTo({top:0,behavior:'auto'});
 }
 $('#intake-start').addEventListener('click',()=>show(1));
 $$('[data-choice]',intake).forEach(choice=>choice.addEventListener('click',()=>{
  const panel=choice.closest('[data-intake-panel]');
  const step=Number(panel.dataset.intakePanel);
  if(current!==step||saved)return;
  answers[panel.dataset.answer]=choice.dataset.choice;
  show(step+1);
 }));
 $$('[data-intake-next]',intake).forEach(next=>next.addEventListener('click',()=>{
  const panel=next.closest('[data-intake-panel]');
  const fields=$$('input,select,textarea',panel);
  for(const field of fields){if(field.required&&typeof field.value==='string'&&!field.value.trim()){field.reportValidity();field.focus();return}if(!field.reportValidity())return}
  show(current+1);
 }));
 $$('[data-intake-back]',intake).forEach(back=>back.addEventListener('click',()=>{if(current>0&&current<=4)show(current-1)}));
 // Prevent submission caused by Enter before the contact step.
 intake.addEventListener('keydown',e=>{if(e.key==='Enter'&&current<4&&e.target.tagName!=='BUTTON')e.preventDefault()});
 intake.addEventListener('submit',e=>{
  e.preventDefault();
  if(current!==4||saved)return;
  const error=$('#intake-error');error.hidden=true;
  const data=Object.fromEntries(new FormData(intake));
  if(!data.name.trim()||!data.location.trim()||(isLead&&!data.company.trim())){error.textContent=isLead?'Please enter your company, name and project location.':'Please enter your name and location.';error.hidden=false;return}
  if(!intake.reportValidity()||Object.values(answers).some(v=>!v))return;
  try{
   const db=get();
   const row={...data,...answers,id:uid(),source,status:isLead?'New enquiry':'New',created:new Date().toISOString(),notes:'',shortlisted:false};
   if(isLead){db.leads.unshift(row);leadAlert(db,row,'lead')}
   else{
    const active=demoActive(db);
    if(active&&active.email.toLowerCase()===data.email.toLowerCase()){
     Object.assign(active,data,{work:answers.work,interest_role:answers.target_role,updated:new Date().toISOString()});
    }else{db.candidates.unshift(row);if(!active)db.profile=row.id;leadAlert(db,row,'candidate')}
   }
   put(db);
   window.sintechAnalytics?.record(isLead?'Business enquiry':'Work registration');saved=true;show(5);
  }catch(err){
   error.textContent='Your details could not be saved in this browser. Please try again.';error.hidden=false;
  }
 });
}

// My Account: guided candidate profile, saved only in the private demo.
const account=$('#account-wizard');
if(account){
 const names=['About you','Location','Experience','Specialisms','Work & photo','Review'];
 const panels=$$('[data-account-step]',account), summary=$('#account-summary'), entry=$('#account-entry'), title=$('#account-title'),error=$('#account-error');
 const fields=['name','email','phone','location','travel','driving_licence','path','years_experience','target_role','qualifications','skills_detail','work','availability','bio'];
 let existing=demoActive(),step=1,photo='',busy=false,editing=false,photoRequest=0;
 const validPhoto=v=>typeof v==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v)&&v.length<500000;
 function setPhoto(value){photo=validPhoto(value)?value:'';const img=$('#account-photo-preview');img.hidden=!photo;if(photo)img.src=photo;else img.removeAttribute('src');$('#account-avatar-icon').hidden=!!photo;$('#account-remove-photo').hidden=!photo}
 function fieldData(){
  const data={};fields.forEach(k=>{data[k]=account.elements.namedItem(k).value.trim()});
  data.specialisms=$$('input[name=specialisms]:checked',account).map(x=>x.value);
  const tech=$$('input[name=technologies]:checked',account).map(x=>x.value);
  data.technologies=tech.join(', ');
  data.skills=[...data.specialisms,data.skills_detail].filter(Boolean).join(', ');
  data.profile_photo=photo;
  return data;
 }
 function hydrate(row){
  fields.forEach(k=>{const el=account.elements.namedItem(k),val=String(row?.[k]||'').replace(/([0-9])–([0-9])/g,'$1 to $2');if(el.tagName==='SELECT'&&!Array.from(el.options).some(o=>o.value===val)){el.selectedIndex=0;return}el.value=val});
  const specs=Array.isArray(row?.specialisms)?row.specialisms:[],tech=(row?.technologies||'').split(', ').filter(Boolean);
  if(!row?.skills_detail&&!specs.length&&row?.skills)account.elements.skills_detail.value=row.skills;
  $$('input[name=specialisms]',account).forEach(el=>el.checked=specs.includes(el.value));
  $$('input[name=technologies]',account).forEach(el=>el.checked=tech.includes(el.value));setPhoto(row?.profile_photo);account.elements.confirm_preview.checked=false;
 }
 function profileDetails(d){
  const sections=[['Contact',[['Full name',d.name],['Email',d.email],['Phone',d.phone]]],['Location',[['Based in',d.location],['Travel',d.travel],['Driving licence',d.driving_licence]]],['Experience',[['Experience level',d.path],['Years in AV',d.years_experience],['Role',d.target_role],['Qualifications',d.qualifications]]],['Specialisms',[['Skills',d.skills],['Technologies',d.technologies]]],['Work preferences',[['Work type',d.work],['Availability',d.availability],['Bio',d.bio]]]];
  return sections.map(([heading,items])=>'<section class="account-review-section"><h3>'+esc(heading)+'</h3><dl>'+items.filter(([,v])=>v).map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl></section>').join('');
 }
 function avatarHTML(d){return validPhoto(d.profile_photo)?'<img alt="Profile photo" src="'+esc(d.profile_photo)+'">':'<span aria-hidden="true">'+esc((d.name||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase())+'</span>'}
 function renderSummary(row,notice=''){
  entry.hidden=true;account.hidden=true;summary.hidden=false;$('#account-summary-content').innerHTML='<div class="account-profile-head"><div class="account-avatar">'+avatarHTML(row)+'</div><div><h1>My account</h1><h2>'+esc(row.name)+'</h2><p>'+esc(row.target_role||row.path||'AV profile')+'</p><p>'+esc(row.location||'')+'</p></div></div>'+(notice?'<p role="status" class="account-saved">'+esc(notice)+'</p>':'')+'<p class="account-preview-note">Private demo profile · stored on this browser only.</p>'+profileDetails(row);
  window.scrollTo({top:0,behavior:'auto'});
 }
 function savedDemo(){const db=get();return db.candidates.find(c=>c.id===db.profile&&c.account_complete)||db.candidates.find(c=>c.account_complete)}
 function showEntry(notice=''){
  account.hidden=true;summary.hidden=true;entry.hidden=false;
  $('#account-demo-login').hidden=!savedDemo();const out=$('#account-entry-status');out.textContent=notice;out.hidden=!notice;window.scrollTo({top:0,behavior:'auto'});
 }
 function startSignup(){
  existing=null;editing=false;account.reset();hydrate(null);title.textContent='Create your account';$('#account-cancel').textContent='Back to login';entry.hidden=true;summary.hidden=true;account.hidden=false;show(1);
 }
 $('#account-signup').onclick=startSignup;
 $('#account-demo-login').onclick=()=>{const row=savedDemo();if(!row){showEntry('No demo profile is saved on this browser. Sign up to create one.');return}existing=row;setDemoSession(row.id);renderSummary(row)};
 $('#account-logout').onclick=()=>{setDemoSession(null);existing=null;editing=false;showEntry('You have logged out of the demo.')};
 $('#account-cancel').onclick=()=>{photoRequest++;busy=false;panels[4].querySelector('[data-account-next]').disabled=false;if(editing&&existing)renderSummary(existing);else showEntry()};
 function show(n){
  step=n;error.hidden=true;
  panels.forEach(p=>p.hidden=Number(p.dataset.accountStep)!==n);
  $('#account-step-label').textContent='Step '+n+' of 6';$('#account-step-name').textContent=names[n-1];
  $$('.account-progress .intake-progress-track span').forEach((el,i)=>el.classList.toggle('complete',i<n));
  if(n===6){const d=fieldData();$('#account-review').innerHTML=(photo?'<div class="account-review-photo"><div class="account-avatar">'+avatarHTML(d)+'</div><span>Profile photo</span></div>':'')+profileDetails(d);$('#account-save').textContent=editing?'Save profile':'Create account'}
  panels[n-1].querySelector('h2').focus({preventScroll:true});window.scrollTo({top:0,behavior:'auto'});
 }
 function validate(n){
  for(const f of $$('input:not([type=file]),select,textarea',panels[n-1])){
   if(f.type==='checkbox'){if(f.required&&!f.checked){f.reportValidity();f.focus();return false}continue}
   if(f.required&&!f.value.trim()){f.setCustomValidity('Please complete this field.');f.reportValidity();f.focus();return false}
   f.setCustomValidity('');if(!f.reportValidity()){f.focus();return false}
  }
  return true;
 }
 account.addEventListener('input',e=>{if(typeof e.target.setCustomValidity==='function')e.target.setCustomValidity('')});
 $$('[data-account-next]',account).forEach(btn=>btn.onclick=()=>{if(!busy&&validate(step))show(step+1)});
 $$('[data-account-back]',account).forEach(btn=>btn.onclick=()=>show(step-1));
 account.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type!=='file'&&step<6){e.preventDefault();if(!busy&&validate(step))show(step+1)}});
 const file=$('#account-photo'),photoError=$('#account-photo-error');
 file.addEventListener('change',async()=>{
  const selected=file.files[0];if(!selected)return;
  const request=++photoRequest;photoError.hidden=true;
  if(!['image/jpeg','image/png','image/webp'].includes(selected.type)||selected.size>10*1024*1024){photoError.textContent='Choose a JPG, PNG or WebP image under 10 MB.';photoError.hidden=false;file.value='';return}
  busy=true;const next=panels[4].querySelector('[data-account-next]');next.disabled=true;
  const url=URL.createObjectURL(selected);
  try{
   const img=new Image();img.src=url;await img.decode();
   const size=Math.min(img.naturalWidth,img.naturalHeight);if(!size)throw new Error('Empty image');
   const canvas=document.createElement('canvas');canvas.width=canvas.height=320;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,320,320);ctx.drawImage(img,(img.naturalWidth-size)/2,(img.naturalHeight-size)/2,size,size,0,0,320,320);
   if(request===photoRequest)setPhoto(canvas.toDataURL('image/jpeg',.8));
  }catch{if(request===photoRequest){photoError.textContent='This image could not be opened. Please choose another one.';photoError.hidden=false}}
  finally{URL.revokeObjectURL(url);if(request===photoRequest){busy=false;next.disabled=false;file.value=''}}
 });
 $('#account-remove-photo').onclick=()=>{photoRequest++;busy=false;panels[4].querySelector('[data-account-next]').disabled=false;setPhoto('');file.value='';photoError.hidden=true};
 $('#account-edit').onclick=()=>{editing=true;title.textContent='Edit your account';$('#account-cancel').textContent='Back to my account';entry.hidden=true;summary.hidden=true;account.hidden=false;hydrate(existing);show(1)};
 account.addEventListener('submit',e=>{
  e.preventDefault();if(step!==6||busy||!validate(6))return;
  for(let n=1;n<6;n++){const missing=$$('input[required],select[required],textarea[required]',panels[n-1]).some(x=>!x.value.trim()||!x.checkValidity());if(missing){show(n);validate(n);return}}
  const data=fieldData();
  try{
   const db=get();const matching=db.candidates.find(r=>!String(r.id).startsWith('sample')&&String(r.email||'').toLowerCase()===data.email.toLowerCase());
   if(!editing&&matching?.account_complete){error.textContent='A demo profile already uses this email on this browser. Return to login or use a different fictional email.';error.hidden=false;return}
   const previous=editing?db.candidates.find(r=>r.id===existing?.id):matching;
   const row={...previous,...data,id:previous?.id||uid(),account_complete:true,status:previous?.status||'New',source:previous?.source||'/profile/',created:previous?.created||new Date().toISOString(),notes:previous?.notes||'',shortlisted:previous?.shortlisted||false,updated:new Date().toISOString()};
   if(previous)Object.assign(previous,row);else{db.candidates.unshift(row);leadAlert(db,row,'candidate')}
   db.profile=row.id;put(db);setDemoSession(row.id);if(!previous?.account_complete)window.sintechAnalytics?.record('Account completed');existing=row;renderSummary(row,editing?'Profile updated.':'Your demo account is ready.');
  }catch{error.textContent='Your profile could not be saved in this browser. Try removing the photo or freeing browser storage.';error.hidden=false}
 });
 if(existing?.account_complete){hydrate(existing);renderSummary(existing)}else{showEntry()}
}
