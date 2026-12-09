// More original Business diagrams, in the same plain exam-paper style as svgBiz.jsx: one picture per big idea,
// so a student can see the whole topic at a glance before reading the notes.
import { Svg, T, L, K } from './svgFigs.jsx';

const GREEN = '#bbf7d0';
const BLUE = '#dbeafe';
const YEL = '#fef9c3';
const PINK = '#fecdd3';
const LILAC = '#ede9fe';

const Box = ({ x, y, w, h, fill = '#fff', title, sub, size = 13 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={8} fill={fill} stroke={K} strokeWidth={1.8} />
    <text x={x + w / 2} y={y + (sub ? h / 2 - 3 : h / 2 + 5)} textAnchor="middle" fontSize={size} fontWeight={800} fill={K}>{title}</text>
    {sub && (Array.isArray(sub) ? sub : [sub]).map((s, i) => (
      <text key={i} x={x + w / 2} y={y + h / 2 + 13 + i * 13} textAnchor="middle" fontSize={10.5} fill={K}>{s}</text>
    ))}
  </g>
);
const Arr = ({ x1, y1, x2, y2, w = 2 }) => <L x1={x1} y1={y1} x2={x2} y2={y2} arrow w={w} />;

/* ---------- Sectors of industry: a chain of production ---------- */
const Sectors = () => (
  <Svg w={560} h={230} label="Chain of production: the primary sector extracts raw materials, the secondary sector manufactures goods, the tertiary sector provides services to consumers">
    <Box x={15} y={40} w={150} h={90} fill={GREEN} title="Primary" sub={['extracts natural', 'resources']} />
    <Box x={205} y={40} w={150} h={90} fill={BLUE} title="Secondary" sub={['makes goods from', 'raw materials']} />
    <Box x={395} y={40} w={150} h={90} fill={YEL} title="Tertiary" sub={['provides services', 'to people and firms']} />
    <Arr x1={167} y1={85} x2={202} y2={85} />
    <Arr x1={357} y1={85} x2={392} y2={85} />
    <T x={90} y={160} size={11}>farming, fishing,</T><T x={90} y={175} size={11}>mining, forestry</T>
    <T x={280} y={160} size={11}>factories, building,</T><T x={280} y={175} size={11}>food processing</T>
    <T x={470} y={160} size={11}>shops, banks,</T><T x={470} y={175} size={11}>transport, tourism</T>
    <T x={280} y={212} size={11} bold>Example: wheat (primary) → flour and bread (secondary) → sold in a café (tertiary)</T>
  </Svg>
);

/* ---------- Adding value ---------- */
const AddedValue = () => (
  <Svg w={560} h={260} label="Bar comparing the cost of bought-in materials with the selling price; the difference is the added value">
    <L x1={90} y1={220} x2={500} y2={220} />
    <rect x={130} y={140} width={110} height={80} fill={BLUE} stroke={K} strokeWidth={1.8} />
    <T x={185} y={184} bold size={12}>$4</T>
    <T x={185} y={240} size={11}>cost of bought-in</T><T x={185} y={253} size={11}>materials</T>
    <rect x={330} y={140} width={110} height={80} fill={BLUE} stroke={K} strokeWidth={1.8} />
    <rect x={330} y={40} width={110} height={100} fill={GREEN} stroke={K} strokeWidth={1.8} />
    <T x={385} y={184} bold size={12}>$4</T>
    <T x={385} y={88} bold size={13}>$6</T><T x={385} y={104} size={11}>added value</T>
    <T x={385} y={240} size={11}>selling price</T><T x={385} y={253} size={11}>$10</T>
    <T x={470} y={60} size={11} anchor="start">branding,</T>
    <T x={470} y={74} size={11} anchor="start">quality,</T>
    <T x={470} y={88} size={11} anchor="start">service,</T>
    <T x={470} y={102} size={11} anchor="start">convenience</T>
    <T x={280} y={24} size={12} bold>Added value = selling price − cost of bought-in materials</T>
  </Svg>
);

/* ---------- External growth: types of integration ---------- */
const Integration = () => (
  <Svg w={560} h={300} label="Types of integration for a bakery: backward vertical with a flour mill, forward vertical with a shop, horizontal with another bakery, conglomerate with an unrelated firm">
    <Box x={215} y={120} w={130} h={56} fill={YEL} title="A bakery" />
    <Box x={215} y={15} w={130} h={56} fill={GREEN} title="Flour mill" sub="primary / supplier" />
    <Box x={215} y={232} w={130} h={56} fill={BLUE} title="Bread shop" sub="retailer" />
    <Box x={20} y={120} w={130} h={56} fill={LILAC} title="Another bakery" sub="same stage" />
    <Box x={410} y={120} w={130} h={56} fill={PINK} title="A car hire firm" sub="unrelated" />
    <Arr x1={280} y1={118} x2={280} y2={74} />
    <Arr x1={280} y1={178} x2={280} y2={229} />
    <Arr x1={213} y1={148} x2={153} y2={148} />
    <Arr x1={347} y1={148} x2={407} y2={148} />
    <T x={290} y={100} size={11} anchor="start" bold>backward vertical</T>
    <T x={290} y={208} size={11} anchor="start" bold>forward vertical</T>
    <T x={85} y={196} size={11} bold>← horizontal</T>
    <T x={475} y={196} size={11} bold>conglomerate →</T>
  </Svg>
);

/* ---------- Types of business organisation ---------- */
const BusinessTypes = () => {
  const rows = [
    ['Sole trader', '1 owner', 'unlimited', GREEN],
    ['Partnership', '2–20 partners', 'unlimited', GREEN],
    ['Private limited (Ltd)', 'shareholders, private sale', 'limited', BLUE],
    ['Public limited (PLC)', 'shares sold to the public', 'limited', BLUE],
  ];
  return (
    <Svg w={560} h={270} label="Four types of business from smallest to largest, showing owners and whether liability is limited or unlimited">
      <T x={95} y={22} bold size={12}>type</T><T x={305} y={22} bold size={12}>owners</T><T x={475} y={22} bold size={12}>liability</T>
      {rows.map(([name, own, lia, fill], i) => (
        <g key={name}>
          <rect x={10} y={34 + i * 52} width={540} height={44} rx={8} fill={fill} stroke={K} strokeWidth={1.6} />
          <T x={95} y={61 + i * 52} bold size={12}>{name}</T>
          <T x={305} y={61 + i * 52} size={11.5}>{own}</T>
          <T x={475} y={61 + i * 52} size={11.5} bold>{lia}</T>
        </g>
      ))}
      <T x={280} y={258} size={11}>Moving down: more capital can be raised, but more paperwork and less control for the founders</T>
    </Svg>
  );
};

/* ---------- Recruitment process ---------- */
const Recruitment = () => {
  const steps = ['Vacancy', 'Job analysis', 'Job description', 'Person spec', 'Advertise', 'Shortlist', 'Interview / test', 'Appoint'];
  return (
    <Svg w={560} h={200} label="The recruitment process in eight steps from identifying a vacancy to appointing the best candidate">
      {steps.map((s, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = row === 0 ? 10 + col * 140 : 10 + (3 - col) * 140;
        const y = 25 + row * 100;
        return <Box key={s} x={x} y={y} w={126} h={50} fill={row ? GREEN : BLUE} title={`${i + 1}. ${s}`} size={10.5} />;
      })}
      {[0, 1, 2].map((c) => <Arr key={`a${c}`} x1={137 + c * 140} y1={50} x2={149 + c * 140} y2={50} />)}
      <Arr x1={493} y1={77} x2={493} y2={123} />
      {[0, 1, 2].map((c) => <Arr key={`b${c}`} x1={429 - c * 140} y1={150} x2={417 - c * 140} y2={150} />)}
      <T x={280} y={195} size={11}>The job description says what the job is; the person specification says who is wanted.</T>
    </Svg>
  );
};

/* ---------- The communication process ---------- */
const CommsProcess = () => (
  <Svg w={560} h={205} label="The communication process: a sender passes a message through a medium to a receiver, who sends feedback; barriers can block it">
    <Box x={10} y={55} w={120} h={60} fill={BLUE} title="Sender" sub="e.g. manager" />
    <Box x={220} y={55} w={120} h={60} fill={YEL} title="Medium" sub="email, meeting…" />
    <Box x={430} y={55} w={120} h={60} fill={GREEN} title="Receiver" sub="e.g. workers" />
    <Arr x1={132} y1={85} x2={217} y2={85} />
    <Arr x1={342} y1={85} x2={427} y2={85} />
    <T x={175} y={77} size={11} bold>message</T>
    <path d="M490 118 C490 175 70 175 70 118" fill="none" stroke={K} strokeWidth={2} strokeDasharray="6 4" />
    <L x1={74} y1={128} x2={70} y2={118} arrow w={2} />
    <T x={280} y={196} size={11} bold>feedback (shows the message was understood)</T>
    <T x={280} y={32} size={11} fill="#b91c1c" bold>barriers: jargon, noise, wrong medium, long chain of command, no feedback</T>
  </Svg>
);

/* ---------- Market segmentation ---------- */
const Segmentation = () => {
  const segs = [
    ['Age', '13–19, 20–35…'],
    ['Gender', 'male, female'],
    ['Income', 'low, middle, high'],
    ['Location', 'city, rural, country'],
    ['Lifestyle', 'sporty, eco…'],
  ];
  return (
    <Svg w={560} h={230} label="A whole market divided into segments by age, gender, income, location and lifestyle">
      <Box x={190} y={10} w={180} h={46} fill={YEL} title="Whole market" sub="all possible customers" />
      {segs.map(([t, s], i) => {
        const x = 8 + i * 110;
        return (
          <g key={t}>
            <L x1={280} y1={58} x2={x + 50} y2={108} w={1.4} />
            <Box x={x} y={110} w={100} h={56} fill={i % 2 ? BLUE : GREEN} title={t} sub={s} size={12} />
          </g>
        );
      })}
      <T x={280} y={196} size={11}>Each segment is a group of customers with similar needs.</T>
      <T x={280} y={212} size={11}>Targeting one segment lets a firm fit its marketing mix to those customers.</T>
    </Svg>
  );
};

/* ---------- Primary vs secondary research ---------- */
const ResearchTypes = () => (
  <Svg w={560} h={250} label="Market research divides into primary research (new data such as questionnaires, interviews, observation, focus groups) and secondary research (existing data such as government statistics, newspapers, the internet, company reports)">
    <Box x={190} y={10} w={180} h={44} fill={YEL} title="Market research" />
    <L x1={280} y1={56} x2={140} y2={84} w={1.6} /><L x1={280} y1={56} x2={420} y2={84} w={1.6} />
    <Box x={20} y={86} w={240} h={56} fill={GREEN} title="Primary (field)" sub="new data, collected for the first time" />
    <Box x={300} y={86} w={240} h={56} fill={BLUE} title="Secondary (desk)" sub="data that already exists" />
    {['questionnaires', 'interviews', 'observation', 'focus groups'].map((t, i) => <T key={t} x={140} y={166 + i * 15} size={11}>• {t}</T>)}
    {['government statistics', 'newspapers and the internet', 'company reports', 'market research agencies'].map((t, i) => <T key={t} x={420} y={166 + i * 15} size={11}>• {t}</T>)}
    <T x={140} y={240} size={10.5} bold>up to date and specific, but costly and slow</T>
    <T x={420} y={240} size={10.5} bold>cheap and quick, but may be out of date</T>
  </Svg>
);

/* ---------- Job, batch and flow production ---------- */
const ProductionMethods = () => {
  const Unit = ({ x, y, fill }) => <rect x={x} y={y} width={18} height={18} rx={3} fill={fill} stroke={K} strokeWidth={1.4} />;
  return (
    <Svg w={560} h={250} label="Job production makes one unique item; batch production makes groups of identical items; flow production makes a continuous stream of identical items">
      <T x={90} y={22} bold size={13}>Job</T><T x={280} y={22} bold size={13}>Batch</T><T x={470} y={22} bold size={13}>Flow</T>
      <Unit x={81} y={60} fill={PINK} />
      {[0, 1, 2].map((i) => <Unit key={`a${i}`} x={230 + i * 22} y={45} fill={BLUE} />)}
      {[0, 1, 2].map((i) => <Unit key={`b${i}`} x={230 + i * 22} y={75} fill={GREEN} />)}
      <L x1={390} y1={92} x2={550} y2={92} w={2} arrow />
      {[0, 1, 2, 3, 4, 5].map((i) => <Unit key={`c${i}`} x={396 + i * 25} y={68} fill={YEL} />)}
      <T x={90} y={128} size={11}>one unique item</T>
      <T x={280} y={128} size={11}>groups of identical items</T>
      <T x={470} y={128} size={11}>a continuous stream</T>
      <T x={90} y={150} size={10.5}>a wedding dress, a bridge</T>
      <T x={280} y={150} size={10.5}>bread, clothes in sizes</T>
      <T x={470} y={150} size={10.5}>cars, drinks cans</T>
      <L x1={30} y1={200} x2={530} y2={200} w={2} arrow />
      <T x={280} y={190} size={11} bold>more output, more machines, lower cost per unit →</T>
      <T x={280} y={225} size={11} bold>← more choice for the customer, more skilled labour</T>
    </Svg>
  );
};

/* ---------- Sources of finance ---------- */
const FinanceSources = () => (
  <Svg w={560} h={260} label="Sources of finance in a grid: internal or external, and short term or long term">
    <T x={215} y={22} bold size={12}>Internal</T><T x={435} y={22} bold size={12}>External</T>
    <text x={30} y={95} transform="rotate(-90 30 95)" textAnchor="middle" fontSize={12} fontWeight={700} fill={K}>Short term</text>
    <text x={30} y={200} transform="rotate(-90 30 200)" textAnchor="middle" fontSize={12} fontWeight={700} fill={K}>Long term</text>
    <Box x={50} y={35} w={330 - 50 - 10} h={100} fill={GREEN} title="Working capital" sub={['sell inventory', 'chase trade receivables']} />
    <Box x={330} y={35} w={220} h={100} fill={BLUE} title="Overdraft, trade credit" sub={['flexible, but high interest', 'for cash-flow gaps']} />
    <Box x={50} y={145} w={270} h={100} fill={GREEN} title="Retained profit, sell assets" sub={['no interest, keeps control', 'but may not be enough']} />
    <Box x={330} y={145} w={220} h={100} fill={BLUE} title="Loans, shares, mortgage" sub={['large sums', 'interest or loss of control']} />
  </Svg>
);

/* ---------- Statement of financial position ---------- */
const FinancialPosition = () => (
  <Svg w={560} h={270} label="Layout of a statement of financial position: non-current and current assets, minus current and non-current liabilities, equal capital employed">
    <Box x={20} y={15} w={250} h={70} fill={GREEN} title="Non-current assets" sub={['kept over a year:', 'buildings, machines, vehicles']} />
    <Box x={20} y={95} w={250} h={70} fill={GREEN} title="Current assets" sub={['cash, inventory,', 'trade receivables']} />
    <Box x={290} y={15} w={250} h={70} fill={PINK} title="Current liabilities" sub={['due within a year:', 'trade payables, overdraft']} />
    <Box x={290} y={95} w={250} h={70} fill={PINK} title="Non-current liabilities" sub={['due after a year:', 'long-term loans, mortgage']} />
    <Box x={150} y={190} w={260} h={60} fill={YEL} title="Capital employed" sub="total assets − current liabilities" />
    <Arr x1={145} y1={167} x2={230} y2={188} /><Arr x1={415} y1={167} x2={330} y2={188} />
    <T x={280} y={265} size={11}>Working capital = current assets − current liabilities</T>
  </Svg>
);

/* ---------- Exchange rates ---------- */
const ExchangeRates = () => (
  <Svg w={560} h={240} label="When a currency appreciates, exports become dearer and imports cheaper; when it depreciates, exports become cheaper and imports dearer">
    <Box x={20} y={15} w={250} h={50} fill={BLUE} title="Currency appreciates (rises)" size={12} />
    <Box x={290} y={15} w={250} h={50} fill={YEL} title="Currency depreciates (falls)" size={12} />
    <Box x={20} y={80} w={250} h={58} fill={PINK} title="Exports dearer" sub="overseas buyers buy less" />
    <Box x={20} y={150} w={250} h={58} fill={GREEN} title="Imports cheaper" sub="raw materials cost less" />
    <Box x={290} y={80} w={250} h={58} fill={GREEN} title="Exports cheaper" sub="overseas sales rise" />
    <Box x={290} y={150} w={250} h={58} fill={PINK} title="Imports dearer" sub="costs of imported materials rise" />
    <T x={280} y={230} size={11} bold>Memory aid: Strong Pound, Imports Cheap, Exports Dear (SPICED)</T>
  </Svg>
);

/* ---------- Quality control vs quality assurance ---------- */
const QualityCheck = () => (
  <Svg w={560} h={240} label="Quality control checks finished products at the end; quality assurance checks quality at every stage of production">
    <T x={22} y={30} anchor="start" bold size={12}>Quality control</T>
    {['materials', 'making', 'finished'].map((t, i) => <Box key={t} x={150 + i * 130} y={10} w={110} h={40} fill="#fff" title={t} size={11.5} />)}
    {[0, 1].map((i) => <Arr key={i} x1={262 + i * 130} y1={30} x2={278 + i * 130} y2={30} />)}
    <circle cx={520} cy={30} r={14} fill={PINK} stroke={K} strokeWidth={1.6} /><T x={520} y={35} bold size={13}>✓</T>
    <T x={280} y={75} size={11}>inspected at the end: faults are found after the cost of making them</T>
    <T x={22} y={135} anchor="start" bold size={12}>Quality assurance</T>
    {['materials', 'making', 'finished'].map((t, i) => <Box key={t} x={150 + i * 130} y={115} w={110} h={40} fill={GREEN} title={t} size={11.5} />)}
    {[0, 1].map((i) => <Arr key={i} x1={262 + i * 130} y1={135} x2={278 + i * 130} y2={135} />)}
    {[0, 1, 2].map((i) => <g key={i}><circle cx={205 + i * 130} cy={172} r={11} fill={GREEN} stroke={K} strokeWidth={1.4} /><T x={205 + i * 130} y={176} bold size={11}>✓</T></g>)}
    <T x={280} y={210} size={11}>checked at every stage by the workers: faults are prevented, so less waste</T>
  </Svg>
);

export const BIZ_FIGS2 = {
  sectors: Sectors,
  addedValue: AddedValue,
  integration: Integration,
  businessTypes: BusinessTypes,
  recruitment: Recruitment,
  commsProcess: CommsProcess,
  segmentation: Segmentation,
  researchTypes: ResearchTypes,
  productionMethods: ProductionMethods,
  financeSources: FinanceSources,
  financialPosition: FinancialPosition,
  exchangeRates: ExchangeRates,
  qualityCheck: QualityCheck,
};
