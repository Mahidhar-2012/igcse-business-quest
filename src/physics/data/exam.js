// Physics: exam-style additions so that every lesson has at least six questions and at least one written,
// mark-schemed question in the style of the theory papers (State / Describe / Explain, one mark per point).
// All questions are original. Wrong options are common misconceptions, written to a similar length as the right one.
import { mc, calc } from './helpers.js';
import { multi, match, short } from '../../data/builders.js';

const D = (q, points, model) => short(q, { kind: 'Definition', command: 'Define', points, model });
const E = (command, q, points, model) => short(q, { kind: 'Exam question', command, points, model });

export const exam = {
  add: {
    // ---------- 1 Motion, forces and energy ----------
    'p1-measure': [
      E('Describe', 'Describe how to measure the period of a pendulum accurately using a stopwatch.', ['Time a large number of oscillations (e.g. 20)', 'divide the total time by the number of oscillations', 'repeat and take an average', 'start timing at the centre of the swing / use a fiducial marker'], 'Time 20 complete oscillations, then divide the total time by 20. Repeat and average the results. Timing many swings reduces the effect of reaction time.'),
      multi('Select ALL the vector quantities.', [
        ['Velocity', 'Correct: it has a direction.', true],
        ['Force', 'Correct.', true],
        ['Acceleration', 'Correct.', true],
        ['Mass', 'Mass is a scalar.', false],
        ['Speed', 'Speed is a scalar.', false],
      ], 'A vector has both size and direction; a scalar has size only.'),
      calc('Two forces of 3.0 N and 4.0 N act at right angles on an object. Calculate the size of the resultant force.', 5, { unit: 'N', formula: 'R² = F₁² + F₂²', steps: ['3² + 4² = 25', '√25 = 5.0 N'] }),
    ],
    'p1-mass': [
      D('Define “weight”.', ['The gravitational force on an object that has mass'], 'Weight is the gravitational force on an object that has mass.'),
      calc('An astronaut has a mass of 80 kg. The gravitational field strength on the Moon is 1.6 N/kg. Calculate the astronaut’s weight on the Moon.', 128, { unit: 'N', formula: 'W = m × g', steps: ['80 × 1.6 = 128 N'] }),
      mc('An astronaut travels from the Earth to the Moon. What happens to her mass and her weight?', [
        ['Mass stays the same, weight decreases', 'Correct: g is smaller on the Moon.'],
        ['Mass decreases, weight stays the same', 'Mass does not depend on location.'],
        ['Both mass and weight decrease', 'Mass does not change.'],
        ['Both mass and weight stay the same', 'Weight depends on g.'],
      ], 0),
    ],
    'p1-density': [
      E('Describe', 'Describe how to find the density of an irregularly shaped stone.', ['Measure the mass on a balance', 'put water in a measuring cylinder and record the volume', 'lower the stone in and record the new volume; the rise is the stone’s volume (displacement)', 'density = mass ÷ volume'], 'Find the mass on a balance. Partly fill a measuring cylinder with water, note the volume, then lower the stone in and note the new volume. The difference is the stone’s volume, and density = mass ÷ volume.'),
      calc('A block of metal has a mass of 540 g and a volume of 200 cm³. Calculate its density.', 2.7, { unit: 'g/cm³', formula: 'ρ = m ÷ V', steps: ['540 ÷ 200 = 2.7 g/cm³'] }),
      mc('An object has a density of 0.8 g/cm³. What happens when it is put in water (density 1.0 g/cm³)?', [
        ['It floats, because it is less dense than water', 'Correct.'],
        ['It sinks, because it is less dense than water', 'Less dense objects float.'],
        ['It floats, because it is more dense than water', '0.8 is less than 1.0.'],
        ['It sinks, because it is more dense than water', '0.8 is less than 1.0.'],
      ], 0),
    ],
    'p1-moments': [
      E('State', 'State the two conditions for an object to be in equilibrium.', ['There is no resultant force', 'there is no resultant moment (clockwise moments = anticlockwise moments)'], 'An object is in equilibrium when there is no resultant force on it and no resultant moment: the sum of clockwise moments equals the sum of anticlockwise moments about any point.'),
    ],
    'p1-momentum': [
      D('Define “impulse”.', ['Force × time for which the force acts', 'equal to the change in momentum'], 'Impulse is the force multiplied by the time for which it acts (FΔt), and it is equal to the change in momentum.'),
      calc('A 1200 kg car travels at 15 m/s. Calculate its momentum.', 18000, { unit: 'kg m/s', formula: 'p = m × v', steps: ['1200 × 15 = 18 000 kg m/s'] }),
      E('Explain', 'Explain how a car’s crumple zone reduces injuries in a collision.', ['The crumple zone increases the time taken for the car to stop', 'the change in momentum is the same', 'so the force (rate of change of momentum) is smaller', 'smaller force on the passengers means fewer injuries'], 'The crumple zone makes the collision last longer. The change in momentum is the same, so the rate of change of momentum, which is the force, is smaller. A smaller force on the passengers causes fewer injuries.'),
    ],
    'p1-resources': [
      E('Discuss', 'Discuss the advantages and disadvantages of using wind turbines to generate electricity.', ['Advantage: renewable / will not run out', 'advantage: no carbon dioxide emitted when generating (no fuel cost)', 'disadvantage: unreliable as wind does not always blow', 'disadvantage: noisy / spoil the landscape / many needed for the output of one power station'], 'Wind is renewable, has no fuel cost and produces no carbon dioxide while generating. But the wind does not always blow, so output is unreliable, and many turbines are needed, which can be noisy and spoil the landscape.'),
    ],
    'p1-pressure': [
      D('Define “pressure”.', ['Force per unit area'], 'Pressure is the force per unit area.'),
      calc('A box with a weight of 600 N rests on an area of 0.30 m². Calculate the pressure it exerts on the floor.', 2000, { unit: 'Pa', formula: 'p = F ÷ A', steps: ['600 ÷ 0.30 = 2000 Pa'] }),
      E('Explain', 'Explain why a dam is built much thicker at the bottom than at the top.', ['Pressure in a liquid increases with depth', 'p = ρgh', 'so the force on the bottom of the dam is greatest', 'a thicker wall is needed to withstand it'], 'Pressure in a liquid increases with depth (p = ρgh), so the water pushes hardest on the bottom of the dam. The wall must be thickest there to withstand the greater force.'),
    ],

    // ---------- 2 Thermal physics ----------
    'p2-particles': [
      E('Explain', 'Explain, using the particle model, why a gas exerts a pressure on the walls of its container.', ['Gas particles move randomly at high speed', 'they collide with the walls', 'each collision causes a change in momentum / exerts a force', 'force per unit area is the pressure'], 'Gas particles move randomly and collide with the container walls. Each collision changes their momentum, so the particles exert a force on the walls. The force per unit area is the pressure.'),
    ],
    'p2-thermal': [
      E('Explain', 'Explain why the temperature of a substance stays constant while it is melting.', ['Energy is still being supplied', 'it is used to break the bonds / overcome forces between particles', 'not to increase the kinetic energy of the particles', 'so the temperature does not rise (latent heat)'], 'While a solid melts, the energy supplied is used to overcome the forces between particles rather than to increase their kinetic energy. Since the average kinetic energy does not rise, the temperature stays constant.'),
    ],
    'p2-transfer': [
      E('Explain', 'Explain how a convection current forms when water in a pan is heated from below.', ['Water at the bottom is heated and expands', 'it becomes less dense and rises', 'cooler, denser water sinks to replace it', 'and is heated in turn, setting up a circulating current'], 'Water at the bottom is heated, expands and becomes less dense, so it rises. Cooler, denser water sinks to take its place and is then heated, so a convection current circulates.'),
    ],

    // ---------- 3 Waves ----------
    'p3-light': [
      D('Define “refractive index”.', ['The ratio of the speed of light in a vacuum (air)', 'to the speed of light in the material (n = sin i ÷ sin r)'], 'Refractive index is the ratio of the speed of light in a vacuum to the speed of light in the material; it equals sin i ÷ sin r.'),
    ],
    'p3-em': [
      E('State', 'State three properties that all electromagnetic waves share.', ['They are transverse waves', 'they travel at the same speed in a vacuum (3.0 × 10⁸ m/s)', 'they can travel through a vacuum', 'they transfer energy'], 'All electromagnetic waves are transverse, travel at 3.0 × 10⁸ m/s in a vacuum, can travel through a vacuum and transfer energy.'),
    ],
    'p3-sound': [
      E('Describe', 'Describe how a sound wave travels through air.', ['A vibrating source makes the air particles vibrate', 'the vibrations are parallel to the direction of travel (longitudinal)', 'producing compressions and rarefactions', 'energy is passed from particle to particle'], 'A vibrating source pushes on the air, making the particles vibrate back and forth parallel to the direction of travel. This creates compressions and rarefactions, and energy is passed on from particle to particle.'),
    ],

    // ---------- 4 Electricity and magnetism ----------
    'p4-magnetism': [
      E('Describe', 'Describe how to make a permanent magnet using a solenoid.', ['Place a steel bar inside a solenoid', 'pass a large direct current (d.c.) through the solenoid', 'switch it off and remove the bar', 'the steel keeps its magnetism'], 'Put a steel bar inside a solenoid and pass a large direct current through the coil. When the current is switched off and the bar removed, the steel stays magnetised.'),
      mc('Which material is best for the core of an electromagnet?', [
        ['Soft iron, because it is easily magnetised and demagnetised', 'Correct.'],
        ['Steel, because it keeps its magnetism after the current stops', 'That suits a permanent magnet.'],
        ['Copper, because it conducts the current to the coil well', 'Copper is not magnetic.'],
        ['Aluminium, because it is light and does not corrode', 'Aluminium is not magnetic.'],
      ], 0),
    ],
    'p4-elecq': [
      D('Define “electromotive force” (e.m.f.).', ['The electrical work done by a source', 'in moving a unit charge around a complete circuit'], 'Electromotive force is the electrical work done by a source in moving a unit charge around a complete circuit.'),
    ],
    'p4-safety': [
      E('Explain', 'Explain how a fuse protects a circuit.', ['If the current becomes too large (fault)', 'the fuse wire heats up and melts', 'breaking the circuit / disconnecting the live wire', 'preventing overheating of cables / fire'], 'If a fault makes the current too large, the thin fuse wire heats up and melts. This breaks the circuit and stops the current, preventing the cables from overheating and causing a fire.'),
    ],
    'p4-em': [
      E('Explain', 'Explain why a transformer works only with alternating current.', ['An alternating current in the primary coil produces a changing magnetic field in the core', 'the changing field links the secondary coil', 'inducing an e.m.f. in the secondary coil', 'a direct current gives a constant field, so no e.m.f. is induced'], 'An alternating current in the primary coil produces a constantly changing magnetic field in the iron core. This changing field passes through the secondary coil and induces an e.m.f. A direct current gives a steady field, so nothing is induced.'),
    ],

    // ---------- 5 Nuclear physics ----------
    'p5-atom': [
      E('Describe', 'Describe the results of the alpha-particle scattering experiment and what they showed about the atom.', ['Most alpha particles passed straight through, so the atom is mostly empty space', 'a few were deflected, so the nucleus is positively charged', 'very few bounced back, so the nucleus is very small and dense', 'most of the mass is concentrated in the nucleus'], 'Most alpha particles went straight through the gold foil, showing the atom is mostly empty space. A few were deflected and very few bounced back, showing the mass and positive charge are concentrated in a tiny nucleus.'),
    ],

    // ---------- 6 Space physics ----------
    'p6-earth': [
      E('Explain', 'Explain why the Earth has seasons.', ['The Earth’s axis is tilted', 'as the Earth orbits the Sun', 'one hemisphere is tilted towards the Sun for part of the year (summer: longer days, more direct sunlight)', 'and away from it for another part (winter)'], 'The Earth’s axis is tilted. As it orbits the Sun, each hemisphere spends part of the year tilted towards the Sun (summer, with longer days and more direct sunlight) and part tilted away (winter).'),
    ],
  },
};
