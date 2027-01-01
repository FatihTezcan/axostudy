-- Kullanıcılar ve oturum bilgisi (oturumun kendisi Redis'te durur)
CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL UNIQUE CHECK (email = lower(email)),
  name          text NOT NULL,
  password_hash text NOT NULL,
  league        smallint NOT NULL DEFAULT 0 CHECK (league BETWEEN 0 AND 3),
  is_sample     boolean NOT NULL DEFAULT false, -- sıralamadaki örnek öğrenciler; bu hesaplarla giriş yapılamaz
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- İçerik: kaynaklar/ klasöründen doldurulur
CREATE TABLE subjects (
  id       text PRIMARY KEY,
  name     text NOT NULL,
  position smallint NOT NULL
);

CREATE TABLE topics (
  id          text PRIMARY KEY,
  subject_id  text NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  unit_id     text NOT NULL,
  unit_no     smallint NOT NULL,
  unit_title  text NOT NULL,
  title       text NOT NULL,
  outcomes    text[] NOT NULL DEFAULT '{}', -- MEB öğrenme çıktısı kodları
  position    smallint NOT NULL
);

-- 36 haftalık müfredat: hangi hafta hangi konu işleniyor
CREATE TABLE curriculum_weeks (
  week     smallint NOT NULL CHECK (week BETWEEN 1 AND 36),
  topic_id text NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  PRIMARY KEY (week, topic_id)
);

CREATE TABLE notes (
  topic_id text PRIMARY KEY REFERENCES topics(id) ON DELETE CASCADE,
  body     text NOT NULL
);

CREATE TABLE quizzes (
  id       text PRIMARY KEY,                 -- ör. mat-1-t2, mat-1-k
  topic_id text NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  kind     text NOT NULL CHECK (kind IN ('test', 'karisik')),
  no       smallint NOT NULL
);

CREATE TABLE questions (
  id          text PRIMARY KEY,
  quiz_id     text NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  position    smallint NOT NULL,
  type        text NOT NULL CHECK (type IN ('coktan_secmeli', 'dogru_yanlis', 'bosluk_doldurma', 'eslestirme')),
  prompt      text NOT NULL,
  options     jsonb NOT NULL DEFAULT '[]',
  answer      jsonb NOT NULL,
  explanation text
);
CREATE INDEX questions_quiz ON questions (quiz_id, position);

-- Öğrenci ilerlemesi: oyunun bütün durumu tek belgede, sorgulanacak kısımları ayrı tablolarda
CREATE TABLE progress (
  user_id    uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  version    integer NOT NULL DEFAULT 1,
  state      jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE answers (
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id text NOT NULL,
  answered_at timestamptz NOT NULL,
  unit_id     text NOT NULL,
  correct     boolean NOT NULL,
  skipped     boolean NOT NULL DEFAULT false,
  PRIMARY KEY (user_id, question_id, answered_at)
);
CREATE INDEX answers_user_time ON answers (user_id, answered_at);

CREATE TABLE unit_progress (
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  unit_id      text NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, unit_id)
);

-- "Hatalarımı Tekrar Çöz": aralıklı tekrar takvimi (1 gün, 3 gün, 1 hafta)
CREATE TABLE wrong_answers (
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id text NOT NULL,
  unit_id     text NOT NULL,
  step        smallint NOT NULL CHECK (step BETWEEN 0 AND 2),
  due_on      date NOT NULL,
  PRIMARY KEY (user_id, question_id)
);
CREATE INDEX wrong_answers_due ON wrong_answers (user_id, due_on);

CREATE TABLE badges (
  user_id   uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_id  text NOT NULL,
  earned_on date NOT NULL DEFAULT current_date,
  PRIMARY KEY (user_id, badge_id)
);

-- Haftalık puanların kalıcı kopyası; canlı sıralama Redis'te (Sorted Set)
CREATE TABLE weekly_scores (
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  league     smallint NOT NULL,
  xp         integer NOT NULL CHECK (xp >= 0),
  final_rank integer, -- hafta kapanınca yazılır
  PRIMARY KEY (user_id, week_start)
);
CREATE INDEX weekly_scores_week ON weekly_scores (week_start, league, xp DESC);

CREATE TABLE meta (
  key   text PRIMARY KEY,
  value text NOT NULL
);
