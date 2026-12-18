import React from 'react';
import SplitText from './SplitText';

function Lettering({children,tag='span',className=''}) {
  return <SplitText text={children} tag={tag} className={className} effect="rise" splitType="chars"
    delay={50} duration={1.25} staggerFrom="start" trigger="view" hoverEffect="lift" loop={false}
    mask={false} threshold={0.1} rootMargin="0px" textAlign="inherit" />;
}
export default function HeroText() {
  return <div className="heroText">
    <Lettering tag="b" className="kicker">DR. ANUSHA &amp; MR. SUJEEWA INVITE YOU</Lettering>
    <h1><Lettering>Christmas</Lettering><br/><Lettering tag="i">with our family</Lettering></h1>
    <span className="lineStar" aria-hidden="true">✧</span>
    <p><Lettering>Saturday, 26 December 2026</Lettering><br/>
      <Lettering>9:00 am · Katubedda, Moratuwa</Lettering></p>
    <a className="under" href="#welcome"><Lettering>Read your invitation</Lettering></a>
  </div>;
}
