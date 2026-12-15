import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
import { FEN_TRAITS, SPECIES_LIST, WARDROBE_ITEMS } from '../data/gameData';
import { AxolotlAvatar } from './AxolotlAvatar';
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

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  });
}

export const LandingPage: React.FC<LandingPageProps> = ({ returning, onStart }) => {
  const startLabel = returning ? 'Uygulamaya dön' : 'Yumurtamı çıkarayım';

  return (
    <div className="landing">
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

          <div className="landing-hero-art" aria-hidden="true">
            <div className="landing-porthole">
              <AxolotlAvatar species="pembe" stage={2} size={270} idleAnimate />
            </div>
            <span className="landing-chip chip-a">
              <Check size={14} /> Geometrik Şekiller tamam
            </span>
            <span className="landing-chip chip-b">+45 Token</span>
            <span className="landing-chip chip-c">Evre 2 · Genç</span>
          </div>
        </section>

        {/* Nasıl çalışır */}
        <section id="nasil" className="landing-wrap landing-section">
          <h2 className="font-display">Dört adımda öğrenirsin</h2>
          <ol className="landing-steps">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span className="landing-step-no font-display">{i + 1}</span>
                <h3 className="font-display">{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Neler var */}
        <section id="neler" className="landing-wrap landing-section">
          <h2 className="font-display">Su Patikası boyunca neler var?</h2>

          <div className="landing-row">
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

          <div className="landing-row landing-row-flip">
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

          <div className="landing-row">
            <div className="landing-row-copy">
              <h3 className="font-display">{SPECIES_LIST.length} tür aksolotl</h3>
              <p>
                Yumurtaya dokun, içinden kimin çıkacağını göreceksin. Fen Laboratuvarı'nda{' '}
                {FEN_TRAITS.length} özellik topla, Hazine Köşesi'nden {ACCESSORY_COUNT} aksesuar ve{' '}
                {AQUARIUM_COUNT} akvaryum zemini al.
              </p>
            </div>
            <ul className="landing-species" aria-label="Aksolotl türleri">
              {SPECIES_LIST.map((sp) => (
                <li key={sp.id}>
                  <AxolotlAvatar species={sp.id} stage={2} size={84} />
                  <span>{sp.name.replace(' Aksolotl', '')}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Öğretmenler */}
        <section id="ogretmen-bolumu" className="landing-wrap landing-section">
          <div className="landing-teacher">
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
        <section className="landing-wrap landing-final">
          <img
            className="landing-egg"
            src={`${import.meta.env.BASE_URL}sprites/egg.png`}
            alt=""
            width={120}
            height={120}
          />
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
