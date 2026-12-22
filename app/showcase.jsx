"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Minus, Pause, Play, Plus } from "lucide-react";

export function Opening() {
  const [paused, setPaused] = useState(false);
  return <>
    <svg className="letter-opening" aria-hidden="true" focusable="false">
      <defs><mask id="opening-cut"><rect width="100%" height="100%" fill="white" />
        <svg width="100%" height="100%" viewBox="-650 -208 1300 416">
          <g className="opening-type"><ellipse cx="0" cy="0" rx="21" ry="34" fill="black"/></g>
        </svg></mask></defs>
      <g mask="url(#opening-cut)"><rect width="100%" height="100%" fill="#282828"/>
        <svg width="100%" height="100%" viewBox="-650 -208 1300 416">
          <g className="opening-type" fill="#f5f5f5" fontFamily="Georgia,serif" fontSize="126">
            <text x="-51" y="44" textAnchor="end" textLength="343" lengthAdjust="spacingAndGlyphs">JS INFRA</text>
            <text x="-51" y="44" textLength="100" lengthAdjust="spacingAndGlyphs">D</text>
            <text x="51" y="44" textLength="343" lengthAdjust="spacingAndGlyphs">ESIGN</text>
          </g>
        </svg>
      </g>
    </svg>
    <button type="button" className="hero-motion round-link" aria-label={paused ? "Play hero motion" : "Pause hero motion"} aria-pressed={paused} onClick={()=>setPaused(!paused)}>
      {paused ? <Play size={16}/> : <Pause size={16}/>}
    </button>
  </>;
}

export function StudioFigures({ figures }) {
  const { rows } = figures;
  const ref = useRef(null);
  const [elapsed, setElapsed] = useState(Infinity);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const section = ref.current;
    if (!section || !window.IntersectionObserver) return;
    let frame;
    let played = false;
    const duration = 1480 + (rows.length - 1) * 120;
    const triggerRatio = .18;
    const observer = new IntersectionObserver(entries => {
      if (preference.matches) return;
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          cancelAnimationFrame(frame);
          played = false;
          setElapsed(0);
        } else if (!played && entry.intersectionRatio >= triggerRatio) {
          played = true;
          setElapsed(0);
          const start = performance.now();
          function advance(now) {
            const time = now - start;
            setElapsed(time);
            if (time < duration) frame = requestAnimationFrame(advance);
          }
          frame = requestAnimationFrame(advance);
        }
      }
    }, { threshold: [0, triggerRatio] });
    function configureMotion() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      played = false;
      setElapsed(Infinity);
      if (!preference.matches) observer.observe(section);
    }
    configureMotion();
    preference.addEventListener("change", configureMotion);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", configureMotion);
    };
  }, [rows.length]);

  return <div className="figure-section editorial-wrap" ref={ref} data-scroll-scene="">
    <dl className="studio-figures">
      {rows.map(({ label, value, suffix }, index) => {
        const fraction = Math.max(0, Math.min(1, (elapsed - index * 120) / 1480));
        const progress = 1 - (1 - fraction) ** 3;
        return <div key={label} style={{"--figure-order": index}}>
          <dt>{label}</dt>
          <dd aria-label={String(value) + (suffix || "")}>
            <span aria-hidden="true">{Math.round(value * progress)}<small>{suffix}</small></span>
          </dd>
        </div>;
      })}
    </dl>
  </div>;
}

export function RoomCarousel({ items }) {
  const [index,select] = useState(0);
  const [previous,setPrevious] = useState(null);
  const [playing,setPlaying] = useState(false);
  const stage = useRef(null);
  const [inView,setInView] = useState(false);
  useEffect(()=>{
    if (!stage.current) return;
    const observer = new IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:.3});
    observer.observe(stage.current);
    return ()=>observer.disconnect();
  },[items.length]);
  useEffect(()=>{
    if (!playing || !inView || items.length < 2) return;
    const timer = setInterval(()=>{
      if (!document.hidden) {
        setPrevious(index);
        select((index+1)%items.length);
      }
    },4800);
    return ()=>clearInterval(timer);
  },[playing,inView,index,items.length]);
  if (!items.length) return null;
  const active = items[index], next = items[(index+1)%items.length];
  function move(step) {
    setPlaying(false);
    setPrevious(index);
    select((index+step+items.length)%items.length);
  }
  return <section className="room-carousel" data-scroll-scene="" aria-label="Featured project carousel" aria-roledescription="carousel">
    <div className="carousel-stage" ref={stage}>
      {previous !== null && <Image src={items[previous].cover.src} alt="" fill sizes="100vw" />}
      <div className={"carousel-scene"+(previous!==null?" arriving":"")} key={active.slug}>
        <Image src={active.cover.src} alt={active.cover.alt} fill sizes="100vw" />
      </div>
      {items.length>1 && <button className="room-window" type="button" aria-label={"Next room: "+next.title} onClick={()=>move(1)}>
        <Image src={next.cover.src} alt="" fill sizes="180px" /><span><b>{next.title}</b><ArrowUpRight size={13} aria-hidden="true"/></span>
      </button>}
      <div className="room-card">
        <div key={active.slug} className="room-copy" aria-live="polite"><p className="section-kicker">{active.location || active.kind}</p>
          <h2><Link href={"/projects/"+active.slug}>{active.title} <ArrowUpRight size={18}/></Link></h2>
          <p>{active.detail}</p><strong>{active.budget ? "Budget · "+active.budget : "Budget on request"}</strong>
        </div>
        {items.length>1 && <div className="room-controls"><button aria-label="Previous project" onClick={()=>move(-1)}><ArrowLeft size={18}/></button>
          <button aria-label="Next project" onClick={()=>move(1)}><ArrowRight size={18}/></button>
          <button aria-label={playing ? "Pause room tour" : "Play room tour"} aria-pressed={playing} onClick={()=>setPlaying(!playing)}>{playing ? <Pause size={16}/> : <Play size={16}/>}</button>
          <span className="room-position" aria-label={`Project ${index+1} of ${items.length}`}>{index+1} / {items.length}</span></div>}
      </div>
    </div>
  </section>;
}

export function PlaceSelector({ items }) {
  const places = [...new Set(items.map(item=>item.kind))];
  const [kind,setKind] = useState(places[0]);
  const [hovered,setHovered] = useState(null);
  const selectedKind = hovered || kind;
  const subset = items.filter(item=>item.kind===selectedKind);
  const [slug,setSlug] = useState("");
  const active = subset.find(item=>item.slug===slug) || subset[0];
  if (!active) return null;
  return <section id="services" className="editorial-wrap place-selector" data-scroll-scene="" onPointerLeave={()=>setHovered(null)}>
    <div className="place-copy"><p className="section-kicker">Explore by space</p><h2>Design for <em>everyday places.</em></h2>
      <div className="place-tabs" role="group" aria-label="Project categories">{places.map(place=><button key={place}
        aria-pressed={kind===place} data-preview={selectedKind===place}
        onPointerEnter={event=>{if(event.pointerType==="mouse") setHovered(place);}}
        onClick={()=>{setKind(place);setHovered(null);setSlug("");}}>{place}</button>)}</div>
      <div key={active.slug} className="place-description"><h3>{active.service}</h3><p>{active.detail}</p></div>
      <Link href="/projects" className="line-link">View all projects <ArrowUpRight size={16}/></Link>
    </div>
    <div className="place-list" key={selectedKind}>{subset.map(item=><div key={item.slug}>
      <button aria-expanded={item.slug===active.slug} aria-controls={"space-"+item.slug}
        onClick={()=>{setKind(selectedKind);setHovered(null);setSlug(item.slug);}}>
        {item.title}{item.slug===active.slug?<Minus size={16} aria-hidden="true"/>:<Plus size={16} aria-hidden="true"/>}
      </button>
      <div id={"space-"+item.slug} hidden={item.slug!==active.slug}>
        <Link className={item.cover?"place-photo":"line-link place-text-link"} href={"/projects/"+item.slug} aria-label={"Explore "+item.title}>
          {item.cover && <Image src={item.cover.src} alt={item.cover.alt} fill sizes="(max-width:700px) 92vw, 44vw"/>}
          <span>Explore project <ArrowUpRight size={14} aria-hidden="true"/></span>
        </Link>
      </div>
    </div>)}</div>
  </section>;
}
