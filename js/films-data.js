// Films section content. Paths are relative to the site root.
const IMG = 'assets/img/films/';
const VIDEO = 'assets/video/films/';

export const poster = (name) => `${IMG}${name}.webp`;
export const clip = (id) => `${VIDEO}${id}.mp4`;

export const LEAD = {
  id: 'collar',
  title: 'The collar',
  brief: 'Nour rushes out. Itto straightens her collar with one hand and one word, and the rush turns to tenderness.',
  rule: 'It has to work with the sound off.',
  dropped: [
    ['The question', 'a casual question gets a deep answer.'],
    ['The swap', 'the one being looked after gives the orders.'],
  ],
  meta: 'Concept film · 8 seconds · 4 shots',
  length: 8,
};

export const SHOTS = [
  { start: 0, time: '0:00 to 0:02', name: 'The rush', size: 'Wide', line: 'Yallah, ana mchit.', gloss: 'Right, I\'m off.', ref: 'collar-ref-terrace', refAlt: 'the terrace at sunset', frameAlt: 'Nour walks across the terrace past Itto, who is seated' },
  { start: 2, time: '0:02 to 0:04', name: 'The pause', size: 'Over the shoulder', line: 'Wqfi shwiya.', gloss: 'Stop a second.', ref: 'collar-ref-elder', refAlt: 'Itto, an older woman in a lace veil', frameAlt: 'Itto stops Nour and reaches for her dress' },
  { start: 4, time: '0:04 to 0:06', name: 'The collar', size: 'Close on the hand, 50 mm', line: 'Hakka.', gloss: 'Like this.', ref: 'collar-ref-collar', refAlt: 'the embroidered collar', frameAlt: 'Itto\'s hand smooths the embroidered collar' },
  { start: 6, time: '0:06 to 0:08', name: 'The answer', size: 'Close-up, 85 mm', line: 'Safi, yemma.', gloss: 'All right, mum.', ref: 'collar-ref-girl', refAlt: 'Nour, a young woman with long dark hair', frameAlt: 'Nour smiles softly' },
];

// [id, title, seconds, width, height, brief]
export const FILMS = [
  ['tafraout', 'Nowhere else', 31, 854, 480, 'He steals silver for his mum. She gives it back and simply buys it, from the one shop in Tafraout that has it.'],
  ['raja-pass', 'One pass', 15, 854, 480, 'One ball crosses Derb Sultan and nobody lets it drop.'],
  ['akal', 'From the earth', 20, 854, 480, 'Handmade silver, lifted out of red earth.'],
  ['hair-loss', 'Not one hair', 15, 640, 640, 'A man finds a hair in his coffee and accuses his friend, who lifts his cap.'],
  ['cairo', 'The drawer of offcuts', 15, 752, 560, 'A leather case made from the strip left over from a larger piece.'],
  ['tuareg', 'Passed down', 20, 854, 480, 'Handmade Amazigh silver, from dawn to dusk below a clay kasbah.'],
  ['sadeq', 'Pump, then jar', 15, 480, 854, 'Curls that keep the wet look all day.'],
  ['yelli-studio', 'Between flashes', 15, 854, 480, 'Earrings, necklace and cuff each catch the light once.'],
  ['morazon-travel', 'Catch', 10, 854, 480, 'Two friends rush off with three leather bags.'],
  ['ouarzazate', 'The big tent', 15, 854, 480, 'A walk through the craft fair on 3 March Square.'],
].map(([id, title, seconds, w, h, brief]) => ({ id, title, seconds, w, h, brief }));
