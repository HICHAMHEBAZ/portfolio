// Episodes of the video format. Layer times are seconds into each cut.
const layer = (start, label, text) => ({ start, label, text });

export const EPISODES = [
  {
    id: 'ponzi-scheme', title: 'The first profit is the bait', duration: '2:30',
    layers: [
      layer(0, 'The trick', 'The first step of the fraud is that the victim gets paid.'),
      layer(24, 'History', 'Boston, 1920. Ponzi promises 50% in 45 days.'),
      layer(64, 'Money', "Madoff's statements showed $65bn. About $18bn was really lost."),
      layer(107, 'What to ask', 'The questions to put before you pay.'),
    ],
  },
  {
    id: 'ai-ladder', title: "Why don't they stop?", duration: '2:07',
    layers: [
      layer(0, 'News', 'AI leaders rank its risk next to nuclear war, then keep building.'),
      layer(28, 'Science', "The prisoner's dilemma explains why."),
      layer(43, 'Money', 'Stop alone and you lose the customers.'),
      layer(61, 'History', "Herman Kahn's 44 rungs of escalation."),
    ],
  },
  {
    id: 'quantum-leap', title: 'One post shook the market', duration: '1:46',
    layers: [
      layer(0, 'News', 'One post about quantum computing rattles tech firms.'),
      layer(25, 'Science', 'It threatens the encryption that locks banks and messages.'),
      layer(39, 'The record', 'The NSA sees no immediate, wide threat.'),
      layer(62, 'The deadline', 'Cloudflare moves its switch from 2029 to 2027.'),
      layer(82, 'What to do', 'The steps that matter now.'),
    ],
  },
  {
    id: 'secret-police', title: 'Who watches whom?', duration: '2:44',
    layers: [
      layer(0, 'Moscow', '1991. The statue of the secret police founder comes down.'),
      layer(61, 'London', 'An agency that looks outward.'),
      layer(90, 'Tehran', '1953, and a coup with foreign help.'),
      layer(128.5, 'Israel', "Mossad's operations in Argentina and Norway."),
      layer(152, 'The question', 'Who decides who watches?'),
    ],
  },
  {
    id: 'franco-vox', title: 'Franco leaves his tomb', duration: '2:03',
    layers: [
      layer(0, 'News', 'His coffin is moved. 17 days later Vox wins 52 seats.'),
      layer(26.5, 'History', 'His political heir wins a single seat.'),
      layer(48, 'Another door', "Seven former officials found what became the People's Party."),
      layer(103, 'Mind', 'About six in ten Vox voters call the dictatorship years good, in a 2025 poll.'),
    ],
  },
];
