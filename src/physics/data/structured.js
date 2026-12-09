// Original Cambridge-style structured questions for IGCSE Physics 0625, Unit 1 (Motion, forces and energy).
// Written for this app in the style of Paper 4 (Extended theory); not taken from any Cambridge paper.
// g = 9.8 N/kg throughout, as on Cambridge papers.
import { sq, part, B1, C1, A1 } from '../../exam/structured.js';

const ANY_CORRECT_ANSWER = 'A correct final answer with the correct unit scores all the marks for a calculation, even with no working.';

export const unit1Structured = [
  sq('p1s-pendulum', 'p1-measure', 'Timing a pendulum and adding vectors',
    'A student uses a stopwatch to time a pendulum. She times 20 complete oscillations and records a time of 28.6 s.',
    [
      part('(a)', 'Calculate the period of the pendulum.', 1, [A1('1.43 s', { accept: ['1.4 s'] })], { unit: 's' }),
      part('(b)', 'Explain why the student timed 20 oscillations instead of one.', 2, [
        B1('the time for one oscillation is too short to measure accurately', { accept: ['reaction time is large compared with one period'] }),
        B1('timing many oscillations reduces the (percentage) error caused by reaction time when starting and stopping the stopwatch', { reject: ['to be more accurate (with no reason)'] }),
      ]),
      part('(c)', 'Determine the size and direction of the resultant of two forces acting on a box: 6.0 N towards the east and 8.0 N towards the north. Use a calculation or a scale drawing.', 3, [
        C1('Pythagoras: √(6.0² + 8.0²), or an accurate scale drawing'),
        A1('10 N'),
        B1('direction 37° east of north', { accept: ['53° north of east', 'any angle within ±2° of these, correctly described'] }),
      ]),
    ],
  ),

  sq('p1s-cyclist', 'p1-motion', 'A cyclist’s journey',
    'A cyclist starts from rest and accelerates uniformly for 6.0 s until her speed is 9.0 m/s. She then travels at this constant speed for 10 s. Finally she decelerates uniformly and stops after a further 3.0 s.',
    [
      part('(a)', 'Calculate her acceleration during the first 6.0 s.', 2, [
        C1('a = (v − u) ÷ t or 9.0 ÷ 6.0'),
        A1('1.5 m/s²'),
      ], { unit: 'm/s²' }),
      part('(b)', 'Calculate the total distance she travels.', 3, [
        C1('distance = area under the speed–time graph, or one section correct: 27 m, 90 m or 13.5 m'),
        C1('adds the three sections: 27 + 90 + 13.5'),
        A1('130.5 m', { accept: ['130 m', '131 m'] }),
      ], { unit: 'm' }),
      part('(c)', 'Calculate her average speed for the whole journey.', 2, [
        C1('average speed = total distance ÷ total time, with total time 19 s'),
        A1('6.9 m/s', { accept: ['6.87 m/s'] }),
      ], { unit: 'm/s', ecf: '(b)' }),
      part('(d)', 'State how a speed–time graph of the journey would show that her deceleration is greater than her acceleration.', 1, [
        B1('the (downward) gradient of the last section is steeper than the gradient of the first section', { reject: ['the line goes down'] }),
      ]),
    ],
    { note: ANY_CORRECT_ANSWER },
  ),

  sq('p1s-astronaut', 'p1-mass', 'An astronaut on the Moon',
    'An astronaut has a mass of 70 kg. The gravitational field strength on the Earth is 9.8 N/kg and on the Moon it is 1.6 N/kg.',
    [
      part('(a)', 'State the difference between mass and weight.', 2, [
        B1('mass is a measure of the quantity of matter in an object', { accept: ['mass is the resistance of an object to a change in its motion'] }),
        B1('weight is the gravitational force on an object (measured in newtons)', { reject: ['weight is how heavy something is'] }),
      ]),
      part('(b)', 'Calculate the weight of the astronaut on the Earth and on the Moon.', 3, [
        C1('W = m g'),
        A1('on the Earth: 686 N', { accept: ['690 N'] }),
        A1('on the Moon: 112 N', { accept: ['110 N'] }),
      ], { unit: 'N' }),
      part('(c)', 'State the mass of the astronaut on the Moon.', 1, [
        B1('70 kg (mass does not change)'),
      ]),
    ],
    { note: ANY_CORRECT_ANSWER },
  ),

  sq('p1s-stone', 'p1-density', 'The density of a stone',
    'A student wants to find the density of a small, irregularly shaped stone. She has a balance and a measuring cylinder containing water. The mass of the stone is 31.5 g. The water level in the measuring cylinder rises from 40.0 cm³ to 52.5 cm³ when the stone is added.',
    [
      part('(a)', 'Describe how the student uses the measuring cylinder to find the volume of the stone.', 2, [
        B1('reads the volume of the water before adding the stone'),
        B1('lowers the stone in so it is fully submerged, reads the new volume and subtracts the first reading'),
        B1('reads the bottom of the meniscus at eye level', { note: 'a third acceptable point; the 2 marks can come from any two lines' }),
      ]),
      part('(b)', 'Calculate the density of the stone.', 3, [
        C1('volume = 52.5 − 40.0 = 12.5 cm³'),
        C1('ρ = m ÷ V'),
        A1('2.52 g/cm³', { accept: ['2.5 g/cm³', '2520 kg/m³'] }),
      ], { unit: 'g/cm³' }),
      part('(c)', 'State whether the stone floats or sinks in water, and give a reason. The density of water is 1.0 g/cm³.', 1, [
        B1('sinks, because its density is greater than the density of water', { note: 'both the answer and the reason are needed for the mark' }),
      ]),
    ],
    { note: ANY_CORRECT_ANSWER },
  ),

  sq('p1s-trolley', 'p1-forces', 'Forces on a trolley and a skydiver',
    'A trolley of mass 2.5 kg is pulled along a horizontal floor by a horizontal force of 12 N. A frictional force of 4.5 N acts on the trolley.',
    [
      part('(a)', 'Calculate the resultant force on the trolley.', 1, [A1('7.5 N (in the direction of the pull)')], { unit: 'N' }),
      part('(b)', 'Calculate the acceleration of the trolley.', 2, [
        C1('F = m a or a = F ÷ m'),
        A1('3.0 m/s²'),
      ], { unit: 'm/s²', ecf: '(a)' }),
      part('(c)', 'State the pulling force needed for the trolley to move at a constant speed, and explain your answer.', 2, [
        B1('4.5 N'),
        B1('the resultant force is zero (the forces are balanced), so there is no acceleration'),
      ]),
      part('(d)', 'Describe and explain the motion of a skydiver from the moment she jumps from a plane until she reaches terminal velocity.', 4, [
        B1('at first the only (main) force is her weight, so she accelerates (at about 9.8 m/s²)'),
        B1('as her speed increases, air resistance (drag) increases'),
        B1('the resultant force decreases, so her acceleration decreases'),
        B1('when air resistance equals her weight the resultant force is zero and she falls at constant (terminal) velocity'),
      ]),
    ],
  ),

  sq('p1s-beam', 'p1-moments', 'Balancing a see-saw',
    'A uniform see-saw is pivoted at its centre. A child of weight 400 N sits 1.5 m to the left of the pivot.',
    [
      part('(a)', 'State the principle of moments.', 2, [
        B1('for an object in equilibrium'),
        B1('the sum of the clockwise moments about a point equals the sum of the anticlockwise moments about the same point'),
      ]),
      part('(b)', 'Calculate how far from the pivot a child of weight 600 N must sit to balance the see-saw, and state on which side.', 3, [
        C1('moment = force × perpendicular distance from the pivot'),
        C1('400 × 1.5 = 600 × d'),
        A1('1.0 m to the right of the pivot', { note: 'the side is needed for this mark' }),
      ], { unit: 'm' }),
      part('(c)', 'State the other condition, apart from the principle of moments, for the see-saw to be in equilibrium.', 1, [
        B1('there is no resultant force (the forces are balanced)'),
      ]),
    ],
    { note: ANY_CORRECT_ANSWER },
  ),

  sq('p1s-collision', 'p1-momentum', 'A collision between two trolleys',
    'Trolley A, of mass 0.80 kg, moves at 3.0 m/s towards trolley B, of mass 0.40 kg, which is at rest. The trolleys collide and stick together.',
    [
      part('(a)', 'Calculate the momentum of trolley A before the collision.', 2, [
        C1('p = m v'),
        A1('2.4 kg m/s', { accept: ['2.4 N s'] }),
      ], { unit: 'kg m/s' }),
      part('(b)', 'Calculate the speed of the trolleys just after the collision.', 3, [
        C1('momentum is conserved: total momentum after = 2.4 kg m/s'),
        C1('2.4 = (0.80 + 0.40) × v'),
        A1('2.0 m/s'),
      ], { unit: 'm/s', ecf: '(a)' }),
      part('(c)', 'Calculate the impulse on trolley B during the collision.', 2, [
        C1('impulse = change in momentum = 0.40 × 2.0'),
        A1('0.80 N s', { accept: ['0.80 kg m/s'] }),
      ], { unit: 'N s', ecf: '(b)' }),
      part('(d)', 'Explain how the crumple zone of a car reduces the force on the passengers in a crash.', 3, [
        B1('the crumple zone increases the time taken for the car (and passengers) to stop'),
        B1('the change in momentum is the same'),
        B1('force = change in momentum ÷ time (rate of change of momentum), so the force is smaller'),
      ]),
    ],
    { note: ANY_CORRECT_ANSWER },
  ),

  sq('p1s-ball', 'p1-energy', 'A falling ball',
    'A ball of mass 0.20 kg is lifted 1.8 m above the ground and then dropped. Air resistance can be ignored.',
    [
      part('(a)', 'Calculate the gravitational potential energy gained by the ball when it is lifted.', 2, [
        C1('ΔEp = m g Δh'),
        A1('3.5 J', { accept: ['3.53 J'] }),
      ], { unit: 'J' }),
      part('(b)', 'Calculate the speed of the ball just before it hits the ground.', 3, [
        C1('kinetic energy gained = potential energy lost'),
        C1('½ × 0.20 × v² = 3.5 (or 3.53)'),
        A1('5.9 m/s', { accept: ['5.94 m/s', '6.0 m/s'] }),
      ], { unit: 'm/s', ecf: '(a)' }),
      part('(c)', 'Explain why, after bouncing, the ball rises to a height of only 1.2 m and not 1.8 m.', 2, [
        B1('during the bounce some energy is transferred to the thermal (internal) store of the ball and ground, or as sound'),
        B1('so less energy is transferred back to the kinetic and then gravitational potential store', { accept: ['energy is conserved but some is dissipated'] }),
      ]),
    ],
    { note: ANY_CORRECT_ANSWER },
  ),

  sq('p1s-motor', 'p1-resources', 'Efficiency of an electric motor',
    'An electric motor lifts a load of weight 50 N through a height of 3.0 m in 4.0 s. The electrical power input to the motor is 60 W.',
    [
      part('(a)', 'Calculate the useful work done on the load.', 2, [
        C1('W = F d'),
        A1('150 J'),
      ], { unit: 'J' }),
      part('(b)', 'Calculate the useful power output of the motor.', 2, [
        C1('P = W ÷ t'),
        A1('37.5 W', { accept: ['38 W'] }),
      ], { unit: 'W', ecf: '(a)' }),
      part('(c)', 'Calculate the efficiency of the motor.', 2, [
        C1('efficiency = useful power output ÷ total power input (× 100%)'),
        A1('63%', { accept: ['62.5%', '0.63', '0.625'] }),
      ], { ecf: '(b)' }),
      part('(d)', 'State one advantage and one disadvantage of generating electricity using wind turbines.', 2, [
        B1('advantage: renewable, or no fuel cost, or no carbon dioxide released while generating'),
        B1('disadvantage: output depends on the wind (unreliable), or noise, or visual impact, or needs a large area'),
      ]),
    ],
    { note: ANY_CORRECT_ANSWER },
  ),

  sq('p1s-diver', 'p1-pressure', 'Pressure on a diver and on a floor',
    'A diver swims 12 m below the surface of the sea. The density of sea water is 1030 kg/m³ and atmospheric pressure is 1.0 × 10⁵ Pa.',
    [
      part('(a)', 'Calculate the pressure caused by the water at a depth of 12 m.', 2, [
        C1('Δp = ρ g Δh'),
        A1('1.2 × 10⁵ Pa', { accept: ['121 000 Pa', '1.21 × 10⁵ Pa'] }),
      ], { unit: 'Pa' }),
      part('(b)', 'Calculate the total pressure on the diver.', 1, [
        A1('2.2 × 10⁵ Pa (water pressure + atmospheric pressure)'),
      ], { unit: 'Pa', ecf: '(a)' }),
      part('(c)', 'Calculate the pressure exerted on a floor by a box of weight 900 N whose base has an area of 0.50 m².', 2, [
        C1('p = F ÷ A'),
        A1('1800 Pa', { accept: ['1800 N/m²'] }),
      ], { unit: 'Pa' }),
      part('(d)', 'Explain why a sharp knife cuts more easily than a blunt knife.', 2, [
        B1('the sharp edge has a smaller area in contact'),
        B1('for the same force, the pressure is greater'),
      ]),
    ],
    { note: ANY_CORRECT_ANSWER },
  ),
];
