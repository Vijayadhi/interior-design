"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Reveal } from "./interactions";

const studies = [
  { image: "/images/courtyard-living.webp", title: "Courtyard light", alt: "Sunlight from a leafy courtyard falls across a linen sofa and walnut table", description: "Filtered daylight, pale stone and linen give this living room a softer edge." },
  { image: "/images/walnut-dining.webp", title: "Around the table", alt: "A warm walnut dining table with upholstered chairs and a sculptural pendant", description: "Walnut, woven upholstery and a low pendant bring warmth to the dining room." },
  { image: "/images/travertine-suite.webp", title: "Quiet textures", alt: "A travertine and oak vanity framed by a plaster arch", description: "Travertine, oak and brushed bronze give the suite depth in soft light." },
];

export function DesignStudies() {
  const [active, setActive] = useState(0);
  const study = studies[active];
  return <section id="studies" className="design-studies" aria-labelledby="studies-title">
    <div className="editorial-wrap">
      <Reveal className="studies-heading">
        <div><p className="section-kicker">Design studies</p><h2 id="studies-title">Small details, <em>felt every day.</em></h2></div>
        <p>Three interior concepts exploring how light, texture and materials shape the way a room feels.</p>
      </Reveal>
      <Reveal className="studies-layout">
        <div id="study-preview" className="study-preview" data-scroll-scene="">
          <div className="editorial-image study-image">
            {studies.map((item, index) => <Image key={item.image} src={item.image} alt={index === active ? item.alt : ""}
              aria-hidden={index !== active} data-active={index === active} fill sizes="(max-width: 760px) 100vw, 65vw" />)}
          </div>
          <div className="study-caption" aria-live="polite"><h3>{study.title}</h3><p>{study.description}</p></div>
        </div>
        <div className="study-options" role="group" aria-label="Choose a design study">
          {studies.map((item, index) => <button key={item.image} type="button" aria-pressed={index === active}
            aria-controls="study-preview" onClick={() => setActive(index)}>
            <span className="study-thumb"><Image src={item.image} alt="" fill sizes="(max-width: 760px) 30vw, 24vw" /></span><span>{item.title}</span>
          </button>)}
        </div>
      </Reveal>
    </div>
  </section>;
}

const word = "Infradesign";
const tilts = [-13, 9, -6, 14];

export function FooterSignature() {
  const [trail, setTrail] = useState([]);
  const previous = useRef({ x: 0, y: 0, time: -Infinity, id: 0 });

  function followPointer(event) {
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { clientX, clientY, currentTarget } = event;
    const last = previous.current;
    const time = performance.now();
    if (time - last.time < 120 || Math.hypot(clientX - last.x, clientY - last.y) < 50) return;

    const bounds = currentTarget.getBoundingClientRect();
    const id = last.id + 1;
    previous.current = { x: clientX, y: clientY, time, id };
    const impression = { id, x: clientX - bounds.left, y: clientY - bounds.top, study: studies[(id - 1) % studies.length] };
    setTrail(items => [...items.slice(-4), impression]);
  }

  return <Reveal className="footer-signature">
    <div className="signature-art" aria-hidden="true" onPointerMove={followPointer}>
      <div className="signature-word">{[...word].map((letter, index) => <span key={index} className="signature-letter"
        style={{ "--letter-delay": Math.min(index * 45, 380) + "ms", "--letter-photo": "url(" + studies[index % studies.length].image + ")" }}>
        <span>{letter}</span>
      </span>)}</div>
      {trail.map(({ id, x, y, study }) => <span className="signature-print" key={id}
        style={{ left: x, top: y, "--photo-tilt": tilts[(id - 1) % tilts.length] + "deg" }}
        onAnimationEnd={() => setTrail(items => items.filter(item => item.id !== id))}>
        <Image src={study.image} alt="" fill sizes="144px" />
      </span>)}
    </div>
  </Reveal>;
}
