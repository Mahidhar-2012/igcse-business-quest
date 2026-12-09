// Chemistry: exam-style additions so that every lesson has at least six questions and at least one written,
// mark-schemed question in the Cambridge style (command word + one mark per creditworthy point).
// All questions are original. Wrong options are common misconceptions, no shorter or longer than the right one.
import { mc, calc } from './helpers.js';
import { multi, match, cloze, short } from '../../data/builders.js';

const D = (q, points, model) => short(q, { kind: 'Definition', command: 'Define', points, model });
const E = (command, q, points, model) => short(q, { kind: 'Exam question', command, points, model });

export const exam = {
  add: {
    // ---------- 1 States of matter ----------
    'c1-diffusion': [
      mc('Cotton wool soaked in ammonia is placed at one end of a glass tube and cotton wool soaked in hydrochloric acid at the other. A white ring forms nearer the acid end. Why?', [
        ['Ammonia molecules have a lower mass, so they diffuse faster', 'Correct: Mr 17 against 36.5.'],
        ['Hydrochloric acid molecules have a lower mass, so they move faster', 'HCl (36.5) is heavier than NH3 (17).'],
        ['Ammonia is a base, and bases always diffuse faster than acids', 'Diffusion rate depends on mass, not acidity.'],
        ['The acid end of the tube is warmer, so the ring forms there first', 'Both ends are at the same temperature.'],
      ], 0),
      mc('How does raising the temperature affect the rate of diffusion of a gas?', [
        ['It increases, because the particles gain kinetic energy and move faster', 'Correct.'],
        ['It decreases, because the particles spread out and collide less often', 'Faster particles diffuse faster.'],
        ['It has no effect, because diffusion depends only on the mass of particles', 'Temperature matters too.'],
        ['It increases, because the particles become larger and fill more space', 'Particles do not grow.'],
      ], 0),
    ],

    // ---------- 2 Atoms, elements and compounds ----------
    'c2-substances': [
      D('Define the term “compound”.', ['A substance made of two or more different elements', 'chemically bonded together (in fixed proportions)'], 'A compound is a substance containing two or more different elements chemically bonded together in fixed proportions.'),
      mc('Which substance in this list is a compound?', [
        ['Sodium chloride', 'Correct: Na and Cl chemically bonded.'],
        ['Clean dry air', 'A mixture of gases.'],
        ['Oxygen gas, O2', 'An element (O2 molecules).'],
        ['River water', 'A mixture of water and dissolved substances.'],
      ], 0),
      multi('Select ALL the mixtures.', [
        ['Air', 'Nitrogen, oxygen and other gases, not bonded.', true],
        ['Brass', 'An alloy of copper and zinc.', true],
        ['Carbon dioxide', 'A compound.', false],
        ['Salt solution', 'Salt dissolved in water.', true],
        ['Copper', 'An element.', false],
      ], 'A mixture contains substances that are not chemically bonded and can be separated by physical methods.'),
      E('Explain', 'Explain how a melting point measurement shows whether a sample of a solid is pure.', ['A pure substance melts at a single, sharp temperature', 'that matches its data-book value', 'an impure substance melts over a range of temperatures (lower than the pure value)'], 'A pure solid melts sharply at a fixed temperature equal to its data-book value. Impurities lower the melting point and make the solid melt over a range of temperatures.'),
    ],
    'c2-isotopes': [
      calc('A sample of chlorine is 75% chlorine-35 and 25% chlorine-37. Calculate the relative atomic mass of chlorine.', 35.5, { formula: 'Ar = Σ(isotope mass × abundance) ÷ 100', steps: ['(35 × 75 + 37 × 25) ÷ 100', '= (2625 + 925) ÷ 100', '= 35.5'] }),
      E('Explain', 'Explain why isotopes of the same element have the same chemical properties.', ['They have the same number of electrons', 'and the same electronic configuration (same number of outer electrons)', 'chemical reactions involve electrons, not neutrons'], 'Isotopes of an element have the same number of electrons arranged in the same way, so they have the same number of outer-shell electrons. Chemical reactions depend on electrons, so their chemical properties are the same.'),
    ],
    'c2-ionic': [
      E('Describe', 'Describe, in terms of electrons, how magnesium oxide forms from magnesium and oxygen atoms.', ['Each magnesium atom loses two electrons', 'each oxygen atom gains two electrons', 'forming Mg²⁺ and O²⁻ ions', 'the oppositely charged ions attract (strong electrostatic attraction / ionic bond)'], 'A magnesium atom loses its two outer electrons to become Mg²⁺; an oxygen atom gains two electrons to become O²⁻. The oppositely charged ions are held together by strong electrostatic attraction in a giant lattice.'),
      mc('Why does solid sodium chloride not conduct electricity, although molten sodium chloride does?', [
        ['In the solid the ions are held in fixed positions and cannot move', 'Correct.'],
        ['In the solid there are no ions; they only form when the solid melts', 'The ions are always there.'],
        ['In the solid the electrons are held tightly by the chloride ions', 'Conduction is by ions, not electrons.'],
        ['In the solid the ions are free to move, but they have no charge', 'Ions are charged by definition.'],
      ], 0),
    ],
    'c2-covalent': [
      mc('Why does methane have a low boiling point?', [
        ['Only weak forces between molecules need to be overcome', 'Correct.'],
        ['Its covalent bonds are weak and break easily on heating', 'The C–H bonds do not break when it boils.'],
        ['Its molecules are held in a giant lattice of strong bonds', 'That would give a high boiling point.'],
        ['It has free electrons that carry energy away from the gas', 'Methane has no free electrons.'],
      ], 0),
      mc('How many pairs of electrons are shared between the two atoms in a nitrogen molecule, N≡N?', [
        ['Three (a triple bond)', 'Correct: a triple bond.'],
        ['One (a single bond)', 'That is a single bond, as in Cl2.'],
        ['Two (a double bond)', 'That is a double bond, as in O2.'],
        ['Five (one per electron)', 'Five is the number of outer electrons on each atom.'],
      ], 0),
    ],
    'c2-giant': [
      E('Explain', 'Explain why diamond is very hard and has a very high melting point.', ['Giant covalent structure', 'each carbon atom bonded to four others', 'by strong covalent bonds', 'a lot of energy is needed to break the many bonds'], 'Diamond is a giant covalent structure in which every carbon atom is joined to four others by strong covalent bonds. Melting or scratching it means breaking many strong bonds, which needs a lot of energy.'),
      E('Explain', 'Explain why graphite conducts electricity.', ['Each carbon atom forms only three covalent bonds', 'leaving one delocalised electron per atom', 'the delocalised electrons can move through the structure (between the layers)'], 'Each carbon atom in graphite is bonded to only three others, so one outer electron per atom is delocalised. These electrons are free to move along the layers and carry the current.'),
      mc('Which statement describes the structure of silicon(IV) oxide, SiO2?', [
        ['A giant structure where each silicon atom bonds to four oxygen atoms', 'Correct.'],
        ['Small SiO2 molecules held together by weak intermolecular forces', 'That would give a low melting point.'],
        ['A lattice of Si⁴⁺ and O²⁻ ions held by electrostatic attraction', 'SiO2 is covalent, not ionic.'],
        ['Layers of silicon atoms with delocalised electrons between them', 'That resembles graphite, not SiO2.'],
      ], 0),
      multi('Select ALL the properties of graphite.', [
        ['Conducts electricity', 'Delocalised electrons.', true],
        ['Soft and slippery', 'Weak forces between layers.', true],
        ['High melting point', 'Strong covalent bonds within layers.', true],
        ['Dissolves easily in water', 'Giant covalent structures are insoluble.', false],
      ], 'Graphite is a giant covalent structure built from layers.'),
    ],
    'c2-metallic': [
      D('Define metallic bonding.', ['The electrostatic attraction between positive metal ions', 'and a sea of delocalised electrons'], 'Metallic bonding is the strong electrostatic attraction between a lattice of positive metal ions and a sea of delocalised electrons.'),
      E('Explain', 'Explain why metals are good conductors of electricity.', ['Metals contain delocalised electrons', 'which are free to move through the structure', 'and carry charge'], 'Metals contain a sea of delocalised electrons that can move freely through the lattice, carrying charge when a voltage is applied.'),
      mc('Why can metals be hammered into shape without breaking?', [
        ['Layers of ions can slide over each other without the bonding breaking', 'Correct: the electron sea holds the layers together.'],
        ['The delocalised electrons are pushed out when the metal is hammered', 'Electrons stay within the metal.'],
        ['The positive ions change into atoms when a force is applied to them', 'They remain ions.'],
        ['The bonds between neighbouring atoms are weak and break very easily', 'Metallic bonding is strong.'],
      ], 0),
      cloze('Complete the sentences.', 'Metals have high melting points because the attraction between the ___ ions and the delocalised ___ is strong.', ['positive', 'electrons'], ['negative', 'protons']),
    ],

    // ---------- 3 Stoichiometry ----------
    'c3-formulae': [
      mc('What is the formula of aluminium oxide?', [
        ['Al2O3', 'Correct: 2 × (+3) balances 3 × (−2).'],
        ['AlO', 'Charges +3 and −2 do not balance.'],
        ['Al3O2', 'The numbers are swapped.'],
        ['AlO3', 'Charges +3 and −6 do not balance.'],
      ], 0),
      mc('The equation is: __Fe2O3 + __CO → __Fe + __CO2. Which set of numbers balances it?', [
        ['1, 3, 2, 3', 'Correct.'],
        ['1, 2, 2, 2', 'Oxygen does not balance (5 against 4).'],
        ['2, 3, 4, 3', 'Oxygen does not balance (9 against 6).'],
        ['1, 3, 1, 3', 'Iron does not balance.'],
      ], 0),
      E('Write', 'Write the balanced symbol equation, with state symbols, for the reaction of magnesium with dilute hydrochloric acid.', ['Correct formulae: Mg, HCl, MgCl2, H2', 'balanced: 2HCl', 'state symbols (s), (aq), (aq), (g)'], 'Mg(s) + 2HCl(aq) → MgCl2(aq) + H2(g)'),
    ],
    'c3-masses': [
      D('Define relative atomic mass, Ar.', ['The average mass of the isotopes of an element', 'compared with 1/12 of the mass of a carbon-12 atom'], 'Relative atomic mass is the average mass of the isotopes of an element (weighted by abundance) compared with 1/12 of the mass of an atom of carbon-12.'),
      calc('Calculate the relative formula mass, Mr, of calcium carbonate, CaCO3. (Ar: Ca = 40, C = 12, O = 16)', 100, { formula: 'Mr = sum of Ar', steps: ['40 + 12 + 3 × 16', '= 100'] }),
      calc('Calculate the relative formula mass, Mr, of sulfuric acid, H2SO4. (Ar: H = 1, S = 32, O = 16)', 98, { formula: 'Mr = sum of Ar', steps: ['2 × 1 + 32 + 4 × 16', '= 98'] }),
      calc('Calculate the percentage by mass of nitrogen in ammonium nitrate, NH4NO3. (Ar: N = 14, H = 1, O = 16)', 35, { unit: '%', tol: 0.5, formula: '% = (mass of N ÷ Mr) × 100', steps: ['Mr = 14 + 4 + 14 + 48 = 80', 'mass of N = 2 × 14 = 28', '28 ÷ 80 × 100 = 35%'] }),
    ],
    'c3-mole': [
      E('Calculate', 'Calcium carbonate decomposes: CaCO3 → CaO + CO2. Calculate the mass of carbon dioxide made from 25 g of calcium carbonate. (Mr: CaCO3 = 100, CO2 = 44)', ['moles of CaCO3 = 25 ÷ 100 = 0.25', '1 : 1 ratio, so 0.25 mol of CO2', 'mass = 0.25 × 44 = 11 g'], 'Moles of CaCO3 = 25 ÷ 100 = 0.25 mol. The ratio is 1 : 1, so 0.25 mol of CO2 forms, with mass 0.25 × 44 = 11 g.'),
      calc('What volume does 0.50 mol of any gas occupy at room temperature and pressure? (Molar gas volume = 24 dm³)', 12, { unit: 'dm³', formula: 'V = n × 24', steps: ['0.50 × 24 = 12 dm³'] }),
    ],

    // ---------- 4 Electrochemistry ----------
    'c4-fuelcell': [
      mc('What is the overall reaction in a hydrogen–oxygen fuel cell?', [
        ['2H2 + O2 → 2H2O', 'Correct.'],
        ['H2 + O2 → H2O2', 'Hydrogen peroxide is not made.'],
        ['2H2O → 2H2 + O2', 'That is the electrolysis of water.'],
        ['H2 + O → H2O', 'Oxygen is diatomic, O2.'],
      ], 0),
      E('Give', 'Give two advantages and two disadvantages of hydrogen–oxygen fuel cells compared with petrol engines in cars.', ['Advantage: the only product is water', 'advantage: no carbon dioxide (or no CO or NOx) at the point of use', 'disadvantage: hydrogen is difficult and dangerous to store (flammable, high pressure)', 'disadvantage: few refuelling stations, or hydrogen is often made from fossil fuels'], 'Fuel cells give out only water and release no carbon dioxide where they are used. However, hydrogen is a flammable gas that is hard to store, there are few hydrogen filling stations, and much hydrogen is made using fossil fuels.'),
      mc('In a fuel cell, which substance is oxidised?', [
        ['Hydrogen', 'Correct: it loses electrons.'],
        ['Oxygen', 'Oxygen gains electrons, so it is reduced.'],
        ['Water', 'Water is the product.'],
        ['The electrolyte', 'The electrolyte is not used up.'],
      ], 0),
      multi('Select ALL the true statements about a hydrogen–oxygen fuel cell.', [
        ['It produces electricity directly from a chemical reaction', 'Correct.', true],
        ['It needs to be recharged from the mains', 'It is refuelled with hydrogen.', false],
        ['Water is the only chemical product', 'Correct.', true],
        ['It releases carbon dioxide while it runs', 'There is no carbon in the fuel.', false],
      ], 'A fuel cell turns the energy of the hydrogen–oxygen reaction straight into electricity.'),
    ],

    // ---------- 5 Chemical energetics ----------
    'c5-energetics': [
      E('Explain', 'Explain, in terms of bond breaking and bond making, why a reaction is exothermic.', ['Bond breaking takes in energy (endothermic)', 'bond making gives out energy (exothermic)', 'more energy is released making bonds than is taken in breaking bonds'], 'Breaking bonds takes in energy and making bonds gives energy out. In an exothermic reaction more energy is released when the new bonds form than is used to break the old ones.'),
      calc('H2 + Cl2 → 2HCl. Bond energies (kJ/mol): H–H 436, Cl–Cl 242, H–Cl 431. Calculate the energy change of the reaction in kJ/mol.', -184, { unit: 'kJ/mol', tol: 1, formula: 'ΔH = energy in (bonds broken) − energy out (bonds made)', steps: ['broken: 436 + 242 = 678', 'made: 2 × 431 = 862', '678 − 862 = −184 kJ/mol'] }),
    ],

    // ---------- 6 Chemical reactions ----------
    'c6-changes': [
      mc('A student carries out four activities. Which one is a chemical change?', [
        ['Burning magnesium ribbon', 'Correct: a new substance, magnesium oxide, forms.'],
        ['Melting a block of ice', 'A change of state only.'],
        ['Dissolving sugar in tea', 'The sugar can be recovered.'],
        ['Boiling water in a kettle', 'A change of state only.'],
      ], 0),
      multi('Select ALL the signs that a chemical change may have taken place.', [
        ['A gas is given off when two solutions are mixed', 'Correct.', true],
        ['A precipitate forms', 'Correct.', true],
        ['A colour change that cannot easily be reversed', 'Correct.', true],
        ['A solid changes into a liquid when warmed', 'That is melting, a physical change.', false],
      ], 'Chemical changes make new substances and are usually hard to reverse.'),
      E('State', 'State two differences between a physical change and a chemical change.', ['A chemical change makes a new substance; a physical change does not', 'a chemical change is usually difficult to reverse; a physical change is easily reversed', 'or: chemical changes usually involve a large energy change'], 'A chemical change forms new substances and is usually hard to reverse, often with a large energy change. A physical change, such as melting, makes no new substance and is easily reversed.'),
      mc('Iron rusts and ice melts. Which statement is correct?', [
        ['Rusting is chemical and melting is physical', 'Correct.'],
        ['Both changes are chemical', 'Melting makes no new substance.'],
        ['Both changes are physical', 'Rust is a new substance.'],
        ['Rusting is physical and melting is chemical', 'The other way round.'],
      ], 0),
      cloze('Complete the sentence.', 'In a ___ change no new substance is made, and the change is usually easy to ___.', ['physical', 'reverse'], ['chemical', 'measure']),
    ],
    'c6-equilibrium': [
      E('Explain', 'N2(g) + 3H2(g) ⇌ 2NH3(g). Explain the effect of increasing the pressure on the yield of ammonia.', ['There are fewer moles (molecules) of gas on the right (2 against 4)', 'the equilibrium shifts to the right (to reduce the pressure)', 'so the yield of ammonia increases'], 'The right-hand side has 2 moles of gas against 4 on the left. Increasing the pressure shifts the equilibrium towards fewer gas molecules, to the right, so the yield of ammonia increases.'),
      mc('The forward reaction of an equilibrium is exothermic. What happens to the yield of product when the temperature is raised?', [
        ['It decreases, because the equilibrium shifts in the endothermic direction', 'Correct.'],
        ['It increases, because the particles collide more often at a higher temperature', 'That affects the rate, not the yield.'],
        ['It stays the same, because temperature changes only the rate of reaction', 'Temperature also moves the equilibrium.'],
        ['It increases, because the equilibrium shifts in the exothermic direction', 'Heating favours the endothermic direction.'],
      ], 0),
    ],
    'c6-redox': [
      D('Define oxidation in terms of electrons.', ['Oxidation is the loss of electrons'], 'Oxidation is the loss of electrons (OIL RIG: oxidation is loss, reduction is gain).'),
      mc('Zn + Cu²⁺ → Zn²⁺ + Cu. Which substance is the oxidising agent?', [
        ['Cu²⁺, because it gains electrons and oxidises the zinc', 'Correct.'],
        ['Zn, because it loses electrons and is itself oxidised', 'Zinc is the reducing agent.'],
        ['Zn²⁺, because it is formed when zinc is oxidised', 'It is a product.'],
        ['Cu, because copper metal is produced in the reaction', 'It is a product.'],
      ], 0),
    ],

    // ---------- 7 Acids, bases and salts ----------
    'c7-oxides': [
      D('Define the term “basic oxide”.', ['An oxide of a metal', 'that reacts with an acid to form a salt and water'], 'A basic oxide is a metal oxide that reacts with acids to form a salt and water, for example calcium oxide.'),
      mc('Which oxide is amphoteric?', [
        ['Aluminium oxide', 'Correct: it reacts with both acids and alkalis.'],
        ['Sodium oxide', 'A basic oxide.'],
        ['Sulfur dioxide', 'An acidic oxide.'],
        ['Carbon monoxide', 'A neutral oxide.'],
      ], 0),
      multi('Select ALL the acidic oxides.', [
        ['Carbon dioxide', 'A non-metal oxide.', true],
        ['Sulfur dioxide', 'A non-metal oxide.', true],
        ['Calcium oxide', 'A metal oxide, so basic.', false],
        ['Copper(II) oxide', 'A metal oxide, so basic.', false],
      ], 'Most non-metal oxides are acidic; metal oxides are basic.'),
      mc('Which oxide is neutral?', [
        ['Carbon monoxide', 'Correct: it reacts with neither acids nor alkalis.'],
        ['Carbon dioxide', 'Acidic.'],
        ['Magnesium oxide', 'Basic.'],
        ['Zinc oxide', 'Amphoteric.'],
      ], 0),
      E('Describe', 'Describe how you could show that zinc oxide is amphoteric.', ['Add zinc oxide to a dilute acid: it reacts (dissolves) to form a salt and water', 'add zinc oxide to an alkali (sodium hydroxide): it also reacts (dissolves)', 'so it reacts with both acids and bases'], 'Add zinc oxide to dilute hydrochloric acid and separately to sodium hydroxide solution. It reacts and dissolves in both, showing it behaves as both a basic and an acidic oxide.'),
    ],
    'c7-salts': [
      E('Describe', 'Describe how to prepare pure, dry crystals of copper(II) sulfate from copper(II) oxide and dilute sulfuric acid.', ['Warm the acid and add copper(II) oxide until it is in excess (no more dissolves)', 'filter to remove the excess copper(II) oxide', 'heat the filtrate to evaporate some water (until crystals start to form / saturated)', 'leave to cool and crystallise', 'filter off the crystals and dry them between filter papers'], 'Add copper(II) oxide to warm dilute sulfuric acid until no more dissolves. Filter off the excess solid, heat the solution until it is saturated, then leave it to cool so crystals form. Filter them off and dry them on filter paper.'),
    ],

    // ---------- 8 The Periodic Table ----------
    'c8-table': [
      mc('An element has the electronic configuration 2,8,3. Where is it in the Periodic Table?', [
        ['Period 3, Group III', 'Correct: three shells, three outer electrons.'],
        ['Period 3, Group II', 'There are three outer electrons.'],
        ['Period 2, Group III', 'There are three occupied shells.'],
        ['Period 13, Group III', 'Thirteen is the proton number.'],
      ], 0),
      mc('What do elements in the same group have in common?', [
        ['The same number of outer-shell electrons', 'Correct.'],
        ['The same number of occupied electron shells', 'That is true of a period.'],
        ['The same number of protons in the nucleus', 'Every element has a different number.'],
        ['The same relative atomic mass in the table', 'Masses differ.'],
      ], 0),
      E('Describe', 'Describe how the character of the elements changes across Period 3 from sodium to argon.', ['Metals on the left (Na, Mg, Al)', 'change to non-metals on the right', 'silicon has properties in between (metalloid)', 'argon is an unreactive noble gas'], 'Across Period 3 the elements change from metals (sodium, magnesium, aluminium) through silicon, which is in between, to non-metals (phosphorus, sulfur, chlorine), ending with the unreactive noble gas argon.'),
      match('Match each group to its name.', [
        ['Group I', 'Alkali metals'],
        ['Group VII', 'Halogens'],
        ['Group VIII (0)', 'Noble gases'],
      ]),
    ],
    'c8-group1': [
      mc('Why does reactivity increase down Group I?', [
        ['The outer electron is further from the nucleus and is lost more easily', 'Correct.'],
        ['The atoms have more outer electrons to lose as you go down the group', 'Every Group I atom has one.'],
        ['The nucleus has more protons, so it holds the outer electron more tightly', 'Shielding and distance outweigh this.'],
        ['The atoms become smaller, so the outer electron escapes more quickly', 'The atoms get larger.'],
      ], 0),
      mc('What are the products when potassium reacts with water?', [
        ['Potassium hydroxide and hydrogen', 'Correct.'],
        ['Potassium oxide and hydrogen', 'The hydroxide forms with water.'],
        ['Potassium hydroxide and oxygen', 'Hydrogen gas is released.'],
        ['Potassium hydride and oxygen', 'No hydride or oxygen forms.'],
      ], 0),
      cloze('Complete the sentence.', 'Group I metals are stored under ___ to stop them reacting with ___ and water vapour in the air.', ['oil', 'oxygen'], ['water', 'nitrogen']),
    ],
    'c8-group7': [
      mc('Chlorine water is added to potassium bromide solution. What happens?', [
        ['The solution turns orange as bromine is displaced', 'Correct: chlorine is more reactive.'],
        ['No reaction, because bromine is more reactive than chlorine', 'Chlorine is more reactive.'],
        ['The solution turns purple as iodine is displaced', 'There is no iodide present.'],
        ['A white precipitate of potassium chloride forms', 'KCl is soluble.'],
      ], 0),
      E('Explain', 'Explain why chlorine displaces bromine from potassium bromide but iodine does not.', ['Chlorine is more reactive than bromine', 'so it takes the electron from (oxidises) the bromide ions', 'iodine is less reactive than bromine, so it cannot'], 'Reactivity decreases down Group VII. Chlorine is more reactive than bromine, so it gains electrons from bromide ions and displaces bromine. Iodine is less reactive than bromine, so no reaction happens.'),
      mc('What is the appearance of iodine at room temperature?', [
        ['A grey-black solid', 'Correct.'],
        ['A pale yellow-green gas', 'That is chlorine.'],
        ['A red-brown liquid', 'That is bromine.'],
        ['A colourless gas', 'No halogen is colourless.'],
      ], 0),
      multi('Select ALL the trends going down Group VII.', [
        ['Melting point increases', 'Correct.', true],
        ['Colour gets darker', 'Correct.', true],
        ['Reactivity increases', 'Reactivity decreases down the group.', false],
        ['Density increases', 'Correct.', true],
      ], 'Down Group VII the halogens become darker, denser, less reactive and have higher melting points.'),
    ],
    'c8-transition': [
      multi('Select ALL the typical properties of transition elements.', [
        ['They form coloured compounds', 'Correct.', true],
        ['They often act as catalysts', 'Correct.', true],
        ['They have high densities', 'Correct.', true],
        ['They react violently with cold water', 'That is Group I.', false],
        ['They can have ions with different charges', 'Correct, such as Fe²⁺ and Fe³⁺.', true],
      ], 'Transition elements are dense, high-melting metals with variable oxidation states, coloured compounds and catalytic activity.'),
      mc('Which transition metal is the catalyst in the Haber process?', [
        ['Iron', 'Correct.'],
        ['Copper', 'Not used in the Haber process.'],
        ['Nickel', 'Used for hydrogenating alkenes.'],
        ['Platinum', 'Used in catalytic converters.'],
      ], 0),
      mc('Which compound is most likely to be coloured?', [
        ['Copper(II) sulfate', 'Correct: a transition element compound.'],
        ['Sodium chloride', 'Group I compounds are white.'],
        ['Calcium carbonate', 'White.'],
        ['Magnesium oxide', 'White.'],
      ], 0),
      E('Compare', 'Compare the properties of iron with those of sodium.', ['Iron has a higher melting point', 'iron has a higher density', 'iron is much less reactive (with water)', 'iron forms coloured compounds / ions with variable charges; sodium does not'], 'Iron has a much higher melting point and density than sodium and reacts far more slowly, while sodium reacts vigorously with cold water. Iron forms coloured compounds and ions with different charges; sodium forms only white Na⁺ compounds.'),
      D('State what is meant by a “catalyst”.', ['A substance that increases the rate of a reaction', 'and is unchanged chemically at the end'], 'A catalyst is a substance that speeds up a chemical reaction and is chemically unchanged at the end of it.'),
    ],
    'c8-noble': [
      mc('Why are the noble gases unreactive?', [
        ['They have full outer shells of electrons', 'Correct.'],
        ['They have no electrons in their outer shells', 'Their outer shells are full.'],
        ['They are gases, and gases do not react', 'Many gases react.'],
        ['Their atoms have no neutrons in the nucleus', 'They have neutrons.'],
      ], 0),
      E('Explain', 'Explain why argon is used inside filament lamps.', ['Argon is unreactive (inert)', 'so the hot filament does not react with it (does not burn / oxidise)'], 'Argon is unreactive, so the very hot tungsten filament does not react with it, whereas in air it would react with oxygen and burn out.'),
      mc('Why is helium used in balloons instead of hydrogen?', [
        ['It is less dense than air and is not flammable', 'Correct.'],
        ['It is denser than air and is not flammable', 'It must be less dense than air.'],
        ['It is less dense than hydrogen and burns safely', 'Hydrogen is less dense, and helium does not burn.'],
        ['It is a liquid at room temperature and so lifts', 'It is a gas.'],
      ], 0),
      multi('Select ALL the noble gases.', [
        ['Neon', 'Group VIII.', true],
        ['Argon', 'Group VIII.', true],
        ['Nitrogen', 'Group V.', false],
        ['Helium', 'Group VIII.', true],
        ['Chlorine', 'Group VII.', false],
      ], 'Helium, neon, argon, krypton and xenon are noble gases.'),
      cloze('Complete the sentence.', 'Noble gases exist as single ___ because their outer shells are ___.', ['atoms', 'full'], ['molecules', 'empty']),
    ],

    // ---------- 9 Metals ----------
    'c9-props': [
      mc('Why is aluminium used to make aircraft bodies?', [
        ['It has a low density and resists corrosion', 'Correct.'],
        ['It has a high density and conducts heat well', 'High density would be a disadvantage.'],
        ['It is very reactive, so it forms a hard coat', 'The oxide layer protects it, but the key is low density.'],
        ['It is the cheapest metal that can be extracted', 'Its extraction is costly.'],
      ], 0),
      mc('Why are saucepans often made from aluminium or stainless steel?', [
        ['They conduct heat well and do not corrode easily', 'Correct.'],
        ['They are insulators, so the handle stays cool', 'Metals conduct heat.'],
        ['They melt at low temperatures, so heat is spread', 'A pan must not melt.'],
        ['They react with food to release extra flavour', 'A pan should be unreactive.'],
      ], 0),
      multi('Select ALL the general physical properties of metals.', [
        ['Good conductors of heat', 'Correct.', true],
        ['Malleable and ductile', 'Correct.', true],
        ['Brittle when hammered', 'That describes non-metals.', false],
        ['Usually high melting points', 'Correct.', true],
      ], 'Metals are shiny, malleable, ductile, good conductors and usually have high melting points.'),
      E('Suggest', 'Suggest two properties that make stainless steel suitable for cutlery.', ['Resistant to corrosion / does not rust', 'hard or strong', 'or: non-toxic / can be polished / easy to clean'], 'Stainless steel does not rust, so it stays clean and safe in contact with food and water, and it is hard and strong, so knives and forks keep their shape.'),
    ],
    'c9-alloys': [
      D('Define the term “alloy”.', ['A mixture of a metal with other elements (usually metals)'], 'An alloy is a mixture of a metal with one or more other elements, usually other metals or carbon.'),
      E('Explain', 'Explain why an alloy is usually harder than the pure metal.', ['The added atoms are a different size', 'which disrupts the regular layers', 'so the layers cannot slide over each other easily'], 'In a pure metal the ions are in regular layers that slide easily. In an alloy the atoms of the added element are a different size, which distorts the layers so they cannot slide as easily, making the alloy harder.'),
      mc('Brass is an alloy of copper and which metal?', [
        ['Zinc', 'Correct.'],
        ['Tin', 'Copper and tin make bronze.'],
        ['Iron', 'Iron alloys are steels.'],
        ['Chromium', 'Chromium is added to steel.'],
      ], 0),
      mc('Which elements are mixed with iron to make stainless steel?', [
        ['Chromium and nickel', 'Correct.'],
        ['Copper and zinc', 'That makes brass.'],
        ['Carbon and silicon', 'That makes ordinary carbon steel.'],
        ['Tin and aluminium', 'That makes solder.'],
      ], 0),
      multi('Select ALL the alloys.', [
        ['Brass', 'Copper and zinc.', true],
        ['Steel', 'Iron with carbon.', true],
        ['Copper', 'A pure metal.', false],
        ['Bronze', 'Copper and tin.', true],
      ], 'An alloy is a mixture; a pure metal is not.'),
    ],
    'c9-corrosion': [
      E('State', 'State the two substances that iron must be in contact with to rust.', ['Water', 'oxygen (air)'], 'Iron rusts only when both water and oxygen are present.'),
      mc('What is galvanising?', [
        ['Coating iron with a layer of zinc', 'Correct.'],
        ['Coating iron with a layer of paint', 'That is a barrier method, but not galvanising.'],
        ['Mixing iron with chromium and nickel', 'That makes stainless steel.'],
        ['Coating iron with a layer of tin', 'That is tin-plating.'],
      ], 0),
      E('Explain', 'Explain how blocks of magnesium attached to a steel ship’s hull stop the hull from rusting.', ['Magnesium is more reactive than iron', 'so it is oxidised (corrodes) instead of the iron', 'magnesium loses electrons in preference to iron (sacrificial protection)'], 'Magnesium is more reactive than iron, so it loses electrons and corrodes instead of the iron. This is sacrificial protection: the magnesium is used up and must be replaced.'),
      mc('Why does painting a bicycle frame stop it rusting?', [
        ['It keeps water and oxygen away from the iron', 'Correct: a barrier.'],
        ['It makes the iron more reactive than the paint', 'Paint is a barrier only.'],
        ['It changes the iron into a stainless alloy', 'No alloy is made.'],
        ['It gives electrons to the iron so it cannot rust', 'That describes sacrificial protection.'],
      ], 0),
    ],
    'c9-extraction': [
      mc('What is the main job of coke (carbon) in the blast furnace?', [
        ['To burn and make carbon monoxide, which reduces iron(III) oxide', 'Correct.'],
        ['To remove sandy impurities by forming a molten slag', 'That is the job of limestone.'],
        ['To dissolve the iron ore so that it melts at a lower temperature', 'That is cryolite in aluminium extraction.'],
        ['To oxidise the iron so that it can flow out of the furnace', 'Iron is reduced, not oxidised.'],
      ], 0),
      E('Describe', 'Describe how limestone removes impurities in the blast furnace. Include equations.', ['Limestone decomposes: CaCO3 → CaO + CO2', 'calcium oxide reacts with silicon dioxide (sand)', 'CaO + SiO2 → CaSiO3', 'forming slag, which floats on the molten iron and is removed'], 'Heat decomposes limestone: CaCO3 → CaO + CO2. The calcium oxide reacts with acidic sandy impurities: CaO + SiO2 → CaSiO3. This slag is molten, floats on the iron and is tapped off.'),
      mc('Why is cryolite added to aluminium oxide in the extraction of aluminium?', [
        ['To lower the melting point of the electrolyte and so save energy', 'Correct.'],
        ['To react with oxygen at the anode and stop the anode burning away', 'The carbon anodes still burn.'],
        ['To act as a catalyst so that aluminium forms faster at the cathode', 'It is a solvent, not a catalyst.'],
        ['To provide the aluminium ions that are then reduced at the cathode', 'The ions come from aluminium oxide.'],
      ], 0),
    ],

    // ---------- 10 Chemistry of the environment ----------
    'c10-water': [
      mc('Which test shows that a liquid contains water?', [
        ['Anhydrous copper(II) sulfate turns from white to blue', 'Correct.'],
        ['Universal indicator paper turns green in the liquid', 'That shows neutral pH only.'],
        ['Limewater turns milky when the liquid is added', 'That tests for carbon dioxide.'],
        ['Blue cobalt(II) chloride paper turns a darker blue', 'Cobalt chloride turns from blue to pink.'],
      ], 0),
      E('Describe', 'Describe two stages in treating river water to make it safe to drink, and give the purpose of each.', ['Filtration (through sand and gravel)', 'removes insoluble solids', 'chlorination (adding chlorine)', 'kills bacteria / microbes'], 'The water is filtered through sand and gravel to remove insoluble particles, then chlorine is added to kill harmful bacteria.'),
      mc('How can you show that a sample of water is pure?', [
        ['It boils at exactly 100 °C and freezes at exactly 0 °C', 'Correct.'],
        ['It turns anhydrous copper(II) sulfate from white to blue', 'That shows water is present, not that it is pure.'],
        ['It has a pH of 7 when tested with universal indicator', 'Salt solutions can also be pH 7.'],
        ['It leaves no smell or taste when a little is drunk', 'Never taste samples, and this is not a test.'],
      ], 0),
    ],
    'c10-fertilisers': [
      mc('Which three elements do NPK fertilisers provide?', [
        ['Nitrogen, phosphorus and potassium', 'Correct.'],
        ['Nitrogen, phosphorus and krypton', 'K is the symbol for potassium.'],
        ['Neon, phosphorus and potassium', 'N is nitrogen.'],
        ['Nitrogen, potassium and calcium', 'P is phosphorus.'],
      ], 0),
      calc('Calculate the percentage by mass of nitrogen in ammonium sulfate, (NH4)2SO4. (Mr = 132, Ar: N = 14)', 21.2, { unit: '%', tol: 0.3, formula: '% = (mass of N ÷ Mr) × 100', steps: ['mass of N = 2 × 14 = 28', '28 ÷ 132 × 100 = 21.2%'] }),
      E('Explain', 'Explain how fertilisers washed into rivers can kill fish.', ['Nitrates (fertiliser) cause algae / plants to grow quickly', 'the algae / plants die and bacteria decompose them', 'the bacteria use up oxygen in the water', 'fish die from lack of oxygen'], 'Fertiliser run-off makes algae grow rapidly. When the algae die, bacteria decompose them and use up the dissolved oxygen, so fish suffocate. This is eutrophication.'),
      mc('Ammonium chloride is warmed with sodium hydroxide. Which gas is given off?', [
        ['Ammonia', 'Correct: an ammonium salt with an alkali releases ammonia.'],
        ['Chlorine', 'The chloride stays in solution.'],
        ['Hydrogen', 'No metal is reacting.'],
        ['Nitrogen', 'Nitrogen is not released.'],
      ], 0),
      multi('Select ALL the reasons farmers use fertilisers.', [
        ['To replace elements removed from the soil by crops', 'Correct.', true],
        ['To increase crop yield', 'Correct.', true],
        ['To kill insect pests', 'That is the job of pesticides.', false],
        ['To provide nitrogen for making proteins', 'Correct.', true],
      ], 'Fertilisers replace the nitrogen, phosphorus and potassium that plants need for healthy growth.'),
    ],
    'c10-air': [
      E('Explain', 'Explain how carbon monoxide is formed in car engines and how a catalytic converter removes it.', ['Incomplete combustion of the fuel (not enough oxygen)', 'forms carbon monoxide', 'in the catalytic converter carbon monoxide reacts with oxygen (or nitrogen oxides)', 'forming carbon dioxide: 2CO + O2 → 2CO2 (or 2CO + 2NO → 2CO2 + N2)'], 'Carbon monoxide forms from incomplete combustion of fuel when there is not enough oxygen. In a catalytic converter it is oxidised to carbon dioxide, for example 2CO + 2NO → 2CO2 + N2, using a platinum or rhodium catalyst.'),
    ],

    // ---------- 11 Organic chemistry ----------
    'c11-intro': [
      D('Define the term “homologous series”.', ['A family of organic compounds with the same functional group (same general formula)', 'similar chemical properties', 'each member differs from the next by CH2 (trend in physical properties)'], 'A homologous series is a family of organic compounds with the same functional group and general formula, similar chemical properties and a trend in physical properties; each member differs from the next by CH2.'),
      mc('Which functional group do all alcohols contain?', [
        ['–OH', 'Correct: the hydroxyl group.'],
        ['C=C', 'That is the alkene group.'],
        ['–COOH', 'That is the carboxylic acid group.'],
        ['–COO–', 'That is the ester link.'],
      ], 0),
      mc('What is the general formula of the alkenes?', [
        ['CnH2n', 'Correct.'],
        ['CnH2n+2', 'That is the alkanes.'],
        ['CnH2n+1OH', 'That is the alcohols.'],
        ['CnH2n−2', 'Not an IGCSE series.'],
      ], 0),
    ],
    'c11-naming': [
      mc('What is the name of CH3CH2CH2OH?', [
        ['Propanol', 'Correct: three carbons and –OH.'],
        ['Propane', 'An alkane has no –OH.'],
        ['Ethanol', 'Ethanol has two carbons.'],
        ['Propanoic acid', 'That has –COOH.'],
      ], 0),
      mc('What is the name of CH3COOH?', [
        ['Ethanoic acid', 'Correct: two carbons, –COOH.'],
        ['Methanoic acid', 'Methanoic acid has one carbon.'],
        ['Ethanol', 'Ethanol has –OH, not –COOH.'],
        ['Ethyl ethanoate', 'That is an ester.'],
      ], 0),
      match('Match each formula to its name.', [
        ['C2H6', 'Ethane'],
        ['C2H4', 'Ethene'],
        ['C2H5OH', 'Ethanol'],
        ['CH4', 'Methane'],
      ]),
      D('Define the term “structural isomers”.', ['Compounds with the same molecular formula', 'but different structural formulae'], 'Structural isomers are compounds with the same molecular formula but different structural formulae, for example butane and methylpropane.'),
      mc('Which compound is an isomer of butane, C4H10?', [
        ['Methylpropane', 'Correct: also C4H10, but branched.'],
        ['But-1-ene', 'Butene is C4H8.'],
        ['Cyclobutane', 'Propane is C3H8.'],
        ['2-methylbutane', 'Pentane is C5H12.'],
      ], 0),
    ],
    'c11-fuels': [
      E('Explain', 'Explain how crude oil is separated into fractions by fractional distillation.', ['Crude oil is heated until it vaporises', 'the vapour rises up the column, which is hotter at the bottom and cooler at the top', 'fractions condense at different heights according to their boiling points', 'small molecules with low boiling points condense near the top (large molecules near the bottom)'], 'Crude oil is vaporised and fed into a column that is hot at the bottom and cool at the top. As the vapour rises, each fraction condenses at the level where the temperature falls below its boiling point; smaller molecules with lower boiling points rise higher.'),
      mc('Which fraction is used as jet fuel for aircraft?', [
        ['Kerosene', 'Correct.'],
        ['Bitumen', 'Used for roads.'],
        ['Refinery gas', 'Used for heating and cooking.'],
        ['Fuel oil', 'Used in ships and power stations.'],
      ], 0),
      mc('How do the properties change for fractions collected lower down the column?', [
        ['Higher boiling point and more viscous', 'Correct: larger molecules.'],
        ['Lower boiling point and more viscous', 'Boiling point increases lower down.'],
        ['Higher boiling point and less viscous', 'Larger molecules are more viscous.'],
        ['Lower boiling point and more flammable', 'They are less flammable.'],
      ], 0),
    ],
    'c11-alkanes': [
      E('Explain', 'Explain why alkanes are generally unreactive.', ['Alkanes are saturated', 'they contain only single (C–C and C–H) covalent bonds', 'which are strong / there is no double bond to react'], 'Alkanes are saturated hydrocarbons: they contain only strong single C–C and C–H bonds and no double bond, so they react only by combustion and by substitution with halogens in UV light.'),
      mc('What condition is needed for methane to react with chlorine?', [
        ['Ultraviolet light', 'Correct: substitution needs UV.'],
        ['A nickel catalyst', 'Used for adding hydrogen to alkenes.'],
        ['Concentrated acid', 'Not needed.'],
        ['High pressure only', 'UV light is required.'],
      ], 0),
      mc('Which equation shows the complete combustion of methane?', [
        ['CH4 + 2O2 → CO2 + 2H2O', 'Correct.'],
        ['CH4 + O2 → C + 2H2O', 'That is incomplete combustion making soot.'],
        ['2CH4 + 3O2 → 2CO + 4H2O', 'Incomplete combustion making CO.'],
        ['CH4 + O2 → CO2 + 2H2', 'Hydrogen is not a product.'],
      ], 0),
      mc('What type of reaction occurs between ethane and chlorine in UV light?', [
        ['Substitution', 'Correct: a hydrogen atom is replaced by chlorine.'],
        ['Addition', 'Alkanes have no double bond to add across.'],
        ['Neutralisation', 'No acid and base react.'],
        ['Polymerisation', 'No polymer forms.'],
      ], 0),
      multi('Select ALL the true statements about alkanes.', [
        ['They are saturated hydrocarbons', 'Correct.', true],
        ['They decolourise bromine water quickly', 'That is alkenes.', false],
        ['They burn to release energy', 'Correct.', true],
        ['They have the general formula CnH2n+2', 'Correct.', true],
      ], 'Alkanes are saturated, burn well and react with halogens only in UV light.'),
    ],
    'c11-alkenes': [
      E('Describe', 'Describe a test to distinguish between ethane and ethene. Give the result for each.', ['Add (shake with) bromine water', 'ethene: turns from orange to colourless', 'ethane: stays orange (no change)'], 'Shake each gas with bromine water. Ethene decolourises it, from orange to colourless; ethane leaves it orange.'),
      mc('Decane, C10H22, is cracked to make octane, C8H18, and one other product. What is it?', [
        ['Ethene, C2H4', 'Correct: C10H22 → C8H18 + C2H4.'],
        ['Ethane, C2H6', 'The hydrogen atoms would not balance.'],
        ['Hydrogen, H2', 'The carbon atoms would not balance.'],
        ['Propene, C3H6', 'The carbon atoms would not balance.'],
      ], 0),
      mc('What forms when ethene reacts with steam (with a catalyst)?', [
        ['Ethanol', 'Correct: addition of H2O.'],
        ['Ethane', 'That needs hydrogen.'],
        ['Ethanoic acid', 'That needs oxidation.'],
        ['Poly(ethene)', 'That is polymerisation.'],
      ], 0),
    ],
    'c11-alcohols': [
      E('Compare', 'Compare making ethanol by fermentation with making it from ethene and steam. Give two points.', ['Fermentation uses a renewable raw material (sugar from crops); the ethene route uses non-renewable crude oil', 'fermentation is slow / a batch process; the ethene route is fast / continuous', 'fermentation gives impure (dilute) ethanol that must be distilled; the ethene route gives pure ethanol', 'fermentation uses low temperature (about 30 °C); hydration needs about 300 °C and high pressure'], 'Fermentation uses renewable sugar and mild conditions (about 30 °C) but is slow and gives dilute ethanol that must be distilled. Hydration of ethene is fast, continuous and gives pure ethanol, but uses non-renewable crude oil and needs high temperature and pressure.'),
      mc('Which conditions are used for fermentation?', [
        ['Yeast, about 30 °C, no air', 'Correct.'],
        ['Yeast, about 300 °C, with air', 'High temperature kills yeast.'],
        ['Phosphoric acid catalyst, 300 °C', 'That is the hydration of ethene.'],
        ['Yeast, about 30 °C, plenty of air', 'Air lets bacteria turn ethanol into ethanoic acid.'],
      ], 0),
      mc('What are the products of the complete combustion of ethanol?', [
        ['Carbon dioxide and water', 'Correct.'],
        ['Carbon monoxide and water', 'That is incomplete combustion.'],
        ['Ethanoic acid and water', 'That is oxidation, not combustion.'],
        ['Carbon dioxide and hydrogen', 'Hydrogen is not released.'],
      ], 0),
    ],
    'c11-acids': [
      mc('Ethanoic acid is added to sodium carbonate. What is observed?', [
        ['Fizzing, as carbon dioxide is given off', 'Correct.'],
        ['A white precipitate of sodium ethanoate', 'Sodium ethanoate is soluble.'],
        ['No change, because ethanoic acid is weak', 'Weak acids still react with carbonates.'],
        ['Fizzing, as hydrogen is given off', 'Carbonates give carbon dioxide.'],
      ], 0),
      E('Describe', 'Describe how ethanoic acid reacts with ethanol. Name the product and state the conditions.', ['Heat with a (concentrated sulfuric) acid catalyst', 'an ester forms', 'ethyl ethanoate (and water)'], 'Ethanoic acid and ethanol are warmed with a concentrated sulfuric acid catalyst. They react to form the ester ethyl ethanoate and water.'),
      mc('Why is ethanoic acid described as a weak acid?', [
        ['It is only partly ionised in water', 'Correct.'],
        ['It is always used in dilute solution', 'That describes concentration, not strength.'],
        ['It has only one hydrogen in its formula', 'It has four, and that is not the reason.'],
        ['It does not react with metals at all', 'It reacts slowly with reactive metals.'],
      ], 0),
    ],
    'c11-polymers': [
      E('Describe', 'Describe two differences between addition polymerisation and condensation polymerisation.', ['Addition: monomers contain C=C double bonds; condensation: monomers have two functional groups', 'addition: the polymer is the only product; condensation: a small molecule (such as water) is also formed'], 'In addition polymerisation, monomers with a C=C double bond join and the polymer is the only product. In condensation polymerisation, monomers with two functional groups join and a small molecule such as water is given off each time.'),
      mc('What is the monomer of poly(ethene)?', [
        ['Ethene', 'Correct.'],
        ['Ethane', 'Ethane has no double bond.'],
        ['Ethanol', 'Not a monomer for this polymer.'],
        ['Propene', 'That makes poly(propene).'],
      ], 0),
    ],
  },
};
