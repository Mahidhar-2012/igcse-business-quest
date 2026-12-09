// Economics: exam-style additions so that every lesson has at least six questions and at least one written,
// mark-schemed question in the style of Paper 2 (Define / Explain / Analyse / Discuss, one mark per point).
// All questions are original. Wrong options are common misconceptions, written to the same length as the right one.
import { mc, calc } from './helpers.js';
import { multi, match, cloze, short } from '../../data/builders.js';

const D = (q, points, model) => short(q, { kind: 'Definition', command: 'Define', points, model });
const E = (command, q, points, model) => short(q, { kind: 'Exam question', command, points, model });

export const exam = {
  add: {
    // ---------- 1 The basic economic problem ----------
    'e1-factors': [
      E('Explain', 'Explain the difference between capital and enterprise as factors of production.', ['Capital is a human-made good used to produce other goods (machines, tools, factories)', 'its reward is interest', 'enterprise is the willingness to take risks and organise the other factors', 'its reward is profit'], 'Capital is man-made goods, such as machinery, used to make other goods, and earns interest. Enterprise is the risk-taking and organising of the other factors of production, and is rewarded with profit.'),
      match('Match each factor of production to its reward.', [
        ['Land', 'Rent'],
        ['Labour', 'Wages'],
        ['Capital', 'Interest'],
        ['Enterprise', 'Profit'],
      ]),
    ],
    'e1-opportunity': [
      D('Define “opportunity cost”.', ['The next best alternative', 'that is given up (forgone) when a choice is made'], 'Opportunity cost is the next best alternative forgone when a choice is made.'),
      mc('A government spends $50m on a new motorway instead of a hospital, which was its second choice. What is the opportunity cost?', [
        ['The hospital that could have been built', 'Correct: the next best alternative.'],
        ['The $50m spent on building the motorway', 'Money is not the opportunity cost.'],
        ['The taxes that must be raised to pay for it', 'Not the alternative given up.'],
        ['Every other project the money could fund', 'Only the next best alternative counts.'],
      ], 0),
      E('Explain', 'Explain why a student who chooses to study instead of working part-time faces an opportunity cost.', ['Time (a resource) is scarce', 'choosing to study means giving up the next best alternative', 'the wages that could have been earned'], 'The student has limited time, so choosing to study means giving up the next best use of that time, the wages from a part-time job. Those forgone wages are the opportunity cost.'),
    ],
    'e1-ppc': [
      mc('Which change would shift a country’s production possibility curve outwards?', [
        ['A rise in the skills of the labour force', 'Correct: more productive resources.'],
        ['A fall in the rate of unemployment', 'That moves the economy towards the curve.'],
        ['A rise in the demand for consumer goods', 'Demand does not change productive capacity.'],
        ['A move of workers from farming to industry', 'A movement along the curve.'],
      ], 0),
    ],

    // ---------- 2 The allocation of resources ----------
    'e2-markets': [
      D('Define “market”.', ['Any arrangement where buyers and sellers', 'come together to exchange goods and services (and set a price)'], 'A market is any arrangement that brings buyers and sellers together to exchange goods and services at a price.'),
      mc('In a market economy, what mainly decides what is produced?', [
        ['Consumer demand and the price mechanism', 'Correct.'],
        ['Government plans and production targets', 'That is a planned economy.'],
        ['Tradition and the customs of the society', 'That is a traditional economy.'],
        ['The size of the country’s labour force', 'A constraint, not the decider.'],
      ], 0),
      E('Explain', 'Explain how the price mechanism allocates resources.', ['Price acts as a signal of what consumers want', 'a rise in demand raises the price', 'higher prices (profits) give producers an incentive to supply more', 'so resources move towards the goods consumers want most (rationing function)'], 'Prices signal consumer wants. When demand for a good rises, its price rises; the higher profit encourages firms to switch resources into making it. Prices also ration goods to those willing and able to pay.'),
      multi('Select ALL the questions every economy must answer.', [
        ['What to produce', 'Correct.', true],
        ['How to produce', 'Correct.', true],
        ['For whom to produce', 'Correct.', true],
        ['When to stop producing', 'Not one of the three basic questions.', false],
      ], 'Scarcity forces every economy to decide what, how and for whom to produce.'),
      cloze('Complete the sentence.', 'In a market the ___ mechanism allocates resources: prices act as ___ to producers and consumers.', ['price', 'signals'], ['planning', 'taxes']),
    ],
    'e2-price': [
      mc('The market price of a good is above the equilibrium price. What happens next?', [
        ['A surplus forms, so firms cut the price', 'Correct.'],
        ['A shortage forms, so firms raise the price', 'Above equilibrium there is excess supply.'],
        ['Demand rises until it meets the supply', 'Demand does not shift; quantity demanded rises as price falls.'],
        ['Supply falls to zero until price changes', 'Supply contracts, but not to zero.'],
      ], 0),
      E('Explain', 'Explain how a shortage of a product is removed in a free market.', ['At the current price quantity demanded exceeds quantity supplied', 'consumers compete / firms raise the price', 'the higher price causes demand to contract (extension along demand curve falls)', 'and supply to extend until equilibrium is reached'], 'In a shortage, quantity demanded is greater than quantity supplied, so the price is bid up. The higher price makes quantity demanded fall (contraction) and quantity supplied rise (extension) until they are equal at the equilibrium price.'),
    ],
    'e2-pricechange': [
      mc('Heavy rain destroys much of a country’s tomato crop. What happens in the tomato market?', [
        ['Supply falls, so the price rises and quantity falls', 'Correct.'],
        ['Demand falls, so the price falls and quantity falls', 'The weather affects supply.'],
        ['Supply rises, so the price falls and quantity rises', 'Supply falls.'],
        ['Demand rises, so the price rises and quantity rises', 'Demand is unchanged.'],
      ], 0),
      mc('Incomes rise and a good is a normal good. What happens to its equilibrium price and quantity?', [
        ['Both rise', 'Correct: demand shifts right.'],
        ['Both fall', 'That would be an inferior good.'],
        ['Price rises, quantity falls', 'A supply fall causes this.'],
        ['Price falls, quantity rises', 'A supply rise causes this.'],
      ], 0),
      E('Analyse', 'Analyse the effect on the market for petrol of a large increase in the price of electric cars.', ['Electric cars and petrol cars are substitutes / petrol is a complement to petrol cars', 'more people buy petrol cars instead', 'the demand for petrol increases (shifts right)', 'the equilibrium price and quantity of petrol rise'], 'Electric cars and petrol cars are substitutes, so dearer electric cars lead more people to buy petrol cars. Petrol is a complement to petrol cars, so demand for petrol shifts right, raising both its equilibrium price and quantity.'),
    ],
    'e2-pes': [
      D('Define “price elasticity of supply”.', ['The responsiveness of quantity supplied', 'to a change in price'], 'Price elasticity of supply (PES) measures how much the quantity supplied responds to a change in the price of the product.'),
      calc('The price of a product rises by 10% and the quantity supplied rises by 25%. Calculate the PES.', 2.5, { formula: 'PES = % change in quantity supplied ÷ % change in price', steps: ['25 ÷ 10 = 2.5'] }),
      E('Explain', 'Explain why the supply of fresh fruit is usually price inelastic in the short run.', ['Fruit takes a long time to grow (production time is long)', 'so farmers cannot quickly increase output when price rises', 'fresh fruit cannot be stored for long (no stocks to release)'], 'Fruit takes months to grow, so farmers cannot raise output quickly when the price rises, and it is perishable so there are few stocks to release. Quantity supplied therefore changes little with price.'),
    ],
    'e2-system': [
      D('Define “market economic system”.', ['An economic system where resources are allocated by the price mechanism', 'and are mainly owned by the private sector'], 'A market economic system is one in which resources are mostly privately owned and allocated by the price mechanism, through demand and supply.'),
      mc('Which is an advantage of a market economic system?', [
        ['Firms have an incentive to be efficient and innovate', 'Correct: the profit motive.'],
        ['Everyone receives an equal share of the goods made', 'Markets often lead to inequality.'],
        ['Public goods such as defence are always supplied', 'Markets under-provide public goods.'],
        ['Firms never use their power to raise their prices', 'Monopolies can exploit consumers.'],
      ], 0),
      E('Discuss', 'Discuss whether a market economic system is the best way to allocate resources.', ['For: consumer sovereignty / goods consumers want are produced', 'for: competition and the profit motive give efficiency and innovation', 'against: public goods are not provided and merit goods are under-consumed', 'against: inequality of income and wealth / monopoly power', 'judgement: e.g. a mixed economy may combine the benefits'], 'A market system responds to consumer wants, and competition gives firms an incentive to cut costs and innovate. However, it fails to provide public goods, under-provides merit goods, creates inequality and allows monopolies. Overall a mixed economy, with some government intervention, may allocate resources better.'),
      multi('Select ALL the features of a market economic system.', [
        ['Most resources are privately owned', 'Correct.', true],
        ['Prices are set by demand and supply', 'Correct.', true],
        ['The government sets production targets', 'That is a planned economy.', false],
        ['Firms aim to make a profit', 'Correct.', true],
      ], 'In a market system the private sector and the price mechanism decide what is produced.'),
      cloze('Complete the sentence.', 'In a market economy ___ sovereignty means consumers decide what is produced, and firms are driven by the ___ motive.', ['consumer', 'profit'], ['government', 'welfare']),
    ],
    'e2-failure': [
      D('Define “public good”.', ['A good that is non-excludable', 'and non-rival (non-rivalrous)'], 'A public good is non-excludable (people cannot be stopped from using it) and non-rival (one person’s use does not reduce the amount for others), for example street lighting.'),
      calc('A factory’s private cost of production is $40 000 and the external cost of its pollution is $15 000. Calculate the social cost.', 55000, { unit: '$', formula: 'Social cost = private cost + external cost', steps: ['40 000 + 15 000 = $55 000'] }),
    ],

    // ---------- 3 Microeconomic decision makers ----------
    'e3-money': [
      D('Define “money”.', ['Anything that is generally accepted', 'as a means of payment (medium of exchange)'], 'Money is anything that is generally acceptable as a means of payment for goods and services.'),
      match('Match each function of money to its description.', [
        ['Medium of exchange', 'Used to buy and sell goods'],
        ['Store of value', 'Keeps its worth for use in the future'],
        ['Unit of account', 'Measures and compares values'],
        ['Standard of deferred payment', 'Used to settle debts later'],
      ]),
      E('Explain', 'Explain two functions of a central bank.', ['Issues the national currency (notes and coins)', 'banker to the government', 'banker to commercial banks / lender of last resort', 'controls monetary policy (sets interest rates) or manages foreign currency reserves'], 'A central bank issues the country’s notes and coins and acts as banker to the government. It also lends to commercial banks as lender of last resort and sets the interest rate as part of monetary policy.'),
    ],
    'e3-households': [
      mc('Why do households with high incomes usually save a larger proportion of their income?', [
        ['Their basic needs are met, so they can afford to save more', 'Correct.'],
        ['Banks pay them a much higher interest rate on their savings', 'Rates do not depend on income.'],
        ['They are not allowed to spend more than half of their income', 'There is no such rule.'],
        ['They pay no tax, so they have more income left over to save', 'High earners pay more tax.'],
      ], 0),
      E('Explain', 'Explain how a rise in interest rates may affect household spending.', ['Saving becomes more rewarding, so households save more', 'borrowing becomes more expensive (loans, credit cards)', 'households with mortgages / loans have higher repayments and less disposable income', 'so consumer spending falls'], 'Higher interest rates increase the reward for saving and make borrowing dearer. Households with mortgages pay more each month, leaving less to spend, so consumption tends to fall.'),
      multi('Select ALL the factors that may increase household saving.', [
        ['Higher interest rates', 'Correct.', true],
        ['Worries about future job security', 'Correct: precautionary saving.', true],
        ['Easier access to cheap credit', 'That encourages borrowing and spending.', false],
        ['A rise in disposable income', 'Correct.', true],
      ], 'Income, interest rates and confidence affect how much households save.'),
      cloze('Complete the sentence.', 'As income rises, households usually spend a ___ proportion of it and save a ___ proportion.', ['smaller', 'larger'], ['fixed', 'zero']),
    ],
    'e3-workers': [
      E('Explain', 'Explain two reasons why a doctor may choose to work in a city hospital rather than a rural clinic.', ['Higher wages (or better promotion prospects) in the city', 'better working conditions / equipment / training opportunities', 'better facilities for the family (schools, housing, social life)', 'any two explained'], 'A city hospital may pay more and offer better chances of promotion and training. The city may also have better schools, housing and leisure for the doctor’s family, so non-wage factors matter too.'),
    ],
    'e3-firms': [
      E('Explain', 'Explain two reasons why most firms in an industry remain small.', ['The market is small (limited demand / niche or local market)', 'owners want to keep control / do not want to grow', 'a personal service is wanted by customers', 'lack of finance to expand'], 'Many firms stay small because the market they serve is small or local, so there is no demand to justify expansion. Owners may also want to keep control, or be unable to raise finance to grow.'),
    ],
    'e3-production': [
      D('Define “productivity”.', ['Output per unit of input (per worker per hour)'], 'Productivity is the output produced per unit of a factor of production, for example output per worker per hour.'),
    ],
    'e3-costs': [
      E('Explain', 'Explain the difference between fixed costs and variable costs. Give an example of each.', ['Fixed costs do not change with output (in the short run)', 'example: rent / insurance / loan repayments', 'variable costs change directly with output', 'example: raw materials / packaging / energy used in production'], 'Fixed costs, such as rent, stay the same whatever the level of output in the short run. Variable costs, such as raw materials, rise and fall with the amount produced.'),
    ],
    'e3-markets': [
      D('Define “monopoly”.', ['A single seller (one firm) in a market', 'or a firm with at least 25% of the market share / with high barriers to entry'], 'A monopoly is a market with a single supplier, protected by high barriers to entry. In practice a firm with a large market share may be treated as a monopoly.'),
      mc('Which is a typical feature of a highly competitive market?', [
        ['Many firms selling similar products', 'Correct.'],
        ['One firm controls the whole market', 'That is a monopoly.'],
        ['High barriers stop new firms entering', 'Entry is easy in competitive markets.'],
        ['Firms can set any price they choose', 'They are price takers.'],
      ], 0),
      E('Discuss', 'Discuss whether consumers always lose when a market is a monopoly.', ['Lose: higher prices / lower output than in competition', 'lose: less choice and possibly lower quality (no incentive to improve)', 'gain: economies of scale may lower costs and prices', 'gain: supernormal profit can fund research and development (innovation)', 'judgement'], 'A monopoly may charge higher prices and offer less choice, with little pressure to improve quality. However, its size gives economies of scale that can lower costs, and its profits can fund research into new products. Whether consumers lose depends on how the monopoly behaves and how it is regulated.'),
    ],

    // ---------- 4 Government and the macroeconomy ----------
    'e4-aims': [
      multi('Select ALL the main macroeconomic aims of a government.', [
        ['Low and stable inflation', 'Correct.', true],
        ['Low unemployment', 'Correct.', true],
        ['Economic growth', 'Correct.', true],
        ['A higher price for every good', 'Not an aim.', false],
        ['Balance of payments stability', 'Correct.', true],
      ], 'The usual aims are growth, low unemployment, stable prices, balance of payments stability and fair income distribution.'),
      E('Explain', 'Explain why the aims of low inflation and low unemployment may conflict.', ['To cut unemployment the government raises demand (lower taxes / more spending)', 'higher demand creates jobs', 'but higher demand may pull up prices (demand-pull inflation)', 'so reducing one problem can make the other worse'], 'Policies that cut unemployment, such as lower taxes, raise total demand. Firms hire more workers, but the extra demand can also push up prices, causing demand-pull inflation. So progress on one aim may worsen the other.'),
      mc('Which aim is a government pursuing when it tries to make incomes more equal?', [
        ['Redistribution of income', 'Correct.'],
        ['Balance of payments stability', 'That concerns trade with other countries.'],
        ['Price stability', 'That is about inflation.'],
        ['Full employment', 'That is about jobs.'],
      ], 0),
      cloze('Complete the sentence.', 'Economic growth is measured by the increase in ___ GDP, which removes the effect of ___.', ['real', 'inflation'], ['nominal', 'taxes']),
    ],
    'e4-monetary': [
      D('Define “monetary policy”.', ['Changes in the money supply, interest rates or exchange rates', 'by the central bank / government to influence the economy (total demand)'], 'Monetary policy is the use of interest rates, the money supply and the exchange rate, usually by the central bank, to influence total demand in the economy.'),
      mc('Which monetary policy action would most likely reduce inflation?', [
        ['Raising the rate of interest', 'Correct: it reduces borrowing and spending.'],
        ['Lowering the rate of interest', 'That boosts spending.'],
        ['Increasing the money supply', 'That raises demand.'],
        ['Cutting the rate of income tax', 'That is fiscal policy.'],
      ], 0),
      E('Analyse', 'Analyse how a cut in interest rates could increase economic growth.', ['Borrowing becomes cheaper (and saving less rewarding)', 'households borrow and spend more (consumption rises)', 'firms borrow to invest more', 'total (aggregate) demand rises, so output (real GDP) increases'], 'Lower interest rates make loans cheaper and saving less attractive, so households spend more and firms invest more. Total demand rises, firms increase output, and real GDP grows.'),
    ],
    'e4-supplyside': [
      D('Define “supply-side policy”.', ['Government measures to increase the productive capacity of the economy', 'by improving the quantity or quality of factors of production / efficiency of markets'], 'Supply-side policies aim to increase the economy’s productive capacity by improving the quality and quantity of factors of production and making markets work more efficiently.'),
      multi('Select ALL the supply-side policies.', [
        ['Spending more on education and training', 'Correct.', true],
        ['Privatising state-owned firms', 'Correct.', true],
        ['Raising the rate of interest', 'That is monetary policy.', false],
        ['Cutting income tax to increase incentives', 'Correct.', true],
      ], 'Supply-side policies work on productivity, incentives and competition.'),
      E('Explain', 'Explain how more spending on education could reduce unemployment.', ['Workers gain skills (human capital)', 'they become more productive / employable', 'reduces structural unemployment (skills match available jobs)', 'firms find it easier to fill vacancies'], 'Education and training give workers the skills firms need, making them more productive and employable. This reduces structural unemployment, where workers’ skills do not match the jobs available.'),
      mc('Which is a disadvantage of supply-side policies?', [
        ['They usually take a long time to work', 'Correct.'],
        ['They always cause high inflation', 'They can reduce inflationary pressure.'],
        ['They cannot affect productivity', 'That is their main purpose.'],
        ['They lower the economy’s capacity', 'They aim to raise it.'],
      ], 0),
    ],
    'e4-growth': [
      calc('Real GDP rises from $400bn to $412bn in a year. Calculate the rate of economic growth.', 3, { unit: '%', formula: '% change = (change ÷ original) × 100', steps: ['412 − 400 = 12', '12 ÷ 400 × 100 = 3%'] }),
    ],
    'e4-unemployment': [
      calc('A country has a labour force of 20 million and 1.5 million people are unemployed. Calculate the unemployment rate.', 7.5, { unit: '%', formula: 'Unemployment rate = unemployed ÷ labour force × 100', steps: ['1.5 ÷ 20 × 100 = 7.5%'] }),
      E('Explain', 'Explain two costs of unemployment to the economy.', ['Lost output (the economy is inside its PPC)', 'government spends more on benefits', 'and receives less tax revenue', 'or: social problems / loss of skills'], 'Unemployed workers produce nothing, so output is lost and the economy is inside its PPC. The government also pays out more in benefits while collecting less income tax and spending tax.'),
    ],

    // ---------- 5 Economic development ----------
    'e5-living': [
      D('Define the “Human Development Index” (HDI).', ['A measure of living standards / development', 'combining income (GNI per head), education (years of schooling) and health (life expectancy)'], 'The Human Development Index is a composite measure of living standards that combines income per head, education and life expectancy.'),
      mc('Which three things does the Human Development Index combine?', [
        ['Income, education and life expectancy', 'Correct.'],
        ['Income, inflation and unemployment', 'These are macroeconomic aims.'],
        ['Population, income and exports', 'Not the HDI components.'],
        ['Education, housing and taxation', 'Not the HDI components.'],
      ], 0),
    ],
    'e5-poverty': [
      D('Define “absolute poverty”.', ['When income is too low to meet basic needs', 'such as food, shelter and clothing'], 'Absolute poverty is when a person’s income is too low to pay for basic needs such as food, clean water, shelter and clothing.'),
      mc('What is relative poverty?', [
        ['Having much less income than most people in the country', 'Correct.'],
        ['Not having enough income to buy food and shelter', 'That is absolute poverty.'],
        ['Earning less than you did in the previous year', 'Not a definition of poverty.'],
        ['Living in a country with a low GDP per head', 'Poverty is measured for people.'],
      ], 0),
      E('Explain', 'Explain two policies a government could use to reduce poverty.', ['Progressive taxes / higher taxes on the rich', 'state benefits / transfer payments to the poor', 'free or subsidised education and training (raises earning power)', 'minimum wage / job creation'], 'A government could pay benefits funded by progressive taxes, transferring income from the rich to the poor. It could also provide free education and training, so people gain skills and earn more.'),
      multi('Select ALL the possible causes of poverty.', [
        ['Unemployment', 'Correct.', true],
        ['Low wages', 'Correct.', true],
        ['Poor health or disability', 'Correct.', true],
        ['A rise in the interest paid on savings', 'This benefits savers.', false],
      ], 'Poverty is linked to unemployment, low pay, illness and lack of skills.'),
    ],
    'e5-population': [
      calc('A country has a birth rate of 18 per 1000 and a death rate of 7 per 1000. Calculate its natural increase per 1000 people.', 11, { formula: 'Natural increase = birth rate − death rate', steps: ['18 − 7 = 11 per 1000'] }),
      E('Explain', 'Explain two problems an ageing population may cause for a government.', ['More spending on pensions', 'more spending on health care / elderly care', 'a smaller working population pays tax (fall in tax revenue)', 'possible labour shortages'], 'An ageing population means more is spent on state pensions and health care, while a shrinking working-age population pays less income tax. Firms may also face labour shortages.'),
    ],
    'e5-development': [
      mc('Which is a typical feature of a less developed economy?', [
        ['A large share of workers in agriculture', 'Correct.'],
        ['A large share of workers in services', 'Typical of developed economies.'],
        ['A low birth rate and long life expectancy', 'Typical of developed economies.'],
        ['High levels of capital per worker', 'Developed economies have more capital.'],
      ], 0),
      E('Explain', 'Explain why a lack of capital can keep a country less developed.', ['Low incomes mean low savings', 'so there is little investment in capital (machinery, infrastructure)', 'so productivity stays low', 'so incomes stay low (cycle of poverty)'], 'In a poor country incomes are low, so savings and investment are low. With little capital, productivity stays low, which keeps incomes low: a vicious cycle of poverty.'),
      multi('Select ALL the measures that may help a country to develop.', [
        ['Investment in education', 'Correct.', true],
        ['Better infrastructure, such as roads and power', 'Correct.', true],
        ['Foreign direct investment', 'Correct.', true],
        ['Banning all imports of capital goods', 'That would limit investment.', false],
      ], 'Development needs human capital, infrastructure and investment.'),
      cloze('Complete the sentence.', 'Developing economies often have high ___ rates and a large share of workers in the ___ sector.', ['birth', 'primary'], ['death', 'tertiary']),
    ],

    // ---------- 6 International trade and globalisation ----------
    'e6-trade': [
      D('Define “specialisation”.', ['When a person, firm, region or country concentrates on producing', 'a limited range of goods or services (in which it is most efficient)'], 'Specialisation is when a person, firm, region or country concentrates on producing the goods or services in which it is most efficient.'),
      E('Discuss', 'Discuss whether a country should specialise in producing only a few products.', ['For: higher output and efficiency / lower costs', 'for: can trade the surplus for other goods (higher living standards)', 'against: risk if demand for the product falls or prices collapse', 'against: dependence on other countries / structural unemployment if the industry declines', 'judgement'], 'Specialising lets a country use its resources where it is most efficient, raising output and allowing it to trade for other goods. But depending on a few products is risky: a fall in world demand or price, or a bad harvest, could cause unemployment. Some diversification may reduce the risk.'),
      mc('Which is an argument for free trade?', [
        ['Consumers get more choice and lower prices', 'Correct.'],
        ['Domestic infant industries are protected', 'That is an argument for protection.'],
        ['Fewer goods are imported from abroad', 'Free trade usually raises imports.'],
        ['The government collects more tariff revenue', 'Free trade removes tariffs.'],
      ], 0),
    ],
    'e6-global': [
      E('Discuss', 'Discuss whether a multinational company setting up a factory benefits the host country.', ['Benefit: creates jobs and incomes', 'benefit: brings investment, technology and skills', 'benefit: more tax revenue / exports', 'cost: profits sent back to the home country / may close quickly', 'cost: may harm local firms or the environment; judgement'], 'A multinational brings jobs, investment and new technology, and may raise exports and tax revenue. However, profits may go abroad, local firms may be driven out, and the firm may pollute or leave if costs rise. The overall effect depends on the terms the government negotiates.'),
    ],
    'e6-bop': [
      calc('A country exports goods worth $80bn and imports goods worth $95bn. Calculate its trade in goods balance (a deficit is negative).', -15, { unit: '$bn', formula: 'Balance = exports − imports', steps: ['80 − 95 = −$15bn (a deficit)'] }),
      E('Explain', 'Explain two causes of a current account deficit.', ['High domestic incomes / spending increase imports', 'low competitiveness (high costs, poor quality) reduces exports', 'a high (strong) exchange rate makes exports dear and imports cheap', 'any two explained'], 'Rising incomes lead people to buy more imports. If domestic firms are uncompetitive, or the exchange rate is high so exports are expensive abroad, exports fall. Both widen the current account deficit.'),
    ],
  },
};
