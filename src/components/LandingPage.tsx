import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
import { FEN_TRAITS, SPECIES_LIST, WARDROBE_ITEMS } from '../data/gameData';
import { AxolotlAvatar } from './AxolotlAvatar';
import { soundEngine } from '../utils/sound';
import { BrandMark } from './BrandMark';

interface LandingPageProps {
  /** Daha önce yumurtasını çıkarmış biri tanıtımı yeniden açtıysa true. */
  returning: boolean;
  onStart: () => void;
}

const STEPS = [
  {
    title: 'Özeti oku',
    text: 'Her ünite kısa bir konu özeti ve bir örnekle başlar. Okuması bir dakika sürer.',
  },
  {
    title: 'Hadi Teste!',
    text: 'Üniteden 12 soru gelir. Takılırsan ipucu çıkar, yanlış yapmak serbest.',
  },
  {
    title: 'Aksolotlunu büyüt',
    text: 'Kazandığın jetonlarla onu beslersin. Büyüdükçe evresi ve görünüşü değişir.',
  },
  {
    title: 'Karneni gör',
    text: 'Hangi konuyu bitirdin, hangisinde takıldın, tek sayfada görürsün.',
  },
];

const ACCESSORY_COUNT = WARDROBE_ITEMS.filter((i) => i.category === 'accessory').length;
const AQUARIUM_COUNT = WARDROBE_ITEMS.filter((i) => i.category === 'aquarium').length;

const SAYINGS = [
  'Merhaba! Ben senin yol arkadaşınım!',
  'Birlikte çalışalım mı?',
  'Test çözdükçe büyüyorum!',
  'Blup blup!',
  'Beni gıdıkladın, hihi!',
  'Yumurtanı çıkar, seni bekliyorum!',
];

const AMBIENT_BUBBLES = [
  { left: 6, size: 14, dur: 15, delay: 0 },
  { left: 17, size: 9, dur: 12, delay: 4 },
  { left: 31, size: 18, dur: 19, delay: 8 },
  { left: 46, size: 8, dur: 13, delay: 2 },
  { left: 58, size: 13, dur: 17, delay: 10 },
  { left: 72, size: 10, dur: 14, delay: 6 },
  { left: 84, size: 16, dur: 20, delay: 1 },
  { left: 94, size: 8, dur: 12, delay: 9 },
];

interface Burst {
  id: number;
  x: number;
  size: number;
  dur: number;
}

/** Dokununca kısa ömürlü baloncuk ya da parıltı demeti üretir. */
function useBursts() {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const idRef = useRef(1);
  const fire = (count: number) => {
    const made: Burst[] = Array.from({ length: count }, () => ({
      id: idRef.current++,
      x: 12 + Math.random() * 76,
      size: 8 + Math.random() * 16,
      dur: 700 + Math.random() * 500,
    }));
    setBursts((prev) => [...prev, ...made]);
    window.setTimeout(() => {
      const ids = new Set(made.map((b) => b.id));
      setBursts((prev) => prev.filter((b) => !ids.has(b.id)));
    }, 1300);
  };
  return { bursts, fire };
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  });
}

export const LandingPage: React.FC<LandingPageProps> = ({ returning, onStart }) => {
  const startLabel = returning ? 'Uygulamaya dön' : 'Yumurtamı çıkarayım';
  const rootRef = useRef<HTMLDivElement>(null);
  // Hareket azaltma açıksa hiçbir giriş animasyonu çalışmaz, içerik hemen görünür
  const [motion] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [hop, setHop] = useState(0);
  const [saying, setSaying] = useState<{ key: number; text: string } | null>(null);
  const [eggWobble, setEggWobble] = useState(0);
  const heroBursts = useBursts();
  const eggBursts = useBursts();

  useEffect(() => {
    if (!motion || !rootRef.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: '0px 0px -6% 0px' }
    );
    rootRef.current.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [motion]);

  useEffect(() => {
    if (!saying) return;
    const t = window.setTimeout(() => setSaying(null), 2600);
    return () => window.clearTimeout(t);
  }, [saying]);

  const tapAxolotl = () => {
    setHop((h) => h + 1);
    heroBursts.fire(7);
    soundEngine.playBubbles();
    setSaying((prev) => {
      let text = SAYINGS[Math.floor(Math.random() * SAYINGS.length)];
      if (prev && text === prev.text) text = SAYINGS[(SAYINGS.indexOf(text) + 1) % SAYINGS.length];
      return { key: (prev?.key ?? 0) + 1, text };
    });
  };

  const tapEgg = () => {
    setEggWobble((n) => n + 1);
    eggBursts.fire(8);
    soundEngine.playCrack();
  };

  return (
    <div ref={rootRef} className={`landing${motion ? ' landing-motion' : ''}`}>
      <div className="landing-ambient" aria-hidden="true">
        {AMBIENT_BUBBLES.map((b, i) => (
          <i
            key={i}
            style={{
              left: `${b.left}%`,
              ['--s' as string]: `${b.size}px`,
              ['--dur' as string]: `${b.dur}s`,
              ['--delay' as string]: `-${b.delay}s`,
            }}
          />
        ))}
      </div>

      <header className="landing-nav">
        <div className="landing-wrap landing-nav-inner">
          <BrandMark species={null} />
          <nav className="landing-links" aria-label="Sayfa bölümleri">
            <button type="button" onClick={() => scrollToId('nasil')}>
              Nasıl çalışır
            </button>
            <button type="button" onClick={() => scrollToId('neler')}>
              Neler var
            </button>
            <button type="button" onClick={() => scrollToId('ogretmen-bolumu')}>
              Öğretmenler
            </button>
          </nav>
          <button type="button" className="btn-primary" onClick={onStart}>
            {returning ? 'Uygulamaya dön' : 'Başla'}
          </button>
        </div>
      </header>

      <main>
        {/* Karşılama */}
        <section className="landing-wrap landing-hero">
          <div className="landing-hero-copy">
            <h1 className="font-display">Çalıştıkça büyüyen bir aksolotlun var.</h1>
            <p className="landing-lead">
              5. sınıf Matematik, Fen, Türkçe, Sosyal ve İngilizce. Konu özeti, testler ve karne
              bir arada. Sen çalışırsın, aksolotlun büyür.
            </p>
            <div className="landing-cta-row">
              <button type="button" className="btn-primary landing-cta" onClick={onStart}>
                {startLabel}
                <ArrowRight size={18} />
              </button>
              <button type="button" className="btn-soft" onClick={() => scrollToId('nasil')}>
                Nasıl çalışır?
              </button>
            </div>
            <p className="landing-fine">Üyelik ve şifre yok. İlerlemen bu cihazda saklanır.</p>
          </div>

          <div className="landing-hero-art">
            <button
              type="button"
              className="landing-tap"
              onClick={tapAxolotl}
              aria-label="Aksolotla dokun, sana bir şey söyleyecek"
            >
              <span className="landing-porthole">
                <span key={hop} className={hop ? 'landing-hop' : 'landing-bobble'}>
                  <AxolotlAvatar species="pembe" stage={2} size={270} idleAnimate />
                </span>
                {heroBursts.bursts.map((bu) => (
                  <i
                    key={bu.id}
                    className="burst-bubble"
                    style={{
                      left: `${bu.x}%`,
                      ['--s' as string]: `${bu.size}px`,
                      ['--dur' as string]: `${bu.dur}ms`,
                    }}
                  />
                ))}
              </span>
            </button>
            {saying && (
              <span key={saying.key} className="landing-say" role="status">
                {saying.text}
              </span>
            )}
            <span className="landing-chip chip-a" aria-hidden="true">
              <Check size={14} /> Geometrik Şekiller tamam
            </span>
            <span className="landing-chip chip-b" aria-hidden="true">
              +45 Token
            </span>
            <span className="landing-chip chip-c" aria-hidden="true">
              Evre 2 · Genç
            </span>
          </div>
        </section>

        {/* Suda yüzen küçük konuk */}
        <div className="landing-lane" aria-hidden="true">
          <span className="landing-swimmer">
            <img src={`${import.meta.env.BASE_URL}sprites/pembe/swim.png`} alt="" width={84} height={84} />
            <i />
            <i />
            <i />
          </span>
        </div>

        {/* Nasıl çalışır */}
        <section id="nasil" className="landing-wrap landing-section">
          <h2 className="font-display reveal">Dört adımda öğrenirsin</h2>
          <ol className="landing-steps">
            {STEPS.map((step, i) => (
              <li key={step.title} className="reveal" style={{ ['--i' as string]: i }}>
                <span className="landing-step-no font-display">{i + 1}</span>
                <h3 className="font-display">{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Neler var */}
        <section id="neler" className="landing-wrap landing-section">
          <h2 className="font-display reveal">Su Patikası boyunca neler var?</h2>

          <div className="landing-row reveal">
            <div className="landing-row-copy">
              <h3 className="font-display">Beş ders, tek yol</h3>
              <p>
                Dersler MEB 2026–2027 yıllık planının sırasıyla dizilidir. Okulda hangi konudaysan
                patikada da orayı bulursun.
              </p>
            </div>
            <ul className="landing-subjects">
              {SUBJECTS.map((s) => (
                <li key={s.id} style={{ ['--sub' as string]: s.accent }}>
                  <span className="landing-dot" aria-hidden="true" />
                  <span className="landing-subject-name">{s.name}</span>
                  <span className="landing-subject-count">{CURRICULUM_UNITS[s.id].length} ünite</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="landing-row landing-row-flip reveal">
            <div className="landing-row-copy">
              <h3 className="font-display">Testler soru bankasından gelir</h3>
              <p>
                Matematik, Fen ve Türkçe ünitelerinin her biri 12 soruluk testlerle gelir. Her
                seferinde farklı bir test açılır, o yüzden sorular ezberlenmez.
              </p>
            </div>
            <div className="landing-question" aria-hidden="true">
              <div className="landing-question-top">Test (4/12)</div>
              <p className="landing-question-text">Ölçüsü 127° olan açı ne tür bir açıdır?</p>
              <div className="landing-option">Dar açı</div>
              <div className="landing-option is-right">
                <span>Geniş açı</span>
                <Check size={16} />
              </div>
              <div className="landing-option">Dik açı</div>
            </div>
          </div>

          <div className="landing-row reveal">
            <div className="landing-row-copy">
              <h3 className="font-display">{SPECIES_LIST.length} tür aksolotl</h3>
              <p>
                Yumurtaya dokun, içinden kimin çıkacağını göreceksin. Fen Laboratuvarı'nda{' '}
                {FEN_TRAITS.length} özellik topla, Hazine Köşesi'nden {ACCESSORY_COUNT} aksesuar ve{' '}
                {AQUARIUM_COUNT} akvaryum zemini al.
              </p>
            </div>
            <ul className="landing-species" aria-label="Aksolotl türleri">
              {SPECIES_LIST.map((sp, i) => (
                <li key={sp.id} style={{ ['--i' as string]: i }}>
                  <AxolotlAvatar species={sp.id} stage={2} size={84} />
                  <span>{sp.name.replace(' Aksolotl', '')}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Öğretmenler */}
        <section id="ogretmen-bolumu" className="landing-wrap landing-section">
          <div className="landing-teacher reveal">
            <div className="landing-teacher-copy">
              <h2 className="font-display">Öğretmen misin?</h2>
              <p>
                Sınıfın için bir grup aç, katılım kodunu paylaş. Öğrencilerin hangi konuda
                ilerlediğini ve nerede takıldığını görürsün.
              </p>
              <a className="btn-soft landing-teacher-link" href="#ogretmen">
                Öğretmen panelini aç
                <ArrowRight size={16} />
              </a>
            </div>
            <ul className="landing-checks">
              <li>Katılım koduyla grup oluştur</li>
              <li>Ünite, soru sayısı ve son günle ödev ver</li>
              <li>Duyuru ve tebrik mesajı gönder</li>
              <li>Her öğrencinin karnesini aç</li>
              <li>Sıralama tablosu yok: öğrenci kendi geçmişiyle kıyaslanır</li>
            </ul>
          </div>
        </section>

        {/* Kapanış */}
        <section className="landing-wrap landing-final reveal">
          <div className="landing-egg-stage">
            <button type="button" className="landing-egg-btn" onClick={tapEgg} aria-label="Yumurtaya dokun">
              <span key={eggWobble} className={eggWobble ? 'animate-egg-wobble' : 'landing-egg-idle'}>
                <img
                  className="landing-egg"
                  src={`${import.meta.env.BASE_URL}sprites/egg.png`}
                  alt=""
                  width={120}
                  height={120}
                />
              </span>
            </button>
            {eggBursts.bursts.map((bu) => (
              <i
                key={bu.id}
                className="burst-spark"
                style={{
                  left: `${bu.x}%`,
                  ['--s' as string]: `${bu.size}px`,
                  ['--dur' as string]: `${bu.dur}ms`,
                }}
              />
            ))}
          </div>
          <h2 className="font-display">Yumurtan seni bekliyor.</h2>
          <button type="button" className="btn-primary landing-cta" onClick={onStart}>
            {startLabel}
            <ArrowRight size={18} />
          </button>
        </section>
      </main>

      <footer className="landing-wrap landing-footer">
        <span>axostudy · 5. sınıf</span>
        <span>Veriler yalnızca bu cihazın tarayıcısında saklanır.</span>
      </footer>
    </div>
  );
};
