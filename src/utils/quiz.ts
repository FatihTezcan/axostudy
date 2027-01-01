import type { QuizQuestion } from '../types';

/** Şıkları karıştırır, doğru cevabın yeni yerini correctIndex'e yazar. */
export function shuffleQuestion(q: QuizQuestion): QuizQuestion {
  if (q.kind) return q; // yalnızca çoktan seçmeli sorunun şıkları karışır
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    correctIndex: order.indexOf(q.correctIndex),
  };
}

/** Yazılan cevabı karşılaştırmak için sadeleştirir: harf büyüklüğü, ı/i, şapka, noktalama ve boşluk fark etmez. */
function plain(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[\u0302\u0307]/g, '') // â → a, î → i; ö, ü, ç, ş, ğ olduğu gibi kalır
    .normalize('NFC')
    .replace(/[.,;:!?"“”'’`´°%]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** `prompt` verilirse boşluktan sonraki sözcük de cevaba yazılabilir: "___ cm'dir" için "12" de "12 cm" de doğrudur. */
export function isAccepted(answer: string, accepted: string[], prompt = ''): boolean {
  const given = plain(answer);
  const nextWord = plain(prompt.match(/_{2,}\s+([^\s'’.,;:!?]+)/)?.[1] ?? '');
  const short = nextWord && given.endsWith(nextWord) ? given.slice(0, -nextWord.length).trim() : given;
  return given !== '' && accepted.some((a) => plain(a) === given || plain(a) === short);
}
