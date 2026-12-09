// More original Computer Science diagrams, in the same plain exam-paper style as svgCS.jsx.
import { Svg, T, L, K } from './svgFigs.jsx';
import { C } from './svgKit.jsx';

const BLUE = '#2563eb';
const RED = '#dc2626';
const GREEN = '#15803d';

const Box = ({ x, y, w, h, fill = '#fff', title, sub, size = 13 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={8} fill={fill} stroke={K} strokeWidth={1.8} />
    <text x={x + w / 2} y={y + (sub ? h / 2 - 3 : h / 2 + 5)} textAnchor="middle" fontSize={size} fontWeight={800} fill={K}>{title}</text>
    {sub && (Array.isArray(sub) ? sub : [sub]).map((s, i) => (
      <text key={i} x={x + w / 2} y={y + h / 2 + 13 + i * 13} textAnchor="middle" fontSize={10.5} fill={K}>{s}</text>
    ))}
  </g>
);
const Arr = ({ x1, y1, x2, y2 }) => <L x1={x1} y1={y1} x2={x2} y2={y2} arrow w={2} />;
const Bits = ({ x, y, bits, fill = '#fff', w = 34, hi = [] }) => (
  <g>
    {bits.split('').map((b, i) => (
      <g key={i}>
        <rect x={x + i * w} y={y} width={w - 2} height={30} rx={4} fill={hi.includes(i) ? C.yellow : fill} stroke={K} strokeWidth={1.5} />
        <T x={x + i * w + (w - 2) / 2} y={y + 21} size={16} bold>{b}</T>
      </g>
    ))}
  </g>
);

/* ---------- Binary addition with overflow ---------- */
const CsBinaryAdd = () => (
  <Svg w={560} h={240} label="Adding the 8-bit numbers 11010110 and 01100011. Carries are shown above each column. The answer needs 9 bits, 100111001, so the 9th bit does not fit in 8 bits: this is overflow">
    <T x={70} y={30} anchor="end" size={11} fill={RED} bold>carries</T>
    {'10001100'.split('').map((c, i) => c === '1' && <T key={i} x={172 + i * 40} y={30} size={12} fill={RED} bold>1</T>)}
    <T x={70} y={64} anchor="end" size={12}>214</T>
    <Bits x={153} y={42} bits="11010110" w={40} />
    <T x={70} y={104} anchor="end" size={12}>+ 99</T>
    <Bits x={153} y={82} bits="01100011" w={40} />
    <L x1={90} y1={122} x2={480} y2={122} w={2} />
    <rect x={106} y={130} width={38} height={30} rx={4} fill={C.pink} stroke={RED} strokeWidth={2} />
    <T x={125} y={151} size={16} bold fill={RED}>1</T>
    <Bits x={153} y={130} bits="00111001" w={40} fill={C.green} />
    <T x={70} y={152} anchor="end" size={12}>= 313</T>
    <T x={125} y={182} size={11} fill={RED} bold>9th bit</T>
    <T x={300} y={200} size={12} bold>313 is bigger than 255, the largest 8-bit number, so the result overflows.</T>
    <T x={300} y={220} size={11}>Rules: 0+0=0 · 0+1=1 · 1+1=0 carry 1 · 1+1+1=1 carry 1</T>
  </Svg>
);

/* ---------- Run-length encoding ---------- */
const CsRle = () => {
  const row = 'WWWWWBBBWWWWBBBB';
  return (
    <Svg w={560} h={200} label="A row of 16 pixels, five white, three black, four white and four black, stored with run-length encoding as the pairs 5 white, 3 black, 4 white, 4 black">
      <T x={20} y={28} anchor="start" size={12} bold>Original row (16 pixels)</T>
      {row.split('').map((p, i) => <rect key={i} x={20 + i * 32} y={38} width={32} height={32} fill={p === 'B' ? K : '#fff'} stroke="#9ca3af" strokeWidth={1.2} />)}
      <rect x={20} y={38} width={512} height={32} fill="none" stroke={K} strokeWidth={2} />
      {[[0, 5, 'W'], [5, 3, 'B'], [8, 4, 'W'], [12, 4, 'B']].map(([s, n, c]) => (
        <g key={s}>
          <path d={`M${22 + s * 32} 78 v6 H${18 + (s + n) * 32} v-6`} fill="none" stroke={BLUE} strokeWidth={1.6} />
          <T x={20 + (s + n / 2) * 32} y={102} size={13} bold fill={BLUE}>{n} {c === 'W' ? 'white' : 'black'}</T>
        </g>
      ))}
      <T x={20} y={142} anchor="start" size={12} bold>Stored with RLE</T>
      <T x={150} y={142} anchor="start" size={15} bold>5 W · 3 B · 4 W · 4 B</T>
      <T x={280} y={180} size={12}>16 values become 4 pairs: smaller file, and no data is lost (lossless).</T>
    </Svg>
  );
};

/* ---------- Parity check ---------- */
const CsParity = () => (
  <Svg w={560} h={230} label="Even parity: the parity bit is chosen so the byte has an even number of 1s. Data 1011001 has four 1s so the parity bit is 0. If one bit flips in transmission the count becomes odd and the error is detected">
    <T x={20} y={26} anchor="start" size={12} bold>Even parity: the total number of 1s must be even</T>
    <T x={20} y={60} anchor="start" size={12}>Sent</T>
    <Bits x={90} y={40} bits="01011001" hi={[0]} />
    <T x={380} y={60} anchor="start" size={12} fill={GREEN} bold>four 1s → even ✓</T>
    <T x={107} y={90} size={10.5} fill={BLUE} bold>parity bit</T>
    <T x={20} y={140} anchor="start" size={12}>Received</T>
    <Bits x={90} y={120} bits="01001001" hi={[3]} />
    <T x={380} y={140} anchor="start" size={12} fill={RED} bold>three 1s → odd ✗</T>
    <T x={209} y={170} size={10.5} fill={RED} bold>this bit flipped</T>
    <T x={280} y={205} size={12}>The receiver knows an error happened, but not which bit. Two flipped bits are not detected.</T>
  </Svg>
);

/* ---------- Serial, parallel, duplex ---------- */
const CsTransmission = () => (
  <Svg w={560} h={250} label="Serial transmission sends bits one after another down one wire; parallel sends several bits at once down several wires. Simplex is one direction, half-duplex both directions but one at a time, full-duplex both directions at once">
    <T x={20} y={22} anchor="start" size={12} bold>Serial: one wire, one bit at a time</T>
    <L x1={20} y1={44} x2={270} y2={44} w={2} arrow />
    {'10110'.split('').map((b, i) => <T key={i} x={60 + i * 40} y={39} size={13} bold fill={BLUE}>{b}</T>)}
    <T x={284} y={22} anchor="start" size={12} bold>Parallel: several wires at once</T>
    {[0, 1, 2, 3].map((i) => <g key={i}><L x1={300} y1={38 + i * 14} x2={540} y2={38 + i * 14} w={1.6} arrow /><T x={292} y={42 + i * 14} anchor="end" size={11} bold fill={BLUE}>{'1011'[i]}</T></g>)}
    <T x={145} y={74} size={10.5}>long distances, fewer errors (no skew)</T>
    <T x={420} y={102} size={10.5}>short distances only: bits can get out of step</T>
    {[['Simplex', 'one direction only', 'e.g. computer → printer', '→'], ['Half-duplex', 'both ways, one at a time', 'e.g. walkie-talkie', '⇄'], ['Full-duplex', 'both ways at the same time', 'e.g. phone call', '⇆']].map(([t, a, b, s], i) => (
      <g key={t}>
        <rect x={20 + i * 180} y={130} width={160} height={100} rx={8} fill={[C.blue, C.yellow, C.green][i]} stroke={K} strokeWidth={1.6} />
        <T x={100 + i * 180} y={152} size={13} bold>{t}</T>
        <T x={100 + i * 180} y={180} size={20} bold>{s}</T>
        <T x={100 + i * 180} y={202} size={10.5}>{a}</T>
        <T x={100 + i * 180} y={218} size={10.5}>{b}</T>
      </g>
    ))}
  </Svg>
);

/* ---------- Sensors and control ---------- */
const CsControl = () => (
  <Svg w={560} h={230} label="A control system: a sensor measures the temperature, an analogue to digital converter turns it into binary, the microprocessor compares it with the set value and sends a signal to an actuator such as a heater, and the loop repeats">
    <Box x={10} y={60} w={110} h={60} fill={C.green} title="Sensor" sub="reads temperature" />
    <Box x={150} y={60} w={110} h={60} fill={C.yellow} title="ADC" sub="analogue → digital" />
    <Box x={290} y={60} w={130} h={60} fill={C.blue} title="Microprocessor" sub="compares with 21 °C" />
    <Box x={450} y={60} w={100} h={60} fill={C.pink} title="Actuator" sub="heater on / off" />
    <Arr x1={122} y1={90} x2={148} y2={90} /><Arr x1={262} y1={90} x2={288} y2={90} /><Arr x1={422} y1={90} x2={448} y2={90} />
    <path d="M500 122 V168 H65 V124" fill="none" stroke={K} strokeWidth={2} strokeDasharray="6 4" />
    <L x1={65} y1={132} x2={65} y2={122} arrow w={2} />
    <T x={280} y={160} size={11} bold>the room warms or cools, and the sensor reads again (feedback loop)</T>
    <T x={280} y={30} size={12} bold>IF temperature &lt; 21 THEN heater ON ELSE heater OFF</T>
    <T x={280} y={205} size={11}>Monitoring only reads and shows data; control also changes something through an actuator.</T>
  </Svg>
);

/* ---------- Compiler vs interpreter ---------- */
const CsTranslators = () => (
  <Svg w={560} h={250} label="A compiler translates the whole program into an executable file before it runs and reports all errors at the end; an interpreter translates and runs one line at a time and stops at the first error">
    <T x={140} y={22} size={13} bold>Compiler</T><T x={420} y={22} size={13} bold>Interpreter</T>
    <Box x={30} y={34} w={220} h={40} fill={C.blue} title="Whole source program" size={12} />
    <Arr x1={140} y1={76} x2={140} y2={98} />
    <Box x={30} y={100} w={220} h={40} fill={C.yellow} title="Translated all at once" size={12} />
    <Arr x1={140} y1={142} x2={140} y2={164} />
    <Box x={30} y={166} w={220} h={40} fill={C.green} title="Executable file (.exe)" size={12} />
    <T x={140} y={226} size={10.5}>runs fast, no translator needed to run;</T>
    <T x={140} y={240} size={10.5}>error report at the end, code hidden</T>
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <Box x={300} y={34 + i * 56} w={130} h={40} fill={C.blue} title={`Line ${i + 1}`} size={12} />
        <Arr x1={432} y1={54 + i * 56} x2={458} y2={54 + i * 56} />
        <Box x={460} y={34 + i * 56} w={90} h={40} fill={C.green} title="run it" size={12} />
      </g>
    ))}
    <T x={425} y={226} size={10.5}>stops at the first error: easy to debug;</T>
    <T x={425} y={240} size={10.5}>slower, needs the interpreter every time</T>
  </Svg>
);

/* ---------- Encryption ---------- */
const CsEncryption = () => (
  <Svg w={560} h={250} label="Symmetric encryption uses the same key to encrypt and decrypt. Asymmetric encryption uses the receiver's public key to encrypt and only their private key can decrypt">
    <T x={20} y={22} anchor="start" size={12} bold>Symmetric: one shared key</T>
    <Box x={20} y={32} w={110} h={44} fill="#fff" title="HELLO" sub="plaintext" size={12} />
    <Box x={225} y={32} w={110} h={44} fill={C.grey} title="K#9q!" sub="ciphertext" size={12} />
    <Box x={430} y={32} w={110} h={44} fill="#fff" title="HELLO" sub="plaintext" size={12} />
    <Arr x1={132} y1={54} x2={223} y2={54} /><Arr x1={337} y1={54} x2={428} y2={54} />
    <T x={177} y={92} size={11} bold fill={BLUE}>🔑 key A</T><T x={382} y={92} size={11} bold fill={BLUE}>🔑 key A</T>
    <T x={280} y={112} size={10.5}>fast, but the key itself must be shared safely</T>
    <T x={20} y={146} anchor="start" size={12} bold>Asymmetric: a public and a private key</T>
    <Box x={20} y={156} w={110} h={44} fill="#fff" title="HELLO" sub="plaintext" size={12} />
    <Box x={225} y={156} w={110} h={44} fill={C.grey} title="7xQ@p" sub="ciphertext" size={12} />
    <Box x={430} y={156} w={110} h={44} fill="#fff" title="HELLO" sub="plaintext" size={12} />
    <Arr x1={132} y1={178} x2={223} y2={178} /><Arr x1={337} y1={178} x2={428} y2={178} />
    <T x={177} y={216} size={11} bold fill={GREEN}>receiver’s public key</T><T x={382} y={216} size={11} bold fill={RED}>receiver’s private key</T>
    <T x={280} y={240} size={10.5}>anyone can encrypt with the public key; only the private key can decrypt</T>
  </Svg>
);

/* ---------- Expert system ---------- */
const CsExpert = () => (
  <Svg w={560} h={250} label="An expert system: the user answers questions through the user interface; the inference engine applies the rules in the rule base to the facts in the knowledge base and gives a diagnosis with an explanation">
    <Box x={10} y={80} w={100} h={60} fill={C.green} title="User" sub="answers questions" />
    <Box x={135} y={80} w={110} h={60} fill={C.yellow} title="Interface" sub="asks, shows result" />
    <Box x={270} y={80} w={130} h={60} fill={C.blue} title="Inference engine" sub="applies the rules" size={12} />
    <Box x={428} y={14} w={124} h={60} fill={C.pink} title="Knowledge base" sub="facts" size={12} />
    <Box x={428} y={146} w={124} h={60} fill={C.pink} title="Rule base" sub="IF … THEN …" size={12} />
    <L x1={112} y1={104} x2={133} y2={104} w={2} arrow /><L x1={133} y1={116} x2={112} y2={116} w={2} arrow />
    <L x1={247} y1={104} x2={268} y2={104} w={2} arrow /><L x1={268} y1={116} x2={247} y2={116} w={2} arrow />
    <L x1={402} y1={96} x2={426} y2={56} w={2} arrow /><L x1={402} y1={124} x2={426} y2={164} w={2} arrow />
    <T x={210} y={222} size={11} bold>Uses: medical diagnosis, car fault finding, mineral prospecting</T>
    <T x={210} y={240} size={11}>Machine learning goes further: the program changes its own rules from new data.</T>
  </Svg>
);

/* ---------- Bubble sort pass ---------- */
const CsBubble = () => {
  const passes = [[5, 2, 4, 1], [2, 5, 4, 1], [2, 4, 5, 1], [2, 4, 1, 5]];
  const cmp = [[0, 1], [1, 2], [2, 3], null];
  return (
    <Svg w={560} h={230} label="One pass of a bubble sort on 5, 2, 4, 1: neighbouring pairs are compared and swapped if they are in the wrong order, so after one pass the largest value, 5, is at the end">
      {passes.map((row, r) => (
        <g key={r}>
          <T x={20} y={42 + r * 46} anchor="start" size={11} bold>{r === 3 ? 'after pass 1' : `compare ${r + 1}`}</T>
          {row.map((v, i) => {
            const on = cmp[r] && cmp[r].includes(i);
            return (
              <g key={i}>
                <rect x={150 + i * 56} y={20 + r * 46} width={48} height={34} rx={6} fill={r === 3 && i === 3 ? C.green : on ? C.yellow : '#fff'} stroke={K} strokeWidth={1.6} />
                <T x={174 + i * 56} y={43 + r * 46} size={16} bold>{v}</T>
              </g>
            );
          })}
          {cmp[r] && <T x={400} y={42 + r * 46} anchor="start" size={11}>{row[cmp[r][0]] > row[cmp[r][1]] ? `${row[cmp[r][0]]} > ${row[cmp[r][1]]}: swap` : `${row[cmp[r][0]]} < ${row[cmp[r][1]]}: no swap`}</T>}
        </g>
      ))}
      <T x={280} y={218} size={11}>Repeat passes until a whole pass makes no swaps. The biggest value “bubbles” to the end each pass.</T>
    </Svg>
  );
};

/* ---------- Iteration: a count-controlled loop ---------- */
const CsLoop = () => (
  <Svg w={560} h={250} label="Flowchart of a count-controlled loop: set count to 1, check whether count is at most 5, if yes output count and add 1 then go back to the check, if no stop">
    <rect x={40} y={10} width={120} height={34} rx={17} fill={C.green} stroke={K} strokeWidth={1.8} /><T x={100} y={32} size={12} bold>START</T>
    <rect x={40} y={60} width={120} height={34} fill="#fff" stroke={K} strokeWidth={1.8} /><T x={100} y={82} size={12} bold>Count ← 1</T>
    <path d="M100 108 L160 138 L100 168 L40 138 Z" fill={C.yellow} stroke={K} strokeWidth={1.8} /><T x={100} y={142} size={11.5} bold>Count ≤ 5?</T>
    <path d="M200 122 h120 l-12 32 h-120 Z" fill={C.blue} stroke={K} strokeWidth={1.8} /><T x={254} y={143} size={11.5} bold>OUTPUT Count</T>
    <rect x={350} y={121} width={130} height={34} fill="#fff" stroke={K} strokeWidth={1.8} /><T x={415} y={143} size={11.5} bold>Count ← Count + 1</T>
    <rect x={40} y={200} width={120} height={34} rx={17} fill={C.pink} stroke={K} strokeWidth={1.8} /><T x={100} y={222} size={12} bold>STOP</T>
    <Arr x1={100} y1={44} x2={100} y2={58} /><Arr x1={100} y1={94} x2={100} y2={106} />
    <Arr x1={160} y1={138} x2={196} y2={138} /><T x={176} y={130} size={10.5} bold fill={GREEN}>yes</T>
    <Arr x1={316} y1={138} x2={348} y2={138} />
    <path d="M415 121 V100 H130" fill="none" stroke={K} strokeWidth={2} /><L x1={130} y1={100} x2={112} y2={113} arrow w={2} />
    <Arr x1={100} y1={168} x2={100} y2={198} /><T x={112} y={186} anchor="start" size={10.5} bold fill={RED}>no</T>
    <T x={400} y={190} size={11}>FOR Count ← 1 TO 5</T>
    <T x={400} y={206} size={11}>   OUTPUT Count</T>
    <T x={400} y={222} size={11}>NEXT Count</T>
  </Svg>
);

/* ---------- Database table ---------- */
const CsDbTable = () => {
  const head = ['StudentID', 'Name', 'Form', 'Age'];
  const rows = [['S001', 'Amir', '10B', '15'], ['S002', 'Lena', '10A', '15'], ['S003', 'Ravi', '10B', '16']];
  return (
    <Svg w={560} h={240} label="A database table called STUDENT with fields StudentID, Name, Form and Age. Each row is a record. StudentID is the primary key because it is unique for every record">
      <T x={60} y={24} anchor="start" size={12} bold>Table: STUDENT</T>
      {head.map((h, i) => (
        <g key={h}>
          <rect x={60 + i * 100} y={34} width={100} height={32} fill={i === 0 ? C.yellow : C.blue} stroke={K} strokeWidth={1.6} />
          <T x={110 + i * 100} y={55} size={12} bold>{h}</T>
        </g>
      ))}
      {rows.map((r, ri) => r.map((v, i) => (
        <g key={`${ri}-${i}`}>
          <rect x={60 + i * 100} y={66 + ri * 30} width={100} height={30} fill={ri === 1 ? C.green : '#fff'} stroke={K} strokeWidth={1.2} />
          <T x={110 + i * 100} y={86 + ri * 30} size={12}>{v}</T>
        </g>
      )))}
      <L x1={470} y1={50} x2={500} y2={50} w={1.4} /><T x={505} y={54} anchor="start" size={11} bold>field</T>
      <L x1={460} y1={111} x2={500} y2={111} w={1.4} /><T x={505} y={115} anchor="start" size={11} bold>record</T>
      <T x={110} y={180} size={11} bold fill={RED}>primary key</T><T x={110} y={194} size={10.5}>unique for every record</T>
      <T x={300} y={225} size={11}>SELECT Name FROM STUDENT WHERE Form = &quot;10B&quot;;  →  Amir, Ravi</T>
    </Svg>
  );
};

/* ---------- DNS lookup ---------- */
const CsDns = () => (
  <Svg w={560} h={240} label="A browser asks a DNS server for the IP address of a web address, the DNS server returns the IP address, then the browser requests the page from the web server at that IP address">
    <Box x={20} y={10} w={150} h={56} fill={C.yellow} title="DNS server" sub="name → IP address" />
    <Box x={20} y={130} w={150} h={56} fill={C.green} title="Browser" sub="www.example.com" />
    <Box x={400} y={130} w={150} h={56} fill={C.blue} title="Web server" sub="IP 203.0.113.7" />
    <L x1={65} y1={128} x2={65} y2={68} w={2} arrow /><T x={58} y={102} anchor="end" size={10.5} bold>1 URL?</T>
    <L x1={125} y1={68} x2={125} y2={128} w={2} arrow /><T x={132} y={102} anchor="start" size={10.5} bold>2 its IP address</T>
    <L x1={172} y1={148} x2={398} y2={148} w={2} arrow /><T x={285} y={141} size={10.5} bold>3 request the page from that IP</T>
    <L x1={398} y1={170} x2={172} y2={170} w={2} arrow /><T x={285} y={184} size={10.5} bold>4 the page is sent back and shown</T>
    <T x={300} y={30} anchor="start" size={11}>MAC address: fixed, identifies</T>
    <T x={300} y={45} anchor="start" size={11}>the device’s network card.</T>
    <T x={300} y={70} anchor="start" size={11}>IP address: identifies the device</T>
    <T x={300} y={85} anchor="start" size={11}>on a network, and can change.</T>
    <T x={280} y={222} size={11}>DNS works like a phone book: it turns a name people remember into a number computers use.</T>
  </Svg>
);

export const CS_FIGS2 = {
  csBinaryAdd: CsBinaryAdd,
  csRle: CsRle,
  csParity: CsParity,
  csTransmission: CsTransmission,
  csControl: CsControl,
  csTranslators: CsTranslators,
  csEncryption: CsEncryption,
  csExpert: CsExpert,
  csBubble: CsBubble,
  csLoop: CsLoop,
  csDbTable: CsDbTable,
  csDns: CsDns,
};
