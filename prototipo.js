'use strict';
(function mobilePrototype(){
  const phone=document.querySelector('#vt-phone');
  if(!phone)return;
  const body=phone.querySelector('.vt-body'), nav=phone.querySelector('nav');
  const plans=['FREE','SMART','PRO','ELITE'], prices=[0,15,25,40];
  const names=['Primer Paso','CV Inteligente','Red Profesional','Talento Imparable'];
  const groups=[
    ['Escáner ATS','Score de CV','Plantillas ATS','Microretos y créditos','Comunidad P2P','Compartir logros','Notificaciones','Oportunidades'],
    ['Optimizar mi CV','Mis postulaciones','Alertas de vacantes','Versiones de mi CV'],
    ['Revisión entre pares','Grupos por carrera','Mentores','Reputación e insignias'],
    ['Mi ruta profesional','Tendencias laborales','Matching de vacantes']
  ];
  const tabs=['Inicio','Mi CV','Nexo (IA)','Comunidad','Perfil'];
  const icons=['file','target','file','spark','users','plus','calendar','target'];
  let plan=0, pending=0, user='Reynaldo', career='Sistemas', page='Iniciar sesión', history=[], chat=[], scanned=false, fileName='', draft='';
  const done=new Set();
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon=id=>`<svg aria-hidden="true"><use href="#i-${id}"></use></svg>`;
  const logo='<img src="/apple-touch-icon.png" alt="">';
  const btn=(label,action=label,cls='vt-list')=>`<button type="button" class="${cls}" data-act="${esc(action)}">${esc(label)}</button>`;
  const card=(title,copy)=>`<div class="vt-card"><h4>${esc(title)}</h4><p>${esc(copy)}</p></div>`;
  const hero=(tag,title,copy)=>`<div class="vt-hero"><small>${esc(tag)}</small><h3>${esc(title)}</h3><p>${esc(copy)}</p></div>`;
  const field=(label,name,value='')=>`<label>${label}<input required maxlength="70" name="${name}" value="${esc(value)}"></label>`;
  const form=(fields,cta)=>`<form>${fields}<button class="vt-btn">${cta}</button></form>`;
  const grid=items=>`<div class="vt-grid">${items.map((f,i)=>`<button class="vt-tile" data-act="${esc(f)}"><span class="vt-glyph">${icon(icons[i%icons.length])}</span>${esc(f)}</button>`).join('')}</div>`;
  const examples={
    'Plantillas ATS':['CV de una columna','Encabezado → Perfil → Proyectos → Educación → Habilidades.','Usar plantilla','Plantilla seleccionada'],
    'Microretos y créditos':['Microreto de hoy','Redacta un logro académico con un verbo, una herramienta y un resultado.','Guardar mi logro','Logro guardado · +1 crédito'],
    'Compartir logros':['Mi avance','Comparte con la comunidad de demostración el primer paso que diste con tu CV.','Publicar logro','Logro publicado en Comunidad'],
    'Mis postulaciones':['Prácticas de análisis de datos','Registra esta oportunidad y consulta su estado en tu siguiente visita.','Añadir al seguimiento','En seguimiento'],
    'Alertas de vacantes':['Prácticas de datos · Lima','Activa un aviso de ejemplo para futuras coincidencias de esta búsqueda.','Activar alerta','Alerta activa'],
    'Revisión entre pares':['CV de prácticas','Solicita a tu grupo una revisión de la claridad de tu sección de proyectos.','Solicitar revisión','Revisión solicitada'],
    'Grupos por carrera':['Comunidad de '+career,'Intercambia experiencias sobre proyectos y prácticas con estudiantes de tu carrera.','Unirme al grupo','Ya eres miembro'],
    'Mentores':['Andrea · Analista de datos','Sesión de ejemplo para revisar cómo presentas un proyecto técnico.','Solicitar orientación','Solicitud enviada'],
    'Mi ruta profesional':['Ruta hacia análisis de datos','Paso 1 de 3 · Documenta un proyecto SQL en tu portafolio.','Completar primer paso','Paso 1 completado'],
    'Matching de vacantes':['Prácticas de análisis de datos','Coincidencias del perfil de ejemplo: SQL y análisis de datos. Por desarrollar: visualización.','Guardar coincidencia','Coincidencia guardada']
  };
  function go(next,reset=false){if(reset)history=[];else if(page!==next)history.push(page);page=next;render();}
  function back(){page=history.pop()||'Inicio';render();}
  function content(){
    switch(page){
      case 'Iniciar sesión':return `<div class="vt-art" aria-hidden="true"><div class="vt-paper"><img src="/apple-touch-icon.png" alt=""><b>Currículum</b><i></i><i></i><i></i></div><div class="vt-stamp">✓ ATS</div></div>`+hero('VisibleTalent móvil','Inicia sesión','Explora la aplicación con un perfil de demostración.')+btn('Iniciar sesión de prueba','Entrar','vt-btn')+btn('Crear cuenta');
      case 'Crear cuenta':return form(field('Nombre para la demo','user')+'<p>El registro de prueba se mantiene en esta sesión.</p>','Continuar');
      case 'Completar perfil':return form(field('Carrera o especialidad','career',career)+'<label>Situación académica<select name="status"><option>Estudiante</option><option>Egresado</option></select></label>','Comenzar gratis');
      case 'Inicio':return hero(names[plan],`¡Hola, ${user}!`,scanned?'Tu diagnóstico ya está disponible.':'Empieza con tu primer diagnóstico ATS.')+btn(scanned?'Ver mi resultado ATS':'Escanear mi CV',scanned?'Score de CV':'Escáner ATS','vt-btn')+groups.slice(0,plan+1).map((g,i)=>`<h4>${['Mis herramientas','CV Inteligente','Red Profesional','Talento Imparable'][i]}</h4>`+grid(g)).join('')+btn('Explorar planes');
      case 'Mi CV':return grid(['Escáner ATS','Score de CV','Plantillas ATS',...(plan?['Optimizar mi CV','Versiones de mi CV']:[])]);
      case 'Escáner ATS':return card('Diagnóstico de demostración','Elige un PDF para ilustrar la carga o usa el CV de ejemplo. El resultado es simulado.')+`<label>Seleccionar PDF<input type="file" accept="application/pdf,.pdf" data-cv></label><p id="vt-file">${esc(fileName||'CV de ejemplo disponible')}</p>`+btn('Analizar CV','scan','vt-btn');
      case 'Score de CV':return scanned?`<div class="vt-hero"><small>Resultado de ejemplo</small><div class="vt-score">84 %</div><p>Compatibilidad ATS</p></div>`+card('Formato legible','Mejora sugerida: explica qué hiciste con SQL en tu proyecto.')+btn('Ver plantillas','Plantillas ATS')+btn('Consultar a Nexo','Nexo (IA)'):card('Aún falta tu diagnóstico','Analiza un CV para ver tu resultado.')+btn('Ir al escáner','Escáner ATS');
      case 'Nexo (IA)':return card('Hola, soy Nexo','¿Revisamos tu CV o tu próximo paso?')+['Explícame mi resultado ATS','Mejorar una frase de mi CV','¿Qué incluye mi plan?'].map(q=>btn(q,'ask:'+q,'vt-chip')).join('')+`<div role="log" aria-label="Conversación">${chat.map(m=>`<div class="vt-msg ${m.mine?'mine':''}"><strong>${m.mine?'Tú':'Nexo'}</strong>${m.html}</div>`).join('')}</div>`+form('<label>Tu consulta<input name="message" maxlength="700" required autocomplete="off" placeholder="Escribe tu consulta…"></label>','Enviar');
      case 'Comunidad':case 'Comunidad P2P':return card('Muro de estudiantes',done.has('Compartir logros')?'Tu publicación · Hoy di mi primer paso para mejorar mi CV.':'Mateo · ¿Qué sección de su CV usan para destacar proyectos?')+btn('Compartir logros')+(plan>=2?btn('Revisión entre pares')+btn('Grupos por carrera'):'');
      case 'Perfil':return card(user,career+' · '+plans[plan]+' · '+names[plan])+btn('Explorar planes');
      case 'Notificaciones':return card('Nexo · Consejo para tu CV','Presenta un proyecto con una acción concreta y la herramienta que utilizaste.')+btn('Abrir Nexo','Nexo (IA)');
      case 'Oportunidades':return card('Prácticas de análisis de datos','Lima · Híbrido · Perfil de ejemplo con SQL y Excel.')+(plan?btn('Mis postulaciones'):'')+(plan===3?btn('Matching de vacantes'):'');
      case 'Explorar planes':return plans.map((p,i)=>card(p+' · '+names[i],(i?'S/ '+prices[i]+' al mes':'Gratis')+' · '+groups[i].slice(0,3).join(', '))+(i>plan?btn('Elegir '+p,'plan:'+i):i===plan?'<p>Tu plan actual</p>':'<p>Incluido en tu plan</p>')).join('');
      case 'Resumen de compra':return card(plans[pending]+' · '+names[pending],`Total mensual: S/ ${prices[pending]}. Las herramientas anteriores siguen en tu inicio.`)+btn('Continuar al pago','Pago simulado','vt-btn');
      case 'Pago simulado':return card('Pago de demostración',`Activar ${plans[pending]} por S/ ${prices[pending]} al mes en el prototipo. No se realizará ningún cobro.`)+btn('Confirmar activación','activate','vt-btn');
      case 'Plan activado':return hero(plans[plan]+' activo','Ya tienes acceso',groups[plan].join(' · '))+btn('Ir a mi inicio','Inicio','vt-btn');
      case 'Optimizar mi CV':return card('Vacante de ejemplo','Practicante de datos · SQL y Excel')+card('Antes','Participé en un proyecto académico.')+card('Propuesta para revisar','Analicé datos de un proyecto académico con SQL. Usa esta frase si refleja tu experiencia.')+btn('Guardar versión','save','vt-btn');
      case 'Versiones de mi CV':return card(draft?'CV · Prácticas de datos':'Versión inicial',draft||'Participé en un proyecto académico.')+btn('Optimizar mi CV');
      case 'Reputación e insignias':return card('Mi actividad',done.has('Microretos y créditos')?'1 crédito · Primer microreto completado':'0 créditos · Completa tu primer microreto.')+btn('Microretos y créditos');
      case 'Tendencias laborales':return card('Habilidades en observación','Muestra ilustrativa de 10 vacantes de datos.')+'<label>SQL · 8 de 10<progress max="10" value="8"></progress></label><label>Excel · 6 de 10<progress max="10" value="6"></progress></label>'+btn('Ver coincidencias','Matching de vacantes');
      default:{const [title,copy,action,result]=examples[page];return card(page==='Grupos por carrera'?'Comunidad de '+career:title,copy)+(done.has(page)?card('Estado',result):page==='Microretos y créditos'?form(field('Mi logro','achievement'),action):btn(action,'complete','vt-btn'));}
    }
  }
  function render(){
    const access=['Iniciar sesión','Crear cuenta','Completar perfil'].includes(page);
    body.innerHTML='<div class="vt-page"><div class="vt-head"><span>'+logo+'VisibleTalent</span><span class="vt-tag">'+(access?'Demo':plans[plan])+'</span></div>'+(!tabs.includes(page)&&history.length?btn('‹ Volver','back','vt-back'):'')+(!['Inicio','Iniciar sesión'].includes(page)?`<h3>${esc(page)}</h3>`:'')+content()+'</div>';
    nav.hidden=access;
    const active=tabs.includes(page)?page:[...history].reverse().find(p=>tabs.includes(p))||'Inicio';
    nav.innerHTML=access?'':tabs.map((t,i)=>`<button type="button" data-act="${t}" ${active===t?'aria-current="page"':''}>${i===2?logo:icon(['target','file','','users','lock'][i])}${t}</button>`).join('');
    body.scrollTop=0;
  }
  function ask(q){
    const norm=q.toLocaleLowerCase('es');let html;
    if(/resultado|score|puntaje/.test(norm))html=scanned?'<p>Tu resultado de ejemplo es 84 %. El formato es legible. Añade una acción concreta al proyecto donde usaste SQL.</p>':'<p>Primero necesitas tu diagnóstico. Puedes usar el CV de ejemplo.</p>'+btn('Ir al escáner','Escáner ATS');
    else if(/mi plan/.test(norm))html='<p>Tu plan '+plans[plan]+' incluye '+groups[plan].join(', ')+'.</p>'+btn('Explorar planes');
    else html=buildNexoReply(q);
    chat.push({mine:true,html:'<p>'+esc(q)+'</p>'},{html});render();body.scrollTop=body.scrollHeight;body.querySelector('[name=message]').focus({preventScroll:true});
  }
  phone.addEventListener('click',e=>{
    const a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;
    if(a==='back')return back();
    if(a==='Entrar')return go('Inicio',true);
    if(a.startsWith('ask:'))return ask(a.slice(4));
    if(a.startsWith('plan:')){pending=Number(a.slice(5));return go('Resumen de compra');}
    if(a==='activate'){plan=pending;return go('Plan activado',true);}
    if(a==='scan'){scanned=true;return go('Score de CV');}
    if(a==='save'){draft='Analicé datos de un proyecto académico con SQL.';return go('Versiones de mi CV');}
    if(a==='complete'){done.add(page);return render();}
    go(a,tabs.includes(a));
  });
  phone.addEventListener('change',e=>{if(e.target.matches('[data-cv]')){fileName=e.target.files[0]?.name||'';body.querySelector('#vt-file').textContent=fileName||'CV de ejemplo disponible';}});
  phone.addEventListener('submit',e=>{
    e.preventDefault();const data=new FormData(e.target);
    if(page==='Crear cuenta'){user=data.get('user').trim()||'Estudiante';go('Completar perfil');}
    else if(page==='Completar perfil'){career=data.get('career').trim()||'Estudiante';go('Inicio',true);}
    else if(page==='Nexo (IA)'){const q=data.get('message').trim();if(q)ask(q);}
    else if(page==='Microretos y créditos'){if(data.get('achievement').trim()){done.add(page);render();}}
  });
  render();
})();
