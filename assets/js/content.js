// Navank — reading content.
// All interpretive text lives here so it can be edited without touching the logic.
// Sources: Indian Lo Shu practice (Vedic planets on the Lo Shu square), Later Heaven
// Bagua for directions/elements, Cheiro's Chaldean system for names, Eight Mansions for Kua.

export const BRAND = {
  name: 'Navank',
  tagline: 'Lo Shu numerology, worked out in full',
};

// ---------- the nine numbers ----------

export const NUMBERS = {
  1: {
    title: 'Self and expression',
    planet: 'Sun', element: 'Water', direction: 'North', trigram: 'Kan', family: 'Middle son',
    season: 'Mid-winter', polarity: 'Yang', colours: 'Blue, black',
    bagua: 'Career and life path',
    keywords: 'Ego, identity, communication, independence',
    essence: 'One is the sense of "I": how you present yourself, how clearly you speak, and how much you trust your own direction. It sits on the Practical and Will planes, so it links self-belief to getting things done.',
    counts: {
      1: 'You can express yourself, but you share facts more readily than feelings. People may not know what you actually want unless you tell them directly.',
      2: 'The balanced count. You explain yourself clearly, read a room well and can argue a point without forcing it. Often a fair and persuasive speaker.',
      3: 'Very expressive and quick to talk. You do well in front of an audience, but in close relationships you may speak before you have listened.',
      4: 'Strong inner feeling that is hard to put across. You may be misunderstood, then withdraw. Writing things down usually works better for you than speaking.',
    },
    missing: 'Difficulty saying what you feel or need. You may underrate yourself or feel unheard in groups, even when your ideas are good.',
    remedies: [
      'Keep the North of your home or desk clean; add something water-related or deep blue there.',
      'The usual Vedic practice for the Sun is offering water to the rising sun each morning.',
      'Make it a habit to state your view once in every discussion, plainly and early.',
    ],
  },
  2: {
    title: 'Sensitivity and intuition',
    planet: 'Moon', element: 'Earth', direction: 'Southwest', trigram: 'Kun', family: 'Mother',
    season: 'Late summer', polarity: 'Yin', colours: 'Yellow, beige, soft pink',
    bagua: 'Marriage and relationships',
    keywords: 'Intuition, partnership, patience, care',
    essence: 'Two is receptive energy: reading people, sensing mood, and cooperating. It sits on the Mental and Action planes, so intuition shapes both how you think and how you act.',
    counts: {
      1: 'Sensitive and intuitive. You pick up on moods quickly and can be hurt easily, though you recover.',
      2: 'Sharp intuition and quick judgement of people. A good partner and team member who often knows what others need before they ask.',
      3: 'Highly sensitive. You may take remarks personally and swing between moods, and lose patience with people who are slower to understand.',
      4: 'Easily overwhelmed by other people\'s emotions. Impatience and reactivity are the risk; regular quiet time is not optional for you.',
    },
    missing: 'Less natural sensitivity to unspoken cues. You may come across as blunt or impatient in close relationships without meaning to.',
    remedies: [
      'Place a pair of matching objects (two ceramics, two stones) in the Southwest.',
      'Traditional Moon remedies: drinking water from a silver glass, time with your mother or elders.',
      'Practise listening to the end before replying.',
    ],
  },
  3: {
    title: 'Imagination and memory',
    planet: 'Jupiter', element: 'Wood', direction: 'East', trigram: 'Zhen', family: 'Eldest son',
    season: 'Mid-spring', polarity: 'Yang', colours: 'Green',
    bagua: 'Family, health and new beginnings',
    keywords: 'Imagination, memory, planning, optimism',
    essence: 'Three is the thinking mind at play: ideas, recall and hope. It sits on the Emotional and Thought planes, so it colours both what you feel and what you plan.',
    counts: {
      1: 'Good memory and imagination. You learn readily and think clearly.',
      2: 'Very imaginative and quick-minded. Strong as a writer, teacher or planner, with some tendency to daydream.',
      3: 'Imagination runs ahead of reality. You may worry about things that have not happened and argue over small points.',
      4: 'Lost in thought. Ideas are rich but hard to ground, and overthinking can turn into anxiety.',
    },
    missing: 'Less confidence in your own ideas and weaker recall. You do better when plans are written down rather than held in your head.',
    remedies: [
      'Keep healthy green plants in the East.',
      'Traditional Jupiter remedies: respect for teachers and elders, yellow on Thursdays.',
      'Read daily and keep a notebook for ideas.',
    ],
  },
  4: {
    title: 'Order and practical skill',
    planet: 'Rahu', element: 'Wood', direction: 'Southeast', trigram: 'Xun', family: 'Eldest daughter',
    season: 'Late spring', polarity: 'Yin', colours: 'Green, purple',
    bagua: 'Wealth and abundance',
    keywords: 'Organisation, discipline, routine, hands-on work',
    essence: 'Four is structure: routines, systems, and skill with the hands. It sits on the Mental and Thought planes and at the start of the Golden line, so discipline is the first step to lasting success.',
    counts: {
      1: 'Practical and organised. Good with detail, systems and steady routine.',
      2: 'Very methodical and technically skilled. You can get stuck in routine and resist change.',
      3: 'Rigid about process. Workaholic tendencies and slow to adapt when the plan changes.',
      4: 'Fixed habits and strong attachment to material security. Relaxing is genuinely hard.',
    },
    missing: 'Practical tasks get postponed. Organisation and routine take conscious effort, and you may avoid detailed work.',
    remedies: [
      'A healthy plant (a money plant is common) in the Southeast.',
      'Keep your desk and wallet orderly; clutter is linked to Rahu.',
      'Plan the week on one fixed day, in writing.',
    ],
  },
  5: {
    title: 'Balance and the centre',
    planet: 'Mercury', element: 'Earth', direction: 'Centre', trigram: 'None (centre)', family: 'None',
    season: 'Transition between seasons', polarity: 'Yang', colours: 'Yellow, earth tones',
    bagua: 'Health and overall balance',
    keywords: 'Balance, adaptability, freedom, steadiness',
    essence: 'Five is the hub. It is on four lines at once (Emotional, Will, Golden and Silver), so its presence or absence changes the whole grid more than any other number.',
    counts: {
      1: 'A steady centre. You adapt to change, keep your balance under pressure and communicate well.',
      2: 'Energetic, determined and persuasive. Confidence can tip into overconfidence.',
      3: 'Restless and impulsive. You take risks quickly and may speak carelessly.',
      4: 'Scattered energy and reckless decisions. Steadiness is the main lesson.',
    },
    missing: 'Without the centre, direction can feel unsettled: plans change often and consistency is hard. In Lo Shu this is usually treated as the most significant missing number, because it breaks four lines at once.',
    remedies: [
      'Keep the centre of your home open, clean and free of clutter.',
      'Use yellow and earth tones; green is the colour of Mercury.',
      'Anchor each day with one fixed routine, such as the same wake-up time.',
    ],
  },
  6: {
    title: 'Home and responsibility',
    planet: 'Venus', element: 'Metal', direction: 'Northwest', trigram: 'Qian', family: 'Father',
    season: 'Late autumn', polarity: 'Yin', colours: 'White, silver, grey',
    bagua: 'Helpful people and travel',
    keywords: 'Family, love, beauty, duty',
    essence: 'Six is care for others and for the home, along with a sense of beauty and comfort. It ends the Golden line and the Practical and Action planes, so responsibility turns into results.',
    counts: {
      1: 'Caring and family-minded, with a creative streak and a love of comfort.',
      2: 'Deep concern for family. Protective, and inclined to worry about home matters.',
      3: 'Worry becomes control. Over-protective and perfectionist at home, which can strain the family it is meant to help.',
      4: 'A heavy sense of burden and anxiety about loved ones.',
    },
    missing: 'Some distance from home life or domestic duty. You may feel unappreciated by family or be wary of long commitments.',
    remedies: [
      'Metal objects (a bell or wind chime) in the Northwest.',
      'Traditional Venus remedies: care for appearance and surroundings, time with art or music.',
      'Take on one regular household responsibility and keep it.',
    ],
  },
  7: {
    title: 'Lessons and inner life',
    planet: 'Ketu', element: 'Metal', direction: 'West', trigram: 'Dui', family: 'Youngest daughter',
    season: 'Mid-autumn', polarity: 'Yang', colours: 'White, metallic, pastels',
    bagua: 'Children and creativity',
    keywords: 'Reflection, spirituality, research, detachment',
    essence: 'Seven teaches through experience, often through disappointment. It sits on the Emotional and Action planes: what you feel deeply, you eventually act on.',
    counts: {
      1: 'You learn from experience, and setbacks tend to lead somewhere better. Drawn to deeper questions.',
      2: 'A strong pull towards study or spirituality. Losses in love, money or health may repeat until they teach detachment.',
      3: 'Heavy lessons and a tendency to withdraw. Sadness and isolation are the risks to watch.',
      4: 'Life tests you hard and often. Steady support from people and a practice you trust matter a great deal.',
    },
    missing: 'Fewer hard lessons, but also less reflection. You may repeat the same mistake before you notice the pattern, and spiritual questions may not interest you much.',
    remedies: [
      'Metal objects in the West.',
      'Traditional Ketu remedies: meditation, and feeding stray dogs.',
      'After every setback, write down what you would do differently.',
    ],
  },
  8: {
    title: 'Method and material success',
    planet: 'Saturn', element: 'Earth', direction: 'Northeast', trigram: 'Gen', family: 'Youngest son',
    season: 'Late winter', polarity: 'Yin', colours: 'Yellow, brown',
    bagua: 'Knowledge and self-cultivation',
    keywords: 'Discipline, money, endurance, detail',
    essence: 'Eight is slow, careful effort and the results it builds: money, authority, property. It sits on the Practical and Thought planes and ends the Silver line.',
    counts: {
      1: 'Methodical, honest and careful with money. Attention to detail is a strength.',
      2: 'Very disciplined, with fixed views and a strong financial focus.',
      3: 'Material concerns dominate. Rigid and hard to satisfy.',
      4: 'Effort without steadiness: financial ups and downs despite hard work.',
    },
    missing: 'Details and money slip. Projects start with energy and stall before completion.',
    remedies: [
      'Earthen or crystal objects in the Northeast.',
      'Traditional Saturn remedies: help workers and the elderly, be punctual.',
      'Track every expense for a month.',
    ],
  },
  9: {
    title: 'Ambition and ideals',
    planet: 'Mars', element: 'Fire', direction: 'South', trigram: 'Li', family: 'Middle daughter',
    season: 'Mid-summer', polarity: 'Yang', colours: 'Red, orange',
    bagua: 'Fame and reputation',
    keywords: 'Energy, idealism, intellect, humanity',
    essence: 'Nine is drive and the wish to do something that matters beyond yourself. It sits on the Mental and Will planes: high ideals backed by force of will.',
    counts: {
      1: 'Ambitious, energetic and idealistic, with a capable intellect.',
      2: 'Very idealistic and intelligent. You may judge others by standards they never agreed to.',
      3: 'Quick temper and impatience. Ideals can pull you away from what is practical.',
      4: 'Energy at the extremes: anger and restlessness need a physical outlet.',
    },
    missing: 'Low drive for big long-term goals, and recognition may come slowly.',
    remedies: [
      'Good lighting and red or orange accents in the South.',
      'Regular physical exercise is the standard Mars remedy.',
      'Set one long-term goal each year and review it monthly.',
    ],
  },
};

// ---------- core numbers ----------

export const DRIVER = {
  1: { title: 'The leader', strength: 'Independent, determined, ambitious and self-motivated. You prefer to start things and lead them.', challenge: 'Ego, stubbornness and a tendency to dominate. Leadership can turn into isolation.' },
  2: { title: 'The peacemaker', strength: 'Diplomatic, cooperative and intuitive. A supportive partner who keeps the peace.', challenge: 'Over-sensitivity, indecision and leaning on others for confidence.' },
  3: { title: 'The counsellor', strength: 'Wise, optimistic and expressive. People come to you for advice, and you enjoy teaching.', challenge: 'Scattered effort, exaggeration and a habit of advising when nobody asked.' },
  4: { title: 'The builder', strength: 'Practical, methodical, hardworking and reliable. You think differently from the crowd.', challenge: 'Rigid, slow to change and prone to sudden upsets in plans.' },
  5: { title: 'The adventurer', strength: 'Quick, versatile, curious and good with people and money. You thrive on change.', challenge: 'Restlessness, inconsistency and impatience with commitments.' },
  6: { title: 'The nurturer', strength: 'Responsible, caring, artistic and drawn to comfort and beauty.', challenge: 'Control, worry and taking on other people\'s burdens.' },
  7: { title: 'The seeker', strength: 'Analytical, introspective and spiritual. A deep and original thinker.', challenge: 'Secrecy, loneliness and swings between faith and doubt.' },
  8: { title: 'The executive', strength: 'Ambitious, patient and authoritative. You build slowly and the results last.', challenge: 'Overwork, delays, emotional coldness and fixation on status.' },
  9: { title: 'The warrior', strength: 'Brave, energetic, generous and idealistic. You fight for what you believe in.', challenge: 'Temper, impulsiveness and a martyr streak.' },
};

export const CONDUCTOR = {
  1: { mission: 'Independence and mastery through leading and innovating.', path: 'Entrepreneurship, leadership roles, invention, management.', lesson: 'Humility and collaboration.' },
  2: { mission: 'Balance and diplomacy; purpose found through partnership and service.', path: 'Counselling, mediation, teaching, healing, support roles.', lesson: 'Self-confidence, and not letting others take advantage.' },
  3: { mission: 'Expressing truth and joy through knowledge and communication.', path: 'Teaching, writing, advisory work, media, public speaking.', lesson: 'Focus and discipline instead of scattered talent.' },
  4: { mission: 'Building stability and lasting structures through steady work.', path: 'Engineering, technology, architecture, banking, project management.', lesson: 'Flexibility; learning to relax and trust.' },
  5: { mission: 'Learning through freedom, change and experience.', path: 'Sales, marketing, media, travel, trading, journalism.', lesson: 'Managing impulse and excess.' },
  6: { mission: 'Serving others through care, beauty and responsibility.', path: 'Healthcare, design, hospitality, teaching, community work.', lesson: 'Boundaries; not controlling the people you care for.' },
  7: { mission: 'Seeking truth and wisdom through study and specialisation.', path: 'Research, science, philosophy, specialised technical fields.', lesson: 'Sharing what you know, and resisting cynicism and isolation.' },
  8: { mission: 'Building abundance and authority through organisation and patience.', path: 'Finance, law, business ownership, administration, politics.', lesson: 'Keeping material goals in line with inner values.' },
  9: { mission: 'Compassion at scale and work for the common good.', path: 'Humanitarian work, defence, sport, medicine, large-scale arts.', lesson: 'Turning ideals into practical steps, and letting go of the past.' },
};

export const NAME_NUMBER = {
  1: 'Originality and initiative. Your name projects independence and leadership.',
  2: 'Diplomacy and harmony. Your name projects tact and cooperation.',
  3: 'Knowledge and optimism. Your name projects wisdom and good counsel.',
  4: 'Order and diligence. Your name projects reliability, with a touch of the unconventional.',
  5: 'Versatility and quick wit. Your name projects energy and adaptability; it is widely considered a fortunate name number.',
  6: 'Grace and responsibility. Your name projects warmth, taste and care.',
  7: 'Depth and specialisation. Your name projects a thoughtful, private nature.',
  8: 'Authority and endurance. Your name projects seriousness; results tend to come late but last.',
  9: 'Courage and drive. Your name projects energy and determination.',
};

// Chaldean compound numbers (after Cheiro), written in our own words.
export const COMPOUND = {
  10: 'Wheel of Fortune. Rise and fall; your name is known, for better or worse, depending on how you use it.',
  11: 'Hidden obstacles. A warning about trust and difficulties set by others; faith carries you through.',
  12: 'Sacrifice. You may give up much for others or for a cause.',
  13: 'Change and upheaval. Not unlucky in itself, but it brings sweeping change; power if used wisely.',
  14: 'Movement and risk. Gains through dealings with people and the public, with risks from natural events and haste.',
  15: 'Charm and persuasion. Strong for drawing money and support from others; use the influence honestly.',
  16: 'The shattered tower. Sudden reversals; plans need to be made with care and pride kept in check.',
  17: 'Star of the Magi. Peace and love; a name that tends to outlive its bearer.',
  18: 'Materialism against the spiritual. Conflict, quarrels and deception; caution is advised.',
  19: 'Prince of Heaven. Success, esteem and happiness; one of the most fortunate compounds.',
  20: 'Awakening. A call to a larger purpose; delays in material plans but strong in spirit.',
  21: 'Crown of the Magi. Advancement, honour and victory after long effort.',
  22: 'Illusion. Good nature that can be led astray by others; judgement needs guarding.',
  23: 'Royal Star of the Lion. Help from those in authority and success in plans.',
  24: 'Favour and love. Gains through people of rank or through partnership.',
  25: 'Strength through experience. Trials early, respect later.',
  26: 'Partnership warnings. Losses through others\' advice or ventures.',
  27: 'The sceptre. Authority and command earned through intellect and creative work.',
  28: 'Contradictions. Promise that can be lost through trust in others or rivals.',
  29: 'Uncertainty. Deception and unreliable people; especially relevant in relationships.',
  30: 'Thoughtful deduction. Mental strength; can set itself apart from others.',
  31: 'Self-contained. Isolation and an independent mind; less worldly.',
  32: 'Magic of combination. Like 5, 14 and 23: fortunate when you follow your own judgement.',
  33: 'Read as 24: favour and love, gains through partnership.',
  34: 'Read as 25: strength through experience.',
  35: 'Read as 26: caution in partnerships.',
  36: 'Read as 27: authority through intellect.',
  37: 'Good partnerships and friendships; fortunate in love and connections.',
  38: 'Read as 29: uncertainty and unreliable people.',
  39: 'Read as 30: mental strength and deduction.',
  40: 'Read as 31: independence, some isolation.',
  41: 'Read as 32: fortunate when you trust yourself.',
  42: 'Read as 24: favour and love.',
  43: 'Revolution. Upheaval and failure of plans; unfortunate in Cheiro\'s reading.',
  44: 'Read as 26: caution in ventures with others.',
  45: 'Read as 27: authority and command.',
  46: 'Read as 37: good partnerships.',
  47: 'Read as 29: uncertainty.',
  48: 'Read as 30: thoughtful, independent mind.',
  49: 'Read as 31: self-contained.',
  50: 'Read as 32: fortunate combination.',
  51: 'The warrior. Sudden advancement, with enemies made along the way.',
  52: 'Read as 43: upheaval.',
};

export const MASTER_TEXT = {
  11: 'Master 11 passes through the chain. It adds intuition and inspiration to the reduced 2, with nervous intensity if the energy has no outlet.',
  22: 'Master 22 passes through the chain. It adds the capacity to build on a large scale to the reduced 4, with matching pressure.',
  33: 'Master 33 passes through the chain. It adds a teaching and service quality to the reduced 6.',
};

export const KARMIC_TEXT = {
  13: { reduces: 4, debt: 'Effort. Progress comes through steady work; shortcuts tend to fail.' },
  14: { reduces: 5, debt: 'Self-control. Freedom has to be balanced with commitment and moderation.' },
  16: { reduces: 7, debt: 'Humility. Sudden setbacks break pride and point towards inner growth.' },
  19: { reduces: 1, debt: 'Right use of power. Independence has to include help given and received.' },
};

// ---------- planes and combinations ----------

export const PLANES = {
  mental: {
    name: 'Mental plane', group: 'Row',
    about: 'Thinking, memory and reasoning.',
    full: 'Sharp intellect and good memory. You reason well, study well and think before you act.',
    partial: 'Thinking works, but the missing part of the line is a weaker function.',
    empty: 'You tend to act or feel before you think things through. You learn best by doing.',
  },
  emotional: {
    name: 'Emotional plane', group: 'Row',
    about: 'Feeling, compassion and inner steadiness.',
    full: 'Emotionally strong and compassionate, with spiritual depth. You stay steady in a crisis.',
    partial: 'Feelings are present but not always easy to express or regulate.',
    empty: 'Feelings stay inside. You may seem detached and find it hard to say what upsets you.',
  },
  practical: {
    name: 'Practical plane', group: 'Row',
    about: 'Material ability, money and hands-on work.',
    full: 'Capable with money, materials and organisation. You turn effort into tangible results.',
    partial: 'Practical ability is uneven: strong in some material areas, weak in others.',
    empty: 'Material matters feel like a struggle; budgets and logistics need deliberate support.',
  },
  thought: {
    name: 'Thought plane', group: 'Column',
    about: 'Planning, strategy and turning ideas into structure.',
    full: 'A natural planner. Ideas come with a structure attached.',
    partial: 'You plan, but some plans skip a step.',
    empty: 'You act on impulse more than on plans; writing plans down helps a lot.',
  },
  will: {
    name: 'Will plane', group: 'Column',
    about: 'Determination, persistence and focus.',
    full: 'Strong determination. Once you commit, you finish.',
    partial: 'Willpower is present but wavers under pressure.',
    empty: 'Decisions get postponed and resolve fades; small, fixed commitments build it.',
  },
  action: {
    name: 'Action plane', group: 'Column',
    about: 'Execution, speed and follow-through.',
    full: 'You put plans into action quickly and keep moving.',
    partial: 'Action comes in bursts rather than as a steady flow.',
    empty: 'Plans stay plans. Starting is the hard part; deadlines help.',
  },
  golden: {
    name: 'Golden Yog', group: 'Diagonal',
    about: 'The success line: discipline (4), balance (5) and responsibility (6).',
    full: 'The most valued line in Lo Shu. Work is rewarded with recognition, wealth and stability. The risk is overreach and burnout.',
    partial: 'Success comes, but the missing part of the line (discipline, balance or responsibility) needs conscious work.',
    empty: 'Effort may not bring proportionate reward at first. Patience and persistence are the remedy.',
  },
  silver: {
    name: 'Silver Yog', group: 'Diagonal',
    about: 'The stability line: intuition (2), balance (5) and method (8).',
    full: 'Indian practice reads this line for property, land and lasting assets; it also gives emotional steadiness and good intuition. The risk is becoming too fixed.',
    partial: 'Stability is building but not yet secure.',
    empty: 'Assets and emotional balance can feel hard to hold on to; slow, steady saving helps.',
  },
};

export const COMBOS = {
  prosperity: { name: 'Prosperity set', text: 'Career (1), comfort (6) and financial logic (8) together: a natural pull towards wealth. Watch for purely material priorities.' },
  researcher: { name: 'The researcher', text: 'Broad vision (9) with analytical depth (7). You see what others miss, but may become sceptical or solitary.' },
  creative: { name: 'The creative', text: 'Imagination (3) with a sense of beauty (6). Good for art, design and fashion; the challenge is making it pay.' },
  visionary: { name: 'The visionary', text: 'Personal power (1) put to large goals (9). Strong social influence; stay connected to practical reality.' },
  technician: { name: 'The technician', text: 'Order (4) with depth (7): precision and craftsmanship. Keep sight of the big picture.' },
  provider: { name: 'The provider', text: 'Comfort (6) with method (8): a secure, well-provided home. Avoid over-protectiveness and fear of loss.' },
};

// ---------- elements ----------

export const ELEMENTS = {
  Water: { numbers: [1], quality: 'Flow, communication, wisdom.', generatedBy: 'Metal' },
  Wood: { numbers: [3, 4], quality: 'Growth, planning, imagination.', generatedBy: 'Water' },
  Fire: { numbers: [9], quality: 'Drive, recognition, passion.', generatedBy: 'Wood' },
  Earth: { numbers: [2, 5, 8], quality: 'Stability, care, endurance.', generatedBy: 'Fire' },
  Metal: { numbers: [6, 7], quality: 'Clarity, discipline, refinement.', generatedBy: 'Earth' },
};
export const ELEMENT_ORDER = ['Water', 'Wood', 'Fire', 'Earth', 'Metal'];

// ---------- Kua ----------

export const KUA_DIRECTIONS = {
  1: { good: ['SE', 'E', 'S', 'N'], bad: ['W', 'NE', 'NW', 'SW'] },
  2: { good: ['NE', 'W', 'NW', 'SW'], bad: ['E', 'SE', 'S', 'N'] },
  3: { good: ['S', 'N', 'SE', 'E'], bad: ['SW', 'NW', 'NE', 'W'] },
  4: { good: ['N', 'S', 'E', 'SE'], bad: ['NW', 'SW', 'W', 'NE'] },
  6: { good: ['W', 'NE', 'SW', 'NW'], bad: ['SE', 'E', 'N', 'S'] },
  7: { good: ['NW', 'SW', 'NE', 'W'], bad: ['N', 'S', 'SE', 'E'] },
  8: { good: ['SW', 'NW', 'W', 'NE'], bad: ['S', 'N', 'E', 'SE'] },
  9: { good: ['E', 'SE', 'N', 'S'], bad: ['NE', 'W', 'SW', 'NW'] },
};
export const KUA_GOOD = [
  { name: 'Sheng Qi', use: 'Success and wealth', tip: 'Face this way when you work, negotiate or study.' },
  { name: 'Tian Yi', use: 'Health', tip: 'A good direction for the bedroom or the stove.' },
  { name: 'Yan Nian', use: 'Relationships', tip: 'Supports harmony with partner and family.' },
  { name: 'Fu Wei', use: 'Personal growth', tip: 'Calm and clarity; good for meditation and planning.' },
];
export const KUA_BAD = [
  { name: 'Huo Hai', use: 'Mishaps', tip: 'Minor setbacks and irritations.' },
  { name: 'Wu Gui', use: 'Conflict', tip: 'Quarrels, gossip and small losses.' },
  { name: 'Liu Sha', use: 'Entanglements', tip: 'Legal or relationship trouble.' },
  { name: 'Jue Ming', use: 'Total loss', tip: 'The least favourable; avoid sleeping or working facing it.' },
];
export const DIRECTION_NAMES = { N: 'North', NE: 'Northeast', E: 'East', SE: 'Southeast', S: 'South', SW: 'Southwest', W: 'West', NW: 'Northwest' };
export const KUA_GROUP = (k) => ([1, 3, 4, 9].includes(k) ? 'East group' : 'West group');

// ---------- relationships ----------

export const RELATION = {
  same: { label: 'Same number', text: 'The same energy twice. Its strengths are doubled, and so are its blind spots.' },
  friendly: { label: 'Friendly', text: 'Both planets count each other as friends. These numbers support each other naturally.' },
  supportive: { label: 'Supportive', text: 'One planet is friendly and the other neutral. A workable, mostly helpful pairing.' },
  neutral: { label: 'Neutral', text: 'Neither friend nor enemy. The pairing works on effort rather than ease.' },
  mixed: { label: 'Mixed', text: 'One planet is friendly, the other hostile. Support in one direction, friction in the other.' },
  strained: { label: 'Strained', text: 'One planet is hostile, the other neutral. Expect friction that needs conscious handling.' },
  opposed: { label: 'Opposed', text: 'Both planets count each other as enemies. The two energies pull in different directions.' },
};

export const PLANET_INFO = {
  Sun: { day: 'Sunday', colours: 'Gold, orange, copper', gem: 'Ruby' },
  Moon: { day: 'Monday', colours: 'White, cream, silver', gem: 'Pearl' },
  Jupiter: { day: 'Thursday', colours: 'Yellow, saffron', gem: 'Yellow sapphire' },
  Rahu: { day: 'Saturday (shared with Saturn)', colours: 'Grey, smoky blue', gem: 'Hessonite' },
  Mercury: { day: 'Wednesday', colours: 'Green', gem: 'Emerald' },
  Venus: { day: 'Friday', colours: 'White, pastel pink, light blue', gem: 'Diamond or white sapphire' },
  Ketu: { day: 'Tuesday (Ketu is said to act like Mars)', colours: 'Smoky grey, mixed tones', gem: "Cat's eye" },
  Saturn: { day: 'Saturday', colours: 'Dark blue, black', gem: 'Blue sapphire' },
  Mars: { day: 'Tuesday', colours: 'Red, coral', gem: 'Red coral' },
};

// ---------- time ----------

export const PERSONAL_YEAR = {
  1: 'A year of beginnings. Start projects, take initiative and set direction for the next nine years.',
  2: 'A year of patience and partnership. Things move slowly; cooperate, listen and let plans mature.',
  3: 'A year of expression and growth. Learning, social life and creative work go well.',
  4: 'A year of foundations. Hard work, structure and discipline; avoid shortcuts.',
  5: 'A year of change. Travel, new people and shifts in direction; stay flexible but not reckless.',
  6: 'A year of home and responsibility. Family, relationships and commitments take centre stage.',
  7: 'A year of reflection. Study, health and inner work matter more than outward expansion.',
  8: 'A year of results. Career and finances come into focus; effort from earlier years is tested and rewarded.',
  9: 'A year of completion. Finish, clear out and let go to make space for the next cycle.',
};

export const MONTH_WORD = {
  1: 'Start', 2: 'Wait', 3: 'Express', 4: 'Build', 5: 'Change', 6: 'Care', 7: 'Reflect', 8: 'Harvest', 9: 'Release',
};

// ---------- two-person compatibility ----------

export const COMPAT_LEVEL = {
  strong: { label: 'Strong match', text: 'The core numbers support each other in most directions. Day-to-day life together tends to feel natural.' },
  good: { label: 'Good match', text: 'Mostly supportive, with one or two pairings that need attention.' },
  workable: { label: 'Workable', text: 'A balance of support and friction. It works well when both people know where the friction comes from.' },
  effort: { label: 'Needs effort', text: 'More friction than ease in the core numbers. Shared goals and clear roles matter a lot here.' },
  hard: { label: 'Challenging', text: 'The core numbers pull in different directions. Numerology reads this as a relationship that grows through difficulty.' },
};

export const COMPAT_PAIR = {
  driver: 'Driver with Driver: day-to-day chemistry',
  conductor: 'Conductor with Conductor: direction in life',
  aDriverBConductor: "{a}'s Driver with {b}'s Conductor",
  bDriverAConductor: "{b}'s Driver with {a}'s Conductor",
};

// ---------- lucky dates ----------

export const DATE_RATING = {
  best: { label: 'Best', text: 'Both the day number and the date total are friendly to your Driver.' },
  good: { label: 'Good', text: 'Mostly supportive for your Driver.' },
  neutral: { label: 'Neutral', text: 'Neither helps nor hinders.' },
  avoid: { label: 'Avoid', text: 'Hostile to your Driver. Not ideal for starting important things.' },
};

// ---------- Learn pages ----------

export const LEARN = {
  hubTitle: 'Learn Lo Shu numerology',
  hubIntro: 'Plain explanations of every part of a Lo Shu reading: the grid, the nine numbers, the eight lines and the core numbers. Each page uses the same rules as the Navank calculator.',
  grid: {
    title: 'What is the Lo Shu grid?',
    desc: 'The Lo Shu grid explained: its origin, the fixed 4-9-2 / 3-5-7 / 8-1-6 layout, how to plot a date of birth and how to read present, repeated and missing numbers.',
    body: [
      'The Lo Shu is a 3×3 magic square from ancient China. According to legend it appeared as a pattern of dots on the shell of a turtle that rose from the Luo river. The numbers 1 to 9 sit in fixed places, and every row, column and diagonal adds up to 15.',
      'In numerology the square becomes a map of a person. Each cell stands for one number and the qualities it carries. Plotting the digits of a date of birth into the cells shows which qualities are present, which are repeated and which are missing.',
      'To make the grid, write the date as DD/MM/YYYY and place every non-zero digit in its cell. Zeros are ignored. If a digit appears twice, write it twice. In the Indian method the Conductor number, the Kua number and, for dates with two non-zero digits, the Driver number are added as well.',
      'A reading then looks at four things: which numbers are present and how often, which are missing, which of the eight lines (three rows, three columns, two diagonals) are complete, and how the five elements are balanced across the grid.',
    ],
  },
  numbers: {
    title: 'Number {n} in the Lo Shu grid',
    desc: 'Meaning of number {n} in the Lo Shu grid: {keywords}. What it means once, twice, three or four times, and remedies when {n} is missing.',
  },
  planes: {
    title: '{name} in the Lo Shu grid ({cells})',
    desc: 'What the {name} ({cells}) means in a Lo Shu grid when it is complete, partial or empty.',
  },
  driver: {
    title: 'Driver number (Mulank) 1 to 9',
    desc: 'How to calculate the Driver number (Mulank) from the day of birth, and what each Driver number from 1 to 9 means.',
    body: ['The Driver number, called Mulank in Hindi, comes from the day of birth alone. Add the digits of the day until one digit remains: a person born on the 29th has 2 + 9 = 11, then 1 + 1 = 2. It describes day-to-day nature: instincts, habits and how a person comes across.'],
  },
  conductor: {
    title: 'Conductor number (Bhagyank) 1 to 9',
    desc: 'How to calculate the Conductor number (Bhagyank, life path) from the full date of birth, and what each number means.',
    body: ['The Conductor number, called Bhagyank, uses every digit of the full date of birth. For 16/08/1990: 1 + 6 + 0 + 8 + 1 + 9 + 9 + 0 = 34, then 3 + 4 = 7. It describes the direction of life: the lessons, the suitable paths and the challenge to overcome.'],
  },
  kua: {
    title: 'Kua number and lucky directions',
    desc: 'How to calculate your Kua number for men and women, why the Chinese solar year starts at Li Chun, and the four lucky and four unlucky directions for each Kua.',
    body: [
      'The Kua number comes from Feng Shui. It is based on the year of birth, counted from Li Chun, the start of spring in the Chinese solar calendar, which falls on 3, 4 or 5 February. Anyone born before Li Chun uses the previous year.',
      'Reduce the solar year to one digit. For men, subtract it from 11; for women, add 4. Reduce again if needed. There is no Kua 5: men take 2 and women take 8 instead.',
      'Kua numbers 1, 3, 4 and 9 form the East group; 2, 6, 7 and 8 form the West group. Each Kua has four favourable directions and four unfavourable ones.',
    ],
  },
  name: {
    title: 'Name number with the Chaldean chart',
    desc: 'The Chaldean letter chart, how to calculate a name number, and the meaning of compound numbers 10 to 52.',
    body: [
      'Chaldean numerology gives each letter a value from 1 to 8. No letter carries 9, which was treated as sacred. Add the values for every letter of the name you are known by, read the compound total, then reduce it to one digit.',
      'The name is read separately from the Lo Shu grid. The grid shows what you were born with; the name shows how you present it. A name is considered well matched when its number is friendly to the Driver and Conductor.',
    ],
  },
  year: {
    title: 'Personal year number',
    desc: 'How to calculate your personal year number and what each year of the nine-year cycle brings.',
    body: ['Add the day and month of birth to the current calendar year and reduce to one digit. The result, from 1 to 9, is the theme of that year within a repeating nine-year cycle.'],
  },
  cta: 'Make your own Lo Shu grid',
  related: 'Related',
  back: 'All topics',
};

export const ELEMENT_NAMES = { Water: 'Water', Wood: 'Wood', Fire: 'Fire', Earth: 'Earth', Metal: 'Metal' };
export const PLANET_NAMES = { Sun: 'Sun', Moon: 'Moon', Jupiter: 'Jupiter', Rahu: 'Rahu', Mercury: 'Mercury', Venus: 'Venus', Ketu: 'Ketu', Saturn: 'Saturn', Mars: 'Mars' };
