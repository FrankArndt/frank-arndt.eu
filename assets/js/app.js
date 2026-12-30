const intro = document.querySelector('#intro');
const skip = document.querySelector('#skip');
const introTimers = [];
let closed = false;

function closeIntro() {
  closed = true;
  introTimers.forEach(clearTimeout);
  intro.classList.add('done');
  intro.setAttribute('aria-hidden', 'true');
  skip.tabIndex = -1;
}

function stage(word,bg,fg){if(closed)return;const layer=document.createElement('div');layer.className='intro-stage next';layer.style.setProperty('--bg',bg);layer.style.setProperty('--fg',fg);const label=document.createElement('span');label.textContent=word;layer.append(label);intro.insertBefore(layer,skip);layer.addEventListener('animationend',e=>{if(e.target!==layer)return;[...intro.querySelectorAll('.intro-stage')].forEach(x=>{if(x!==layer && (x.compareDocumentPosition(layer)&Node.DOCUMENT_POSITION_FOLLOWING))x.remove()});layer.classList.remove('next');skip.style.color=fg;},{once:false});}

if (intro) {
  skip.onclick = closeIntro;
  if (location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    closeIntro();
  } else {
    introTimers.push(
      setTimeout(()=>stage('Hello.','#c9a28c','#42484e'),500),
      setTimeout(()=>stage('Ciao.','#f4f1ec','#42484e'),1400),
      setTimeout(()=>stage('Hola.','#42484e','#f4f1ec'),2300),
      setTimeout(()=>stage('Frank Arndt.','#c9a28c','#42484e'),3200),
      setTimeout(closeIntro,4100),
    );
  }
}

const isFilePreview = location.protocol === 'file:';
if (isFilePreview) {
  document.querySelectorAll('a[href]').forEach(link => {
    if (link.protocol === 'file:' && link.pathname.endsWith('/')) link.pathname += 'index.html';
  });
}

const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(e=>obs.observe(e));

(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new WeakMap();
  let openProject = null;

  function panelSize(panel) {
    return {
      height: panel.getBoundingClientRect().height,
      paddingBottom: parseFloat(getComputedStyle(panel).paddingBottom),
    };
  }

  function setExpanded(project, expanded) {
    const panel = project.nextElementSibling;
    const start = panel.hidden ? { height: 0, paddingBottom: 0 } : panelSize(panel);
    animations.get(panel)?.cancel();
    animations.delete(panel);
    panel.classList.remove('detail--sliding');

    project.setAttribute('aria-expanded', String(expanded));
    project.querySelector('.arrow').textContent = expanded ? '−' : '↗';
    if (!expanded && panel.contains(document.activeElement)) {
      project.focus({ preventScroll: true });
    }
    panel.inert = !expanded;

    if (reducedMotion.matches || typeof panel.animate !== 'function') {
      panel.hidden = !expanded;
      return;
    }

    panel.hidden = false;
    const end = expanded ? panelSize(panel) : { height: 0, paddingBottom: 0 };
    if (start.height === end.height) {
      panel.hidden = !expanded;
      return;
    }

    panel.classList.add('detail--sliding');
    const animation = panel.animate(
      [
        { height: `${start.height}px`, paddingBottom: `${start.paddingBottom}px` },
        { height: `${end.height}px`, paddingBottom: `${end.paddingBottom}px` },
      ],
      { duration: 320, easing: 'cubic-bezier(.25,.65,.3,1)', fill: 'both' },
    );
    animations.set(panel, animation);
    animation.finished.then(() => {
      if (animations.get(panel) !== animation) return;
      panel.hidden = !expanded;
      panel.classList.remove('detail--sliding');
      animations.delete(panel);
      animation.cancel();
    }, () => {
      // A newer selection can interrupt the animation.
    });
  }

  document.querySelectorAll('.project').forEach((project, index) => {
    const panel = project.nextElementSibling;
    panel.id ||= `project-preview-${index + 1}`;
    panel.inert = panel.hidden;
    project.setAttribute('aria-controls', panel.id);
    project.querySelector('.arrow').setAttribute('aria-hidden', 'true');

    function toggle() {
      const next = openProject === project ? null : project;
      if (openProject) setExpanded(openProject, false);
      openProject = next;
      if (openProject) setExpanded(openProject, true);
    }

    project.addEventListener('click', toggle);
    project.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      if (!event.repeat) toggle();
    });
  });
})();
function updateNav(){let active=null;const sub=document.body.classList.contains('subroute'),legal=document.querySelector('.legal-page:not([hidden])');const footer=document.querySelector('#contact');const atBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-4;const contactVisible=footer.getBoundingClientRect().top<=innerHeight*.45||(atBottom&&footer.getBoundingClientRect().top<innerHeight);if(contactVisible)active='#contact';else if(sub&&!legal)active='#projekte';else{for(const [hash,id] of [['#about','#about'],['#projekte','#work'],['#about','#career']]){const target=document.querySelector(id);if(target&&!target.hidden&&target.getBoundingClientRect().top<=innerHeight*.45)active=hash;}}document.querySelectorAll('.links a,.menu-panel a').forEach(link=>{if(link.hash===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})}addEventListener('scroll',updateNav,{passive:true});addEventListener('resize',updateNav);updateNav();

(()=>{const btn=document.querySelector('.menu-dot'),panel=document.querySelector('.menu-panel'),shade=document.querySelector('.menu-shade'),links=[...panel.querySelectorAll('a')];function sync(){const sub=document.body.classList.contains('subroute'),threshold=sub?document.querySelector('.subpage-header').offsetHeight:Math.max(80,document.querySelector('.hero').offsetHeight-100);btn.classList.toggle('show',scrollY>threshold);updateNav()}function set(open,focus=true){document.body.classList.toggle('menu-open',open);btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');panel.inert=!open;if(open){updateNav();(links.find(a=>a.hasAttribute('aria-current'))||links[0]).focus();}else if(focus)btn.focus()}btn.onclick=()=>set(btn.getAttribute('aria-expanded')!=='true');shade.onclick=()=>set(false);links.forEach(a=>a.addEventListener('click',()=>set(false,false)));document.addEventListener('keydown',e=>{if(btn.getAttribute('aria-expanded')!=='true')return;if(e.key==='Escape')set(false);if(e.key==='Tab'){const items=[btn,...links],i=items.indexOf(document.activeElement);if(e.shiftKey&&i===0){e.preventDefault();items.at(-1).focus()}else if(!e.shiftKey&&i===items.length-1){e.preventDefault();btn.focus()}}});addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);sync()})();

(() => {
  const home = document.querySelector('#portfolio-home');
  if (!home) return;

  const pages = document.querySelector('#portfolio-pages');
  const hero = document.querySelector('.hero');
  let wasSub = false;

  function route() {
    const hash = location.hash;
    if (hash === '#projekt-auftragsautomatisierung') {
      const file = isFilePreview ? 'index.html' : '';
      location.replace(`projekte/auftragsautomatisierung/${file}`);
      return;
    }

    const id = hash === '#projekte' ? 'project-list' : hash.slice(1);
    const candidate = document.getElementById(id);
    const target = candidate?.matches('#portfolio-pages > .subpage') ? candidate : null;
    const sub = target !== null;
    hero.hidden = sub;
    home.hidden = sub;
    pages.hidden = !sub;
    pages.querySelectorAll('.subpage').forEach(page => { page.hidden = page !== target; });
    document.body.classList.toggle('subroute', sub);

    if (sub) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      });
      if (!closed) closeIntro();
    } else if (wasSub) {
      requestAnimationFrame(() => {
        if (candidate) candidate.scrollIntoView();
        else window.scrollTo(0, 0);
      });
    }

    wasSub = sub;
    dispatchEvent(new Event('scroll'));
  }

  addEventListener('hashchange', route);
  route();
})();

(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.documentElement.classList.add('motion-ready');const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;entry.target.classList.add('motion-visible');observer.unobserve(entry.target)}),{threshold:.35});document.querySelectorAll('.case-metrics').forEach(group=>{[...group.children].forEach((item,index)=>item.style.setProperty('--motion-order',index));observer.observe(group)})})();
