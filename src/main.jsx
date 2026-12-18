import TiltedCard, { TiltedCardLayer } from './TiltedCard';
import './celebration.css';
import PaperMotion from './PaperMotion';
import React,{useState,useEffect,useRef} from 'react';import {createRoot} from 'react-dom/client';import {MotionConfig,motion,useReducedMotion} from 'framer-motion';
import PixelCard from './PixelCard';import PixelSnow from './PixelSnow';import Flight,{FLIGHT_MS} from './Flight';import Journey,{JourneyStop} from './Journey';
import HeroMedia from './HeroMedia';
import Words from './Words';
import ScrollReveal from './ScrollReveal';
import ScrollLine from './ScrollLine';
import HeroText from './HeroText';
import useInvitationAudio from './useInvitationAudio';
const P=window.party, start=new Date(P.date+'T'+P.time+':00'+P.offset);
function clock(s){const[h,m]=s.split(':');return (+h%12||12)+':'+m+' '+(+h<12?'am':'pm')}
function Countdown(){const[now,set]=useState(Date.now());useEffect(()=>{const n=setInterval(()=>set(Date.now()),1000);return()=>clearInterval(n)},[]);const s=Math.max(0,Math.floor((start-now)/1000));return <div className="count">{[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map((v,i)=><div key={i}><strong>{String(v).padStart(2,'0')}</strong><small>{['Days','Hours','Minutes','Seconds'][i]}</small></div>)}</div>}
function DateTicket() {
  const [opened, setOpened] = useState(0);
  const pieces = new Intl.DateTimeFormat('en-GB', {timeZone:P.timezone, day:'numeric', month:'long', year:'numeric'}).formatToParts(start);
  const values = ['day', 'month', 'year'].map(type => pieces.find(part => part.type === type).value);
  return <div className="bellDates"><div className="bellRow">
    {['Day', 'Month', 'Year'].map((label, i) => <button key={label} type="button" className={'dateBell ' + (i < opened ? 'isOpen' : i === opened ? 'isNext' : 'isWaiting')}
      disabled={i !== opened} aria-label={i < opened ? label + ': ' + values[i] : 'Reveal '+label.toLowerCase()}
      onClick={() => setOpened(i + 1)}>
      <span className="bellStage"><img src="media/bell.webp" alt="" width="110" height="160" />
        {i < opened && <strong>{values[i]}</strong>}</span>
      <span className="bellName">{label}</span>
    </button>)}
  </div><span role="status" className="sr">{opened ? values.slice(0,opened).join(' ') : 'Start with the day bell.'}</span>
  {opened === 3 && <motion.div className="afterDate" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}>
    <p className="dateVenue">At <a href="#venue">{P.venue}</a><span aria-hidden="true"> · </span><time>{clock(P.time)}–{clock(P.endTime)}</time></p>
    <Countdown/><a className="pill calendarBtn" href="Christmas-by-Candlelight.ics" download="Christmas-by-Candlelight.ics">Add to calendar</a>
  </motion.div>}</div>
}
function RevealPanel({ children, className }) {
  return <motion.div className={className} initial={{opacity:.7,y:12}} whileInView={{opacity:1,y:0}}
    viewport={{ once:true, amount:.1 }} transition={{duration:.55, ease:'easeOut'}}>{children}</motion.div>;
}
const card={colors:['#f8fafc','#f1f5f9','#cbd5e1'],glowColor:'#cbd5e1',shape:'square',origin:'center',gap:5,pixelSize:2,speed:35,revealDuration:600,spotlight:.5,glow:.5,opacity:.35,fade:.7,trigger:'hover',radius:24,clickPulse:true,intro:true,theme:'dark'};
function App(){const [stage,set]=useState('wrapped'),track=useInvitationAudio(),bow=useRef(),home=useRef(),timer=useRef();const reduced=useReducedMotion(),film=useRef();useEffect(()=>{const v=film.current;if(!v)return;const o=new IntersectionObserver(([e])=>{if(!e.isIntersecting&&!document.fullscreenElement)v.pause()});o.observe(v);return()=>o.disconnect()},[stage]);useEffect(()=>{document.body.classList.toggle('locked',stage!=='open');return()=>document.body.classList.remove('locked')},[stage]);useEffect(()=>()=>clearTimeout(timer.current),[]);
function finish(){clearTimeout(timer.current);track.enter();set('open');window.scrollTo({top:0,behavior:'instant'});requestAnimationFrame(()=>home.current?.focus({preventScroll:true}))}
function open(){if(stage!=='wrapped')return;set('flight');track.greet();timer.current=setTimeout(finish,reduced?650:FLIGHT_MS)}
function replay(){track.reset();clearTimeout(timer.current);set('wrapped');window.scrollTo({top:0,behavior:'instant'});requestAnimationFrame(()=>bow.current?.focus({preventScroll:true}))}
const q=encodeURIComponent(P.venue+', '+P.locality);
return <><audio src={track.greeting} preload="auto" ref={track.audio} onEnded={track.startMusic}/><div className="snow" aria-hidden="true"><PixelSnow color="#ffffff" variant="snowflake" density={.5} speed={1} wind={.25} flakeSize={1} pixelSize={3} glow={.8} mouseInteraction sway={.5} twinkle={.35} accumulate={false} depth={.6} brightness={1} fade={0} opacity={1} intro lightMode={false} paused={!!reduced}/></div>
{stage!=='open'&&<div className={'cover '+(stage==='flight'?'opening':'')} role="dialog" aria-modal="true" aria-labelledby="giftTitle"><div className="wrap"/><div className="half left"/><div className="half right"/><div className="frame"/><div className="brand"><img src="media/hk-wordmark.webp" alt="HK Homoeopathy"/></div><button className="sound" aria-pressed={track.sound} onClick={track.toggle}>♫　Sound {track.sound?'on':'off'}</button><div className="tag"><div className="eye"/><b className="kicker">A GIFT FOR YOU</b><h1 id="giftTitle">Christmas Party <i>Invitation</i></h1><em>With love, Dr. Anusha &amp; family</em></div>{stage==='wrapped'?<><button className="bow" ref={bow} onClick={open} aria-label="Untie the centre bow and open the invitation"><span className="tapHand" aria-hidden="true"><svg viewBox="0 0 48 56"><path d="M17 4c2.600 0 4.500 2 4.500 4.600V24c1-2.600 7-2.600 7.500 1 1.500-2.300 6.500-1.800 7 1.500 2-1.800 6.500-.8 6.500 3.200V38c0 9-6 15-14.500 15h-3c-5 0-8-2-11-6L5.500 35.500c-2.500-3.500 2-7.500 5.500-4.500l1.500 1.8V8.600C12.500 6 14.400 4 17 4Z"/></svg></span></button><span className="unwrapHint" aria-hidden="true">Tap the bow to unwrap</span></>:<><div className="sky"><Flight assetBase="media"/></div><button className="skip" onClick={finish}>Skip opening</button></>}</div>}
{stage!=='wrapped'&&<div className="letter" inert={stage!=='open'?true:undefined}><ScrollLine/>{stage==='open' && <button className="musicControl" onClick={track.toggle}
    aria-label={track.blocked ? 'Play background music' : track.sound ? 'Mute background music' : 'Unmute background music'}
    aria-pressed={track.sound && !track.blocked}><span aria-hidden="true">♫</span> {track.blocked ? 'Play music' : track.sound ? 'Music on' : 'Music off'}</button>}<main>{stage === "open" && <PaperMotion/>}
<section id="home" className="home" ref={home} tabIndex="-1"><HeroMedia active={stage==='open'} reduced={reduced}/><div className="heroShade"/><div className="homeBorder"/>{stage==='open'&&<HeroText/>}</section>
<section id="welcome" className="welcome"><div><ScrollReveal as="b" className="kicker">TO OUR DEAR FRIENDS</ScrollReveal><ScrollReveal as="h2">Come celebrate <i>with us.</i></ScrollReveal><ScrollReveal as="p">Please join us on the morning of 26 December at HK Homoeopathy. We’ll cut the Christmas cake, share a Christmas message and celebrate our prize winners together.</ScrollReveal><ScrollReveal as="i" className="signature">With love, Dr. Anusha and Mr. Sujeewa</ScrollReveal></div></section>
<section className="split date" id="date"><div><ScrollReveal as="b" className="kicker">SAVE THE DATE</ScrollReveal><ScrollReveal as="h2">Ring in the <i>date.</i></ScrollReveal><ScrollReveal as="p">Tap the three bells, left to right, to find out when we’re meeting.</ScrollReveal></div><RevealPanel><DateTicket/></RevealPanel></section>
<section className="party" id="party"><div><ScrollReveal as="b" className="kicker">CHRISTMAS CELEBRATION 2026</ScrollReveal>
  <ScrollReveal as="h2">Official programme</ScrollReveal>
  <p className="agendaDate">26 December 2026</p><p className="agendaVenue">{P.venue}</p>
</div>
<Journey>{P.programme.map(([time,label,speaker,end],i)=>
  <JourneyStop key={time} index={i}>
    <span className="stop" aria-hidden="true">{i+1}</span>
    <PixelCard {...card} className="eventCard">
      <div className="event">
        <div className="eventTop"><time dateTime={time}>{clock(time)}{end && ' – '+clock(end)}</time></div>
        <h3>{label}</h3>
        {speaker && <p>{speaker}</p>}
      </div>
    </PixelCard>
  </JourneyStop>)}
</Journey></section>
<section className="story" id="story"><div><ScrollReveal as="b" className="kicker">THE CHRISTMAS STORY</ScrollReveal><ScrollReveal as="h2">A light in <i>Bethlehem.</i></ScrollReveal><ScrollReveal as="p">Journey to Bethlehem with Mary and Joseph, meet baby Jesus, and follow the shepherds beneath the stars.</ScrollReveal></div><RevealPanel className="film"><video ref={film} onPlay={track.duck} onPause={track.unduck} onEnded={track.unduck} playsInline controls preload="metadata" poster="media/nativity-poster.webp" aria-label="A light in Bethlehem, a 28-second illustrated Nativity film" src="media/nativity-story.mp4"/></RevealPanel></section>
<section className="meaning" id="meaning"><div><ScrollReveal as="b" className="kicker">WHAT IS TRUE CHRISTMAS?</ScrollReveal><ScrollReveal as="h2">It’s in what we <i>share.</i></ScrollReveal><ScrollReveal as="p">Beyond the lights and wrapping paper, Christmas is a chance to notice who needs us, and to give a little of what we have.</ScrollReveal></div><div className="chapters">{[
  ['Give with the heart','A gift need not be costly. What matters is that someone knows you thought of them.'],
  ['Share a meal','A warm plate and a place to sit can turn an ordinary evening into Christmas.'],
  ['Care for those in need','Food, clothes or school books can lift a real weight from a struggling family.'],
  ['Make time for people','Visit an elder, call an old friend, listen a little longer.']
].map(([title,text],i)=>
  <TiltedCard key={title} imageSrc={'media/care-'+(i+1)+'.jpg'} altText={title}
    containerHeight="clamp(275px, 30vw, 340px)" imageWidth="100%" imageHeight="100%"
    rotateAmplitude={12} scaleOnHover={1.05} glare={0.5} shadow={0.5} radius={20}
    showTooltip={false} className="reflection"
    backContent={<div className="reflectionText"><h3>{title}</h3><p>{text}</p><span>Back to photo</span></div>}>
    <TiltedCardLayer depth={30} className="reflectionLabel">
      <h3>{title}</h3><span>Tap to read</span>
    </TiltedCardLayer>
  </TiltedCard>)}</div></section>
<Words/>
<section className="split venue" id="venue" tabIndex={-1}><div><ScrollReveal as="b" className="kicker">FIND THE CELEBRATION</ScrollReveal><ScrollReveal as="h2">Meet us in <i>Moratuwa.</i></ScrollReveal><ScrollReveal as="h3">{P.venue}</ScrollReveal><ScrollReveal as="p">{P.address}</ScrollReveal><a className="pill" href={'https://www.google.com/maps/dir/?api=1&destination='+q} target="_blank" rel="noreferrer">Get directions</a></div><RevealPanel className="map"><iframe title={'Map of '+P.venue} loading="lazy" src={'https://maps.google.com/maps?q='+q+'&z=15&output=embed'}/><a className="under" href={'https://www.google.com/maps/search/?api=1&query='+q} target="_blank" rel="noreferrer">Open in Google Maps</a></RevealPanel></section>
<section className="split hosts" id="hosts"><TiltedCard className="hostPortrait" imageSrc="media/family.webp"
  altText="Dr. Anusha and Mr. Sujeewa with their family" containerHeight="auto"
  imageHeight="100%" imageWidth="100%" radius="48% 48% 3% 3%"
  rotateAmplitude={12} scaleOnHover={1.05} glare={0.5} shadow={0.5} showTooltip={false}>
  <TiltedCardLayer depth={8} className="portraitTrim"/>
</TiltedCard>
<div><ScrollReveal as="b" className="kicker">ORGANISED WITH LOVE BY</ScrollReveal>
<ScrollReveal as="h2">Dr. Anusha Hemakumara &amp; Mr. Sujeewa Hemakumara</ScrollReveal>
<ScrollReveal as="p">Dr. Anusha is a senior homoeopathic practitioner and director of HK Homoeopathy Health Care Centre. She and Mr. Sujeewa look forward to welcoming you and your family this Christmas.</ScrollReveal>
<a className="pill visit" href="https://www.hkhomeopathy.lk/" target="_blank" rel="noopener">Visit us</a><br/><button className="under" onClick={replay}>Wrap the gift again</button></div></section></main><footer><span>Christmas with Dr. Anusha &amp; Mr. Sujeewa</span><i>Created by <a href="https://kalvera-digital.vercel.app/" target="_blank" rel="noopener">Kalvera Digital</a></i><a className="backTop" href="#home" aria-label="Back to top" title="Back to top">↑</a></footer></div>}</>}
createRoot(document.getElementById('root')).render(<MotionConfig reducedMotion="user"><App/></MotionConfig>);
