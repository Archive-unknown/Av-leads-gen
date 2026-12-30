from pathlib import Path
import shutil
from html import escape as E
import json
D=Path('dist'); D.mkdir(exist_ok=True)
for removed in ('companies','research'):
    shutil.rmtree(D/removed,ignore_errors=True)
nav=[('Find work','/find-work/'),('Start a career','/careers/'),('Find engineers','/request/'),('Our services','/services/'),('Career guides','/guides/'),('My account','/profile/')]
pages=[]
def btn(label,url,kind='green'):return f'<a class="btn {kind}" href="{url}">{E(label)}</a>'
def brand():return '<a class="brand" href="/" aria-label="MIB AV home"><img class="brand-wordmark" src="/assets/wordmark.svg" alt="" width="330" height="92" aria-hidden="true"></a>'
def page(path,title,description,body,kind='WebPage'):
    pages.append(path)
    loc=D/path.strip('/')/'index.html' if path!='/' else D/'index.html'
    loc.parent.mkdir(parents=True,exist_ok=True)
    body_class=' class="admin-body"' if path=='/dashboard/' else ''
    links=''.join(f'<a href="{u}" class="{"active" if path.startswith(u) else ""}">{t}</a>' for t,u in nav)
    schema={'@context':'https://schema.org','@type':kind,'name':title,'description':description,'publisher':{'@type':'Organization','name':'MIB AV'}}
    loc.write_text(f'''<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{E(title)} | MIB AV</title><meta name="description" content="{E(description)}"><meta name="robots" content="noindex,nofollow"><meta property="og:title" content="{E(title)} | MIB AV"><meta property="og:description" content="{E(description)}"><meta property="og:type" content="website"><meta name="theme-color" content="#080a09"><link rel="icon" href="/assets/brand.svg"><link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/assets/icon-180.png"><meta name="apple-mobile-web-app-title" content="MIB AV"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><script>try{{document.documentElement.dataset.theme=localStorage.getItem("sintech-theme")==="dark"?"dark":"light"}}catch(e){{}}</script><link rel="stylesheet" href="/assets/style.css"><script type="application/ld+json">{json.dumps(schema)}</script><script defer src="/assets/analytics.js"></script><script defer src="/assets/app.js"></script></head><body{body_class}><a class="skip" href="#main">Skip to content</a><header class="header"><div class="wrap nav">{brand()}<div class="header-controls"><button class="theme-toggle" id="theme-toggle" type="button" aria-label="Switch to dark theme" title="Switch to dark theme"><svg class="theme-moon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 14.3A9 9 0 0 1 9.7 3.2 9 9 0 1 0 20.8 14.3Z"/></svg><svg class="theme-sun" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42"/></svg></button><button class="menu" aria-expanded="false" aria-controls="main-nav" aria-label="Open navigation"><span class="menu-lines" aria-hidden="true"></span>Menu</button></div><nav id="main-nav" class="navlinks" aria-label="Main navigation">{links}</nav></div></header><main id="main">{body}</main><footer class="footer"><div class="wrap footer-compact"><span>© 2026 MIB AV</span><div><a href="/about/">About</a><a href="/privacy/">Privacy</a><a href="/dashboard/">Admin</a></div></div></footer></body></html>''')
def section(content,extra=''):return f'<section class="section {extra}"><div class="wrap">{content}</div></section>'
def hero(title,desc,eyebrow='',actions='',parent=''):
    c=f'<div class="crumb"><a href="/">Home</a> / {parent or E(title)}</div>'
    return f'<section class="pagehero"><div class="wrap">{c}<div class="eyebrow">{E(eyebrow)}</div><h1>{E(title)}</h1><p>{E(desc)}</p><div class="actions">{actions}</div></div></section>'
def card(title,desc,url,label='Read guide',kicker='',icon=''):
    return f'<article class="card">{f"<div class=iconbox aria-hidden=true>{icon}</div>" if icon else ""}{f"<div class=kicker>{E(kicker)}</div>" if kicker else ""}<h3>{E(title)}</h3><p>{E(desc)}</p>{btn(label,url,"outline small")}</article>'
def rowcards(items):return '<div class="grid3">'+''.join(items)+'</div>'
def endcap(title,desc,label,url):return section(f'<div class="endcap"><div><h2>{E(title)}</h2><p>{E(desc)}</p></div>{btn(label,url)}</div>','tight')
def header(title,desc='',link=''):return f'<div class="headrow"><div><h2>{E(title)}</h2>{f"<p>{E(desc)}</p>" if desc else ""}</div>{link}</div>'
def compact_page(title,description,content,action='',url=''):
    return '<div class="simple-page"><div class="wrap simple-wrap"><div class="simple-panel"><h1>'+E(title)+'</h1>'+('<p class="simple-lead">'+E(description)+'</p>' if description else '')+content+(btn(action,url) if action else '')+'</div></div></div>'
def article(title,desc,category,sections,source=None,cta='Register interest',url='/register/'):
    content=''.join(f'<h2>{E(h)}</h2>{t}' for h,t in sections)
    if source:content+='<div class="simple-links">'+''.join(f'<a href="{u}" rel="noopener noreferrer">{E(l)}</a>' for l,u in source)+'</div>'
    return compact_page(title,desc,'<article class="simple-article">'+content+'</article>',cta,url)
services=[
('av-installation','AV installation engineers','Additional hands for commercial audio visual installations.','Installation support can cover mounting displays, assembling equipment racks, cable installation and termination, labelling and tidying within the agreed project scope.','Share site location, dates, number of engineers, site access and equipment details. We will discuss the scope and confirm availability before agreeing work.'),
('av-commissioning','AV commissioning support','Technical support to test and hand over AV systems.','Commissioning is the process of checking that installed systems operate as intended. It can involve verification of signal flow, networks, configuration, audio and video functionality and handover documentation.','Tell us the equipment, platforms, relevant drawings, required testing, dates and whether programming is already complete. Capability and availability will be confirmed for each job.'),
('av-subcontractors','AV subcontracting and project teams','Flexible engineering resources for AV integrators and contractors.','When internal teams are stretched, additional site resources may help deliver scoped work. The project lead retains agreed responsibility for design, scheduling, safety and handover.','Share workload, locations, dates, competency requirements and supervision expectations. We will confirm scope, rates and availability before any commitment.'),
('freelance-av-engineers','Freelance AV engineers','Discuss short-term or project-based engineering requirements.','Freelance support can be useful for peak workloads, site installation, technical troubleshooting and planned commissioning. The right engineer depends on project complexity and required expertise.','Include required dates, relevant certifications, experience, technology and budget when requesting support. We will confirm what can be delivered.'),
('av-rack-build','AV rack building and cabling','Practical support for planned equipment assembly and AV infrastructure.','Rack building involves mounting equipment, organising and labelling cables, following rack drawings and preparing systems for test and installation.','Provide rack elevations, equipment schedule, cable labels, workshop or site details and required dates. Final scope and competence checks are agreed before work.'),
('london-av-engineers','AV engineering support in London','Enquire about AV engineering resources for London projects.','Commercial AV projects in London can involve restricted access, delivery coordination and working within active buildings. Early planning helps ensure engineers have the right information, tools and access.','Tell us the site area, access arrangements, work hours, inductions, parking and required engineering capabilities. Coverage is subject to confirmation.')]
guides=[
('become-an-av-engineer','How to become an AV engineer in the UK','Audio visual careers','AV engineers install, configure, test and support technology used in meeting rooms, education, events and other spaces. A junior installer might start with tools, mounting and cabling, before developing networking, audio and control skills.','Start with an interest in practical technology. Learn safe site working, cable termination, basic signal flow and IP networking. Look for junior roles or supervised trainee opportunities; industry training can help as your experience develops.','No previous AV experience is required to register interest with MIB AV. Training is informal and opportunities depend on suitability and availability.'),
('electrical-apprenticeship-alternatives','Considering an electrical apprenticeship? Explore AV','Career alternatives','An electrical apprenticeship is a formal route combining paid work, training and a qualification. If you like tools, wiring and technical problem solving, commercial audiovisual engineering is another career worth exploring.','Electrical careers centre on electrical systems and regulated competence. AV installation focuses on displays, sound, control, data cabling, conferencing and networked systems. These are distinct disciplines; AV training does not qualify you as an electrician.','Use the official GOV.UK apprenticeship service for formal apprenticeships in England. MIB AV offers informal practical development opportunities rather than accredited electrical apprenticeships.'),
('it-to-av','From IT to audio visual engineering','Transferable skills','Modern AV systems frequently use networked devices, IP addressing, collaboration platforms and software-based configuration. IT support and networking skills can transfer into AV support or commissioning.','Build familiarity with Ethernet, signal flow, audio basics, device configuration and troubleshooting. Site installation also requires practical skills and supervised experience.','Tell us about your existing IT or networking experience. We can discuss whether it aligns with AV opportunities.'),
('av-installer-vs-commissioning','AV installer vs commissioning engineer','Engineering roles','An AV installer typically focuses on physical installation: mounting, pulling and terminating cables, rack building and connecting equipment. A commissioning engineer typically verifies, configures and tests the system against requirements.','There can be overlap, especially in small teams. Commissioning often needs a deeper understanding of networking, signal routing, DSP and control technologies.','Develop installation fundamentals before moving toward the more specialist commissioning and programming paths.'),
('adult-career-change','Starting a technical trade as an adult','Career change','Changing career as an adult does not mean starting from zero. Customer service, fault finding, construction site experience, IT or mechanical skills may transfer to AV. Formal apprenticeship routes are also worth investigating where eligible.','Consider practical site requirements, travel, the learning curve and how you want to work. A realistic picture helps you decide if installation, service or commissioning is a better fit.','Register interest if you want to explore an informal AV training pathway. No CV is required at the first step.'),
('freelance-av-work','Finding freelance AV work in the UK','Freelance work','Freelance AV engineers work on defined assignments for different businesses, typically around project demand. Opportunities may be installation, service, live events or commissioning, depending on skills.','Keep your availability, location, practical skills and qualifications up to date. Confirm the scope, rate, payment terms, insurance and site requirements before accepting an assignment.','Register your interest and indicate whether you prefer freelance, contract or permanent work. Registration is not a guarantee of assignments.'),
('av-companies-in-london','How commercial AV projects work in the UK','Industry guide','AV projects bring together technical design, installation, commissioning and ongoing support. Different engineers contribute at each stage.','Installation teams fit equipment, run cables and build racks. Commissioning engineers test systems and check that they meet the requirements. Support teams help keep systems working.','Explore a role suited to your skills and register your interest in AV work.')]
home="""<section class="search-hero">
  <img class="search-hero-image" src="/assets/hero.webp" alt="" fetchpriority="high">
  <div class="search-hero-shade"></div>
  <div class="wrap home-content">
    <h1>Bringing people and<br class="desktop-break"> projects together.</h1>
    <p>AV careers, recruitment and engineering support across the UK.</p>
    <div class="home-search">
      <div class="search-tabs" aria-label="What are you looking for?">
        <button type="button" class="search-tab active" data-search-mode="work" aria-pressed="true">Find work</button>
        <button type="button" class="search-tab" data-search-mode="engineers" aria-pressed="false">Find engineers</button>
      </div>
      <form class="hero-search-form" id="home-search-form" action="/find-work/" method="get">
        <div class="hero-field">
          <label for="hero-role" id="hero-role-label">Role</label>
          <select name="role" id="hero-role">
            <option value="">All AV roles</option>
            <option value="AV installation">AV installation</option>
            <option value="AV commissioning">AV commissioning</option>
            <option value="AV programming">AV programming</option>
            <option value="AV support">AV support</option>
            <option value="Trainee or informal training">Trainee / new to AV</option>
            <option value="Other technical work">Other technical work</option>
          </select>
        </div>
        <div class="hero-field">
          <label for="hero-location">Location</label>
          <input name="location" id="hero-location" type="text" placeholder="Town, city or postcode area" maxlength="80">
        </div>
        <button class="btn green hero-search-submit" type="submit"><span class="search-glass" aria-hidden="true"></span>Search</button>
      </form>
    </div>
  </div>
</section>
<section class="home-intro"><div class="wrap home-intro-inner"><div><h2>New to AV?</h2><p>Learn a practical technical trade. No AV experience needed to register.</p></div><a class="btn green career-cta" href="/careers/">Start your AV career</a></div></section>
<section class="newsletter-section"><div class="wrap newsletter-inner"><div><h2>Stay in the loop.</h2><p>Weekly AV opportunities, industry updates and new technology.</p></div><form id="newsletter-form" class="newsletter-form"><label class="sr-only" for="newsletter-email">Your email address</label><div class="newsletter-fields"><input id="newsletter-email" name="email" type="email" maxlength="254" placeholder="Your email address" required><button type="submit" class="btn green">Subscribe</button></div><p class="newsletter-note">Subscribe to weekly emails. Unsubscribe any time. Private preview: use a fictional email.</p><p id="newsletter-result" class="newsletter-result" role="status" hidden></p></form></div></section>
<section class="brand-section" aria-label="AV technology brands"><div class="wrap"><div class="brand-viewport" tabindex="0" aria-label="Technology brands"><div class="brand-track"><div class="brand-set"><div class="brand-item" style="width:152px"><img src="/assets/brands/extron-mark.webp" alt="Extron" decoding="async"></div><div class="brand-item brand-lightware" style="width:165px"><img class="lightware-symbol" src="/assets/brands/lightware-icon.svg" alt="" decoding="async"><img class="lightware-name" src="/assets/brands/lightware-wordmark.svg" alt="Lightware" decoding="async"></div><div class="brand-item" style="width:152px"><img src="/assets/brands/samsung.svg" alt="Samsung" decoding="async"></div><div class="brand-item" style="width:178px"><img src="/assets/brands/crestron.png" alt="Crestron" decoding="async"></div><div class="brand-item" style="width:165px"><img src="/assets/brands/qsys.svg" alt="Q-SYS" decoding="async"></div><div class="brand-item" style="width:130px"><img src="/assets/brands/biamp-mark.jpg" alt="Biamp" decoding="async"></div><div class="brand-item" style="width:138px"><img src="/assets/brands/shure.svg" alt="Shure" decoding="async"></div><div class="brand-item" style="width:132px"><img src="/assets/brands/logitech.svg" alt="Logitech" decoding="async"></div><div class="brand-item" style="width:45px"><img src="/assets/brands/teams.svg" alt="Microsoft Teams" decoding="async"></div></div><div class="brand-set" aria-hidden="true"><div class="brand-item" style="width:152px"><img src="/assets/brands/extron-mark.webp" alt="Extron" decoding="async"></div><div class="brand-item brand-lightware" style="width:165px"><img class="lightware-symbol" src="/assets/brands/lightware-icon.svg" alt="" decoding="async"><img class="lightware-name" src="/assets/brands/lightware-wordmark.svg" alt="Lightware" decoding="async"></div><div class="brand-item" style="width:152px"><img src="/assets/brands/samsung.svg" alt="Samsung" decoding="async"></div><div class="brand-item" style="width:178px"><img src="/assets/brands/crestron.png" alt="Crestron" decoding="async"></div><div class="brand-item" style="width:165px"><img src="/assets/brands/qsys.svg" alt="Q-SYS" decoding="async"></div><div class="brand-item" style="width:130px"><img src="/assets/brands/biamp-mark.jpg" alt="Biamp" decoding="async"></div><div class="brand-item" style="width:138px"><img src="/assets/brands/shure.svg" alt="Shure" decoding="async"></div><div class="brand-item" style="width:132px"><img src="/assets/brands/logitech.svg" alt="Logitech" decoding="async"></div><div class="brand-item" style="width:45px"><img src="/assets/brands/teams.svg" alt="Microsoft Teams" decoding="async"></div></div></div></div></div></section>"""
page('/','UK AV careers, engineers and installation services','Find AV work, explore informal training and request engineering support for UK projects.',home,'WebSite')
def intake_option(value,label):
    return f'<button type="button" class="intake-option" data-choice="{E(value)}"><span>{E(label)}</span><span class="choice-circle" aria-hidden="true"></span></button>'
def work_intake():
    types=[('Freelance and contract','Freelance and contract'),('Permanent','Permanent opportunities'),('Trainee or informal training','New to AV')]
    experiences=[('Experienced AV engineer','I already work in AV'),('Some AV experience','I have some AV experience'),('IT or trade experience','I have IT or other trade experience'),('Career change','I am changing careers'),('Completely new to AV','I have no experience yet')]
    roles=[('AV installation','Installation'),('AV commissioning','Commissioning'),('AV programming','Programming'),('AV support','IT, networking or AV support'),('Other technical work','Other technical work'),('Not sure yet','I am not sure yet')]
    intro=f"""<section class="intake-panel" data-intake-panel="0"><h1>Find work in AV.</h1><p>Tell us what you are looking for. All experience levels are welcome.</p><ul class="intake-intro-list"><li>Freelance and contract</li><li>Permanent opportunities</li><li>New to AV</li></ul><p class="intake-helper">No CV needed. Takes about a minute.</p><button class="btn green intake-start" type="button" id="intake-start">Start</button></section>"""
    steps=[]
    for n,key,title,options in [(1,'work','What are you looking for?',types),(2,'path','What experience do you have?',experiences),(3,'target_role','What interests you?',roles)]:
        steps.append(f'<section class="intake-panel" data-intake-panel="{n}" data-answer="{key}" hidden><h2 tabindex="-1">{E(title)}</h2><div class="intake-options">{"".join(intake_option(v,l) for v,l in options)}</div><button class="intake-back" type="button" data-intake-back>Back</button></section>')
    contact=f"""<section class="intake-panel" data-intake-panel="4" hidden><h2 tabindex="-1">Your details</h2><p>Let us know how to contact you.</p><div class="intake-fields">
    <div class="field"><label for="intake-name">Full name</label><input id="intake-name" name="name" autocomplete="off" placeholder="Your name" required maxlength="120"></div>
    <div class="field"><label for="intake-email">Email address</label><input id="intake-email" name="email" type="email" autocomplete="off" placeholder="name@example.test" required maxlength="254"></div>
    <div class="field"><label for="intake-location">Location</label><input id="intake-location" name="location" autocomplete="off" placeholder="Town or postcode area" required maxlength="80"></div>
    <div class="field"><label for="intake-phone">Phone number <span class="muted">(optional)</span></label><input id="intake-phone" name="phone" type="tel" autocomplete="off" placeholder="Optional" maxlength="40"></div>
    </div><p class="intake-notice">Private demo: use fictional details only. Information stays in this browser.</p><button type="submit" class="btn green intake-start">Register interest</button><button type="button" class="intake-back" data-intake-back>Back</button><p class="formnote" id="intake-error" role="alert" hidden></p></section>"""
    success='<section class="intake-panel" data-intake-panel="5" hidden><div class="intake-success-mark" aria-hidden="true">✓</div><h2 tabindex="-1">Interest registered.</h2><p>Your demo profile has been saved in this browser. No email or enquiry has been sent.</p><a class="btn green intake-start" href="/profile/">View my profile</a></section>'
    return '<div class="intake-page"><div class="wrap intake-wrap"><form class="intake-card" id="work-wizard"><div id="intake-progress" class="intake-progress" hidden><span id="intake-progress-label">Step 1 of 4</span><div class="intake-progress-track" aria-hidden="true"><span></span><span></span><span></span><span></span></div></div><div id="intake-search-context" class="intake-context" hidden></div>'+intro+"".join(steps)+contact+success+'</form><noscript><p class="notice">Enable JavaScript to complete registration.</p></noscript></div></div>'
page('/find-work/','Find work in AV','Register for freelance, contract, permanent or trainee opportunities in UK audio visual engineering.',work_intake())

page('/careers/','Start a career in AV','Discover audio visual engineering and informal practical training pathways, including transferable IT and electrical skills.',compact_page('Start a career in AV.','No AV experience? We welcome people who are new to trades, as well as people with IT or other practical skills.','<img class="simple-photo" src="/assets/training.webp" alt="An engineer mentoring an adult trainee"><ul class="simple-list"><li>Learn installation and practical skills</li><li>Explore AV, IT and networking</li><li>Gain supervised site experience when available</li></ul><p class="simple-note">Informal training, not an accredited apprenticeship or guaranteed placement.</p>','Start','/register/?work=Trainee'))
service_rows=''.join(f'<a class="simple-row" href="/services/{slug}/"><strong>{E(t)}</strong><span>{E(d)}</span></a>' for slug,t,d,*_ in services)
page('/services/','AV engineering services in the UK','Discuss AV installation, commissioning and additional engineering resources for commercial projects.',compact_page('Our services','We work alongside some of the largest AV companies in the UK.', '<div class="simple-rows">'+service_rows+'</div>','Request engineers','/request/'))
for slug,t,d,desc,request in services:
    page('/services/'+slug+'/',t,d,article(t,d,'ENGINEERING SERVICES',[('What this service involves',f'<p>{E(desc)}</p>'),('What we need to know',f'<p>{E(request)}</p>'),('How to request support','<p>Use the project enquiry form. An engineering request is subject to project scope, competence, availability and agreed commercial terms.</p>')],cta='Request engineers',url='/request/?service='+slug))
guide_rows=''.join(f'<a class="simple-row" href="/guides/{slug}/"><strong>{E(t)}</strong><span>{E(cat)}</span></a>' for slug,t,cat,*_ in guides)
page('/guides/','AV career guides','Practical UK audio visual career guides and technical trade alternatives.',compact_page('Career guides','Explore the industry, find your path and learn what different AV roles involve.','<div class="simple-rows">'+guide_rows+'</div>'))
for slug,t,cat,d,second,third in guides:
    src=[('GOV.UK: Find an apprenticeship','https://www.gov.uk/apply-apprenticeship')] if 'apprenticeship' in slug or 'adult-' in slug else []
    page('/guides/'+slug+'/',t,d,article(t,d,cat,[('What you need to know',f'<p>{E(d)}</p>'),('How to get started',f'<p>{E(second)}</p>'),('Your next step',f'<p>{E(third)}</p>')],src),'Article')
def field(label,name,placeholder='',typ='text',required=False,full=False,options=None):
    req=' required' if required else '';cl=' full' if full else ''
    if options: control=f'<select name="{name}" id="{name}"{req}><option value="">Select an option</option>'+''.join(f'<option>{E(o)}</option>' for o in options)+'</select>'
    elif typ=='textarea':control=f'<textarea id="{name}" name="{name}" placeholder="{E(placeholder)}"{req}></textarea>'
    else:control=f'<input type="{typ}" id="{name}" name="{name}" placeholder="{E(placeholder)}"{req}>'
    return f'<div class="field{cl}"><label for="{name}">{E(label)}</label>{control}</div>'
paths=['Experienced AV engineer','Some AV experience','IT or trade experience','Completely new to AV','Career change']
work=['Freelance and contract','Freelance','Contract','Permanent','Trainee or informal training','Open to opportunities']
profile_contact=field('Full name','name','e.g. Alex Morgan',required=True)+field('Email','email','alex@example.test','email',True)+field('Location','location','Town or postcode area',required=True)+field('Phone (optional)','phone','Optional','tel')
candidatefields=field('Which best describes you?','path',full=True,options=paths)+field('What are you looking for?','work',full=True,options=work)
demo='<div class="notice warn"><strong>Private demo.</strong> Use fictional details only. Forms store sample records in this browser and do not send emails or enquiries.</div>'
page('/register/','Register interest in AV work','Quick interest registration for experienced AV engineers, technical tradespeople and beginners.',work_intake())
def employer_intake():
    services=[('AV installation engineers','Installation engineers'),('AV commissioning engineers','Commissioning engineers'),('AV installation team','Complete installation team'),('AV subcontracting','Subcontracting and project support'),('Rack build and cabling','Rack building and cabling'),('Freelance AV engineers','Freelance AV engineers'),('AV technicians and support','AV technicians and support'),('Permanent staff','Permanent staff'),('Other project support','Something else')]
    work_types=[('Freelance or project support','Freelance or project support'),('Short term contract','Short term contract'),('Long term or permanent','Long term or permanent'),('Not sure yet','Not sure yet')]
    intro='<section class="intake-panel" data-intake-panel="0"><h1>Find engineers.</h1><p>Tell us what your project or business needs.</p><ul class="intake-intro-list"><li>Installers and commissioning engineers</li><li>Freelance technicians and project teams</li><li>Long term or permanent staff</li></ul><p class="intake-helper">No account needed. Takes about a minute.</p><button class="btn green intake-start" type="button" id="intake-start">Start</button></section>'
    steps=[]
    for n,key,title,options in [(1,'service','Who are you looking for?',services),(2,'engagement','What type of support?',work_types)]:
        steps.append(f'<section class="intake-panel" data-intake-panel="{n}" data-answer="{key}" hidden><h2 tabindex="-1">{E(title)}</h2><div class="intake-options">{"".join(intake_option(v,l) for v,l in options)}</div><button class="intake-back" type="button" data-intake-back>Back</button></section>')
    project=field('Project location','location','Town, city or postcode area',required=True)+field('Number of people','headcount',required=True,options=['1','2','3 to 5','6 to 10','More than 10','Not sure'])+field('When do you need them?','start_when',required=True,options=['As soon as possible','Within 1 week','Within 1 month','Within 3 months','Flexible / to be agreed'])+field('Project details (optional)','details','Anything else we should know?','textarea')
    steps.append(f'<section class="intake-panel" data-intake-panel="3" hidden><h2 tabindex="-1">Project details</h2><div class="intake-fields">{project}</div><button type="button" class="btn green intake-start" data-intake-next>Continue</button><button type="button" class="intake-back" data-intake-back>Back</button></section>')
    contact=field('Company name','company','Your company',required=True)+field('Contact name','name','Your name',required=True)+field('Business email','email','name@example.test','email',True)+field('Phone number (optional)','phone','Optional','tel')
    final=f'<section class="intake-panel" data-intake-panel="4" hidden><h2 tabindex="-1">Contact details</h2><p>How can we contact you?</p><div class="intake-fields">{contact}</div><p class="intake-notice">Private demo: use fictional details only. Information stays in this browser.</p><button type="submit" class="btn green intake-start">Send enquiry</button><button type="button" class="intake-back" data-intake-back>Back</button><p class="formnote" id="intake-error" role="alert" hidden></p></section>'
    success='<section class="intake-panel" data-intake-panel="5" hidden><div class="intake-success-mark" aria-hidden="true">✓</div><h2 tabindex="-1">Enquiry saved.</h2><p>Your demo enquiry has been saved in this browser. Nothing has been sent.</p><a class="btn green intake-start" href="/">Back to home</a></section>'
    return '<div class="intake-page"><div class="wrap intake-wrap"><form class="intake-card" id="lead-wizard"><div id="intake-progress" class="intake-progress" hidden><span id="intake-progress-label">Step 1 of 4</span><div class="intake-progress-track" aria-hidden="true"><span></span><span></span><span></span><span></span></div></div><div id="intake-search-context" class="intake-context" hidden></div>'+intro+"".join(steps)+final+success+'</form><noscript><p class="notice">Enable JavaScript to complete your enquiry.</p></noscript></div></div>'
page('/request/','Request AV engineers','Enquire about UK AV installation, commissioning, technical staff and project support. No account needed.',employer_intake())
from account import account_page
page('/profile/','My account','Log in or sign up and build your professional AV engineer profile.',account_page(field))
from admin import admin_page
admin_html=admin_page()
page('/dashboard/','Admin dashboard','Private workforce and project lead management.',admin_html)

page('/about/','About MIB AV','Connecting AV engineers, aspiring tradespeople and businesses across the UK.',compact_page('About MIB AV','Bringing people and projects together.','<p>We connect experienced engineers, people entering AV and businesses looking for technical support. We work alongside some of the largest AV companies in the UK.</p><p class="simple-note">All experience levels are welcome.</p><p class="simple-note">Manufacturer logos identify AV technologies. They do not imply an official partnership or endorsement.</p>'))
page('/privacy/','Privacy','How information is handled.',compact_page('Privacy','', '<article class="simple-article"><p>This private preview stores fictional registration, business enquiry and newsletter records in your browser. It does not send emails, submit real applications or create real accounts.</p><p>Do not enter real applicant or business details. This preview also counts page views, session activity, broad referral categories and screen sizes in this browser only. Traffic statistics contain no contact details, IP addresses or full referral URLs and are retained for up to 90 days. You can clear these records in Admin settings or your browser storage settings.</p></article>'))
# Historical brand design previews. The selected logo now appears in the shared header.
logo_variants=[
    ("A", "Slim diagonal", '<path d="M26 3 8 34" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" fill="none"/>'),
    ("B", "Offset outline", '<path d="M30 2 7 28H23L17 49" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'),
    ("C", "Trailing streak", '<path d="M23 10 5 38M27 33 12 54" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/>'),
    ("D", "Fine echo bolt", '<path d="M27 2 4 33H19L13 54 35 27H21Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="none"/>')
]
def logo_variant_sample(line,mode):
    return '<div class="logo-sample '+mode+'"><div class="option-wordmark"><svg aria-hidden="true" viewBox="0 0 49 58" xmlns="http://www.w3.org/2000/svg"><g class="logo-trail">'+line+'</g><path fill="#39ff14" d="M35 2 5 35 24 35 18 58 48 22 29 22Z"/></svg><span>MIB</span><b>AV.</b></div></div>'
logo_cards=''.join('<article class="logo-option"><h2>Option '+letter+': '+E(label)+'</h2>'+logo_variant_sample(line,'sample-dark')+logo_variant_sample(line,'sample-light')+'</article>' for letter,label,line in logo_variants)
page('/brand-options/','Logo options','Compare four thinner line variations of the MIB AV lightning bolt.', '<div class="simple-page"><div class="wrap logo-options-wrap"><div class="logo-options-title"><h1>Logo options</h1><p>Four variations of the green bolt with a fine line behind it.</p><a class="btn outline small" href="/">View website</a></div><div class="logo-options-grid">'+logo_cards+'</div></div></div>')
# Intentionally private. Generate an inventory only, not a public sitemap until a launch domain exists.
(D/'robots.txt').write_text('User-agent: *\nDisallow: /\n')
(D/'page-inventory.json').write_text(json.dumps(pages,indent=2))
print(f'Generated {len(pages)} static pages')

(D/'manifest.webmanifest').write_text(json.dumps({
    "name": "MIB AV", "short_name": "MIB AV",
    "id": "./", "start_url": "./", "scope": "./",
    "display": "standalone", "background_color": "#0b100d", "theme_color": "#0b100d",
    "icons": [
        {"src": "assets/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "assets/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "assets/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
    ]
}, indent=2))
