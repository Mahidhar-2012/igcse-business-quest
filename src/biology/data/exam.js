// Biology: exam-style additions so that every lesson has at least six questions and at least one written,
// mark-schemed question in the style of the theory papers (State / Describe / Explain / Suggest, one mark per point).
// All questions are original. Wrong options are common misconceptions, written to a similar length as the right one.
import { mc, calc } from './helpers.js';
import { multi, match, cloze, short } from '../../data/builders.js';

const D = (q, points, model) => short(q, { kind: 'Definition', command: 'Define', points, model });
const E = (command, q, points, model) => short(q, { kind: 'Exam question', command, points, model });

export const exam = {
  add: {
    // ---------- 1 Characteristics and classification ----------
    'b1-characteristics': [
      D('Define “excretion”.', ['Removal of waste products of metabolism (toxic materials)', 'and substances in excess of requirements'], 'Excretion is the removal of the waste products of metabolism and of substances in excess of requirements.'),
    ],

    // ---------- 2 Cells ----------
    'b2-magnification': [
      calc('A cell is 0.05 mm long. In a drawing it is 40 mm long. Calculate the magnification of the drawing.', 800, { formula: 'Magnification = image size ÷ actual size', steps: ['40 ÷ 0.05 = ×800'] }),
      E('Describe', 'Describe how you would convert a length measured in millimetres into micrometres, and explain why micrometres are used for cells.', ['Multiply by 1000 (1 mm = 1000 µm)', 'cells are very small', 'so micrometres avoid very small decimal numbers'], 'Multiply the value in millimetres by 1000, because 1 mm = 1000 µm. Cells are so small that their sizes in millimetres are tiny decimals, so micrometres give easier numbers.'),
    ],

    // ---------- 3 Movement into and out of cells ----------
    'b3-diffusion': [
      multi('Select ALL the factors that increase the rate of diffusion.', [
        ['A larger surface area', 'Correct.', true],
        ['A higher temperature', 'Correct: particles move faster.', true],
        ['A steeper concentration gradient', 'Correct.', true],
        ['A longer distance to travel', 'This slows diffusion.', false],
      ], 'Surface area, temperature, concentration gradient and distance all affect the rate of diffusion.'),
    ],
    'b3-osmosis': [
      E('Explain', 'A potato strip is placed in a concentrated sugar solution for an hour. Explain why its mass decreases.', ['The solution has a lower water potential than the potato cells', 'water moves out of the cells by osmosis', 'through the partially permeable membrane', 'so the strip loses mass (cells become flaccid / plasmolysed)'], 'The sugar solution has a lower water potential than the potato cells, so water leaves the cells by osmosis through their partially permeable membranes. The strip loses water and so loses mass.'),
    ],
    'b3-active': [
      D('Define “active transport”.', ['Movement of particles through a cell membrane from a region of lower concentration to higher concentration (against a gradient)', 'using energy from respiration'], 'Active transport is the movement of particles through a cell membrane from a region of lower concentration to a region of higher concentration, using energy from respiration.'),
      mc('A poison stops respiration in root hair cells. Which process stops first?', [
        ['Uptake of mineral ions by active transport', 'Correct: it needs energy from respiration.'],
        ['Uptake of water from the soil by osmosis', 'Osmosis is passive.'],
        ['Diffusion of oxygen into the root hair cells', 'Diffusion is passive.'],
        ['Loss of water vapour from the leaf stomata', 'Transpiration is passive.'],
      ], 0),
    ],

    // ---------- 6 Plant nutrition ----------
    'b6-leaf': [
      E('Explain', 'Explain how the palisade mesophyll is adapted for photosynthesis.', ['Cells contain many chloroplasts', 'to absorb more light', 'cells are near the upper surface (close to the light)', 'cells are tall and tightly packed, so many fit in the layer'], 'Palisade cells are packed with chloroplasts to absorb as much light as possible. They lie just under the upper surface, near the light, and are long and tightly packed, so many fit into the layer.'),
      match('Match each part of a leaf to its function.', [
        ['Stomata', 'Let carbon dioxide in and oxygen out'],
        ['Xylem', 'Brings water and mineral ions'],
        ['Phloem', 'Carries sucrose away'],
        ['Waxy cuticle', 'Cuts down water loss'],
      ]),
    ],

    // ---------- 7 Human nutrition ----------
    'b7-diet': [
      E('Explain', 'Explain why a diet low in iron can make a person tired.', ['Iron is needed to make haemoglobin', 'less haemoglobin means less oxygen carried in the blood', 'less aerobic respiration in cells / less energy released', 'this is anaemia'], 'Iron is needed to make haemoglobin in red blood cells. With less haemoglobin, less oxygen reaches the cells, so less aerobic respiration takes place and less energy is released, causing tiredness (anaemia).'),
      match('Match each nutrient to a deficiency disease.', [
        ['Vitamin C', 'Scurvy'],
        ['Vitamin D', 'Rickets'],
        ['Iron', 'Anaemia'],
        ['Protein', 'Kwashiorkor'],
      ]),
    ],
    'b7-digestive': [
      match('Match each organ to its role in digestion.', [
        ['Stomach', 'Digests protein in acid'],
        ['Pancreas', 'Makes digestive enzymes'],
        ['Liver', 'Makes bile'],
        ['Large intestine', 'Absorbs water'],
      ]),
      E('Describe', 'Describe what happens to food in the stomach.', ['Muscles in the wall churn the food (mechanical digestion)', 'hydrochloric acid kills bacteria', 'and gives the low pH (acid) for pepsin', 'pepsin (protease) begins the digestion of protein'], 'The muscular wall churns the food and mixes it with gastric juice. Hydrochloric acid kills microorganisms and gives the acid pH that pepsin needs, and pepsin starts to digest proteins into polypeptides.'),
    ],
    'b7-physical': [
      D('Define “physical digestion”.', ['The breakdown of food into smaller pieces', 'without chemical change to the food molecules'], 'Physical digestion is the breakdown of food into smaller pieces without chemical change to the food molecules.'),
      mc('Why does chewing food help chemical digestion?', [
        ['It increases the surface area for enzymes to act on', 'Correct.'],
        ['It breaks the food molecules into their small subunits', 'That is chemical digestion.'],
        ['It raises the temperature of the food to the optimum', 'Chewing barely changes temperature.'],
        ['It lowers the pH of the food so enzymes work faster', 'Saliva is close to neutral.'],
      ], 0),
      match('Match each structure to its role in physical digestion.', [
        ['Incisors', 'Cut and bite food'],
        ['Molars', 'Crush and grind food'],
        ['Stomach wall', 'Churns food'],
        ['Bile', 'Emulsifies fats'],
      ]),
    ],
    'b7-chemical': [
      E('Explain', 'Explain why large food molecules must be digested before they can be used by the body.', ['Large molecules are insoluble', 'and too big to pass through the wall of the small intestine / cell membranes', 'digestion turns them into small, soluble molecules', 'that can be absorbed into the blood'], 'Large molecules such as starch and protein are insoluble and too big to pass through the wall of the intestine. Digestion breaks them into small, soluble molecules that can be absorbed into the blood.'),
      cloze('Complete the sentences.', 'Amylase digests starch to ___. Protease digests protein to ___ acids.', ['maltose', 'amino'], ['glucose', 'fatty']),
    ],
    'b7-absorption': [
      D('Define “absorption”.', ['Movement of nutrients from the intestines into the blood'], 'Absorption is the movement of nutrients from the intestines into the blood.'),
      E('Explain', 'Explain how villi are adapted for absorption.', ['Villi give a large surface area (microvilli add more)', 'the wall is one cell thick (short diffusion distance)', 'a good blood supply (capillaries) keeps a steep concentration gradient', 'lacteals absorb fats'], 'Villi and microvilli greatly increase the surface area. Their walls are only one cell thick, so the diffusion distance is short, and a dense network of capillaries carries nutrients away, keeping a steep concentration gradient. Lacteals take up fatty acids and glycerol.'),
      mc('Where is most water absorbed in the alimentary canal?', [
        ['The small intestine', 'Correct: most water is absorbed here.'],
        ['The large intestine', 'It absorbs less water than the small intestine.'],
        ['The stomach lining', 'Little absorption takes place here.'],
        ['The oesophagus', 'No absorption takes place here.'],
      ], 0),
    ],

    // ---------- 8 Transport in plants ----------
    'b8-vessels': [
      match('Match each tissue to what it transports.', [
        ['Xylem', 'Water and mineral ions'],
        ['Phloem', 'Sucrose and amino acids'],
        ['Root hairs', 'Absorb water from the soil'],
      ]),
      E('State', 'State two functions of xylem.', ['Transports water and mineral ions', 'from the roots to the leaves', 'supports the plant (lignified walls)'], 'Xylem carries water and mineral ions from the roots to the leaves and, because its walls are thickened with lignin, it also helps to support the plant.'),
      mc('Where are the vascular bundles found in a young root?', [
        ['In the centre of the root', 'Correct.'],
        ['In a ring near the outside', 'That is the arrangement in a stem.'],
        ['Scattered through the cortex', 'Not in a dicot root.'],
        ['Just under the root hairs', 'They are in the centre.'],
      ], 0),
    ],
    'b8-transpiration': [
      mc('On which day would a plant lose water fastest by transpiration?', [
        ['A hot, dry and windy day', 'Correct: all three speed up evaporation and diffusion.'],
        ['A cool, humid and still day', 'All three slow transpiration.'],
        ['A hot, humid and still day', 'High humidity slows transpiration.'],
        ['A cool, dry and still night', 'Stomata close in the dark.'],
      ], 0),
    ],
    'b8-uptake': [
      E('Explain', 'Explain how root hair cells are adapted to absorb water.', ['A long extension gives a large surface area', 'for osmosis (and active uptake of ions)', 'cell sap has a lower water potential than the soil water', 'so water enters by osmosis'], 'Each root hair is a long, thin extension that gives a large surface area. The cell sap has a lower water potential than the soil water, so water moves into the cell by osmosis.'),
      mc('What is the pathway of water from the soil to the leaf?', [
        ['Root hair, root cortex, xylem, mesophyll', 'Correct.'],
        ['Root hair, phloem, xylem, mesophyll', 'Water does not use the phloem.'],
        ['Root cortex, root hair, xylem, stomata', 'The root hair comes first.'],
        ['Root hair, xylem, phloem, palisade', 'Water does not use the phloem.'],
      ], 0),
      cloze('Complete the sentence.', 'Water enters root hair cells by ___ and mineral ions enter by ___ transport.', ['osmosis', 'active'], ['diffusion', 'passive']),
      multi('Select ALL the features that help root hairs absorb water.', [
        ['A large surface area', 'Correct.', true],
        ['A partially permeable membrane', 'Correct.', true],
        ['Thin walls close to the soil water', 'Correct.', true],
        ['Many chloroplasts', 'Root hairs have no chloroplasts.', false],
      ], 'Root hairs have a large surface area and thin walls, and their membranes let water in by osmosis.'),
    ],
    'b8-translocation': [
      D('Define “translocation”.', ['Movement of sucrose and amino acids in the phloem', 'from sources to sinks'], 'Translocation is the movement of sucrose and amino acids in the phloem from regions of production (sources) to regions of storage or use (sinks).'),
      mc('In spring, which part of a potato plant is a source of sucrose?', [
        ['The stored tuber, as it supplies new shoots', 'Correct: stored starch is turned into sucrose.'],
        ['The new shoots, which are growing rapidly', 'Growing shoots are sinks.'],
        ['The root tips, which are growing deeper', 'Root tips are sinks.'],
        ['The flowers, which are forming new seeds', 'Flowers and seeds are sinks.'],
      ], 0),
      E('Explain', 'Explain why a part of a plant can be a source at one time of year and a sink at another.', ['A sink is where sucrose is used or stored', 'a source is where sucrose is made or released', 'e.g. a storage organ stores sucrose (as starch) in summer — sink', 'and releases it in spring to new shoots — source'], 'A sink uses or stores sucrose and a source makes or releases it. A tuber stores starch in summer, so it is a sink; in spring it breaks the starch down and sends sucrose to the new shoots, so it becomes a source.'),
      multi('Select ALL the substances carried in the phloem.', [
        ['Sucrose', 'Correct.', true],
        ['Amino acids', 'Correct.', true],
        ['Mineral ions from the soil', 'Mainly carried in the xylem.', false],
        ['Starch grains', 'Starch is insoluble and is not carried.', false],
      ], 'Phloem carries sucrose and amino acids.'),
    ],

    // ---------- 9 Transport in animals ----------
    'b9-circulation': [
      E('Explain', 'Explain the advantage of a double circulation in mammals.', ['Blood passes through the heart twice in each circuit', 'blood returns to the heart after the lungs and is pumped again', 'so blood is at high pressure in the body circuit', 'so oxygen is delivered to tissues quickly / low pressure protects the lungs'], 'In a double circulation, blood returns to the heart after the lungs and is pumped again. This keeps a high pressure in the circuit to the body, delivering oxygen quickly, while a lower pressure protects the delicate lung capillaries.'),
      mc('How many times does blood pass through the heart of a fish in one complete circuit of the body?', [
        ['Once, because it has a single circulation', 'Correct.'],
        ['Twice, because it has a double circulation', 'Fish have a single circulation.'],
        ['Four times, once for each chamber', 'Fish have two chambers, passed once.'],
        ['Never, because the gills pump the blood', 'The heart pumps the blood.'],
      ], 0),
      match('Match each blood vessel to where it carries blood.', [
        ['Aorta', 'Heart to the body'],
        ['Pulmonary artery', 'Heart to the lungs'],
        ['Pulmonary vein', 'Lungs to the heart'],
        ['Vena cava', 'Body to the heart'],
      ]),
      cloze('Complete the sentence.', 'In a double circulation the ___ side of the heart pumps blood to the lungs and the ___ side pumps it to the body.', ['right', 'left'], ['upper', 'lower']),
    ],
    'b9-heart': [
      E('Explain', 'Explain why the wall of the left ventricle is thicker than that of the right ventricle.', ['The left ventricle pumps blood all round the body', 'which needs a higher pressure (greater distance / resistance)', 'the right ventricle pumps only to the lungs', 'thicker muscle contracts more forcefully'], 'The left ventricle pumps blood all round the body, which needs a much higher pressure than pumping it to the nearby lungs. Its thicker muscle wall contracts with more force.'),
    ],
    'b9-vessels': [
      E('Explain', 'Explain how capillaries are adapted for exchanging substances with tissues.', ['Walls are one cell thick', 'so diffusion distance is short', 'many capillaries give a large surface area', 'they are close to every cell / blood flows slowly'], 'Capillary walls are only one cell thick, so the diffusion distance is short. There are huge numbers of them, giving a large surface area, and they pass close to every cell.'),
      mc('Why do veins have valves?', [
        ['To stop blood flowing backwards at low pressure', 'Correct.'],
        ['To raise the pressure of the blood to the heart', 'Valves do not raise pressure.'],
        ['To let substances pass through into the tissues', 'That happens in capillaries.'],
        ['To push the blood along with each heartbeat', 'Valves are passive flaps.'],
      ], 0),
      multi('Select ALL the features of arteries.', [
        ['Thick, muscular and elastic walls', 'Correct.', true],
        ['Carry blood at high pressure', 'Correct.', true],
        ['Valves along their length', 'Veins have valves.', false],
        ['A narrow lumen compared with the wall', 'Correct.', true],
      ], 'Arteries have thick elastic walls and a narrow lumen to carry blood at high pressure.'),
    ],
    'b9-blood': [
      match('Match each part of the blood to its function.', [
        ['Red blood cells', 'Carry oxygen'],
        ['Phagocytes', 'Engulf pathogens'],
        ['Lymphocytes', 'Make antibodies'],
        ['Platelets', 'Help blood to clot'],
      ]),
      mc('Why is it important that blood clots at a wound?', [
        ['It stops blood loss and the entry of pathogens', 'Correct.'],
        ['It makes more red blood cells to replace lost ones', 'Clotting does not make cells.'],
        ['It increases the blood pressure in the wound', 'Not the purpose.'],
        ['It carries antibodies directly to the skin', 'Not the purpose.'],
      ], 0),
    ],

    // ---------- 10 Disease and immunity ----------
    'b10-disease': [
      D('Define “pathogen”.', ['A disease-causing organism'], 'A pathogen is a disease-causing organism.'),
    ],

    // ---------- 14 Coordination and response ----------
    'b14-nervous': [
      E('Describe', 'Describe the pathway of a reflex arc after a person touches a hot object.', ['Receptor in the skin detects the stimulus', 'impulse passes along a sensory neurone to the spinal cord', 'relay neurone in the spinal cord passes it to a motor neurone', 'motor neurone carries the impulse to the effector (muscle), which contracts and moves the hand'], 'A receptor in the skin detects the heat. An impulse travels along a sensory neurone to the spinal cord, across a relay neurone to a motor neurone, and then to a muscle (the effector), which contracts to pull the hand away.'),
    ],
    'b14-hormones': [
      D('Define “hormone”.', ['A chemical substance produced by a gland', 'carried by the blood', 'which alters the activity of one or more specific target organs'], 'A hormone is a chemical substance, produced by a gland and carried by the blood, which alters the activity of one or more specific target organs.'),
      multi('Select ALL the ways hormonal control differs from nervous control.', [
        ['The effects are usually slower', 'Correct.', true],
        ['The effects usually last longer', 'Correct.', true],
        ['The message travels in the blood', 'Correct.', true],
        ['The message travels as an electrical impulse', 'That is nervous control.', false],
      ], 'Hormones travel in the blood, act more slowly and last longer than nerve impulses.'),
    ],
    'b14-homeostasis': [
      match('Match each change to how the body responds when it is too hot.', [
        ['Sweat glands', 'Make more sweat'],
        ['Arterioles in the skin', 'Widen (vasodilation)'],
        ['Hair erector muscles', 'Relax, so hairs lie flat'],
        ['Shivering', 'Stops'],
      ]),
    ],
    'b14-tropisms': [
      D('Define “gravitropism”.', ['A response in which parts of a plant grow towards or away from gravity'], 'Gravitropism is a response in which parts of a plant grow towards or away from gravity.'),
      mc('A shoot is lit from one side. Why does it bend towards the light?', [
        ['Auxin collects on the shaded side, so those cells elongate more', 'Correct.'],
        ['Auxin collects on the lit side, so those cells elongate more', 'Auxin moves to the shaded side.'],
        ['Light kills the cells on the lit side, so the stem collapses', 'Light does not kill the cells.'],
        ['Chloroplasts on the shaded side pull the stem across', 'Chloroplasts do not move stems.'],
      ], 0),
    ],

    // ---------- 15 Drugs ----------
    'b15-drugs': [
      mc('Why should a course of antibiotics not be used to treat a cold?', [
        ['Colds are caused by viruses, which antibiotics do not kill', 'Correct.'],
        ['Colds are caused by bacteria that are always resistant', 'Colds are caused by viruses.'],
        ['Antibiotics only work on infections of the skin', 'Antibiotics work throughout the body.'],
        ['Antibiotics make the immune system stop working', 'They do not switch off immunity.'],
      ], 0),
      cloze('Complete the sentence.', 'Overuse of antibiotics can lead to ___ bacteria, such as MRSA, which are hard to ___.', ['resistant', 'treat'], ['harmless', 'see']),
    ],

    // ---------- 16 Reproduction ----------
    'b16-asexual': [
      mc('Which is an example of asexual reproduction?', [
        ['A potato tuber growing into a new plant', 'Correct: one parent, identical offspring.'],
        ['A bee carrying pollen between two flowers', 'Pollination leads to sexual reproduction.'],
        ['A seed forming after a pollen tube grows', 'Fertilisation is sexual.'],
        ['A frog laying eggs that are then fertilised', 'Fertilisation is sexual.'],
      ], 0),
      E('Explain', 'Explain one advantage and one disadvantage to a plant species of reproducing asexually.', ['Advantage: only one parent needed / quick / no need for pollinators', 'offspring are well suited if parent is suited to the area', 'disadvantage: no variation', 'so all may be killed by a disease or change in environment'], 'Asexual reproduction is quick and needs only one parent, so a well-adapted plant can spread rapidly. But all the offspring are genetically identical, so a new disease or a change in conditions could kill them all.'),
    ],
    'b16-humans': [
      E('Explain', 'Explain how the placenta is adapted to its function.', ['Large surface area (villi)', 'thin barrier / short distance for diffusion', 'good blood supply from mother and fetus keeps gradients', 'oxygen and nutrients pass to the fetus; carbon dioxide and urea pass back'], 'The placenta has many villi giving a large surface area and a thin barrier, so the diffusion distance is short. A rich blood supply on both sides keeps the concentration gradients steep, so oxygen and glucose pass to the fetus and carbon dioxide and urea pass to the mother.'),
      mc('Which statement about fertilisation in humans is correct?', [
        ['It usually takes place in the oviduct', 'Correct.'],
        ['It usually takes place in the uterus', 'The zygote implants there later.'],
        ['It usually takes place in the ovary', 'The egg is released from the ovary first.'],
        ['It usually takes place in the vagina', 'Sperm are deposited there.'],
      ], 0),
    ],

    // ---------- 17 Inheritance ----------
    'b17-genes': [
      D('Define “allele”.', ['An alternative form of a gene'], 'An allele is an alternative form of a gene.'),
    ],
    'b17-division': [
      E('State', 'State two differences between mitosis and meiosis.', ['Mitosis gives genetically identical cells; meiosis gives genetically different cells', 'mitosis keeps the chromosome number (diploid); meiosis halves it (haploid)', 'mitosis gives two cells; meiosis gives four', 'mitosis for growth / repair / asexual reproduction; meiosis makes gametes'], 'Mitosis produces two genetically identical diploid cells for growth and repair. Meiosis produces four genetically different haploid cells (gametes), with half the number of chromosomes.'),
      calc('A human body cell has 46 chromosomes. How many chromosomes are in a human sperm cell?', 23, { formula: 'Gametes are haploid: half the diploid number', steps: ['46 ÷ 2 = 23'] }),
    ],

    // ---------- 18 Variation and selection ----------
    'b18-variation': [
      mc('Which factor increases the rate of mutation?', [
        ['Exposure to ionising radiation', 'Correct: as do some chemicals.'],
        ['Eating a diet that is high in protein', 'Diet does not cause mutations.'],
        ['Regular exercise of the muscles', 'Exercise does not cause mutations.'],
        ['Breathing air rich in oxygen', 'Not a mutagen at normal levels.'],
      ], 0),
      E('Explain', 'Explain why the height of people shows continuous variation but blood group shows discontinuous variation.', ['Height has a range of values with no distinct categories', 'it is controlled by many genes and by the environment', 'blood group has a few distinct categories', 'it is controlled by a single gene (and not by the environment)'], 'Height varies over a continuous range because it is controlled by many genes and affected by the environment, such as diet. Blood group falls into a few distinct groups because it is controlled by a single gene.'),
    ],
    'b18-adaptive': [
      mc('Which feature helps a cactus survive in a desert?', [
        ['Leaves reduced to spines to cut water loss', 'Correct.'],
        ['Large thin leaves to absorb more light', 'These lose a lot of water.'],
        ['Shallow roots that collect river water', 'Deserts rarely have rivers.'],
        ['Many stomata on the upper leaf surface', 'This increases water loss.'],
      ], 0),
      multi('Select ALL the adaptations of a hydrophyte, such as a water lily.', [
        ['Stomata on the upper surface of the leaves', 'Correct.', true],
        ['Air spaces in the stem and leaves for floating', 'Correct.', true],
        ['A thick waxy cuticle to reduce water loss', 'That is a xerophyte adaptation.', false],
        ['Very deep roots to reach groundwater', 'That is a xerophyte adaptation.', false],
      ], 'Hydrophytes have air spaces for buoyancy and stomata on the upper surface.'),
    ],
    'b18-selection': [
      D('Define “artificial selection”.', ['Humans select individuals with desirable features', 'and breed them together (over many generations)'], 'Artificial selection (selective breeding) is when humans choose individuals with desirable features and breed them, generation after generation.'),
      mc('Bacteria become resistant to an antibiotic. What is the cause of the resistance first appearing?', [
        ['A random mutation in a bacterium', 'Correct: selection then spreads it.'],
        ['The antibiotic changes the bacteria', 'Mutations are random, not caused by need.'],
        ['The bacteria learn to avoid the drug', 'Bacteria cannot learn.'],
        ['The patient’s immune system adapts', 'Resistance is in the bacteria.'],
      ], 0),
    ],

    // ---------- 19 Organisms and their environment ----------
    'b19-cycles': [
      E('Describe', 'Describe the role of bacteria in the nitrogen cycle.', ['Decomposers turn proteins / urea into ammonium (ammonification)', 'nitrifying bacteria turn ammonium into nitrites and then nitrates', 'nitrogen-fixing bacteria turn nitrogen gas into ammonium / nitrogen compounds (in root nodules)', 'denitrifying bacteria turn nitrates into nitrogen gas'], 'Decomposers break down proteins and urea to ammonium. Nitrifying bacteria convert ammonium to nitrites and then nitrates. Nitrogen-fixing bacteria, some in root nodules of legumes, convert nitrogen gas into nitrogen compounds, and denitrifying bacteria return nitrates to nitrogen gas.'),
      mc('Which process removes carbon dioxide from the air?', [
        ['Photosynthesis', 'Correct.'],
        ['Respiration', 'This releases carbon dioxide.'],
        ['Combustion', 'This releases carbon dioxide.'],
        ['Decomposition', 'This releases carbon dioxide.'],
      ], 0),
    ],
    'b19-populations': [
      D('Define “population”.', ['A group of organisms of one species', 'living in the same area at the same time'], 'A population is a group of organisms of one species, living in the same area at the same time.'),
      multi('Select ALL the factors that can limit the growth of a population.', [
        ['Food supply', 'Correct.', true],
        ['Predation', 'Correct.', true],
        ['Disease', 'Correct.', true],
        ['A rise in the birth rate', 'This increases growth.', false],
      ], 'Food, predators and disease can all limit a population.'),
    ],

    // ---------- 20 Human influences on ecosystems ----------
    'b20-food': [
      E('Explain', 'Explain why farmers use fertilisers and pesticides, and one problem each can cause.', ['Fertilisers add mineral ions (nitrates) so crops grow better / higher yield', 'fertilisers can run off and cause eutrophication', 'pesticides kill pests that damage crops, so yield rises', 'pesticides can kill other organisms / build up in food chains'], 'Fertilisers supply mineral ions such as nitrate, increasing yield, but run-off into rivers can cause eutrophication. Pesticides kill pests that eat crops, but may harm other species and build up along food chains.'),
      mc('What is a disadvantage of monoculture?', [
        ['It reduces biodiversity in the area', 'Correct.'],
        ['It makes harvesting the crop harder', 'It makes harvesting easier.'],
        ['It needs much more land for each crop', 'It is an efficient use of land.'],
        ['It stops pests from spreading easily', 'Pests spread more easily.'],
      ], 0),
      cloze('Complete the sentence.', 'Growing one crop over a large area is called ___ and it reduces ___.', ['monoculture', 'biodiversity'], ['rotation', 'yield']),
    ],
    'b20-habitats': [
      E('Explain', 'Explain the effects of large-scale deforestation.', ['Loss of habitats / extinction / reduced biodiversity', 'less photosynthesis so more carbon dioxide stays in the air (and burning adds more)', 'soil erosion as roots no longer hold the soil', 'flooding / less transpiration changes the water cycle'], 'Cutting forests destroys habitats and reduces biodiversity. Less carbon dioxide is removed by photosynthesis, and burning adds more, increasing the greenhouse effect. Without roots the soil erodes, and less transpiration disturbs the water cycle, raising the risk of flooding.'),
      mc('Why does deforestation increase soil erosion?', [
        ['Roots no longer hold the soil together', 'Correct.'],
        ['Fewer animals live in the soil to bind it', 'Roots are the main factor.'],
        ['The soil becomes too wet to stay in place', 'Erosion is due to loss of roots.'],
        ['More fertiliser is washed into the soil', 'Not the cause of erosion.'],
      ], 0),
      multi('Select ALL the reasons forests are cleared.', [
        ['Land for farming', 'Correct.', true],
        ['Timber for building', 'Correct.', true],
        ['Land for housing and roads', 'Correct.', true],
        ['To increase rainfall', 'Clearing usually reduces rainfall.', false],
      ], 'Forests are cleared for farming, timber and building.'),
    ],
    'b20-pollution': [
      E('Describe', 'Describe how untreated sewage in a river can cause fish to die.', ['Sewage adds nutrients / organic matter', 'algae grow quickly (algal bloom), then die', 'bacteria decompose the dead matter and respire aerobically', 'using up the dissolved oxygen, so fish die'], 'Sewage adds nutrients, so algae grow rapidly and then die. Decomposing bacteria feed on the dead algae and sewage, respiring aerobically and using up the dissolved oxygen, so the fish suffocate.'),
      mc('Which gas is the main cause of acid rain?', [
        ['Sulfur dioxide', 'Correct.'],
        ['Carbon dioxide', 'Mainly linked to climate change.'],
        ['Methane', 'A greenhouse gas.'],
        ['Oxygen', 'Not a pollutant.'],
      ], 0),
      match('Match each pollutant to an effect.', [
        ['Carbon dioxide', 'Enhanced greenhouse effect'],
        ['Sulfur dioxide', 'Acid rain'],
        ['Fertiliser run-off', 'Eutrophication'],
        ['Non-biodegradable plastics', 'Harm to sea animals'],
      ]),
    ],
    'b20-conservation': [
      E('Explain', 'Explain why it is important to conserve endangered species.', ['Maintain biodiversity', 'they may provide medicines / future resources', 'other species in the food web depend on them', 'ethical / aesthetic reasons; lost species cannot be replaced'], 'Conserving species keeps biodiversity. Species may provide future medicines and resources, others in the food web depend on them, and once extinct a species can never be replaced.'),
      multi('Select ALL the methods used to conserve endangered species.', [
        ['Captive breeding programmes', 'Correct.', true],
        ['Protecting their habitats', 'Correct.', true],
        ['Seed banks', 'Correct.', true],
        ['Introducing a new predator', 'This would threaten the species.', false],
      ], 'Captive breeding, habitat protection and seed banks all help to conserve species.'),
    ],

    // ---------- 21 Biotechnology ----------
    'b21-biotechnology': [
      match('Match each use of microorganisms to the product.', [
        ['Yeast in bread making', 'Carbon dioxide makes dough rise'],
        ['Yeast in biofuel production', 'Ethanol'],
        ['Pectinase', 'More fruit juice'],
        ['Lactase', 'Lactose-free milk'],
      ]),
    ],
    'b21-gm': [
      E('Describe', 'Describe how bacteria can be genetically modified to make human insulin.', ['The human insulin gene is cut out using restriction enzymes', 'a plasmid is cut with the same restriction enzyme (sticky ends)', 'the gene is inserted into the plasmid using DNA ligase', 'the plasmid is put into bacteria, which multiply and make insulin'], 'The insulin gene is cut from human DNA with a restriction enzyme, leaving sticky ends. A plasmid is cut with the same enzyme, and DNA ligase joins the gene into it. The recombinant plasmid is put into bacteria, which multiply in a fermenter and make human insulin.'),
    ],
  },
};
