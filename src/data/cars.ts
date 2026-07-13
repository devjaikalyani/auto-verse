export type Material =
  | "Cast Iron" | "Aluminum Alloy" | "Carbon Fiber" | "Steel"
  | "Tempered Glass" | "Rubber" | "Magnesium" | "Titanium" | "ABS Plastic";

export type Part = {
  id: string;
  name: string;
  meshNames?: string[];
  material?: Material;
  description?: string;
  manufacturing?: string;
  howItWorks?: string;
  keyStats?: { label: string; value: string }[];
  funFact?: string;
  children?: Part[];
};

export type Car = {
  id: string;
  name: string;
  brand: string;
  year: number;
  type: "Sedan" | "SUV" | "Coupe" | "Hatchback" | "Truck" | "Hypercar" | "EV";
  country: string;
  engine: string;
  popular?: boolean;
  thumbnail: string;
  modelUrl: string;
  sketchfabId?: string;
  specs: {
    zeroToHundredKmh: number;
    horsepower: number;
    torqueNm: number;
    weightKg: number;
    lengthMm: number;
    widthMm: number;
    heightMm: number;
    fuel: "Petrol" | "Diesel" | "Electric" | "Hybrid";
    drivetrain: "FWD" | "RWD" | "AWD";
  };
  performance: {
    speed: number;        // 0-100
    acceleration: number; // 0-100
    handling: number;     // 0-100
    power: number;        // 0-100
  };
  parts: Part[];
};

// ─── GLB model URLs, every car gets a UNIQUE URL so selections look distinct ──
// These are placeholder models (not real cars); Phase 2 swaps them via Sketchfab.
// glTF-Sample-Assets moved paths; use the older glTF-Sample-Models repo.
const BASE_KHRONOS = "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0";
const BASE_THREEJS  = "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/models/gltf";

const GLB = {
  // ── Car-like models (most recognisable) ────────────────────────────────────
  ferrari:      `${BASE_THREEJS}/ferrari.glb`,           //  1.6 MB - red sports car
  toyCar:       `${BASE_KHRONOS}/ToyCar/glTF-Binary/ToyCar.glb`,               //  5.8 MB - toy car w/ wheels
  milkTruck:    `${BASE_KHRONOS}/CesiumMilkTruck/glTF-Binary/CesiumMilkTruck.glb`, // 0.4 MB
  buggy:        `${BASE_KHRONOS}/Buggy/glTF-Binary/Buggy.glb`,                 //  7.7 MB - off-road buggy
  // ── Mechanical / engineering models ───────────────────────────────────────
  engine2cyl:   `${BASE_KHRONOS}/2CylinderEngine/glTF-Binary/2CylinderEngine.glb`, // 1.8 MB
  gearbox:      `${BASE_KHRONOS}/GearboxAssy/glTF-Binary/GearboxAssy.glb`,    //  4.8 MB
  saw:          `${BASE_KHRONOS}/ReciprocatingSaw/glTF-Binary/ReciprocatingSaw.glb`, // 3.5 MB
  // ── Character / object models (fills out the 12-car roster) ───────────────
  helmet:       `${BASE_KHRONOS}/DamagedHelmet/glTF-Binary/DamagedHelmet.glb`, //  3.8 MB
  robot:        `${BASE_THREEJS}/RobotExpressive/RobotExpressive.glb`,         //  0.5 MB
  tokyo:        `${BASE_THREEJS}/LittlestTokyo.glb`,                           //  4.0 MB
  soldier:      `${BASE_THREEJS}/Soldier.glb`,                                 //  2.1 MB
  duck:         `${BASE_KHRONOS}/Duck/glTF-Binary/Duck.glb`,                   //  0.1 MB
};

// ─── Part tree helpers ────────────────────────────────────────────────────────

const pistonChildren: Part[] = [
  {
    id: "piston-ring", name: "Piston Ring", material: "Cast Iron",
    description: "Gas-sealing ring that prevents combustion gases from leaking into the crankcase.",
    howItWorks: "The piston ring presses outward against the cylinder wall by spring tension, forming a seal. Three rings stack on each piston: two compression rings and one oil-control ring. During combustion, cylinder pressure actually increases the ring's sealing force, the higher the pressure, the tighter the seal.",
  },
  {
    id: "piston-pin", name: "Piston Pin", material: "Steel",
    description: "Hollow hardened-steel pin connecting the piston to the connecting rod.",
    howItWorks: "The piston pin (also called a gudgeon pin or wrist pin) pivots inside both the piston boss and the connecting rod's small end. It floats freely in both, distributing the enormous combustion force across a wide bearing surface. The pin is hollow to reduce weight while maintaining bending stiffness.",
  },
  {
    id: "piston-crown", name: "Piston Crown", material: "Aluminum Alloy",
    description: "Top face of the piston that directly contacts combustion gases at temperatures exceeding 300°C.",
    howItWorks: "The crown shape is precision-engineered to shape the combustion chamber and create controlled turbulence in the air-fuel mixture. A bowl or dome shape promotes swirl, which helps mix fuel and air more thoroughly, improving combustion efficiency. Oil jets inside the engine spray the underside of the crown continuously to draw away heat.",
  },
];

function makeICEEngine(id: string, config: {
  name: string; desc: string; howItWorks: string;
  displacement: string; output: string; redline: string;
  funFact: string;
}): Part {
  return {
    id,
    name: config.name,
    description: config.desc,
    howItWorks: config.howItWorks,
    keyStats: [
      { label: "Displacement", value: config.displacement },
      { label: "Output", value: config.output },
      { label: "Redline", value: config.redline },
    ],
    funFact: config.funFact,
    children: [
      {
        id: `${id}-block`, name: "Engine Block", material: "Aluminum Alloy",
        description: "The structural core housing all cylinders and the crankshaft.",
        howItWorks: "The engine block is a precision-bored casting that forms the foundation of the powertrain. Cylinders are machined to micron-level tolerances, a deviation of more than 10 microns (0.01 mm) causes oil consumption and power loss. Water passages cast into the block carry coolant around each cylinder to maintain operating temperature.",
        children: [
          { id: `${id}-pistons`, name: "Pistons", material: "Aluminum Alloy",
            description: "Forged aluminum pistons converting combustion pressure into crankshaft rotation.",
            howItWorks: "Each piston fires once every two crankshaft revolutions. At 7,000 RPM, a piston changes direction 233 times per second, enduring forces of up to 8,000 N. Modern pistons use DLC (Diamond-Like Carbon) coating on the skirt to reduce friction by 30-40%.",
            children: pistonChildren },
          { id: `${id}-crank`, name: "Crankshaft", material: "Steel",
            description: "Converts reciprocating piston motion into continuous rotation.",
            howItWorks: "The crankshaft's offset journals (crank pins) transform the linear push of each piston into a rotating torque. Careful counterweight placement balances the assembly so vibration is minimized at all RPMs. High-performance engines use billet steel cranks forged from a single piece of steel for maximum strength." },
          { id: `${id}-cam`, name: "Camshaft", material: "Steel",
            description: "Controls intake and exhaust valve timing for optimal breathing.",
            howItWorks: "The camshaft rotates at half crankshaft speed, its lobes pushing open each valve at precisely the right moment in the combustion cycle. Variable Valve Timing (VVT) systems rotate the camshaft slightly relative to the crankshaft, advancing or retarding valve events to optimize power at different RPMs." },
        ],
      },
      {
        id: `${id}-induction`, name: "Induction System", material: "Aluminum Alloy",
        description: "Manages airflow into the engine, throttle body, intake manifold, and intercooler.",
        howItWorks: "Air enters through the throttle body (controlled by a butterfly valve), through the intake manifold (which distributes air to each cylinder), and finally past the intake valves. Turbocharged engines add an intercooler that cools the compressed, hot air from the turbo, increasing its density and allowing more fuel to be burned.",
      },
    ],
  };
}

function makeEVPowertrain(id: string, config: {
  name: string; desc: string; howItWorks: string;
  totalOutput: string; torque: string; evRange?: string; funFact: string;
}): Part {
  return {
    id,
    name: config.name,
    description: config.desc,
    howItWorks: config.howItWorks,
    keyStats: [
      { label: "Total Output", value: config.totalOutput },
      { label: "Torque", value: config.torque },
      ...(config.evRange ? [{ label: "Range", value: config.evRange }] : []),
    ],
    funFact: config.funFact,
    children: [
      {
        id: `${id}-motor`, name: "Electric Motor(s)", material: "Aluminum Alloy",
        description: "Permanent-magnet synchronous motors converting electrical energy to torque instantaneously.",
        howItWorks: "An electric motor works by passing electrical current through coils (the stator) to create a rotating magnetic field. This field drags the rotor (attached to the drive shaft) along with it. Unlike combustion engines, peak torque is available from 0 RPM, there is no need to 'rev up'. Modern EV motors can exceed 95% efficiency vs. ~35% for a combustion engine.",
        children: [
          { id: `${id}-rotor`, name: "Rotor", material: "Steel",
            description: "The spinning core of the motor, embedded with rare-earth permanent magnets.",
            howItWorks: "The rotor contains neodymium-iron-boron magnets arranged in a pattern to maximize interaction with the stator's rotating magnetic field. At high speeds, centrifugal force can exceed 10,000 G on the magnet inserts, requiring carbon-fiber banding to prevent them from flying outward." },
          { id: `${id}-stator`, name: "Stator", material: "Aluminum Alloy",
            description: "The stationary winding assembly that creates the rotating magnetic field.",
            howItWorks: "The stator is built from stacked silicon-steel laminations to reduce eddy-current losses. Copper windings are threaded through the laminations in a precise pattern. Modern hairpin winding processes (used by Tesla and others) can pack 70% more copper into the same volume compared to traditional round-wire winding, dramatically increasing power density." },
          { id: `${id}-inverter-sub`, name: "Motor Inverter", material: "ABS Plastic",
            description: "Converts DC battery power to 3-phase AC for the motor, controlling speed and torque.",
            howItWorks: "The inverter uses IGBT or SiC MOSFET transistors switching at 10-20 kHz to synthesize a three-phase AC waveform from the battery's DC. By changing the frequency and amplitude of this waveform, the inverter controls motor speed and torque with millisecond precision, faster than any mechanical throttle." },
        ],
      },
      {
        id: `${id}-battery`, name: "Battery Pack", material: "Aluminum Alloy",
        description: "High-voltage lithium-ion pack delivering sustained power with integrated thermal management.",
        howItWorks: "EV battery packs contain thousands of individual lithium-ion cells grouped into modules. Each cell stores energy through lithium ions migrating between anode (usually graphite) and cathode (lithium metal oxide) through a liquid electrolyte. The Battery Management System (BMS) monitors each cell's voltage, temperature, and state of charge hundreds of times per second to prevent overcharging, deep discharge, and thermal runaway.",
      },
      {
        id: `${id}-inverter`, name: "Power Electronics", material: "ABS Plastic",
        description: "On-board charger, DC-DC converter, and thermal management ECU.",
        howItWorks: "The power electronics module integrates the AC/DC charger (for Level 2 charging), a DC-DC converter stepping down 400V battery voltage to 12V for accessories, and the thermal management controller. Liquid cooling loops for both the battery and motors all interface through this central module.",
      },
    ],
  };
}

const defaultBody: Part = {
  id: "body", name: "Body Shell", material: "Steel",
  description: "Stamped steel unibody construction with crumple zones and aerodynamic optimization.",
  howItWorks: "Modern unibody construction integrates the frame and body into a single structure, stiffer and lighter than body-on-frame designs. Crumple zones are engineered to absorb crash energy progressively, decelerating occupants at survivable rates. High-strength steel (HSS) is used in the passenger cell to resist intrusion.",
  manufacturing: "Laser-cut blanks are stamped in multi-stage progressive dies, then spot-welded and adhesive-bonded in robotic cells. The complete body shell passes through electrocoat primer, multiple paint layers, and a clear coat baked at 180°C.",
};

const carbonBody: Part = {
  ...defaultBody,
  material: "Carbon Fiber",
  description: "Full carbon fiber monocoque or partial carbon body with aerodynamically optimized surfaces.",
  howItWorks: "Carbon fiber composite is formed by layering pre-impregnated sheets in an autoclave. Each layer's fiber orientation is specified by engineers to maximize stiffness in load paths while minimizing weight. The result is a structure 5× stronger than steel at one-fifth the weight. Active aerodynamic elements (wings, flaps) are often carbon fiber for weight savings.",
};

const standardWheels: Part = {
  id: "wheels", name: "Wheels & Brakes", material: "Aluminum Alloy",
  description: "Forged aluminum wheels with performance tires and ventilated brake rotors.",
  howItWorks: "Forged wheels are stronger than cast equivalents because the metal grain structure is aligned during the forging process. Ventilated disc brakes use a two-layer rotor with cooling vanes between, allowing air to flow through and carry away heat at sustained high deceleration.",
  keyStats: [
    { label: "Brake Type", value: "Ventilated Disc" },
    { label: "Tire Type", value: "Performance Compound" },
  ],
};

const ceramicWheels: Part = {
  ...standardWheels,
  material: "Magnesium",
  description: "Forged magnesium wheels with carbon-ceramic brake discs for maximum heat resistance.",
  howItWorks: "Magnesium wheels are 20% lighter than aluminum, reducing unsprung mass so the suspension tracks road surfaces more precisely. Carbon-ceramic discs withstand temperatures above 1,000°C without fade, compared to 600°C for iron discs. They also last up to 5× longer (150,000 km) despite costing €10,000-20,000 per set.",
};

const standardInterior: Part = {
  id: "interior", name: "Interior Cabin", material: "ABS Plastic",
  description: "Driver-focused cockpit with digital instrumentation and modern driver assistance systems.",
  howItWorks: "Modern interiors integrate up to 100 electronic control units (ECUs) networked via CAN bus and Ethernet. The instrument cluster communicates with body sensors, ADAS cameras, and the powertrain ECU in real time. Structural door beams, side curtain airbags, and knee airbags work as a system to manage crash energy and protect occupants.",
};

const premiumInterior: Part = {
  ...standardInterior,
  material: "Carbon Fiber",
  description: "Hand-stitched leather and carbon fiber cockpit with curved OLED display and head-up display.",
  howItWorks: "The cockpit is designed around the 'eyes on road, hands on wheel' philosophy. The curved instrument cluster reconfigures layouts by drive mode. The Head-Up Display projects speed, navigation, and ADAS warnings onto the windshield at the driver's natural eye line, minimizing the time eyes leave the road.",
};

// ─── Ferrari SF90 Stradale ────────────────────────────────────────────────────

const ferrariParts: Part[] = [
  {
    id: "engine",
    name: "Engine / Powertrain",
    description: "Twin-turbocharged 4.0L V8 + three electric motors producing 986 HP combined.",
    manufacturing: "Hand-assembled at Maranello using precision CNC-machined aluminum blocks and titanium connecting rods.",
    howItWorks: "The powertrain combines a hot-inside-V twin-turbo V8 with three electric motors (two on the front axle, one between V8 and 8DCT). An electric compressor eliminates turbo lag at low RPM. Peak system output is 1,000 PS.",
    keyStats: [
      { label: "Total Output", value: "1,000 PS (986 HP)" },
      { label: "V8 Output", value: "780 HP @ 7,500 RPM" },
      { label: "Electric Output", value: "220 HP combined" },
      { label: "Redline", value: "8,000 RPM" },
      { label: "EV Range", value: "25 km" },
    ],
    funFact: "The SF90's V8 achieves 195 HP/liter, more than most racing engines.",
    children: [
      {
        id: "engine-block", name: "Engine Block", material: "Aluminum Alloy",
        description: "Closed-deck 90° V8 block with plasma-sprayed cylinder liners.",
        howItWorks: "The closed-deck design reinforces the cylinder bore tops against turbo boost pressure. Plasma-sprayed liners replace heavy iron sleeves, molten metal atoms bond to the cylinder wall, creating a surface harder than cast iron at a fraction of the weight.",
        keyStats: [{ label: "Displacement", value: "3,990 cc" }, { label: "Bore × Stroke", value: "88 × 82 mm" }],
        children: [
          { id: "pistons", name: "Pistons", material: "Aluminum Alloy",
            description: "Forged aluminum pistons with DLC anti-friction coating.",
            howItWorks: "Each piston moves 25 m/s at redline. DLC coating reduces friction by 40%, translating more energy to the wheels. Internal oil-spray jets cool the crown continuously.",
            funFact: "Each piston travels approximately 25 metres per second at redline, faster than a bullet train.",
            children: pistonChildren },
          { id: "crankshaft", name: "Crankshaft", material: "Steel",
            description: "Flat-plane crankshaft enabling higher RPM and Ferrari's signature wail.",
            howItWorks: "A flat-plane crank fires cylinders every 180° instead of the cross-plane's 90°, reducing rotating mass for faster rev response. The trade-off is more vibration, acceptable in a dedicated performance car.",
            funFact: "Flat-plane V8s produce Ferrari's screaming high-pitch wail; cross-plane V8s produce the classic American muscle-car burble." },
        ],
      },
      {
        id: "turbo-system", name: "Twin Turbochargers", material: "Titanium",
        description: "Twin-scroll turbos with electric wastegate actuators for zero-lag response.",
        howItWorks: "Exhaust energy spins turbine wheels up to 200,000 RPM. The twin-scroll design routes alternating exhaust pulses through separate channels, preventing interference and improving spool speed by 20%. Electric wastegates react 10× faster than pneumatic ones.",
        keyStats: [{ label: "Boost", value: "2.35 bar" }, { label: "Turbine Speed", value: "200,000 RPM" }],
        funFact: "The turbo compressor tip speed exceeds the speed of sound inside the intake tract.",
      },
    ],
  },
  {
    ...carbonBody,
    keyStats: [
      { label: "Downforce", value: "390 kg @ 250 km/h" },
      { label: "Drag Coefficient", value: "0.36 Cd" },
      { label: "Body Weight", value: "~230 kg" },
    ],
    funFact: "The SF90's active rear wing adjusts 100 times per second between low-drag and high-downforce modes.",
  },
  { ...ceramicWheels,
    keyStats: [
      { label: "Front Disc", value: "398 × 38 mm" },
      { label: "Brake Temp Limit", value: "1,100°C" },
      { label: "Stopping 100-0", value: "29.5 m" },
    ],
    funFact: "Carbon-ceramic discs last up to 150,000 km vs 30,000 km for steel, but cost €15,000 per set.",
  },
  {
    ...premiumInterior,
    keyStats: [
      { label: "Display", value: "16-inch curved OLED" },
      { label: "HUD", value: "Full-color projection" },
      { label: "Steering Wheel", value: "F1-inspired manettino" },
    ],
    funFact: "Ferrari's 'manettino' mode dial was first used in Formula 1 before migrating to road cars.",
  },
];

// ─── Porsche 911 GT3 RS (2023) ────────────────────────────────────────────────

const porscheParts: Part[] = [
  makeICEEngine("por-engine", {
    name: "4.0L Naturally-Aspirated Flat-6",
    desc: "High-revving 518 HP naturally-aspirated flat-six derived directly from GT racing.",
    howItWorks: "The 911 GT3's engine is air-cooled in spirit but water-cooled in practice. Its horizontally-opposed layout keeps the center of gravity low. Without a turbo, power comes purely from displacement and extremely high compression (13.3:1), the engine breathes naturally to a 9,000 RPM redline.",
    displacement: "3,996 cc",
    output: "518 HP @ 8,500 RPM",
    redline: "9,000 RPM",
    funFact: "The 911 GT3 RS laps the Nürburgring in 6:49, faster than the Bugatti Veyron.",
  }),
  {
    ...carbonBody,
    description: "Aluminum-intensive body with carbon fiber hood, fenders, and massive swan-neck rear wing.",
    keyStats: [{ label: "Downforce", value: "409 kg @ 285 km/h" }, { label: "Top Speed", value: "296 km/h" }],
  },
  ceramicWheels,
  premiumInterior,
];

// ─── Lamborghini Revuelto (2024) ─────────────────────────────────────────────

const lamboParts: Part[] = [
  {
    id: "engine", name: "V12 Hybrid Powertrain",
    description: "Naturally-aspirated 6.5L V12 + three electric motors = 1,001 HP total system.",
    howItWorks: "The V12 breathes through individual throttle bodies (one per cylinder) for instant response. Three electric motors (one per front wheel for torque vectoring, one on the rear axle) are powered by a supercapacitor, not a conventional battery, enabling instantaneous charge/discharge for the quickest possible boost.",
    keyStats: [
      { label: "Total Output", value: "1,001 HP" },
      { label: "V12 Output", value: "814 HP @ 9,250 RPM" },
      { label: "Electric Output", value: "150 kW combined" },
      { label: "Redline", value: "9,500 RPM" },
    ],
    funFact: "The Revuelto's V12 revs to 9,500 RPM, higher than many Formula 1 engines from the 1980s.",
    children: [
      {
        id: "v12-block", name: "V12 Engine Block", material: "Aluminum Alloy",
        description: "60° naturally-aspirated V12 with individual throttle bodies and a screaming 9,500 RPM redline.",
        howItWorks: "A 60° V12 is inherently perfectly balanced, all forces cancel without counterweights. Individual throttle bodies (ITBs) give each cylinder its own air column, improving throttle response dramatically versus a shared plenum. The engine is mounted longitudinally mid-rear for optimal weight distribution.",
        children: [
          { id: "pistons", name: "Pistons", material: "Aluminum Alloy",
            description: "Forged ultra-light pistons designed for sustained 9,500 RPM operation.",
            children: pistonChildren },
          { id: "itb", name: "Individual Throttle Bodies", material: "Aluminum Alloy",
            description: "One throttle butterfly per cylinder for direct, lag-free throttle response.",
            howItWorks: "ITBs connect directly to each intake port, eliminating the shared plenum 'delay' of conventional systems. When you blip the throttle, all 12 butterflies open simultaneously, and air rushes straight to each combustion chamber." },
          { id: "v12-crank", name: "Crankshaft", material: "Steel",
            description: "Forged billet steel crankshaft balanced for 9,500 RPM continuous operation." },
        ],
      },
      {
        id: "supercap", name: "Supercapacitor + Electric Motors", material: "Aluminum Alloy",
        description: "Carbon-based supercapacitor powering three electric motors for instantaneous torque response.",
        howItWorks: "Unlike lithium-ion batteries (which store energy chemically), supercapacitors store energy in an electrostatic field between two carbon electrodes. They charge and discharge in milliseconds, a thousand times faster than batteries, making them ideal for a performance hybrid where every millisecond of throttle response matters.",
      },
    ],
  },
  { ...carbonBody, keyStats: [{ label: "Downforce", value: "585 kg @ 350 km/h" }] },
  ceramicWheels,
  premiumInterior,
];

// ─── BMW M3 Competition (2024) ────────────────────────────────────────────────

const bmwParts: Part[] = [
  makeICEEngine("bmw-engine", {
    name: "3.0L S58 Twin-Turbo I6",
    desc: "BMW M's S58 inline-six, 530 HP from 3 liters with twin-scroll turbochargers.",
    howItWorks: "The S58 uses two twin-scroll turbochargers working in parallel, each fed by three cylinders. A forged crankshaft, forged connecting rods, and oil-spray-cooled pistons allow 8,000 RPM operation under sustained track conditions. The intake manifold uses electronically controlled resonance flaps to tune airflow for different RPM ranges.",
    displacement: "2,993 cc",
    output: "530 HP @ 6,250 RPM",
    redline: "8,000 RPM",
    funFact: "The S58 produces more power per liter (177 HP/L) than BMW's Le Mans-winning V12 from the 1990s.",
  }),
  { ...defaultBody, description: "Steel-aluminum composite body with widened front track and M-specific aerodynamics." },
  standardWheels,
  premiumInterior,
];

// ─── Tesla Model S Plaid (2024) ───────────────────────────────────────────────

const teslaParts: Part[] = [
  makeEVPowertrain("tesla-pt", {
    name: "Tri-Motor Electric Powertrain",
    desc: "Three permanent-magnet motors delivering 1,020 HP with 0-100 km/h in 2.1 seconds.",
    howItWorks: "The Plaid uses one front motor and two rear motors (one per rear wheel via independent gearboxes). All three drive simultaneously under full acceleration. Tesla's proprietary carbon-sleeved rotor technology allows the motors to spin to 20,000 RPM, nearly double conventional EV motors, extracting more power from a smaller package.",
    totalOutput: "1,020 HP",
    torque: "1,420 Nm",
    evRange: "628 km (WLTP)",
    funFact: "The Plaid's carbon-fiber-wrapped rotor spins at 20,000 RPM, the fastest of any production EV motor.",
  }),
  { ...defaultBody, material: "Aluminum Alloy", description: "All-aluminum spaceframe with low 0.208 Cd drag coefficient." },
  standardWheels,
  { ...standardInterior, description: "17-inch portrait touchscreen controlling all vehicle functions, with gaming-capable GPU." },
];

// ─── Toyota GR Supra (2024) ──────────────────────────────────────────────────

const supraParts: Part[] = [
  makeICEEngine("supra-engine", {
    name: "3.0L BMW B58 Inline-6 Turbo",
    desc: "382 HP BMW-sourced turbocharged inline-six, co-developed with BMW for the GR Supra.",
    howItWorks: "The B58 is an open-deck aluminum block paired with BMW's Valvetronic variable valve lift system, which replaces a traditional throttle plate with continuous variable lift control on the intake valves. This enables faster throttle response and better fuel efficiency at part-throttle.",
    displacement: "2,998 cc",
    output: "382 HP @ 5,800 RPM",
    redline: "7,000 RPM",
    funFact: "The GR Supra's engine was co-engineered by Toyota and BMW, the same unit powers the BMW Z4 M40i.",
  }),
  { ...defaultBody, description: "Steel unibody coupe with front mid-engine layout for near 50:50 weight distribution." },
  standardWheels,
  standardInterior,
];

// ─── Ford F-150 Lightning (2024) ─────────────────────────────────────────────

const lightningParts: Part[] = [
  makeEVPowertrain("lightning-pt", {
    name: "Dual-Motor Electric Powertrain",
    desc: "580 HP dual-motor electric drivetrain with 240 kWh battery (Extended Range).",
    howItWorks: "Two motors, one per axle, deliver torque to all four wheels independently. The front motor provides regenerative braking and traction control. The Pro Power Onboard feature routes 9.6 kW of AC power through outlets in the bed and cabin, enough to power a job site or a home during an outage via the bidirectional charger.",
    totalOutput: "580 HP",
    torque: "1,050 Nm",
    evRange: "515 km (Extended Range)",
    funFact: "The Lightning's bidirectional charger can power an average American home for up to 3 days during a blackout.",
  }),
  { ...defaultBody, material: "Aluminum Alloy", description: "Military-grade aluminum alloy body on high-strength steel frame, saving 140 kg over steel." },
  standardWheels,
  { ...standardInterior, description: "15.5-inch center touchscreen with SYNC 4A, plus a front trunk (frunk) with 400L of storage." },
];

// ─── Honda Civic Type R (2023) ────────────────────────────────────────────────

const civicParts: Part[] = [
  makeICEEngine("civic-engine", {
    name: "2.0L K20C1 Turbocharged 4-Cyl",
    desc: "329 HP front-wheel-drive turbocharged four-cylinder, the most powerful Civic engine ever.",
    howItWorks: "The K20C1 uses Honda's i-VTEC system, combining variable valve timing AND variable lift on both intake and exhaust camshafts. A single large Garrett turbocharger eliminates the need for a second intercooler pass. The engine rev-matches automatically during downshifts, normally a supercar feature.",
    displacement: "1,995 cc",
    output: "329 HP @ 6,500 RPM",
    redline: "7,000 RPM",
    funFact: "The Type R's LSD differentiates left and right torque distribution 100 times per second, making it lap faster than many RWD sports cars.",
  }),
  { ...defaultBody, description: "Steel unibody with carbon fiber rear spoiler and triple exhausts, each with different functions." },
  standardWheels,
  standardInterior,
];

// ─── Range Rover Sport (2024) ─────────────────────────────────────────────────

const rangeroverParts: Part[] = [
  makeICEEngine("rrover-engine", {
    name: "3.0L I6 MHEV Turbocharged",
    desc: "395 HP mild-hybrid inline-six with an integrated 48V belt-starter-generator.",
    howItWorks: "The mild-hybrid system uses a 48V belt-integrated starter-generator (BISG) strapped to the engine. During deceleration, the BISG acts as a generator, recovering kinetic energy into a 48V lithium-ion battery. Under acceleration, it adds up to 16 HP to the engine seamlessly, reducing fuel consumption by up to 16% without a full hybrid drivetrain's complexity.",
    displacement: "2,996 cc",
    output: "395 HP @ 5,500 RPM",
    redline: "6,500 RPM",
    funFact: "Range Rover developed its own terrain scanning system, the car reads the road ahead and pre-adjusts the suspension 500 times per second.",
  }),
  { ...defaultBody, description: "Aluminum monocoque body, Range Rover replaced its traditional steel body-on-frame to save 480 kg." },
  standardWheels,
  premiumInterior,
];

// ─── Hyundai Ioniq 5 N (2024) ─────────────────────────────────────────────────

const ioniqParts: Part[] = [
  makeEVPowertrain("ioniq-pt", {
    name: "Dual-Motor AWD Powertrain",
    desc: "641 HP dual-motor with N Grin Boost for 10-second overboost and simulated gear shifts.",
    howItWorks: "The Ioniq 5 N uses Hyundai's E-GMP 800V platform, charging at 350 kW allows 10-80% charge in 18 minutes. The 'N e-shift' feature simulates an 8-speed gearbox by pulsing motor torque, mimicking the sensation of changing gears. The motor control unit samples inputs 10,000 times per second for adjustments faster than any mechanical system.",
    totalOutput: "641 HP",
    torque: "740 Nm",
    evRange: "450 km (WLTP)",
    funFact: "The Ioniq 5 N can sprint from 0-100 km/h 17 times consecutively on a track without power reduction, outperforming many ICE sports cars in repeated runs.",
  }),
  { ...defaultBody, material: "Steel", description: "High-strength steel body with N-specific underbody bracing and lowered ride height." },
  standardWheels,
  standardInterior,
];

// ─── Volvo EX90 (2024) ────────────────────────────────────────────────────────

const volvoParts: Part[] = [
  makeEVPowertrain("volvo-pt", {
    name: "Twin-Motor AWD Powertrain",
    desc: "408 HP Volvo-Polestar dual-motor system on a 111 kWh battery platform.",
    howItWorks: "Volvo's EAWD (Electric All-Wheel Drive) system uses independently controlled front and rear motors for torque vectoring between axles. Software monitors wheel slip 100 times per second, transferring torque from any slipping wheel to one with better grip. The EX90's battery pack sits in the floor, giving it a center of gravity lower than any previous Volvo.",
    totalOutput: "408 HP",
    torque: "770 Nm",
    evRange: "580 km (WLTP)",
    funFact: "The EX90 has a LIDAR sensor on its roof, one of the first production cars with hardware ready for autonomous driving Level 3.",
  }),
  { ...defaultBody, material: "Aluminum Alloy", description: "Volvo's SPA2 platform uses ultra-high-strength steel (up to 2 GPa) in the passenger cell, twice the strength of regular high-strength steel." },
  standardWheels,
  standardInterior,
];

// ─── Mazda MX-5 Miata (2024) ──────────────────────────────────────────────────

const mazdaParts: Part[] = [
  makeICEEngine("miata-engine", {
    name: "2.0L SKYACTIV-G Naturally Aspirated",
    desc: "184 HP naturally-aspirated four-cylinder, lightweight, high-revving, and perfectly balanced.",
    howItWorks: "Mazda's SKYACTIV-G engine achieves a 13:1 compression ratio in a naturally-aspirated engine, extremely high for a port-injected unit. It uses a 4-2-1 exhaust manifold that spaces cylinder firing events to prevent exhaust pulses from interfering with each other, reducing pumping losses and adding 5-8% power. The engine weighs just 109 kg.",
    displacement: "1,998 cc",
    output: "184 HP @ 7,000 RPM",
    redline: "7,500 RPM",
    funFact: "The MX-5 is the world's best-selling two-seat roadster of all time, over 1.2 million built since 1989.",
  }),
  { ...defaultBody, description: "Soft-top roadster body with 50:50 front-rear weight distribution and a front-mid engine layout." },
  standardWheels,
  standardInterior,
];

// ─── Dodge Challenger SRT Hellcat (2023) ─────────────────────────────────────

const challengerParts: Part[] = [
  makeICEEngine("challenger-engine", {
    name: "6.2L Supercharged HEMI V8",
    desc: "717 HP 'Hellcat' supercharged V8, the most powerful muscle car engine ever mass-produced.",
    howItWorks: "A roots-type 2.4L supercharger sits in the valley of the HEMI V8, forcing air in at 11.6 psi boost. Unlike turbochargers that use exhaust energy, a supercharger is belt-driven directly by the crankshaft, providing instant, linear power with no lag. The HEMI combustion chamber uses two spark plugs per cylinder for complete, even combustion.",
    displacement: "6,166 cc",
    output: "717 HP @ 6,000 RPM",
    redline: "6,200 RPM",
    funFact: "The Hellcat's supercharger inhales the same volume of air as a V6 engine per revolution, a free V6's worth of air force-fed into a V8.",
  }),
  { ...defaultBody, description: "Classic Coke-bottle pony car silhouette with wide-body fenders flaring 3.5 inches per side to fit 305-width rear tires." },
  standardWheels,
  standardInterior,
];

// ─── Dodge Charger SRT Hellcat (2023) ────────────────────────────────────────

const chargerParts: Part[] = [
  makeICEEngine("charger-engine", {
    name: "6.2L Supercharged HEMI V8",
    desc: "717 HP Hellcat V8 in the world's only 4-door muscle car, 204 km/h through the quarter mile.",
    howItWorks: "Identical supercharged architecture to the Challenger but tuned for the heavier Charger body. Dodge's Active Exhaust routes exhaust through different pathways depending on drive mode, from quiet suburban tone to thunderous track roar.",
    displacement: "6,166 cc",
    output: "717 HP @ 6,000 RPM",
    redline: "6,200 RPM",
    funFact: "The Charger Hellcat covers the quarter-mile in 11.0 seconds, quicker than most dedicated sports cars from a decade ago.",
  }),
  { ...defaultBody, description: "Full-size 4-door sedan body with functional hood scoop and wide-body kit adding 3.5 inches of fender flare each side." },
  standardWheels,
  standardInterior,
];

// ─── Ford Mustang Shelby GT500 (2023) ────────────────────────────────────────

const mustangGT500Parts: Part[] = [
  makeICEEngine("gt500-engine", {
    name: "5.2L Predator Supercharged V8",
    desc: "760 HP flat-plane 'Predator' V8, the most powerful street-legal Mustang ever built.",
    howItWorks: "A 2.65L Eaton Gen VI TVS supercharger with six rotors produces 12 psi of boost. Unlike conventional cross-plane V8s, the Predator's flat-plane crankshaft fires every 180° for higher-revving capability and a high-pitch exhaust note. A 7-speed dual-clutch Tremec transmission handles the power with shifts under 100 ms.",
    displacement: "5,163 cc",
    output: "760 HP @ 7,300 RPM",
    redline: "8,250 RPM",
    funFact: "The GT500 revs to 8,250 RPM, remarkably high for a supercharged 5.2L V8, made possible by the flat-plane crankshaft.",
  }),
  { ...defaultBody, description: "Aluminum hood with functional heat extractors, carbon fiber front splitter, and an adjustable rear wing generating real aerodynamic downforce." },
  ceramicWheels,
  premiumInterior,
];

// ─── Chevrolet Corvette C8 Z06 (2023) ────────────────────────────────────────

const corvetteZ06Parts: Part[] = [
  makeICEEngine("c8z06-engine", {
    name: "5.5L LT6 Flat-Plane V8",
    desc: "670 HP naturally-aspirated flat-plane V8, the highest-revving production V8 engine ever in a street car.",
    howItWorks: "The LT6's flat-plane crankshaft allows it to rev to 8,600 RPM, a record for a naturally-aspirated production V8. Flat-plane cranks reduce reciprocating mass, enabling faster revving. Four individual throttle bodies improve throttle response. The mid-engine layout puts the V8 behind the driver for near-perfect weight distribution.",
    displacement: "5,499 cc",
    output: "670 HP @ 8,400 RPM",
    redline: "8,600 RPM",
    funFact: "The C8 Z06's LT6 is the highest-revving naturally-aspirated production V8 ever made, 200 RPM higher than Ferrari's famous 458 Speciale engine.",
  }),
  { ...defaultBody, material: "Carbon Fiber", description: "Lightweight composite body with Z07 carbon fiber aero package producing 408 kg of downforce at speed." },
  ceramicWheels,
  premiumInterior,
];

// ─── Nissan GT-R (R35) (2024) ─────────────────────────────────────────────────

const gtrParts: Part[] = [
  makeICEEngine("gtr-engine", {
    name: "3.8L VR38DETT Twin-Turbo V6",
    desc: "565 HP hand-assembled twin-turbo V6, each engine signed by the technician who built it.",
    howItWorks: "The VR38DETT uses two symmetric turbochargers in the V-valley for equal exhaust path lengths. The engine is built by hand at Nissan's Yokohama Engine Plant, each unit signed by its builder. It connects to a 6-speed dual-clutch transmission housed at the rear axle for perfect 52:48 weight distribution.",
    displacement: "3,799 cc",
    output: "565 HP @ 6,800 RPM",
    redline: "7,100 RPM",
    funFact: "Nissan builds only 3 GT-R engines per day, hand-assembled by master technicians called 'Takumi' who spend years mastering the craft.",
  }),
  { ...defaultBody, material: "Steel", description: "Carbon fiber roof and hood on an aluminum-intensive body, with rear-transaxle layout for near-perfect weight distribution." },
  ceramicWheels,
  premiumInterior,
];

// ─── Mitsubishi Lancer Evolution X (2015) ────────────────────────────────────

const evoXParts: Part[] = [
  makeICEEngine("evox-engine", {
    name: "2.0L 4B11T Turbocharged 4-Cyl",
    desc: "291 HP MIVEC aluminum-block turbo four, the final evolution of Mitsubishi's legendary rally engine.",
    howItWorks: "The 4B11T uses MIVEC variable valve timing, an aluminum block and head (saving 18 kg over its predecessor), and a cast-iron crankshaft for strength. The Super Active Yaw Control (S-AYC) rear differential varies torque between left and right rear wheels independently, enabling the car to rotate into corners actively, a direct carry-over from the WRC.",
    displacement: "1,998 cc",
    output: "291 HP @ 6,500 RPM",
    redline: "7,500 RPM",
    funFact: "The Lancer Evolution won the World Rally Championship seven times between 1996-2005, one of the most decorated rally cars in history.",
  }),
  { ...defaultBody, description: "Rally-derived steel unibody with large front-mount intercooler, functional hood scoop, and adjustable rear wing generating real downforce." },
  standardWheels,
  standardInterior,
];

// ─── Subaru WRX STI (2021) ────────────────────────────────────────────────────

const wrxstiParts: Part[] = [
  makeICEEngine("sti-engine", {
    name: "2.5L EJ257 Turbocharged Boxer",
    desc: "310 HP horizontally-opposed 'boxer' turbo four, Subaru's legendary flat-four architecture.",
    howItWorks: "The boxer engine places cylinders on opposite sides of the crankshaft, completely canceling primary and secondary vibration. The flat profile sits low in the bay, lowering the car's center of gravity. Subaru's DCCD (Driver-Controlled Centre Differential) lets the driver choose from automatic to fully locked center differential for maximum AWD grip.",
    displacement: "2,457 cc",
    output: "310 HP @ 6,000 RPM",
    redline: "7,000 RPM",
    funFact: "The Subaru boxer produces a distinctive 'thrum' exhaust note caused by unequal-length exhaust headers, a sound instantly recognizable to enthusiasts worldwide.",
  }),
  { ...defaultBody, description: "Symmetrical AWD-optimized steel body with signature rear wing and gold BBS wheels, WRX STI design language unchanged for a generation." },
  standardWheels,
  standardInterior,
];

// ─── Nissan 400Z (2024) ───────────────────────────────────────────────────────

const nissanZParts: Part[] = [
  makeICEEngine("400z-engine", {
    name: "3.0L VR30DDTT Twin-Turbo V6",
    desc: "400 HP twin-turbo V6, Nissan's spiritual successor to the legendary Z heritage.",
    howItWorks: "The VR30DDTT features two parallel twin-scroll turbochargers, each fed by three cylinders, with dual-injection (direct + port) for optimal efficiency across all RPMs. Electronic rev-matching on the 6-speed manual makes perfect heel-and-toe downshifts accessible to all drivers.",
    displacement: "2,997 cc",
    output: "400 HP @ 6,400 RPM",
    redline: "7,000 RPM",
    funFact: "The Nissan Z lineage started in 1969 with the 240Z, in over 55 years, the Z name has never stopped production for more than one generation.",
  }),
  { ...defaultBody, description: "Retro-inspired fastback coupe with long hood, short deck, and design language referencing every Z generation from S30 to Z32." },
  standardWheels,
  standardInterior,
];

// ─── Acura NSX Type S (2022) ──────────────────────────────────────────────────

const nsxParts: Part[] = [
  makeEVPowertrain("nsx-pt", {
    name: "Sport Hybrid SH-AWD Powertrain",
    desc: "600 HP twin-turbo V6 + three electric motors, Acura's Sport Hybrid Super Handling AWD system.",
    howItWorks: "The SH-AWD combines a mid-mounted twin-turbo V6 (rear wheels via 9-speed DCT) with three electric motors, one per front wheel and one between V6 and transmission. The front motors can independently vector torque left-to-right and spin in reverse for instant yaw correction, enabling cornering dynamics impossible with any mechanical differential.",
    totalOutput: "600 HP",
    torque: "667 Nm",
    funFact: "The NSX Type S was the last NSX ever built, production ended in December 2022 after exactly 350 Type S units worldwide.",
  }),
  { ...carbonBody, description: "Aluminum-intensive space frame with carbon fiber roof and body panels, optimized for 0.32 Cd drag with meaningful aerodynamic downforce." },
  ceramicWheels,
  premiumInterior,
];

// ─── Aston Martin Vantage (2024) ─────────────────────────────────────────────

const vantageParts: Part[] = [
  makeICEEngine("vantage-engine", {
    name: "4.0L AMG Twin-Turbo V8",
    desc: "656 HP Mercedes-AMG V8, hand-assembled in Affalterbach with a one-man-one-engine philosophy.",
    howItWorks: "Aston Martin uses AMG's M178 biturbo V8, built by a single technician from bare block to complete unit, each engine signed by its builder. AMG's dry-sump lubrication keeps oil supply consistent under extreme cornering G-forces. The ZF 8-speed torque-converter automatic provides faster shifts and seamless torque delivery vs earlier units.",
    displacement: "3,982 cc",
    output: "656 HP @ 6,000 RPM",
    redline: "7,200 RPM",
    funFact: "Every AMG-built engine carries a plaque signed by the single technician who assembled it, a tradition since 1967 at the Affalterbach factory.",
  }),
  { ...carbonBody, description: "Aluminum-intensive body with optional carbon fiber aero pack, Aston's 'Q' personalization program can specify almost any finish or configuration." },
  ceramicWheels,
  premiumInterior,
];

// ─── Mercedes-AMG GT 63 S (2024) ─────────────────────────────────────────────

const amgGT63Parts: Part[] = [
  makeICEEngine("amggt63-engine", {
    name: "4.0L M177 Twin-Turbo V8 + EQ Boost",
    desc: "630 HP biturbo V8 with integrated 48V EQ Boost starter-alternator, the most powerful AMG GT ever.",
    howItWorks: "The M177 'hot inside-V' layout places both turbochargers inside the V-valley for shorter exhaust routing and faster spool. A 48V belt-driven starter-alternator (EQ Boost) eliminates the flat spot in turbo response below 1,500 RPM by adding up to 22 HP instantly. The AMG SPEEDSHIFT DCT 9G shifts in under 100 ms.",
    displacement: "3,982 cc",
    output: "630 HP @ 5,500 RPM",
    redline: "7,200 RPM",
    funFact: "The AMG GT 63 S 4-door accelerates 0-200 km/h in 10.4 seconds, faster than most pure 2-seat sports cars of a decade ago.",
  }),
  { ...defaultBody, material: "Aluminum Alloy", description: "All-aluminum body structure saving 48 kg vs steel, with AMG-specific four-wheel steering for agility at any speed." },
  ceramicWheels,
  premiumInterior,
];

// ─── Jaguar F-Type SVR (2022) ─────────────────────────────────────────────────

const ftypeParts: Part[] = [
  makeICEEngine("ftype-engine", {
    name: "5.0L Supercharged V8",
    desc: "575 HP Roots-type supercharged V8, Jaguar's defining performance engine with an operatic exhaust.",
    howItWorks: "Jaguar's 5.0L AJ-V8 uses a 1.7L Eaton twin-vortex supercharger feeding intercooled air to the engine. The active exhaust system includes electronically-controlled bypass valves that open under hard acceleration, routing exhaust through a straight-through path for a spine-tingling supercharger whine combined with V8 thunder. This is deliberately engineered sound.",
    displacement: "5,000 cc",
    output: "575 HP @ 6,500 RPM",
    redline: "7,000 RPM",
    funFact: "Jaguar's engineers spent over 1,500 hours tuning the F-Type SVR's exhaust note to achieve the perfect balance of supercharger whine and V8 roar.",
  }),
  { ...carbonBody, description: "Lightweight aluminum monocoque with carbon fiber aero package, hood, roof, splitter, and diffuser all in carbon fiber." },
  ceramicWheels,
  premiumInterior,
];

// ─── Alfa Romeo Giulia Quadrifoglio (2023) ────────────────────────────────────

const giuliaParts: Part[] = [
  makeICEEngine("giulia-engine", {
    name: "2.9L Biturbo V6 (Ferrari-derived)",
    desc: "505 HP Ferrari-engineered twin-turbo V6, the most powerful 4-door with a V6 in production.",
    howItWorks: "Ferrari engineers designed the Giulia QF's 2.9L 90° V6 block, heads, and twin-scroll turbos, the same architecture as their own 488 GTB's V8 but as a six-cylinder. Central-mount turbochargers sit in the V-valley for minimal lag. An active carbon-fiber driveshaft saves 40% rotational inertia vs steel.",
    displacement: "2,891 cc",
    output: "505 HP @ 6,500 RPM",
    redline: "7,500 RPM",
    funFact: "The Giulia Quadrifoglio lapped the Nürburgring in 7:32, the fastest production 4-door sedan ever at the time of its launch.",
  }),
  { ...defaultBody, material: "Carbon Fiber", description: "Carbon fiber roof, hood, and driveshaft housing on an aluminum-intensive RWD platform, saving weight where it counts most." },
  ceramicWheels,
  premiumInterior,
];

// ─── BMW M4 Competition (2024) ────────────────────────────────────────────────

const m4Parts: Part[] = [
  makeICEEngine("m4-engine", {
    name: "3.0L S58 Twin-Turbo I6",
    desc: "503 HP M TwinPower Turbo inline-six, International Engine of the Year three consecutive times.",
    howItWorks: "BMW's S58 places both twin-scroll turbochargers on the hot exhaust side, connected by a water-cooled charge air cooler. The twin-scroll design separates exhaust pulses from alternating cylinders, reducing interference and improving spool speed. The M xDrive AWD system can send up to 100% of torque to the rear wheels for driver-controlled oversteer.",
    displacement: "2,993 cc",
    output: "503 HP @ 6,250 RPM",
    redline: "7,600 RPM",
    funFact: "The S58 was named 'International Engine of the Year' in 2020, 2021, and 2022, three consecutive years, a feat achieved by only a handful of engines in history.",
  }),
  { ...defaultBody, description: "Lightweight aluminum roof and front structure on a steel unibody, with M-specific wide body adding 34 mm of front track width." },
  ceramicWheels,
  premiumInterior,
];

// ─── Mercedes-AMG C 63 S E Performance (2024) ────────────────────────────────

const c63Parts: Part[] = [
  makeEVPowertrain("c63-pt", {
    name: "2.0L Turbo + F1-Derived Electric Rear Motor",
    desc: "671 HP PHEV combining a 476 HP 2.0L turbo four with a 150 kW electric motor adapted from AMG's Formula E program.",
    howItWorks: "The AMG A 45 S-derived 2.0L turbo four drives the front wheels. A Formula E-developed 150 kW electric motor (mounted on the rear axle) drives the rear wheels from a 400V battery. Front engine + rear motor creates a de-facto AWD system with independent torque control at each axle, enabling torque vectoring without a mechanical center diff.",
    totalOutput: "671 HP",
    torque: "1,020 Nm",
    evRange: "13 km (electric only)",
    funFact: "The C 63's 2.0L four-cylinder alone produces 476 HP, more than most V8s. It's the most powerful production 4-cylinder-based car ever made.",
  }),
  { ...defaultBody, material: "Steel", description: "Traditional steel unibody C-Class structure with battery pack in the trunk, proven platform adapted for PHEV rather than clean-sheet redesign." },
  standardWheels,
  premiumInterior,
];

// ─── McLaren 570S (2019) ──────────────────────────────────────────────────────

const mclaren570Parts: Part[] = [
  makeICEEngine("570s-engine", {
    name: "3.8L M838T Twin-Turbo V8",
    desc: "562 HP McLaren's compact twin-turbo V8, the gateway to the McLaren mid-engine supercar world.",
    howItWorks: "McLaren's M838T is mounted longitudinally in a chassis-mounted subframe behind the driver, with turbochargers packaged between the block and the exhaust. A dry-sump system ensures consistent oil supply under 1.5G of lateral cornering force. Proactive Chassis Control II uses hydraulic interconnection between front and rear, trading energy between axles without electronic actuators.",
    displacement: "3,799 cc",
    output: "562 HP @ 7,500 RPM",
    redline: "8,500 RPM",
    funFact: "The McLaren 570S was the first 'Sports Series' McLaren, designed to introduce more buyers to the brand while matching supercars costing twice as much.",
  }),
  { ...carbonBody, description: "McLaren's MonoCell II carbon fiber monocoque weighing just 75 kg, a rigid platform no aluminum or steel chassis can match at this weight." },
  ceramicWheels,
  premiumInterior,
];

// ─── McLaren P1 (2015) ────────────────────────────────────────────────────────

const mclarenP1Parts: Part[] = [
  {
    id: "p1-powertrain", name: "M838T Hybrid Powertrain (IPAS)",
    description: "903 HP twin-turbo V8 + instant-torque electric motor, designed to lap any road circuit faster than a McLaren F1 GTR race car.",
    howItWorks: "A 727 HP evolution of the 3.8L twin-turbo V8 pairs with a 176 HP electric motor from a 324V lithium-ion battery. The electric motor's instantaneous torque fills microseconds of turbo lag, collectively called 'Instant Power Assist System' (IPAS). DRS (Drag Reduction System) flattens the rear wing for top speed; a button restores maximum downforce.",
    keyStats: [
      { label: "Total Output", value: "903 HP" },
      { label: "Total Torque", value: "900 Nm" },
      { label: "Electric Motor", value: "176 HP / 260 Nm" },
      { label: "EV Range", value: "~10 km" },
      { label: "Redline", value: "8,500 RPM" },
    ],
    funFact: "The McLaren P1 laps the Nürburgring in under 7 minutes, faster than the original McLaren F1 GT race car.",
    children: [
      {
        id: "p1-v8", name: "3.8L Twin-Turbo V8", material: "Aluminum Alloy",
        description: "Uprated M838T with larger turbos, increased boost, and improved intercooling for 727 HP.",
        howItWorks: "Larger turbochargers and higher boost push the V8 to 727 HP alone. The electric motor adds 176 HP on top for 903 HP combined. The two systems are seamlessly integrated, the electric motor eliminates turbo lag at any throttle input, any RPM.",
      },
      {
        id: "p1-motor", name: "Axial-Flux YASA Electric Motor", material: "Aluminum Alloy",
        description: "Pancake-style axial flux motor mounted between V8 and gearbox for instant torque fill.",
        howItWorks: "The YASA motor uses an axial flux design, far lighter and more compact than a conventional radial motor of the same power. It responds in under 2 milliseconds, 50× faster than any mechanical throttle response. When regenerating under braking, it adds to the overall deceleration effect.",
      },
    ],
  },
  { ...carbonBody,
    keyStats: [
      { label: "Downforce", value: "600 kg @ 257 km/h" },
      { label: "Drag Coefficient", value: "0.32 Cd (road)" },
    ],
    funFact: "The P1's active rear wing generates 600 kg of downforce at 257 km/h, more than the car's own kerb weight.",
  },
  ceramicWheels,
  premiumInterior,
];

// ─── McLaren 720S (2023) ──────────────────────────────────────────────────────

const mclaren720Parts: Part[] = [
  makeICEEngine("720s-engine", {
    name: "4.0L M840T Twin-Turbo V8",
    desc: "710 HP twin-turbo V8 in the lightest supercar of its era, 1,283 kg dry weight.",
    howItWorks: "The M840T gains displacement (3.8→4.0L) and improved turbochargers over the M838T. The engine breathes through ducts built into the sculpted rear fenders. Variable-ratio electric steering, twin-axis adaptive suspension, and ProActive Chassis Control II work with engine torque vectoring to create a car that handles as if it weighs half its actual mass.",
    displacement: "3,994 cc",
    output: "710 HP @ 7,250 RPM",
    redline: "8,500 RPM",
    funFact: "The 720S accelerates 0-200 km/h in 7.8 seconds and 0-300 km/h in 21.4 seconds, faster than the McLaren F1's real-world capability.",
  }),
  { ...carbonBody, description: "MonoCell II-T carbon fiber tub with composite body panels, doors incorporate an upper section of the roof, opening like a clamshell for dramatic entry." },
  ceramicWheels,
  premiumInterior,
];

// ─── McLaren Senna (2019) ─────────────────────────────────────────────────────

const mclarenSennaParts: Part[] = [
  makeICEEngine("senna-engine", {
    name: "4.0L M840TR Twin-Turbo V8",
    desc: "800 HP track-focused V8, named after Ayrton Senna with his family's blessing.",
    howItWorks: "The M840TR pushes to 800 HP through higher boost and revised engine management. The entire car is designed around track laptime, interior stripped to essentials, body shaped for 800 kg of downforce, suspension stiffened beyond road comfort. Hydraulically-linked suspension auto-levels under braking and cornering for a consistent aero platform.",
    displacement: "3,994 cc",
    output: "800 HP @ 7,250 RPM",
    redline: "8,500 RPM",
    funFact: "The Senna generates so much downforce it could theoretically drive upside down on a ceiling at 200 km/h, its wing produces more than the car weighs.",
  }),
  { ...carbonBody,
    keyStats: [{ label: "Downforce", value: "800 kg @ top speed" }, { label: "Dry Weight", value: "1,198 kg" }],
    funFact: "Even the Senna's body gaps and apertures, doors, louvres, vents, function as aerodynamic devices. Air flows through the body as well as around it.",
  },
  ceramicWheels,
  premiumInterior,
];

// ─── Ferrari 488 Pista (2020) ─────────────────────────────────────────────────

const ferrari488Parts: Part[] = [
  makeICEEngine("488pista-engine", {
    name: "3.9L F154CD Twin-Turbo V8",
    desc: "711 HP track-focused V8, the most powerful V8 Ferrari built for a non-hybrid road car.",
    howItWorks: "The Pista's F154 engine gains 50 HP over the 488 GTB through titanium connecting rods (saving 0.5 kg), revised turbochargers from Ferrari's GT racing program, and higher 21.5 psi boost. Side Slip Control 6.1 uses five interconnected chassis systems sampling at 100 Hz to keep the Pista on the ragged edge without going over.",
    displacement: "3,902 cc",
    output: "711 HP @ 8,000 RPM",
    redline: "8,000 RPM",
    funFact: "The 488 Pista ('track' in Italian) borrows 50% of its components directly from Ferrari's GT racing program, making it practically a race car with number plates.",
  }),
  { ...carbonBody, description: "Extensive carbon fiber bodywork, front bumper, splitter, hood, roof, and rear wing all in carbon, saving 23 kg over the standard 488 GTB." },
  ceramicWheels,
  premiumInterior,
];

// ─── Lamborghini Huracán STO (2023) ──────────────────────────────────────────

const huracanParts: Part[] = [
  makeICEEngine("huracan-engine", {
    name: "5.2L LP 630-4 Naturally-Aspirated V10",
    desc: "630 HP screaming naturally-aspirated V10, the last great NA V10 supercar engine.",
    howItWorks: "The Huracán's 5.2L 90° V10 revs to 8,000 RPM without turbos or hybrid assistance, pure mechanical fury. Individual throttle bodies feed each bank of five cylinders for instantaneous throttle response. The STO's RWD transfers all 630 HP through a 3-mode rear torque-vectoring system (STO, TROFEO, PIOGGIA) to stay controllable.",
    displacement: "5,204 cc",
    output: "630 HP @ 8,000 RPM",
    redline: "8,500 RPM",
    funFact: "The Huracán STO laps the Nürburgring 30 seconds faster than the standard Huracán LP 610-4, purely through aerodynamics and chassis tuning, not more power.",
  }),
  { ...carbonBody, description: "Front hood-fender combined carbon fiber clamshell ('cofango'), carbon roof, and engine cover, reducing weight by 43 kg vs the standard Huracán." },
  ceramicWheels,
  premiumInterior,
];

// ─── Pagani Huayra BC (2020) ──────────────────────────────────────────────────

const paganiParts: Part[] = [
  {
    id: "pagani-engine", name: "6.0L AMG M158 Twin-Turbo V12",
    description: "789 HP handbuilt twin-turbo V12, Pagani specifies a unique tune found in no other car.",
    howItWorks: "AMG assembles the M158 V12 to Pagani's unique specifications, unlike any other AMG-powered vehicle. Titanium exhaust manifolds save 7.5 kg over stainless. The engine's smooth power delivery reflects the naturally-aspirated character of a V12, with turbos extending the power band in both directions without altering the linear character.",
    keyStats: [
      { label: "Displacement", value: "5,980 cc" },
      { label: "Output", value: "789 HP @ 6,000 RPM" },
      { label: "Torque", value: "1,100 Nm" },
      { label: "Redline", value: "6,500 RPM" },
    ],
    funFact: "Pagani builds just 40 cars per year, each taking over 10,000 hours of hand labor. The Huayra BC was limited to 20 units, named after Pagani's closest friend Benny Caiola.",
    children: [
      {
        id: "pagani-titanium-ex", name: "Titanium Exhaust System", material: "Titanium",
        description: "Aerospace-grade titanium exhaust manifolds and pipes, handcrafted and welded in-house.",
        howItWorks: "Titanium's strength-to-weight ratio exceeds steel while offering excellent heat resistance. Each Pagani exhaust is fabricated by hand, sections bent, welded, and polished individually. The four exhausts exit through the center of the rear diffuser, creating the iconic 'Horns of Jericho' configuration.",
      },
    ],
  },
  { ...carbonBody,
    description: "Pagani's CarboTitanium monocoque, a weave of carbon fiber and titanium fibers developed in-house, stronger and lighter than standard carbon. 3D-printed titanium nodes connect body panels.",
    keyStats: [{ label: "Monocoque Weight", value: "~130 kg" }, { label: "Downforce", value: "750 kg @ 280 km/h" }],
    funFact: "Pagani holds 50+ patents on its carbon-titanium material, developed because no aerospace supplier offered what Pagani required.",
  },
  ceramicWheels,
  premiumInterior,
];

// ─── Bugatti Chiron Super Sport (2023) ───────────────────────────────────────

const bugattiParts: Part[] = [
  {
    id: "bugatti-engine", name: "8.0L W16 Quad-Turbo",
    description: "1,578 HP quad-turbocharged W16, the most powerful production car engine in the world.",
    howItWorks: "Bugatti's W16 is essentially two narrow-angle V8s sharing a common crankshaft, 16 cylinders in a W configuration. Four turbos work in sequence: two small low-pressure turbos provide response at low RPM, handing off to two large high-pressure turbos at full boost. At 6,000 RPM, the engine gulps 60,000 liters of air per hour, the same as 800 breathing humans.",
    keyStats: [
      { label: "Displacement", value: "7,993 cc" },
      { label: "Output", value: "1,578 HP @ 7,000 RPM" },
      { label: "Torque", value: "1,600 Nm @ 2,250 RPM" },
      { label: "Turbochargers", value: "4 × twin-scroll" },
      { label: "Fuel Flow", value: "125 L/hour at full power" },
    ],
    funFact: "At full throttle, the Chiron burns through a full tank of fuel in 9 minutes, and wears through a set of rear tires in approximately 15 minutes.",
    children: [
      {
        id: "bugatti-w16-block", name: "W16 Engine Block", material: "Aluminum Alloy",
        description: "Narrow 15°/15° W configuration block with four banks of four cylinders on a common crankshaft.",
        howItWorks: "The W engine combines two VR engines (Volkswagen's narrow-angle V configuration) on one crankshaft, 16 cylinders in the space that normally fits 12. Four camshafts operate 64 valves (4 per cylinder), each opened and closed 58 times per second at redline.",
      },
      {
        id: "bugatti-turbos", name: "Quad-Turbo Sequential System", material: "Titanium",
        description: "Two small low-pressure and two large high-pressure turbochargers working in sequence.",
        howItWorks: "Below 3,800 RPM, only the two small turbos operate. Above 3,800 RPM, the large turbos open. This staggered activation prevents a sudden power step, the changeover is so seamless drivers cannot detect it in-car.",
      },
      {
        id: "bugatti-cooling", name: "10-Circuit Cooling System", material: "Aluminum Alloy",
        description: "Ten separate cooling circuits managing the W16, turbos, gearbox, differentials, and brakes.",
        howItWorks: "At full throttle, the radiators must reject 1,500 kW of heat, equivalent to 15 high-power hair dryers running simultaneously. Three heat exchangers sit up front, three on each side, and two face the rear. Each circuit has its own pump and thermostat.",
      },
    ],
  },
  { ...carbonBody,
    description: "Hand-laid carbon fiber monocoque with exposed interior carbon, active rear wing, and underbody diffuser. No two Chirons share the same interior specification.",
    keyStats: [{ label: "Top Speed", value: "440 km/h (electronically limited)" }, { label: "Structure", value: "Full carbon monocoque" }],
  },
  ceramicWheels,
  premiumInterior,
];

// ─── Koenigsegg Agera RS (2017) ──────────────────────────────────────────────

const ageraRSParts: Part[] = [
  makeICEEngine("agera-engine", {
    name: "5.0L In-House Twin-Turbo V8",
    desc: "1,341 HP twin-turbo V8, set the official world land speed record for production cars at 457.49 km/h.",
    howItWorks: "Koenigsegg designs and casts its own V8 engine block in-house, one of very few manufacturers to do so. The dry-sump system and twin turbos run on flex fuel: on E85 ethanol, power exceeds 1,360 HP. The engine is built by a small team of engineers who each know every component intimately.",
    displacement: "4,998 cc",
    output: "1,341 HP @ 7,000 RPM",
    redline: "8,250 RPM",
    funFact: "The Koenigsegg Agera RS holds the Guinness World Record for fastest production car, 457.49 km/h (284.18 mph), set on a closed Nevada highway in November 2017.",
  }),
  { ...carbonBody,
    description: "Full carbon fiber monocoque tub and body panels, Koenigsegg builds one of the most carbon-intensive production cars in the world.",
    keyStats: [{ label: "Dry Weight", value: "1,395 kg" }, { label: "Power-to-Weight", value: "960 HP/tonne" }],
  },
  ceramicWheels,
  premiumInterior,
];

// ─── Koenigsegg Regera (2022) ─────────────────────────────────────────────────

const regeraParts: Part[] = [
  {
    id: "regera-powertrain", name: "Koenigsegg Direct Drive Hybrid",
    description: "1,500 HP hybrid with no traditional gearbox, the patented 'Koenigsegg Direct Drive' (KDD) system.",
    howItWorks: "The Regera has no conventional gearbox. A single hydraulic coupling connects the V8 to the rear wheels, while three electric motors compensate for RPM mismatches. From 50 km/h, the V8 and all three motors fire simultaneously, 0-400 km/h takes 20 seconds. KDD reduces powertrain weight by 80 kg vs a conventional transmission.",
    keyStats: [
      { label: "Total Output", value: "1,500 HP" },
      { label: "V8 Output", value: "1,100 HP" },
      { label: "Electric Output", value: "700 HP combined" },
      { label: "Battery", value: "9 kWh lithium-ion" },
      { label: "Transmission", value: "None, Direct Drive" },
    ],
    funFact: "The Regera covers 0-400 km/h in 20 seconds, making it the fastest-accelerating production car to that benchmark when it launched.",
    children: [
      {
        id: "regera-v8", name: "5.0L Twin-Turbo V8", material: "Aluminum Alloy",
        description: "1,100 HP in-house Koenigsegg V8 running on E85 ethanol for maximum output.",
        howItWorks: "Running E85, the engine produces 1,100 HP. It connects to the rear axle via a single-speed hydraulic coupling, above 30 km/h the clutch gradually locks up and the engine takes over primary propulsion while motors handle torque fill.",
      },
      {
        id: "regera-kdd", name: "KDD (Direct Drive System)", material: "Aluminum Alloy",
        description: "Patented transmission-less drivetrain using hydraulic coupling and electric torque vectoring.",
        howItWorks: "Christian von Koenigsegg developed KDD after realizing high-output electric motors could replace individual gear ratios entirely. KDD saves 80 kg and enormous complexity while providing seamless, linear acceleration from any speed, something no conventional transmission can replicate.",
      },
    ],
  },
  { ...carbonBody, keyStats: [{ label: "Top Speed", value: "410+ km/h" }, { label: "Weight", value: "1,628 kg" }] },
  ceramicWheels,
  premiumInterior,
];

// ─── Rimac Nevera (2023) ─────────────────────────────────────────────────────

const neveraParts: Part[] = [
  makeEVPowertrain("nevera-pt", {
    name: "Quad-Motor All-Electric Powertrain",
    desc: "1,914 HP across four independent wheel motors, the most powerful production car in the world.",
    howItWorks: "Four permanent-magnet synchronous motors (one per wheel) drive independently, controlled by Rimac's All-Wheel Torque Vectoring 2 (AWTV2). The system samples torque output 100 times per second and can redirect torque to any individual wheel within 2 milliseconds, faster than any mechanical differential. The 120 kWh battery charges at 500 kW DC for 0-80% in 19 minutes.",
    totalOutput: "1,914 HP",
    torque: "2,360 Nm",
    evRange: "490 km (WLTP)",
    funFact: "The Rimac Nevera holds the production EV world speed record at 412 km/h, set in 2023 using a top-speed mode that unlocks beyond the standard 352 km/h software limit.",
  }),
  { ...carbonBody, description: "Full carbon fiber monocoque with integrated carbon roll cage, Rimac's factory in Croatia hand-builds each Nevera to individual customer order." },
  ceramicWheels,
  premiumInterior,
];

// ─── Catalog ─────────────────────────────────────────────────────────────────

export const cars: Car[] = [
  {
    id: "ferrari-sf90",
    name: "SF90 Stradale",
    brand: "Ferrari",
    year: 2023,
    type: "Hypercar",
    country: "Italy",
    engine: "4.0L V8 Hybrid",
    popular: true,
    thumbnail: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 2.5, horsepower: 986, torqueNm: 800, weightKg: 1570, lengthMm: 4710, widthMm: 1972, heightMm: 1186, fuel: "Hybrid", drivetrain: "AWD" },
    performance: { speed: 97, acceleration: 98, handling: 94, power: 99 },
    parts: ferrariParts,
  },
  {
    id: "porsche-911-gt3",
    name: "911 GT3 RS",
    brand: "Porsche",
    year: 2023,
    type: "Coupe",
    country: "Germany",
    engine: "4.0L Flat-6 NA",
    popular: true,
    thumbnail: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    sketchfabId: "8568d9d14a994b9cae59499f0dbed21e",
    specs: { zeroToHundredKmh: 3.2, horsepower: 518, torqueNm: 465, weightKg: 1450, lengthMm: 4573, widthMm: 1900, heightMm: 1285, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 95, acceleration: 90, handling: 99, power: 88 },
    parts: porscheParts,
  },
  {
    id: "lambo-revuelto",
    name: "Revuelto",
    brand: "Lamborghini",
    year: 2024,
    type: "Hypercar",
    country: "Italy",
    engine: "6.5L V12 Hybrid",
    popular: true,
    thumbnail: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    sketchfabId: "b2303a552b444e5b8637fdf5169b41cb",
    specs: { zeroToHundredKmh: 2.5, horsepower: 1001, torqueNm: 725, weightKg: 1772, lengthMm: 4947, widthMm: 2033, heightMm: 1160, fuel: "Hybrid", drivetrain: "AWD" },
    performance: { speed: 98, acceleration: 97, handling: 93, power: 99 },
    parts: lamboParts,
  },
  {
    id: "bmw-m3",
    name: "M3 Competition",
    brand: "BMW",
    year: 2024,
    type: "Sedan",
    country: "Germany",
    engine: "3.0L Twin-Turbo I6",
    popular: true,
    thumbnail: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 3.5, horsepower: 530, torqueNm: 650, weightKg: 1730, lengthMm: 4794, widthMm: 1903, heightMm: 1433, fuel: "Petrol", drivetrain: "AWD" },
    performance: { speed: 88, acceleration: 87, handling: 92, power: 89 },
    parts: bmwParts,
  },
  {
    id: "tesla-model-s",
    name: "Model S Plaid",
    brand: "Tesla",
    year: 2024,
    type: "EV",
    country: "USA",
    engine: "Tri-Motor Electric",
    popular: true,
    thumbnail: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 2.1, horsepower: 1020, torqueNm: 1420, weightKg: 2162, lengthMm: 4979, widthMm: 1964, heightMm: 1445, fuel: "Electric", drivetrain: "AWD" },
    performance: { speed: 97, acceleration: 99, handling: 83, power: 98 },
    parts: teslaParts,
  },
  {
    id: "toyota-supra",
    name: "GR Supra",
    brand: "Toyota",
    year: 2024,
    type: "Coupe",
    country: "Japan",
    engine: "3.0L Turbo I6",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 4.1, horsepower: 382, torqueNm: 500, weightKg: 1570, lengthMm: 4379, widthMm: 1854, heightMm: 1294, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 85, acceleration: 82, handling: 88, power: 80 },
    parts: supraParts,
  },
  {
    id: "ford-f150-lightning",
    name: "F-150 Lightning",
    brand: "Ford",
    year: 2024,
    type: "Truck",
    country: "USA",
    engine: "Dual-Motor Electric",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 4.0, horsepower: 580, torqueNm: 1050, weightKg: 2769, lengthMm: 5915, widthMm: 2029, heightMm: 1956, fuel: "Electric", drivetrain: "AWD" },
    performance: { speed: 75, acceleration: 82, handling: 65, power: 86 },
    parts: lightningParts,
  },
  {
    id: "honda-civic-type-r",
    name: "Civic Type R",
    brand: "Honda",
    year: 2023,
    type: "Hatchback",
    country: "Japan",
    engine: "2.0L Turbo 4-Cyl",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 5.4, horsepower: 329, torqueNm: 420, weightKg: 1429, lengthMm: 4596, widthMm: 1890, heightMm: 1419, fuel: "Petrol", drivetrain: "FWD" },
    performance: { speed: 80, acceleration: 75, handling: 94, power: 78 },
    parts: civicParts,
  },
  {
    id: "range-rover-sport",
    name: "Range Rover Sport",
    brand: "Land Rover",
    year: 2024,
    type: "SUV",
    country: "UK",
    engine: "3.0L I6 MHEV",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1592198084033-aade902d1aae?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 5.3, horsepower: 395, torqueNm: 550, weightKg: 2145, lengthMm: 4959, widthMm: 2004, heightMm: 1820, fuel: "Hybrid", drivetrain: "AWD" },
    performance: { speed: 78, acceleration: 77, handling: 72, power: 82 },
    parts: rangeroverParts,
  },
  {
    id: "hyundai-ioniq5-n",
    name: "Ioniq 5 N",
    brand: "Hyundai",
    year: 2024,
    type: "EV",
    country: "South Korea",
    engine: "Dual-Motor Electric",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1571607388263-1044f9ea01dd?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 3.4, horsepower: 641, torqueNm: 740, weightKg: 2232, lengthMm: 4635, widthMm: 1890, heightMm: 1605, fuel: "Electric", drivetrain: "AWD" },
    performance: { speed: 85, acceleration: 89, handling: 84, power: 88 },
    parts: ioniqParts,
  },
  {
    id: "volvo-ex90",
    name: "EX90",
    brand: "Volvo",
    year: 2024,
    type: "SUV",
    country: "Sweden",
    engine: "Twin-Motor Electric",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 4.9, horsepower: 408, torqueNm: 770, weightKg: 2736, lengthMm: 4953, widthMm: 1964, heightMm: 1744, fuel: "Electric", drivetrain: "AWD" },
    performance: { speed: 78, acceleration: 80, handling: 74, power: 82 },
    parts: volvoParts,
  },
  {
    id: "mazda-mx5",
    name: "MX-5 Miata",
    brand: "Mazda",
    year: 2024,
    type: "Coupe",
    country: "Japan",
    engine: "2.0L SKYACTIV-G",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 6.5, horsepower: 184, torqueNm: 205, weightKg: 1009, lengthMm: 3915, widthMm: 1735, heightMm: 1235, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 72, acceleration: 70, handling: 95, power: 65 },
    parts: mazdaParts,
  },

  // ── American Muscle ──────────────────────────────────────────────────────────

  {
    id: "dodge-challenger-hellcat",
    name: "Challenger SRT Hellcat",
    brand: "Dodge",
    year: 2023,
    type: "Coupe",
    country: "USA",
    engine: "6.2L Supercharged HEMI V8",
    popular: true,
    thumbnail: "https://images.unsplash.com/photo-1617531653332-bd46c16f4d55?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 3.6, horsepower: 717, torqueNm: 881, weightKg: 1942, lengthMm: 5024, widthMm: 1923, heightMm: 1400, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 88, acceleration: 89, handling: 72, power: 94 },
    parts: challengerParts,
  },
  {
    id: "dodge-charger-hellcat",
    name: "Charger SRT Hellcat",
    brand: "Dodge",
    year: 2023,
    type: "Sedan",
    country: "USA",
    engine: "6.2L Supercharged HEMI V8",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1563720221966-4caed2820f7f?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 3.6, horsepower: 717, torqueNm: 881, weightKg: 2019, lengthMm: 5092, widthMm: 1904, heightMm: 1456, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 87, acceleration: 88, handling: 70, power: 94 },
    parts: chargerParts,
  },
  {
    id: "ford-mustang-gt500",
    name: "Mustang Shelby GT500",
    brand: "Ford",
    year: 2023,
    type: "Coupe",
    country: "USA",
    engine: "5.2L Supercharged V8",
    popular: true,
    thumbnail: "https://images.unsplash.com/photo-1547744152-14d985cb937f?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 3.3, horsepower: 760, torqueNm: 847, weightKg: 1918, lengthMm: 4804, widthMm: 1916, heightMm: 1381, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 91, acceleration: 93, handling: 84, power: 96 },
    parts: mustangGT500Parts,
  },
  {
    id: "chevrolet-corvette-z06",
    name: "Corvette C8 Z06",
    brand: "Chevrolet",
    year: 2023,
    type: "Coupe",
    country: "USA",
    engine: "5.5L Flat-Plane V8",
    popular: true,
    thumbnail: "https://images.unsplash.com/photo-1611007066558-91ead4bdaff0?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 2.6, horsepower: 670, torqueNm: 623, weightKg: 1524, lengthMm: 4630, widthMm: 1966, heightMm: 1234, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 93, acceleration: 95, handling: 96, power: 91 },
    parts: corvetteZ06Parts,
  },

  // ── JDM Legends ──────────────────────────────────────────────────────────────

  {
    id: "nissan-gtr",
    name: "GT-R",
    brand: "Nissan",
    year: 2024,
    type: "Coupe",
    country: "Japan",
    engine: "3.8L Twin-Turbo V6",
    popular: true,
    thumbnail: "https://images.unsplash.com/photo-1544550581-5f7ceaf7f992?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 2.7, horsepower: 565, torqueNm: 637, weightKg: 1752, lengthMm: 4710, widthMm: 1895, heightMm: 1370, fuel: "Petrol", drivetrain: "AWD" },
    performance: { speed: 92, acceleration: 94, handling: 91, power: 88 },
    parts: gtrParts,
  },
  {
    id: "mitsubishi-evo-x",
    name: "Lancer Evolution X",
    brand: "Mitsubishi",
    year: 2015,
    type: "Sedan",
    country: "Japan",
    engine: "2.0L Turbo 4-Cyl",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1509814046017-3f8cbb5e6f64?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 4.4, horsepower: 291, torqueNm: 366, weightKg: 1560, lengthMm: 4495, widthMm: 1810, heightMm: 1480, fuel: "Petrol", drivetrain: "AWD" },
    performance: { speed: 80, acceleration: 83, handling: 93, power: 74 },
    parts: evoXParts,
  },
  {
    id: "subaru-wrx-sti",
    name: "WRX STI",
    brand: "Subaru",
    year: 2021,
    type: "Sedan",
    country: "Japan",
    engine: "2.5L Boxer Turbo",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1603386329225-868f9b1ee6c9?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 4.8, horsepower: 310, torqueNm: 407, weightKg: 1533, lengthMm: 4595, widthMm: 1795, heightMm: 1470, fuel: "Petrol", drivetrain: "AWD" },
    performance: { speed: 78, acceleration: 79, handling: 91, power: 73 },
    parts: wrxstiParts,
  },
  {
    id: "nissan-400z",
    name: "400Z",
    brand: "Nissan",
    year: 2024,
    type: "Coupe",
    country: "Japan",
    engine: "3.0L Twin-Turbo V6",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1616455579100-2ceaa4eb2d37?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 4.5, horsepower: 400, torqueNm: 475, weightKg: 1587, lengthMm: 4382, widthMm: 1848, heightMm: 1315, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 82, acceleration: 81, handling: 85, power: 78 },
    parts: nissanZParts,
  },
  {
    id: "acura-nsx-type-s",
    name: "NSX Type S",
    brand: "Acura",
    year: 2022,
    type: "Hypercar",
    country: "Japan",
    engine: "3.5L V6 Sport Hybrid",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1555791946-3b54e2e0d7f7?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 2.9, horsepower: 600, torqueNm: 667, weightKg: 1725, lengthMm: 4470, widthMm: 1940, heightMm: 1215, fuel: "Hybrid", drivetrain: "AWD" },
    performance: { speed: 91, acceleration: 92, handling: 93, power: 89 },
    parts: nsxParts,
  },

  // ── European Performance ──────────────────────────────────────────────────────

  {
    id: "aston-martin-vantage",
    name: "Vantage",
    brand: "Aston Martin",
    year: 2024,
    type: "Coupe",
    country: "UK",
    engine: "4.0L AMG Twin-Turbo V8",
    popular: false,
    thumbnail: "", // previous photo showed unrelated content; branded tile until a real shot is curated
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 3.4, horsepower: 656, torqueNm: 800, weightKg: 1545, lengthMm: 4370, widthMm: 1942, heightMm: 1273, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 90, acceleration: 91, handling: 90, power: 91 },
    parts: vantageParts,
  },
  {
    id: "mercedes-amg-gt63",
    name: "AMG GT 63 S",
    brand: "Mercedes",
    year: 2024,
    type: "Sedan",
    country: "Germany",
    engine: "4.0L Biturbo V8",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 3.2, horsepower: 630, torqueNm: 900, weightKg: 2045, lengthMm: 5051, widthMm: 1954, heightMm: 1438, fuel: "Hybrid", drivetrain: "AWD" },
    performance: { speed: 90, acceleration: 91, handling: 83, power: 90 },
    parts: amgGT63Parts,
  },
  {
    id: "jaguar-ftype-svr",
    name: "F-Type SVR",
    brand: "Jaguar",
    year: 2022,
    type: "Coupe",
    country: "UK",
    engine: "5.0L Supercharged V8",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1621135802920-133df287f89c?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 3.5, horsepower: 575, torqueNm: 700, weightKg: 1665, lengthMm: 4473, widthMm: 1923, heightMm: 1311, fuel: "Petrol", drivetrain: "AWD" },
    performance: { speed: 89, acceleration: 90, handling: 86, power: 88 },
    parts: ftypeParts,
  },
  {
    id: "alfa-giulia-qv",
    name: "Giulia Quadrifoglio",
    brand: "Alfa Romeo",
    year: 2023,
    type: "Sedan",
    country: "Italy",
    engine: "2.9L Biturbo V6",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1548200338-a5cf31e5048f?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 3.9, horsepower: 505, torqueNm: 600, weightKg: 1524, lengthMm: 4643, widthMm: 1876, heightMm: 1436, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 87, acceleration: 88, handling: 94, power: 85 },
    parts: giuliaParts,
  },
  {
    id: "bmw-m4",
    name: "M4 Competition",
    brand: "BMW",
    year: 2024,
    type: "Coupe",
    country: "Germany",
    engine: "3.0L S58 Twin-Turbo I6",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 3.9, horsepower: 503, torqueNm: 650, weightKg: 1725, lengthMm: 4794, widthMm: 1887, heightMm: 1393, fuel: "Petrol", drivetrain: "AWD" },
    performance: { speed: 87, acceleration: 86, handling: 91, power: 86 },
    parts: m4Parts,
  },
  {
    id: "mercedes-c63-e",
    name: "C 63 S E Performance",
    brand: "Mercedes",
    year: 2024,
    type: "Sedan",
    country: "Germany",
    engine: "2.0L Turbo + Electric",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1579040014274-09d16c58fa65?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 3.4, horsepower: 671, torqueNm: 1020, weightKg: 2111, lengthMm: 4751, widthMm: 1820, heightMm: 1437, fuel: "Hybrid", drivetrain: "AWD" },
    performance: { speed: 87, acceleration: 90, handling: 82, power: 90 },
    parts: c63Parts,
  },

  // ── McLaren Lineup ────────────────────────────────────────────────────────────

  {
    id: "mclaren-570s",
    name: "570S",
    brand: "McLaren",
    year: 2019,
    type: "Coupe",
    country: "UK",
    engine: "3.8L Twin-Turbo V8",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1558618706-64b0f2cf5c0f?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 3.2, horsepower: 562, torqueNm: 600, weightKg: 1313, lengthMm: 4530, widthMm: 2095, heightMm: 1202, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 90, acceleration: 91, handling: 94, power: 87 },
    parts: mclaren570Parts,
  },
  {
    id: "mclaren-p1",
    name: "P1",
    brand: "McLaren",
    year: 2015,
    type: "Hypercar",
    country: "UK",
    engine: "3.8L Twin-Turbo Hybrid",
    popular: true,
    thumbnail: "https://images.unsplash.com/photo-1536700503279-4c00a0e0e7a7?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 2.8, horsepower: 903, torqueNm: 900, weightKg: 1395, lengthMm: 4588, widthMm: 2096, heightMm: 1188, fuel: "Hybrid", drivetrain: "RWD" },
    performance: { speed: 97, acceleration: 97, handling: 97, power: 98 },
    parts: mclarenP1Parts,
  },
  {
    id: "mclaren-720s",
    name: "720S",
    brand: "McLaren",
    year: 2023,
    type: "Hypercar",
    country: "UK",
    engine: "4.0L Twin-Turbo V8",
    popular: true,
    thumbnail: "https://images.unsplash.com/photo-1617469767053-d3b523a0b982?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 2.9, horsepower: 710, torqueNm: 770, weightKg: 1283, lengthMm: 4544, widthMm: 2052, heightMm: 1196, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 96, acceleration: 96, handling: 96, power: 95 },
    parts: mclaren720Parts,
  },
  {
    id: "mclaren-senna",
    name: "Senna",
    brand: "McLaren",
    year: 2019,
    type: "Hypercar",
    country: "UK",
    engine: "4.0L Twin-Turbo V8",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1558618708-bfb2c9b8acfa?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 2.7, horsepower: 800, torqueNm: 800, weightKg: 1198, lengthMm: 4744, widthMm: 2158, heightMm: 1220, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 96, acceleration: 97, handling: 99, power: 97 },
    parts: mclarenSennaParts,
  },

  // ── Italian Hypercars ─────────────────────────────────────────────────────────

  {
    id: "ferrari-488-pista",
    name: "488 Pista",
    brand: "Ferrari",
    year: 2020,
    type: "Hypercar",
    country: "Italy",
    engine: "3.9L Twin-Turbo V8",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 2.85, horsepower: 711, torqueNm: 770, weightKg: 1280, lengthMm: 4605, widthMm: 2020, heightMm: 1206, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 95, acceleration: 96, handling: 97, power: 95 },
    parts: ferrari488Parts,
  },
  {
    id: "lamborghini-huracan-sto",
    name: "Huracán STO",
    brand: "Lamborghini",
    year: 2023,
    type: "Hypercar",
    country: "Italy",
    engine: "5.2L V10 NA",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1545396830-a0ab6b52426e?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 3.0, horsepower: 630, torqueNm: 565, weightKg: 1339, lengthMm: 4459, widthMm: 1933, heightMm: 1165, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 93, acceleration: 93, handling: 98, power: 90 },
    parts: huracanParts,
  },
  {
    id: "pagani-huayra-bc",
    name: "Huayra BC",
    brand: "Pagani",
    year: 2020,
    type: "Hypercar",
    country: "Italy",
    engine: "6.0L AMG Twin-Turbo V12",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1557165898-bbbd5b1f4e91?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 2.8, horsepower: 789, torqueNm: 1100, weightKg: 1218, lengthMm: 4605, widthMm: 2090, heightMm: 1169, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 96, acceleration: 96, handling: 97, power: 96 },
    parts: paganiParts,
  },

  // ── Ultimate Hypercars ────────────────────────────────────────────────────────

  {
    id: "bugatti-chiron",
    name: "Chiron Super Sport",
    brand: "Bugatti",
    year: 2023,
    type: "Hypercar",
    country: "France",
    engine: "8.0L W16 Quad-Turbo",
    popular: true,
    thumbnail: "https://images.unsplash.com/photo-1544540728-9f88f4f7beae?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 2.4, horsepower: 1578, torqueNm: 1600, weightKg: 1995, lengthMm: 4544, widthMm: 2038, heightMm: 1212, fuel: "Petrol", drivetrain: "AWD" },
    performance: { speed: 100, acceleration: 99, handling: 86, power: 100 },
    parts: bugattiParts,
  },
  {
    id: "koenigsegg-agera-rs",
    name: "Agera RS",
    brand: "Koenigsegg",
    year: 2017,
    type: "Hypercar",
    country: "Sweden",
    engine: "5.0L Twin-Turbo V8",
    popular: true,
    thumbnail: "https://images.unsplash.com/photo-1553440569-9da3f355c321?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 2.6, horsepower: 1341, torqueNm: 1371, weightKg: 1395, lengthMm: 4490, widthMm: 2050, heightMm: 1120, fuel: "Petrol", drivetrain: "RWD" },
    performance: { speed: 100, acceleration: 99, handling: 97, power: 100 },
    parts: ageraRSParts,
  },
  {
    id: "koenigsegg-regera",
    name: "Regera",
    brand: "Koenigsegg",
    year: 2022,
    type: "Hypercar",
    country: "Sweden",
    engine: "5.0L V8 + Electric Hybrid",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 2.7, horsepower: 1500, torqueNm: 2000, weightKg: 1628, lengthMm: 4490, widthMm: 2050, heightMm: 1120, fuel: "Hybrid", drivetrain: "RWD" },
    performance: { speed: 99, acceleration: 100, handling: 92, power: 100 },
    parts: regeraParts,
  },
  {
    id: "rimac-nevera",
    name: "Nevera",
    brand: "Rimac",
    year: 2023,
    type: "EV",
    country: "Croatia",
    engine: "Quad-Motor Electric",
    popular: false,
    thumbnail: "https://images.unsplash.com/photo-1620677861765-66e6da6a3cfc?auto=format&fit=crop&w=400&q=80",
    modelUrl: GLB.ferrari,
    specs: { zeroToHundredKmh: 1.81, horsepower: 1914, torqueNm: 2360, weightKg: 2150, lengthMm: 4750, widthMm: 1970, heightMm: 1208, fuel: "Electric", drivetrain: "AWD" },
    performance: { speed: 100, acceleration: 100, handling: 91, power: 100 },
    parts: neveraParts,
  },
];
