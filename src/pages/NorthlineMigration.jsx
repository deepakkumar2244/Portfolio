import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '../components/story/migration.css';

const chapters = [
  { id:'sky', name:'Intro', units:3 },
  { id:'birds', name:'What I build', units:7 },
  { id:'ice', name:'Agra', units:6 },
  { id:'journey', name:'Work', units:10 },
];
const blocks = [
  {
    range:[0,2.72], place:'bottom', title:['I design and ship','complete products.'],
    description:'Smart contracts, backend systems, web and Android apps, admin panels and the cloud they run on. A technical partner for founders, agencies and product teams.',
    links:[['View work','/portfolio']],
  },
  {
    range:[3.28,6.45], place:'left', title:['End-to-end AI','automation systems.'],
    description:'All-in-one AI automation services, from the workflow to the running system.',
    links:[['Explore services','/services']],
  },
  {
    range:[6.45,9.69], place:'left', title:['I own','the whole system.'],
    description:"I don't just write code that's handed to me. I own the system: the data model, the contracts, the APIs, the deployment, and the details that make a product feel fast and trustworthy.",
    links:[['How I work','/services']],
  },
  {
    range:[10.33,15.72], place:'right', title:['Agra, India'], kicker:'Based in',
    description:'Home of the Taj Mahal, and of the code behind seven live platforms.',
    links:[['About me','/about']],
  },
  {
    range:[16.34,27], place:'bottom', title:['And more','on the way.'],
    description:'FinTech, OTT, commerce, real estate. Always building the next one.',
    links:[['All work','/portfolio'],['How I work','/services'],['About me','/about']],
  },
];
const stages=[0,3,10,16];
const scrollScale = .36;
const nav=[0,1,2,3];

function windAudio() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return null;
  const context = new Audio();
  const filter = context.createBiquadFilter();
  filter.type='lowpass';filter.frequency.value=550;
  const gain=context.createGain();gain.gain.value=.22;
  const buffer=context.createBuffer(1,context.sampleRate*4,context.sampleRate);
  const wave=buffer.getChannelData(0);
  for(let i=0,last=0;i<wave.length;i++){ last=(last+(Math.random()*2-1)*.03)/1.03;wave[i]=last*3.1; }
  const source=context.createBufferSource();source.buffer=buffer;source.loop=true;
  source.connect(filter).connect(gain).connect(context.destination);
  const lfo=context.createOscillator(), depth=context.createGain();
  lfo.frequency.value=.07;depth.gain.value=180;lfo.connect(depth).connect(filter.frequency);
  lfo.start();source.start();
  return context;
}

export default function NorthlineMigration() {
  const root=useRef(null), canvas=useRef(null), scene=useRef(null), audio=useRef(null);
  const [ready,setReady]=useState(false);
  const [nearby,setNearby]=useState(false);
  const [still,setStill]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [sceneFailed,setSceneFailed]=useState(false);
  const [sound,setSound]=useState(false);
  const [active,setActive]=useState(0);
  const [chapter,setChapter]=useState(0);
  const [lens,setLens]=useState(false);

  useEffect(()=>{
    document.body.classList.add('is-migration');
    const pref=matchMedia('(prefers-reduced-motion: reduce)');
    const change=e=>setStill(e.matches);
    pref.addEventListener('change',change);
    return ()=>{
      pref.removeEventListener('change',change);
      document.body.classList.remove('is-migration');
      if(audio.current)audio.current.close().catch(()=>{});
    };
  },[]);

  useEffect(()=>{
    const target=root.current;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      setNearby(true);observer.disconnect();
    },{rootMargin:'75% 0px'});
    observer.observe(target);
    return ()=>observer.disconnect();
  },[]);

  useEffect(()=>{
    if(!nearby || still || sceneFailed)return;
    let stop=false;
    const lose=(event)=>{ event.preventDefault();
    event.stopPropagation(); if(!stop)setSceneFailed(true); };
    const target=canvas.current;
    target.addEventListener('webglcontextlost',lose);
    import('../components/story/migrationScene').then(({startMigration})=>{
      if(stop)return;
      scene.current=startMigration(target,()=>setReady(true));
      const height=target.offsetHeight || innerHeight;
      scene.current.seek(Math.max(0,-root.current.getBoundingClientRect().top/(height*scrollScale)),true);
    }).catch(()=>{if(!stop)setSceneFailed(true);});
    return ()=>{
      stop=true;target.removeEventListener('webglcontextlost',lose);
      scene.current?.dispose();scene.current=null;
    };
  },[nearby,still,sceneFailed]);

  useEffect(()=>{
    let frame=0;
    const sample=()=>{
      frame=0;
      const h=root.current.querySelector('.migration__stage').offsetHeight || innerHeight;
      const progress=Math.max(0,-root.current.getBoundingClientRect().top/(h*scrollScale));
      scene.current?.seek(progress);
      const phase=stages.reduce((n,stop,i)=>progress>=stop?i:n,0);
      const block=blocks.findIndex(({range})=>progress>=range[0] && progress<range[1]);
      setActive(block);
      setChapter(phase);
      setLens(progress>15.28 && progress<16.18);
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(sample);};
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
    schedule();
    return ()=>{ cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule); };
  },[]);

  const jump=(i)=>{
    const height=root.current.querySelector('.migration__stage').offsetHeight;
    const top=root.current.getBoundingClientRect().top+scrollY+height*scrollScale*(stages[i]+(i===0?0:1.1));
    if(window.__lenis && !still)window.__lenis.scrollTo(top,{duration:1.6});
    else window.scrollTo({top,behavior:'instant'});
  };
  const skipToWork=(event)=>{
    if(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)return;
    const work=document.getElementById('selected-work');
    if(!work)return;
    event.preventDefault();
    event.stopPropagation();
    const top=work.getBoundingClientRect().top+scrollY-86;
    if(window.__lenis)window.__lenis.scrollTo(top,{immediate:true,force:true});
    else window.scrollTo({top,behavior:'instant'});
  };
  const toggleSound=async ()=>{
    try {
      if(sound) { await audio.current?.suspend(); setSound(false); }
      else { audio.current ||= windAudio(); if(audio.current){await audio.current.resume();setSound(true);} }
    } catch { setSound(false); }
  };

  return (
    <section id="northline-migration" ref={root} className="migration" aria-label="Portfolio introduction and Northline Migration" data-shape="dust" data-particle-opacity="0">
      <div className="migration__stage" data-chapter={chapter+1} data-render={ready && !still && !sceneFailed?'webgl':'static'}
        onPointerMove={(e)=>scene.current?.point(e.clientX/innerWidth,1-e.clientY/innerHeight)}>
        <div className="migration__fallback" aria-hidden="true" />
        <canvas ref={canvas} className="migration__canvas" aria-hidden="true" />
        <div className="migration__wash" aria-hidden="true" />

        <header className="migration__header">
          <span className="migration__brand">Northline<br />Migration</span>
          <a className="migration__type migration__skip" href="#selected-work" onClick={skipToWork}>Skip to work <span aria-hidden="true">↓</span></a>
        </header>
        <nav className="migration__nav" aria-label="Migration chapters">
          {nav.map(i=><button key={i} onClick={()=>jump(i)} aria-current={chapter===i?'step':undefined}>{chapters[i].name}</button>)}
        </nav>

        {blocks.map(({title,kicker,description,place,links},i)=>{
          return (
            <div key={title[0]} className={`migration__copy migration__copy--${place}`} data-active={i===active} aria-hidden={i!==active} inert={i!==active?true:undefined}>
              <h2>{title.map(line=><span key={line}>{line}</span>)}</h2>
              {kicker&&<p className="migration__kicker">{kicker}</p>}
              {description&&<p className="migration__description">{description}</p>}
              <div className="migration__actions">
                {links.map(([label,href])=><Link key={label} to={href}>{label} <span aria-hidden="true">→</span></Link>)}
              </div>
            </div>
          );
        })}
        {!still&&<div className="migration__lens" data-show={lens} aria-hidden="true">
          <svg viewBox="0 0 300 300" fill="none">
            <circle cx="150" cy="150" r="146" strokeDasharray="420 22 3 30" />
            <circle cx="150" cy="150" r="134" opacity=".6" strokeDasharray="2 6" />
            <path d="M150 118v14m0 36v14m-32-32h14m36 0h14" />
          </svg>
          <span>Ice crystals <small>200x zoom</small></span>
        </div>}
        <div className="migration__bottom">
          <span className="migration__index">0{chapter+1} / 04</span>
          {chapter===0&&<span className="migration__scroll">Scroll to explore<i /></span>}
          <button className="migration__sound" aria-pressed={sound} onClick={toggleSound}>{sound?'Sound on':'Sound off'}</button>
        </div>
      </div>
      <div className="migration__track" aria-hidden="true">
        {chapters.map(({id,units})=><div key={id} id={`migration-${id}`} style={{height:`${units*100*scrollScale}svh`}}>{id==='birds'&&<div id="ai-automation" />}</div>)}
      </div>
    </section>
  );
}
