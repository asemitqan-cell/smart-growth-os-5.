"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowLeft, Instagram, Play, Sparkles } from "lucide-react";

const horses = [
  { name: "سلالة من الأصالة", type: "الخيول العربية الأصيلة", note: "مساحة مخصصة لعرض بيانات الخيل المعتمدة وصورها الحقيقية." },
  { name: "جمال يتوارثه الزمن", type: "الهوية العربية", note: "تفاصيل الحضور، التكوين، والروح التي تميز الخيل العربي." },
  { name: "قصة تستحق أن تُروى", type: "من قلب المربط", note: "توثيق رحلتنا ومشاهد الحياة اليومية داخل المربط." },
];

export default function Home() {
  const [english, setEnglish] = useState(false);
  const t = english
    ? { nav: ["Our Story", "The Founder", "Horses", "Gallery", "Contact"], eyebrow: "A LEGACY IN EVERY STRIDE", title: "Where heritage\nmeets majesty.", sub: "AL YAQOUB ARABIAN HORSE STUD", cta: "Discover our story", story: "More than a stud.\nA living heritage.", storyText: "A place shaped by passion, patience, and deep respect for the Arabian horse. Every detail carries a story; every stride reflects a legacy.", founder: "The Founder", founderText: "The vision behind the journey. This space will feature the founder’s original portrait and his story, presented with the respect it deserves.", horses: "The spirit of the Arabian horse", gallery: "A glimpse into our world", contact: "Every great story begins with a connection.", contactText: "For inquiries and visits, connect with AL YAQOUB STUD.", footer: "AL YAQOUB STUD — ROOTED IN HERITAGE." }
    : { nav: ["حكايتنا", "المؤسس", "الخيول", "المعرض", "تواصل معنا"], eyebrow: "أَصَالَةٌ تَمْتَدُّ مَعَ كُلِّ خُطْوَة", title: "حيث تلتقي الأصالة\nبالمهابة.", sub: "مَرْبَط آل يَعْقُوب لِلْخُيُول العَرَبِيَّة الأَصِيلَة", cta: "اكتشف حكايتنا", story: "أكثر من مربط…\nإنها أصالة تُورَّث.", storyText: "هنا تصنع الشغفُ حكاية، وتصون العنايةُ إرثًا، ويحضر الخيل العربي في أبهى صوره. كل تفصيلة لها معنى، وكل خطوة تحمل تاريخًا.", founder: "الرؤية وراء الحكاية", founderText: "خلف كل رحلة عظيمة رؤية وشغف. هنا تُروى حكاية مؤسس المربط من خلال صورته الأصلية وكلمته، في مساحة تليق بحضوره.", horses: "روح الخيل العربي", gallery: "لمحات من عالمنا", contact: "لكل حكاية عظيمة بداية…", contactText: "للاستفسارات والزيارات، يسعدنا تواصلكم مع مربط آل يعقوب.", footer: "مَرْبَط آل يَعْقُوب — جُذُورٌ مِنَ الأَصَالَة." };

  return (
    <main className={english ? "site en" : "site"} dir={english ? "ltr" : "rtl"}>
      <header className="topbar">
        <a className="brand" href="#home" aria-label="AL YAQOUB STUD"><span className="brand-mark">𓃗</span><span><b>AL YAQOUB</b><small>ARABIAN HORSE STUD</small></span></a>
        <nav>{t.nav.map((item, i) => <a key={item} href={["#story", "#founder", "#horses", "#gallery", "#contact"][i]}>{item}</a>)}</nav>
        <button className="lang" onClick={() => setEnglish(!english)}>{english ? "العربية" : "ENGLISH"}</button>
      </header>

      <section className="hero" id="home">
        <div className="hero-image" />
        <div className="hero-shade" />
        <motion.div className="hero-content" initial={{ opacity: 0, y: 35 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1 }}>
          <span className="eyebrow"><i />{t.eyebrow}</span>
          <h1>{t.title.split("\n").map((line, i) => <span key={i}>{line}</span>)}</h1>
          <p className="hero-sub">{t.sub}</p>
          <a className="outline-link" href="#story">{t.cta}<ArrowLeft size={16} /></a>
        </motion.div>
        <div className="hero-bottom"><span>EST. AL YAQOUB</span><a href="#story"><ArrowDown size={17} /> SCROLL TO EXPLORE</a><span>ARABIAN HERITAGE</span></div>
        <div className="hero-index">01 <span>/</span> 05</div>
      </section>

      <section className="story section" id="story">
        <div className="section-kicker"><span>01</span><i /> THE LEGACY</div>
        <div className="story-grid">
          <h2>{t.story.split("\n").map((line, i) => <span key={i}>{line}</span>)}</h2>
          <div className="story-copy"><span className="gold-line" /><p>{t.storyText}</p><span className="signature">AL YAQOUB</span></div>
        </div>
        <div className="story-photo"><div className="photo-caption">A HERITAGE OF ELEGANCE <span>—</span> AL YAQOUB STUD</div></div>
      </section>

      <section className="founder section" id="founder">
        <div className="founder-visual"><div className="founder-placeholder"><Sparkles size={22}/><span>صورة المؤسس الأصلية</span><small>تُضاف الصورة المعتمدة هنا دون تعديل</small></div><span className="vertical-label">THE FOUNDER · AL YAQOUB</span></div>
        <div className="founder-copy"><div className="section-kicker"><span>02</span><i /> THE VISION</div><p className="overline">A PERSONAL LEGACY</p><h2>{t.founder}</h2><p>{t.founderText}</p><div className="founder-sign">AL YAQOUB</div></div>
      </section>

      <section className="horses section" id="horses">
        <div className="section-heading"><div><div className="section-kicker"><span>03</span><i /> THE HORSES</div><h2>{t.horses}</h2></div><p>BEAUTY. CHARACTER. HERITAGE.</p></div>
        <div className="horse-cards">{horses.map((horse, i) => <motion.article className="horse-card" key={horse.name} initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .12 }}><div className={"horse-art art-" + i}><span>0{i + 1}</span></div><div className="horse-info"><small>{horse.type}</small><h3>{horse.name}</h3><p>{horse.note}</p></div></motion.article>)}</div>
        <p className="disclaimer">ملاحظة: هذه مساحات تصميمية مؤقتة وليست بيانات أو أسماء خيول فعلية. تُستبدل ببيانات المربط المعتمدة.</p>
      </section>

      <section className="gallery section" id="gallery"><div className="section-kicker"><span>04</span><i /> MOMENTS & DETAILS</div><h2>{t.gallery}</h2><div className="gallery-grid"><div className="gallery-tile tile-one"><span>THE BEAUTY OF MOVEMENT</span></div><div className="gallery-tile tile-two"><span>ROOTED IN TRADITION</span></div><div className="gallery-tile tile-three"><span>THE SPIRIT WITHIN</span><Play size={27}/></div></div></section>

      <section className="contact" id="contact"><div className="contact-bg" /><div className="contact-content"><div className="section-kicker"><span>05</span><i /> GET IN TOUCH</div><h2>{t.contact}</h2><p>{t.contactText}</p><a className="outline-link" href="mailto:info@alyaqoubstud.com">{english ? "CONTACT THE STUD" : "تواصل مع المربط"}<ArrowLeft size={16}/></a></div></section>
      <footer><a className="brand" href="#home"><span className="brand-mark">𓃗</span><span><b>AL YAQOUB</b><small>ARABIAN HORSE STUD</small></span></a><p>{t.footer}</p><div className="social"><Instagram size={17}/><span>© {new Date().getFullYear()} AL YAQOUB STUD</span></div></footer>
    </main>
  );
}
