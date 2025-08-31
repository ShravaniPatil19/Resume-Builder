// Core Storage Keys and UI logic
const KEYS = {
  users: 'rb_users',
  session: 'rb_session',
  resume: 'rb_resume',
  template: 'rb_template',
  feedback: 'rb_feedback'
};

const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
const read = (k, fallback=null) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch(_) { return fallback; }
};
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const toast = (el, msg) => { if(!el) return; el.textContent = msg; el.style.display = 'block'; setTimeout(()=>{ el.style.display='none'; }, 4000); };

// Auth and builder logic combined
(function authInit(){
  const authSection = $('#authSection');
  if(!authSection) return;
  const params = new URLSearchParams(location.search);
  const mode = params.get('mode') || 'login';
  const authTitle = $('#authTitle');
  const authHint = $('#authHint');
  const authForm = $('#authForm');
  const authEmail = $('#authEmail');
  const authPassword = $('#authPassword');
  const authBtn = $('#authBtn');
  const authSwap = $('#authSwap');
  const authError = $('#authError');

  function setMode(m){
    if(m==='signup'){
      authTitle.textContent = 'Create Account';
      authHint.textContent = 'Create your account to start building your resume.';
      authBtn.textContent = 'Create Account';
      authSwap.innerHTML = `Already have an account? <a href="page2.html?mode=login">Login</a>`;
    }else{
      authTitle.textContent = 'Login';
      authHint.textContent = 'Enter your credentials below.';
      authBtn.textContent = 'Login';
      authSwap.innerHTML = `New here? <a href="page2.html?mode=signup">Create an account</a>`;
    }
  }
  setMode(mode);

  authForm.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const email = authEmail.value.trim().toLowerCase();
    const pass = authPassword.value;
    if(!email || !pass){ toast(authError, 'Please enter email and password.'); return; }

    // Local fallback auth
    const users = read(KEYS.users, {});
    if(mode==='signup'){
      if(users[email]){ toast(authError, 'Account already exists. Try logging in.'); return; }
      if(pass.length < 6){ toast(authError, 'Password must be at least 6 characters.'); return; }
      users[email] = { email, passHash: btoa(pass), created: Date.now() };
      write(KEYS.users, users);
      alert('Account created locally! Please login now.');
      location.href = 'index.html';
      return;
    }else{
      if(!users[email]){ toast(authError, 'No account found. Create one first.'); return; }
      if(users[email].passHash !== btoa(pass)){ toast(authError, 'Invalid password.'); return; }
      write(KEYS.session, { email, ts: Date.now() });
      $('#authSection').classList.add('hidden');
      $('#builderSection').classList.remove('hidden');
    }
  });
})();

// Builder logic
(function builderInit(){
  const form = $('#resumeForm');
  if(!form) return;
  const existing = read(KEYS.resume, {});
  // populate simple fields
  $$('input[name], textarea[name]', form).forEach(i=>{
    const name=i.name;
    if(existing[name]) i.value = existing[name];
  });

  // Skills
  const skillsChips = $('#skillsChips');
  const skillsInput = $('#skillsInput');
  const addSkillBtn = $('#addSkillBtn');
  function renderSkills(skills){
    skillsChips.innerHTML='';
    (skills||[]).forEach((s, idx)=>{
      const span = document.createElement('span');
      span.className='chip removable';
      span.textContent = s;
      span.title='Click to remove';
      span.addEventListener('click', ()=>{
        const now = read(KEYS.resume, {});
        now.skills = (now.skills||[]).filter((_,i)=>i!==idx);
        write(KEYS.resume, now);
        renderSkills(now.skills);
      });
      skillsChips.appendChild(span);
    });
  }
  renderSkills(existing.skills);

  addSkillBtn?.addEventListener('click', ()=>{
    const val = skillsInput.value.trim();
    if(!val) return;
    const now = read(KEYS.resume, {});
    now.skills = (now.skills||[]);
    val.split(',').map(s=>s.trim()).filter(Boolean).forEach(s=> now.skills.push(s));
    write(KEYS.resume, now);
    skillsInput.value='';
    renderSkills(now.skills);
  });

  // Repeaters
  const repeaterDefs = {
    experience: { mount: $('#expList'), fields: ['role','company','start','end','details'] },
    education:  { mount: $('#eduList'), fields: ['degree','school','year','score'] },
    project:    { mount: $('#projList'), fields: ['name','tech','link','summary'] }
  };
  function addRepeaterItem(type, data={}){
    const def = repeaterDefs[type];
    const wrap = document.createElement('div');
    wrap.className='rep-item';
    const rows = def.fields.map(f=>{
      const label = f[0].toUpperCase()+f.slice(1);
      const isText = ['details','summary'].includes(f);
      const input = isText ? `<textarea data-field="${f}" placeholder="${label}">${data[f]||''}</textarea>`
                           : `<input data-field="${f}" type="text" placeholder="${label}" value="${data[f]||''}"/>`;
      return `<div class="row">${input}</div>`;
    }).join('');
    wrap.innerHTML = rows + `<div class="row">
      <button type="button" class="btn btn-outline small removeBtn">Remove</button>
    </div>`;
    def.mount.appendChild(wrap);

    const persist = ()=>{
      const now = read(KEYS.resume, {});
      now[type+'s'] = Array.from(def.mount.children).map(item=>{
        const obj={};
        def.fields.forEach(f=>{
          const el = item.querySelector(`[data-field="${f}"]`);
          obj[f] = el?.value?.trim() || '';
        });
        return obj;
      });
      write(KEYS.resume, now);
    };
    wrap.addEventListener('input', persist);
    wrap.querySelector('.removeBtn').addEventListener('click', ()=>{ wrap.remove(); persist(); });
    persist();
  }
  ['experience','education','project'].forEach(type=>{
    const arr = existing[type+'s'] || [];
    if(arr.length===0) addRepeaterItem(type, {});
    arr.forEach(item=> addRepeaterItem(type, item));
  });
  $$('[data-add]').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      e.preventDefault();
      addRepeaterItem(btn.dataset.add);
    });
  });
  form.addEventListener('input', (e)=>{
    const t = e.target;
    if(!t.name) return;
    const now = read(KEYS.resume, {});
    now[t.name] = t.value;
    write(KEYS.resume, now);
  });
  $('#toTemplates')?.addEventListener('click', (e)=>{
    e.preventDefault();
    const data = read(KEYS.resume, {});
    if(!data.name || !data.email){
      toast($('#formError'), 'Please fill at least Name and Email to proceed.');
      return;
    }
    location.href = 'templates.html';
  });
})();

// Templates & editor
(function templatesInit(){
  const grid = $('#templatesGrid');
  if(!grid) return;
  const preview = $('#resumePreview');
  const sectionList = $('#sectionList');
  const templates = [
    { id:'clean', name:'Clean', desc:'Minimal, single-column' },
    { id:'elegant', name:'Elegant', desc:'Serif headings' },
    { id:'modern', name:'Modern', desc:'Accent lines' },
    { id:'compact', name:'Compact', desc:'Tight spacing' },
    { id:'classic', name:'Classic', desc:'Two-tone' },
  ];
  grid.innerHTML = templates.map(t=>`
    <article class="template-card" data-id="${t.id}">
      <header><strong>${t.name}</strong><br><span class="muted">${t.desc}</span></header>
      <div class="preview"><div class="mini"></div></div>
      <footer>
        <button class="btn btn-outline" data-preview="${t.id}">Preview</button>
        <button class="btn btn-primary" data-choose="${t.id}">Choose</button>
      </footer>
    </article>
  `).join('');
  function renderResume(order){
    const d = read(KEYS.resume, {});
    const pills = (d.skills||[]).map(s=>`<span class="pill">${s}</span>`).join('');
    const exp = (d.experiences||[]).map(x=>`
      <div>
        <strong>${x.role||''}</strong> • ${x.company||''}
        <div class="muted">${x.start||''} – ${x.end||''}</div>
        <div>${(x.details||'').replace(/\n/g,'<br>')}</div>
      </div>
    `).join('');
    const edu = (d.educations||[]).map(x=>`
      <div><strong>${x.degree||''}</strong> • ${x.school||''} • ${x.year||''} ${x.score?('• '+x.score):''}</div>
    `).join('');
    const proj = (d.projects||[]).map(x=>`
      <div>
        <strong>${x.name||''}</strong> ${x.link?`• <a href="${x.link}">${x.link}</a>`:''}
        <div class="muted">${x.tech||''}</div>
        <div>${(x.summary||'').replace(/\n/g,'<br>')}</div>
      </div>
    `).join('');
    const sections = {
      summary: d.summary? `<div class="section"><h2>Summary</h2><div>${d.summary}</div></div>`:'' ,
      experience: (d.experiences?.length? `<div class="section"><h2>Experience</h2>${exp}</div>`:''),
      education: (d.educations?.length? `<div class="section"><h2>Education</h2>${edu}</div>`:''),
      skills: (d.skills?.length? `<div class="section"><h2>Skills</h2><div>${pills}</div></div>`:''),
      projects: (d.projects?.length? `<div class="section"><h2>Projects</h2>${proj}</div>`:''),
    };
    const orderedHtml = order.map(k=>sections[k]).filter(Boolean).join('');
    const head = `<div class="head"><h1 contenteditable="true">${d.name||''}</h1>
      <div class="muted">${d.title||''}</div>
      <div class="muted">${[d.email,d.phone,d.location].filter(Boolean).join(' • ')}</div>
      <div class="muted">${[d.linkedin,d.portfolio].filter(Boolean).join(' • ')}</div>
    </div>`;
    preview.innerHTML = `<div class="r">${head}${orderedHtml}</div>`;
  }
  function getOrderFromUI(){ return $$('#sectionList li').map(li=>li.dataset.section); }
  renderResume(getOrderFromUI());
  let dragSrc=null;
  $$('#sectionList li').forEach(li=>{
    li.addEventListener('dragstart', e=>{ dragSrc=li; e.dataTransfer.effectAllowed='move'; });
    li.addEventListener('dragover', e=>{ e.preventDefault(); li.classList.add('dragover'); });
    li.addEventListener('dragleave', ()=> li.classList.remove('dragover'));
    li.addEventListener('drop', e=>{
      e.preventDefault();
      li.classList.remove('dragover');
      if(dragSrc && dragSrc!==li){
        const list = li.parentElement;
        const nodes = Array.from(list.children);
        const srcIndex = nodes.indexOf(dragSrc);
        const targetIndex = nodes.indexOf(li);
        if(srcIndex < targetIndex) list.insertBefore(dragSrc, li.nextSibling);
        else list.insertBefore(dragSrc, li);
        renderResume(getOrderFromUI());
      }
    });
  });
  grid.addEventListener('click', (e)=>{
    const prevId = e.target.dataset.preview;
    const chooseId = e.target.dataset.choose;
    if(prevId){ write(KEYS.template, prevId); renderResume(getOrderFromUI()); }
    if(chooseId){ write(KEYS.template, chooseId); renderResume(getOrderFromUI()); alert('Template selected! You can still edit and then click Next.'); }
  });
  window.addEventListener('storage', (e)=>{ if(e.key===KEYS.resume) renderResume(getOrderFromUI()); });
})();

// Export & Feedback (page4)
(function exportInit(){
  const frame = $('#exportFrame');
  if(!frame) return;
  function renderFrame(){
    const data = read(KEYS.resume, {});
    const tpl = read(KEYS.template, 'clean');
    const css = `
      body{font-family:Inter, Arial, sans-serif;padding:24px;line-height:1.45}
      h1{margin:0 0 6px 0}
      h2{margin:8px 0 6px 0}
      .section{margin-top:12px;border-top:2px solid #eee;padding-top:8px}
      .muted{color:#555}
      .pill{display:inline-block;border:1px solid #ddd;border-radius:999px;padding:4px 8px;margin:4px 6px 0 0}
    `;
    const sectionsHtml = (()=>{
      const pills = (data.skills||[]).map(s=>`<span class="pill">${s}</span>`).join('');
      const exp = (data.experiences||[]).map(x=>`
        <div>
          <strong>${x.role||''}</strong> • ${x.company||''}
          <div class="muted">${x.start||''} – ${x.end||''}</div>
          <div>${(x.details||'').replace(/\n/g,'<br>')}</div>
        </div>`).join('');
      const edu = (data.educations||[]).map(x=>`
        <div><strong>${x.degree||''}</strong> • ${x.school||''} • ${x.year||''} ${x.score?('• '+x.score):''}</div>`).join('');
      const proj = (data.projects||[]).map(x=>`
        <div>
          <strong>${x.name||''}</strong> ${x.link?`• <a href="${x.link}">${x.link}</a>`:''}
          <div class="muted">${x.tech||''}</div>
          <div>${(x.summary||'').replace(/\n/g,'<br>')}</div>
        </div>`).join('');
      return [
        data.summary? `<div class="section"><h2>Summary</h2><div>${data.summary}</div></div>`:'',
        data.experiences?.length? `<div class="section"><h2>Experience</h2>${exp}</div>`:'',
        data.educations?.length? `<div class="section"><h2>Education</h2>${edu}</div>`:'',
        data.skills?.length? `<div class="section"><h2>Skills</h2><div>${pills}</div></div>`:'',
        data.projects?.length? `<div class="section"><h2>Projects</h2>${proj}</div>`:'',
      ].join('');
    })();
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Resume</title>
      <style>${css}</style></head><body>
      <h1>${data.name||''}</h1>
      <div class="muted">${data.title||''}</div>
      <div class="muted">${[data.email,data.phone,data.location].filter(Boolean).join(' • ')}</div>
      ${sectionsHtml}
      </body></html>`;
    const blob = new Blob([html], {type:'text/html'});
    const url = URL.createObjectURL(blob);
    frame.src = url;
    return { html };
  }
  const renderResult = renderFrame();
  $('#printPdfBtn').addEventListener('click', ()=>{ frame.contentWindow.focus(); frame.contentWindow.print(); });
  $('#downloadHtmlBtn').addEventListener('click', ()=>{
    const file = new Blob([frame.contentDocument.documentElement.outerHTML], {type:'text/html'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = 'resume.html'; a.click();
  });
  $('#downloadDocBtn').addEventListener('click', ()=>{
    const content = frame.contentDocument.documentElement.outerHTML;
    const blob = new Blob(['\uFEFF', content], { type: 'application/msword' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'resume.doc'; a.click();
  });
  const feedbackForm = $('#feedbackForm');
  const feedbackMsg = $('#feedbackMsg');
  $('#saveFeedbackBtn').addEventListener('click', (e)=>{
    e.preventDefault();
    const text = $('#feedbackText').value.trim();
    if(!text){ return; }
    const list = read(KEYS.feedback, []);
    list.push({ text, ts: Date.now() });
    write(KEYS.feedback, list);
    $('#feedbackText').value='';
    feedbackMsg.textContent = 'Feedback saved locally. Thank you!'; feedbackMsg.style.display='block';
    setTimeout(()=> feedbackMsg.style.display='none', 3000);
  });
  $('#emailFeedbackBtn').addEventListener('click', (e)=>{
    const text = encodeURIComponent($('#feedbackText').value || '');
    e.target.href = `mailto:feedback@example.com?subject=Resume%20Builder%20Feedback&body=${text}`;
  });
  $('#resetAllBtn').addEventListener('click', ()=>{
    if(confirm('This will clear all your saved data. Continue?')){
      Object.values(KEYS).forEach(k=> localStorage.removeItem(k));
      alert('All data cleared.');
      location.href = 'index.html';
    }
  });
})();