// Practice papers in the layout of Cambridge IGCSE English as a Second Language (0510/0511) Paper 1, Reading and
// Writing: six exercises, answered by typing, then marked by the AI examiner on the marking server.
//
// Every text, question and mark scheme here is ORIGINAL, written for this app. Nothing is copied from a Cambridge
// paper. The mark allocations are this app's own and may differ from the real paper.
//
// Shapes (shared with the structured-question bank, so the server marks against exactly this):
//   exercise = { id, no, kind, title, instructions, stem, parts }
//   kind 'short' and 'notes': parts with point mark schemes (B1 lines), marked by the AI
//   kind 'match': parts with a single letter key, marked instantly in the app (no AI needed)
//   kind 'summary', 'email', 'extended': one part marked by levels (Content and Language bands), marked by the AI
import { B1 } from '../../exam/structured.js';

const part = (label, q, marks, scheme, extra = {}) => ({ label, q, marks, scheme, ...extra });
const match = (label, q, key) => ({ label, q, marks: 1, scheme: [B1(key)], key });

// Band descriptions are the app's own plain-English summaries (see writingMarks.js), not official wording.
const WRITING_LEVELS = [
  {
    name: 'Content',
    max: 6,
    bands: [
      { from: 0, to: 0, desc: 'Nothing relevant to credit.' },
      { from: 1, to: 2, desc: 'Task only partly done: some points missing or off-task; ideas thin or listed; register not right for the reader.' },
      { from: 3, to: 4, desc: 'Task generally done: most points covered and relevant; ideas generally developed; register generally suits the text type and reader.' },
      { from: 5, to: 6, desc: 'Task fully done: every point covered and relevant; ideas well developed with detail; register and tone clearly fit the text type and audience.' },
    ],
  },
  {
    name: 'Language',
    max: 9,
    bands: [
      { from: 0, to: 0, desc: 'Nothing to credit for language.' },
      { from: 1, to: 3, desc: 'Meaning often unclear; mostly simple structures and common words; frequent errors get in the way.' },
      { from: 4, to: 6, desc: 'Meaning clear; common vocabulary with some less common words; some complex sentences; errors present but rarely block meaning; generally organised in paragraphs.' },
      { from: 7, to: 9, desc: 'Communicates skilfully: wide range of vocabulary and varied structures; highly accurate with only minor slips; well organised with clear linking.' },
    ],
  },
];

const SUMMARY_LEVELS = [
  {
    name: 'Content',
    max: 4,
    bands: [
      { from: 0, to: 0, desc: 'No relevant point from the text.' },
      { from: 1, to: 2, desc: 'Some relevant points, or points mixed with irrelevant detail or copied whole sentences.' },
      { from: 3, to: 4, desc: 'Most or all of the key points, clearly selected and relevant to the focus of the question.' },
    ],
  },
  {
    name: 'Language',
    max: 6,
    bands: [
      { from: 0, to: 0, desc: 'Nothing to credit for language.' },
      { from: 1, to: 2, desc: 'Mostly lifted from the text, or list-like; little attempt to link ideas; errors make it hard to follow.' },
      { from: 3, to: 4, desc: 'Some attempt to use own words and to link ideas; mostly clear and accurate.' },
      { from: 5, to: 6, desc: 'Points expressed in own words, concisely, in a well-linked paragraph; accurate.' },
    ],
  },
];

const writing = (label, q, words, extra = {}) => part(label, q, 15, [], { levels: WRITING_LEVELS, words, ...extra });
const summary = (label, q, words, points) => part(label, q, 10, [], { levels: SUMMARY_LEVELS, words, points });

/* ------------------------------------------------------------------ Paper A */

const A1 = {
  id: 'en-pa-e1', no: 1, kind: 'short', title: 'Exercise 1',
  instructions: 'Read the article about a rooftop farm, and then answer the questions.',
  textTitle: 'Growing food above the traffic',
  stem: [
    'When Priya Raman moved into a flat in the centre of Chennai, the only green thing she could see from her window was the paint on a neighbour’s door. Three years later, the roof of her building holds forty raised beds, two rainwater tanks and a small shed full of tools. “People laugh when I call it a farm,” she says, “but last year we picked over six hundred kilograms of vegetables up here.”',
    'The idea began during a summer when vegetable prices in the city doubled. Priya, who works as a nurse, persuaded eleven neighbours to give up a weekend to carry soil up five flights of stairs. The building’s owner agreed on one condition: nothing could be fixed permanently to the roof. That is why every bed sits on wooden pallets and can be moved.',
    'The first season was not a success. Strong afternoon sun burnt the young plants, and the beds dried out by midday. The group solved this by stretching cheap shade cloth between bamboo poles and by switching from tomatoes to crops that cope better with heat, such as okra, gourds and amaranth. They also learned to water early in the morning rather than in the evening, when damp leaves attract insects.',
    'Today the farm is run by a rota. Each household looks after the roof for one week a month, and the harvest is shared according to the hours people have worked. Children from the building keep a notebook recording rainfall and the weight of each crop, which Priya says has improved their maths more than any worksheet.',
    'The roof has had another, less expected effect. Engineers who visited last spring measured the temperature in the top-floor flats and found them up to four degrees cooler than similar flats nearby. Soil and leaves, they explained, absorb heat that would otherwise pass through the concrete.',
    'Not everyone is convinced. A local official has warned that heavy, wet soil could damage older roofs, and the group now pays for a safety check every year. Priya accepts the criticism. “We want other buildings to copy us,” she says, “but only after an engineer has said yes.”',
  ],
  parts: [
    part('1', 'What could Priya see from her window when she first moved into her flat?', 1, [B1('(the green paint on) a neighbour’s door', { reject: ['green things / plants'] })]),
    part('2', 'What made Priya start the rooftop farm?', 1, [B1('vegetable prices (in the city) doubled / vegetables became much more expensive')]),
    part('3', 'Why does every bed sit on wooden pallets?', 1, [B1('nothing could be fixed permanently to the roof / the owner’s condition / so beds can be moved')]),
    part('4', 'Give TWO problems the group had in the first season.', 2, [B1('sun burnt the (young) plants'), B1('beds dried out (by midday)')]),
    part('5', 'Give TWO changes the group made to their way of growing crops.', 2, [B1('stretched shade cloth (between bamboo poles)'), B1('grew crops that cope with heat / okra, gourds, amaranth instead of tomatoes'), B1('watered early in the morning (not in the evening)')]),
    part('6', 'How is the harvest shared out?', 1, [B1('according to the hours (each household / person) has worked', { reject: ['equally'] })]),
    part('7', 'What did the engineers discover about the top-floor flats, and why?', 2, [B1('they were (up to four degrees) cooler (than similar flats)'), B1('soil and leaves absorb heat (that would pass through the concrete)')]),
  ],
};

const A2 = {
  id: 'en-pa-e2', no: 2, kind: 'match', title: 'Exercise 2',
  instructions: 'Read the four texts in which young people talk about learning a musical instrument. For each question, type the letter (A, B, C or D) of the person. You may use a letter more than once.',
  texts: [
    ['A', 'Leila', 'I chose the cello because my grandfather played it, although I never heard him myself. For the first year I hated practising and my teacher said I held the bow like a tennis racket. What changed was joining the school orchestra: suddenly I had a reason to get better, because thirty people could hear when I got it wrong. I practise for twenty minutes before school now, when the house is quiet.'],
    ['B', 'Tomás', 'I taught myself guitar from online videos, which was cheap but slow. I picked up bad habits that a teacher later spent months correcting, so I would not recommend doing it that way. Still, I love that I can play the songs I actually listen to. My advice is to record yourself, because you notice mistakes on a recording that you never hear while you are playing.'],
    ['C', 'Hana', 'Piano lessons were my parents’ idea, not mine, and I almost gave up when I failed my first exam. My teacher suggested I stop doing exams for a while and just learn pieces I liked. That was the right decision. I still find reading music difficult, but I now play at my cousin’s café on Saturday afternoons, and people sometimes leave me tips.'],
    ['D', 'Kwame', 'I play the drums, which is not popular with the neighbours. We agreed I would only practise between four and six in the afternoon, and I bought an electronic kit with headphones for the evenings. Drumming has made me better at concentrating in class, I think, because you have to count all the time. Next year I want to try writing my own music.'],
  ],
  parts: [
    match('a', 'Which person changed their attitude after playing with a large group?', 'A'),
    match('b', 'Which person had to come to an agreement with people living nearby?', 'D'),
    match('c', 'Which person regrets the way they first learned?', 'B'),
    match('d', 'Which person is paid occasionally for performing?', 'C'),
    match('e', 'Which person believes the instrument has helped them at school?', 'D'),
    match('f', 'Which person suggests listening back to your own playing?', 'B'),
    match('g', 'Which person was advised to take a break from formal tests?', 'C'),
    match('h', 'Which person chose an instrument because of a family member?', 'A'),
  ],
};

const SLEEP = [
  'Most parents of teenagers will recognise the scene: a child who cannot fall asleep before midnight and cannot be woken before ten. It is tempting to call this laziness, but sleep scientists say the cause is largely biological. During adolescence, the body starts releasing melatonin, the hormone that makes us feel sleepy, around two hours later than it does in younger children. A thirteen-year-old who goes to bed at ten may simply not feel tired.',
  'Screens make the problem worse. The blue light from phones and tablets delays melatonin further, and messages or games keep the brain alert. Many teenagers also drink coffee or energy drinks in the afternoon to get through homework, without realising that caffeine can stay in the body for six hours or more.',
  'The effects of losing sleep go well beyond feeling tired. Studies have linked short sleep in teenagers to poorer memory, lower marks in tests and more accidents among young drivers. Mood suffers too: teenagers who sleep less than seven hours are more likely to feel anxious or irritable, and they tend to eat more sugary food the next day.',
  'There is some good news. Researchers suggest that teenagers keep the same wake-up time at weekends, rather than sleeping until lunchtime, so that the body clock does not keep shifting. Switching off screens an hour before bed, and leaving the phone outside the bedroom, helps the brain wind down. Morning daylight is surprisingly powerful as well: a short walk outside soon after waking helps reset the body clock. A few schools have gone further and started lessons later, and several report better attendance as a result.',
];

const A3 = {
  id: 'en-pa-e3', no: 3, kind: 'notes', title: 'Exercise 3',
  instructions: 'Read the article about teenagers and sleep. You are going to give a talk to your class. Prepare some notes to use as the basis for your talk. Make short notes under each heading. Type each note on its own line.',
  textTitle: 'Why teenagers sleep late',
  stem: SLEEP,
  parts: [
    part('3a', 'Complete the notes. Reasons teenagers fall asleep late', 3, [B1('melatonin (sleep hormone) released later / two hours later than in younger children'), B1('(blue) light from screens delays melatonin / sleepiness'), B1('messages or games keep the brain alert'), B1('caffeine (coffee, energy drinks) in the afternoon (stays in the body for hours)')], { lines: 3 }),
    part('3b', 'Complete the notes. Effects of not getting enough sleep', 4, [B1('poorer memory'), B1('lower marks in tests'), B1('more accidents (among young drivers)'), B1('more anxious / irritable / worse mood'), B1('eat more sugary food')], { lines: 4 }),
  ],
};

const A4 = {
  id: 'en-pa-e4', no: 4, kind: 'summary', title: 'Exercise 4',
  instructions: 'Read the article in Exercise 3 again.',
  textTitle: 'Why teenagers sleep late',
  stem: SLEEP,
  parts: [
    summary('4', 'Write a summary of what teenagers and schools can do to improve teenagers’ sleep, according to the article. Your summary should be about 80 words long. You should use your own words as far as possible.', 'about 80 words', [
      'keep the same wake-up time at weekends (do not sleep until lunchtime)',
      'so the body clock does not keep shifting',
      'switch off screens an hour before bed',
      'leave the phone outside the bedroom',
      'get morning daylight / a short walk outside after waking (resets the body clock)',
      'avoid caffeine in the afternoon (implied by the text)',
      'schools can start lessons later (better attendance)',
    ]),
  ],
};

const A5 = {
  id: 'en-pa-e5', no: 5, kind: 'email', title: 'Exercise 5',
  instructions: 'You recently took part in a cooking competition at your school. Write an email to a friend about it.',
  stem: ['You recently took part in a cooking competition at your school.'],
  parts: [
    writing('5', 'Write an email to a friend about the competition. In your email, you should: explain why you decided to enter the competition; describe what you cooked and how you prepared it; tell your friend what happened when the results were announced. Write about 120 to 160 words. You will receive up to 6 marks for the content of your email, and up to 9 marks for the language used.', '120 to 160 words', {
      bullets: ['explain why you decided to enter the competition', 'describe what you cooked and how you prepared it', 'tell your friend what happened when the results were announced'],
    }),
  ],
};

const A6 = {
  id: 'en-pa-e6', no: 6, kind: 'extended', title: 'Exercise 6',
  instructions: 'Your school magazine is running a discussion about weekend homework.',
  stem: ['Your class has been discussing whether students should be given homework at weekends. Here are some comments from other students:'],
  quotes: ['“Weekends are the only time I can practise sport and see my family properly.”', '“If we have no homework for two days, I forget what we learned on Friday.”'],
  parts: [
    writing('6', 'Write an article for your school magazine giving your views on whether students should have homework at weekends. The comments above may give you some ideas, but you should try to use some ideas of your own. Write about 150 to 200 words. You will receive up to 6 marks for the content of your article, and up to 9 marks for the language used.', '150 to 200 words'),
  ],
};

/* ------------------------------------------------------------------ Paper B */

const B1x = {
  id: 'en-pb-e1', no: 1, kind: 'short', title: 'Exercise 1',
  instructions: 'Read the article about a young beekeeper, and then answer the questions.',
  textTitle: 'The girl who keeps bees',
  stem: [
    'At fifteen, Amara Okafor looks after more than two hundred thousand insects. Her eight hives stand in a row at the back of her uncle’s land outside Enugu, painted in different colours so that the bees can find their way home. “Bees can see colour better than people think,” she explains, “so a blue hive and a yellow hive are like two different front doors.”',
    'Amara was given her first hive at the age of twelve, after a swarm settled in the mango tree by her school. A local beekeeper came to collect it, and instead of keeping the swarm, he offered to teach her how to look after it. She spent every Saturday for a year watching him work before she was allowed to open a hive on her own.',
    'The hardest lesson, she says, was learning to stay calm. Bees react to fast movements and to the smell of fear, so she now moves slowly and talks quietly while she works. She wears a full suit, but still gets stung about once a week. “It hurts for ten minutes,” she shrugs. “Then you forget.”',
    'Her hives produce around ninety kilograms of honey a year. Amara sells it in jars at the Saturday market and to two small bakeries, and she has saved enough to pay her own school fees for next year. She also makes candles from the wax, which sell faster than the honey during the rainy season.',
    'Farmers nearby have noticed a difference too. Since the hives arrived, the orange trees on the neighbouring farm have produced noticeably more fruit, because the bees carry pollen from flower to flower. The farmer now gives Amara a share of his oranges every year as a thank-you.',
    'Amara’s next plan is a beekeeping club at her school. She has asked the head teacher for permission to place one hive behind the sports field, with a fence around it, and hopes younger students will discover what she did: that bees are not something to be afraid of, but something to understand.',
  ],
  parts: [
    part('1', 'Why are Amara’s hives painted in different colours?', 1, [B1('so the bees can find their (own) hive / way home')]),
    part('2', 'How did Amara first become involved with bees?', 1, [B1('a swarm settled in a tree by her school and a beekeeper offered to teach her', { note: 'either detail of the swarm leading to the offer is enough' })]),
    part('3', 'What did Amara have to do before she could open a hive alone?', 1, [B1('watch the beekeeper work every Saturday for a year')]),
    part('4', 'Give TWO things Amara does to keep the bees calm.', 2, [B1('moves slowly'), B1('talks quietly'), B1('stays calm / does not show fear')]),
    part('5', 'How has the honey helped Amara’s education?', 1, [B1('she has saved enough to pay her (own) school fees (next year)')]),
    part('6', 'Why do the candles sell well at certain times of year?', 1, [B1('they sell faster in the rainy season', { note: 'the time of year must be given' })]),
    part('7', 'Explain how the hives have helped the neighbouring farmer, and how he thanks Amara.', 2, [B1('bees carry pollen so the orange trees produce more fruit'), B1('he gives her a share of his oranges (every year)')]),
    part('8', 'What does Amara hope younger students will learn from the school club?', 1, [B1('that bees should be understood, not feared / are not something to be afraid of')]),
  ],
};

const B2 = {
  id: 'en-pb-e2', no: 2, kind: 'match', title: 'Exercise 2',
  instructions: 'Read the four texts in which young people describe a volunteering trip. For each question, type the letter (A, B, C or D) of the person. You may use a letter more than once.',
  texts: [
    ['A', 'Dev', 'I spent a month helping to rebuild a school roof in the hills. I had never used a hammer before, and the first week I mostly carried tiles. By the end the local builders trusted me to work on my own. What I remember most is the evenings, when the whole village ate together outside and nobody looked at a phone.'],
    ['B', 'Sofia', 'My trip was to a turtle beach, counting nests at night. It sounds romantic, but it meant walking for hours in the dark and sleeping in the afternoons. I paid for the trip by working in a bakery for a year, and honestly I would have liked more information before I went about how physical it would be.'],
    ['C', 'Jun', 'I volunteered at a library in a small town, teaching children to read in English. I was nervous because I am shy, but children are easier to talk to than adults. One girl wrote me a letter on my last day, which I still keep in my desk. I am now thinking of training to be a teacher.'],
    ['D', 'Abena', 'We planted trees on a hillside that had been damaged by a landslide. The work was repetitive and it rained almost every day. Even so, I would go back tomorrow. Two years later the organisers sent us photographs, and you can already see a small forest where there was only mud.'],
  ],
  parts: [
    match('a', 'Which person found that their trip changed their plans for the future?', 'C'),
    match('b', 'Which person saved money for a long time to pay for the trip?', 'B'),
    match('c', 'Which person learned a practical skill from the beginning?', 'A'),
    match('d', 'Which person later saw the results of their work in pictures?', 'D'),
    match('e', 'Which person felt they were not prepared well enough by the organisers?', 'B'),
    match('f', 'Which person overcame their shyness?', 'C'),
    match('g', 'Which person enjoyed the time spent without technology?', 'A'),
    match('h', 'Which person put up with bad weather?', 'D'),
  ],
};

const MARKET = [
  'Every Sunday morning, a car park in the middle of Kuala Lumpur turns into a market where nothing is sold in plastic. Shoppers arrive with their own bags, jars and boxes, and the stallholders weigh rice, lentils, cooking oil and even shampoo straight into them. The market started six years ago with four stalls; today there are more than sixty.',
  'The founder, a former engineer called Mei Lin Tan, says the idea came from a beach clean-up. “We collected nine hundred plastic bags in one afternoon,” she remembers. “Most of them had been used for a few minutes.” She decided that the best way to reduce waste was to make shopping without packaging simple and normal, rather than something only very committed people did.',
  'Customers give several reasons for coming. Many say the food is cheaper, because they are not paying for packaging and can buy exactly the amount they need, which also means less food is thrown away. Others enjoy the atmosphere and the chance to talk to the people who grow or make what they buy. Parents say their children have become more interested in where food comes from.',
  'Running the market has not been easy. In the first year, some stallholders lost money because shoppers forgot to bring containers. Mei Lin solved this with a “jar library”: clean, donated jars that anyone can borrow and return the following week. Hygiene rules were another challenge, and every stall must now show that its scoops and containers are washed in hot water each day.',
  'The idea is spreading. Two shopping centres in the city have opened refill corners, and Mei Lin regularly advises groups in other towns. Her advice is always the same: start small, choose products people buy every week, and make it easy for someone who has never done it before.',
];

const B3 = {
  id: 'en-pb-e3', no: 3, kind: 'notes', title: 'Exercise 3',
  instructions: 'Read the article about a market without plastic. You are going to give a talk about it to your environment club. Prepare some notes to use as the basis for your talk. Make short notes under each heading. Type each note on its own line.',
  textTitle: 'The market with no plastic',
  stem: MARKET,
  parts: [
    part('3a', 'Complete the notes. Why customers like the market', 4, [B1('food is cheaper / not paying for packaging'), B1('buy exactly the amount needed / less food wasted'), B1('enjoy the atmosphere'), B1('can talk to the people who grow or make the products'), B1('children more interested in where food comes from')], { lines: 4 }),
    part('3b', 'Complete the notes. Problems and how they were solved', 3, [B1('shoppers forgot containers, so stallholders lost money'), B1('a jar library of donated jars to borrow (and return)'), B1('hygiene rules: scoops and containers washed in hot water every day')], { lines: 3 }),
  ],
};

const B4 = {
  id: 'en-pb-e4', no: 4, kind: 'summary', title: 'Exercise 4',
  instructions: 'Read the article in Exercise 3 again.',
  textTitle: 'The market with no plastic',
  stem: MARKET,
  parts: [
    summary('4', 'Write a summary of how the plastic-free market began and how the idea is spreading, according to the article. Your summary should be about 80 words long. You should use your own words as far as possible.', 'about 80 words', [
      'founder collected many plastic bags (900) at a beach clean-up',
      'most had been used only briefly',
      'she wanted to make shopping without packaging simple / normal for everyone',
      'started six years ago with four stalls (now over sixty)',
      'shopping centres have opened refill corners',
      'she advises groups in other towns',
      'her advice: start small, everyday products, make it easy for beginners',
    ]),
  ],
};

const B5 = {
  id: 'en-pb-e5', no: 5, kind: 'email', title: 'Exercise 5',
  instructions: 'Your family has recently moved to a new home in a different area. Write an email to a friend about the move.',
  stem: ['Your family has recently moved to a new home in a different area.'],
  parts: [
    writing('5', 'Write an email to a friend about the move. In your email, you should: explain why your family decided to move; describe your new home and the area around it; say what you miss about your old home. Write about 120 to 160 words. You will receive up to 6 marks for the content of your email, and up to 9 marks for the language used.', '120 to 160 words', {
      bullets: ['explain why your family decided to move', 'describe your new home and the area around it', 'say what you miss about your old home'],
    }),
  ],
};

const B6 = {
  id: 'en-pb-e6', no: 6, kind: 'extended', title: 'Exercise 6',
  instructions: 'A new science museum has opened in your town.',
  stem: ['A new science museum has opened in your town, and you visited it last weekend. Here are some comments from other visitors:'],
  quotes: ['“The hands-on experiments make science fun for everyone.”', '“It was so crowded that we could hardly see anything.”'],
  parts: [
    writing('6', 'Write a review of the museum for your school website. The comments above may give you some ideas, but you should try to use some ideas of your own. Write about 150 to 200 words. You will receive up to 6 marks for the content of your review, and up to 9 marks for the language used.', '150 to 200 words'),
  ],
};

export const ENGLISH_PAPERS = [
  { id: 'en-pa', title: 'Practice paper A', blurb: 'Rooftop farm, musicians, teenagers and sleep, a cooking email and a homework article', exercises: [A1, A2, A3, A4, A5, A6] },
  { id: 'en-pb', title: 'Practice paper B', blurb: 'Young beekeeper, volunteers, a plastic-free market, a moving email and a museum review', exercises: [B1x, B2, B3, B4, B5, B6] },
];

export const paperTotal = (paper) => paper.exercises.reduce((n, e) => n + e.parts.reduce((m, p) => m + p.marks, 0), 0);

/** Exercises the AI marks (everything except multiple matching), as structured questions for the marking server. */
export const ENGLISH_MARKED = ENGLISH_PAPERS.flatMap((paper) =>
  paper.exercises.filter((e) => e.kind !== 'match').map((e) => ({
    id: e.id,
    lesson: paper.id,
    title: `${paper.title}, ${e.title}`,
    stem: [e.instructions, e.textTitle ? `TEXT: ${e.textTitle}` : '', ...e.stem, ...(e.quotes || [])].filter(Boolean).join('\n\n'),
    parts: e.parts,
    kind: 'structured',
    note: 'English as a Second Language. Spelling and grammar matter only in the parts marked by levels; in reading answers credit the meaning.',
  })),
);
