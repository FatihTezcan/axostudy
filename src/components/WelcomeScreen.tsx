import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { AxolotlAvatar } from './AxolotlAvatar';
import { BrandMark } from './BrandMark';

interface WelcomeScreenProps {
  onStudent: () => void;
  onTeacher: () => void;
}

const FACTS = [
  'Aksolotl, kaybettiği bacağını hatta kalbinin bir parçasını yeniden büyütebilir.',
  'Aksolotl bir balık değil, bir semenderdir. Hayatı boyunca solungaçlarıyla yaşar.',
  'Aksolotl adını Meksika\'daki Nahuatl dilinden alır ve Xochimilco kanallarında yaşar.',
];

const ROLES = [
  { id: 'ogrenci', title: 'Öğrenci', text: 'Kendi öğrenme yolculuğumun kahramanıyım' },
  { id: 'ogretmen', title: 'Öğretmen', text: 'Bir sınıfa ders veren eğitimciyim' },
] as const;

/** Tanıtımdan sonra, yumurtadan önce: kim olarak başlıyorsun? */
export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStudent, onTeacher }) => {
  const [fact] = useState(() => FACTS[Math.floor(Math.random() * FACTS.length)]);

  return (
    <div className="welcome">
      <div className="welcome-logo">
        <a href="#tanitim" className="brand-link" aria-label="axostudy tanıtım sayfasına dön" title="Tanıtım sayfası">
          <BrandMark species={null} />
        </a>
      </div>

      <div className="welcome-grid">
        <section className="welcome-art" aria-label="Biliyor muydun?">
          <div className="welcome-circles" aria-hidden="true">
            <div className="welcome-circle-big">
              <AxolotlAvatar species="pembe" stage={2} size={230} idleAnimate />
            </div>
            <div className="welcome-circle-small">
              <img
                src={`${import.meta.env.BASE_URL}sprites/egg.png`}
                alt=""
                width={84}
                height={84}
              />
            </div>
          </div>
          <h2 className="font-display welcome-fact-title">Biliyor muydun?</h2>
          <p className="welcome-fact">{fact}</p>
        </section>

        <section className="welcome-panel">
          <h1 className="font-display">axostudy'ye hoş geldin!</h1>
          <p className="welcome-sub">Nasıl başlamak istersin?</p>
          <div className="welcome-roles">
            {ROLES.map((role) => (
              <button
                key={role.id}
                type="button"
                className="welcome-role"
                onClick={role.id === 'ogrenci' ? onStudent : onTeacher}
              >
                <span>
                  <strong>{role.title}</strong>
                  <span className="welcome-role-text">{role.text}</span>
                </span>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            ))}
          </div>
          <p className="welcome-note">Üyelik ve şifre yok. İlerlemen bu cihazda saklanır.</p>
        </section>
      </div>
    </div>
  );
};
