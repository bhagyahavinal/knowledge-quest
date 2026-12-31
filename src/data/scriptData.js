/**
 * Scripts Knowledge Representation data for CASE #001,
 * plus the classic Restaurant Script educational example and What-If Simulator scenarios.
 */

export const LAB_SCRIPT_META = {
  title: 'Computer Laboratory Incident Script',
  situation: 'Afternoon AI Lab Session & Post-Lab Equipment Tracking',
  entryConditions: [
    'Lab-B is open for the scheduled afternoon AI practical session.',
    'Authorized students hold valid RFID badges; staff hold equipment rack cards.',
    'Department laptop CS-LPT-042 is assigned to Desk 1 / Equipment Rack.',
  ],
  roles: [
    'Students (Rahul, Priya, Sneha) — attend session, use workstations, exit on schedule.',
    'Lab Assistant (Arjun) — performs equipment checks and secures the rack.',
    'Evening Coordinator — verifies equipment inventory and logs incident reports.',
  ],
  props: [
    'Missing Laptop (CS-LPT-042)',
    'Student Bag (Workstation 4)',
    'Staff Access Card (CARD-STAFF-07)',
    'Security Cameras (CAM-LAB-01 & CAM-COR-02)',
    'RFID Door Reader & Rack Optical Sensor',
  ],
  scenes: [
    'Scene 1: Session Entry & Setup (2:05 – 2:15 PM)',
    'Scene 2: Student Departures (3:08 – 3:20 PM)',
    'Scene 3: Equipment Verification (3:30 – 3:38 PM)',
    'Scene 4: Anomalous Rack Event & Exit (3:48 – 3:52 PM)',
    'Scene 5: Discovery & Reporting (4:05 PM)',
  ],
  results: [
    'Normal expected result: Laptop locked safely inside the rack for the next batch.',
    'Actual case result: Script deviation occurred after Scene 3 — laptop reported missing at 4:05 PM.',
  ],
};

/**
 * Canonical chronological sequence of 6 mission-specific events.
 * Notice: Ordering these events establishes WHEN things happened,
 * NOT who took the laptop by assumption alone.
 */
export const CORRECT_EVENT_SEQUENCE = [
  {
    id: 'evt-1',
    order: 1,
    time: '2:05 PM',
    title: 'Rahul enters Computer Lab-B for the AI session',
    scene: 'Scene 1: Entry',
    detail: 'Verified student RFID badge-in initiates the afternoon laboratory session script.',
    entity: 'Rahul • Lab-B',
  },
  {
    id: 'evt-2',
    order: 2,
    time: '2:15 PM',
    title: 'Rahul places his student bag near Workstation 4',
    scene: 'Scene 1: Setup',
    detail: 'Standard lab routine: personal bags are set beside desks during practical work.',
    entity: 'Rahul • Student Bag',
  },
  {
    id: 'evt-3',
    order: 3,
    time: '3:08 – 3:20 PM',
    title: 'Priya, Rahul, and Sneha exit Lab-B after the session',
    scene: 'Scene 2: Departure',
    detail: 'Verified badge-out logs confirm all three students leave for Classroom 204 and the Library.',
    entity: 'Students • RFID Exit',
  },
  {
    id: 'evt-4',
    order: 4,
    time: '3:30 – 3:32 PM',
    title: 'Equipment check runs & camera confirms laptop in Lab-B',
    scene: 'Scene 3: Verification',
    detail: 'Arjun logs routine checks; CAM-LAB-01 independently captures CS-LPT-042 intact on Desk 1.',
    entity: 'Arjun • Laptop • Camera',
  },
  {
    id: 'evt-5',
    order: 5,
    time: '3:48 – 3:52 PM',
    title: 'Rack unlocks via staff card; padded case exits to corridor',
    scene: 'Scene 4: Anomaly',
    detail: 'After the door latches (3:38 PM), CARD-STAFF-07 unlocks the rack; corridor CCTV logs Arjun exiting.',
    entity: 'Access Card • Corridor',
  },
  {
    id: 'evt-6',
    order: 6,
    time: '4:05 PM',
    title: 'Missing laptop is discovered and officially reported',
    scene: 'Scene 5: Result',
    detail: 'Evening batch coordinator finds the rack empty and files Incident Ticket #419.',
    entity: 'Coordinator • Laptop',
  },
];

// Deterministic shuffled order so the puzzle is immediately engaging on first load
export const INITIAL_SHUFFLED_IDS = [
  'evt-4',
  'evt-2',
  'evt-6',
  'evt-1',
  'evt-5',
  'evt-3',
];

export const RESTAURANT_SCRIPT = {
  title: 'Classic Example: Restaurant Script (Schank & Abelson, 1977)',
  summary:
    'The classic AI benchmark script explains how humans effortlessly fill in unstated steps during a familiar restaurant visit.',
  components: [
    {
      name: 'Entry Conditions',
      icon: 'door',
      items: ['Customer is hungry.', 'Customer has money.', 'Restaurant is open.'],
    },
    {
      name: 'Roles',
      icon: 'users',
      items: ['Customer', 'Host / Waiter', 'Chef', 'Cashier'],
    },
    {
      name: 'Props',
      icon: 'box',
      items: ['Menu', 'Table & Chairs', 'Food & Plates', 'Bill & Payment Card'],
    },
    {
      name: 'Scenes',
      icon: 'layers',
      items: [
        '1. Entering — walk in, greet host, take a seat.',
        '2. Ordering — read menu, call waiter, place order.',
        '3. Eating — food arrives, eat meal, request water.',
        '4. Exiting — ask for bill, pay cashier, leave tip, exit.',
      ],
    },
    {
      name: 'Results',
      icon: 'check',
      items: ['Customer is no longer hungry.', 'Customer has less money.', 'Restaurant earned revenue.'],
    },
  ],
};

/**
 * Hypothetical What-If Scenarios.
 * Clearly labeled as hypothetical simulations — NEVER presented as verified facts.
 */
export const WHAT_IF_SCENARIOS = [
  {
    id: 'baseline',
    label: 'Baseline Case Script (No Change)',
    modifiedEvent: 'Original verified sequence',
    status: 'incomplete',
    affectedScene: 'Scene 4: Anomalous Rack Event',
    explanation:
      'In the baseline case, the lab script breaks its expected Result ("laptop safely secured"). Between Scene 3 (3:32 PM verification) and Scene 5 (4:05 PM report), an unexpected rack unlock occurs at 3:48 PM without a matching exit record.',
    ruleImpact: 'Triggers the Anomaly & Contradiction detection rules in the AI Reasoning Engine.',
    isHypothetical: false,
    affectedFactIds: ['F-05', 'F-06', 'F-07', 'F-08'],
    comparison: {
      suspectPool: '1 supported suspect (Arjun Verma)',
      scriptOutcome: 'Deviated (Missing Laptop reported)',
      alibiConflicts: 'Direct conflict: W-02 vs F-07 & F-08',
      certainty: 'High (Converging verified records)',
    },
  },
  {
    id: 'no-camera',
    label: 'What if CAM-LAB-01 was offline at 3:32 PM?',
    modifiedEvent: 'Hypothetical: Remove 3:32 PM camera confirmation',
    status: 'ambiguous',
    affectedScene: 'Scene 3: Verification',
    explanation:
      'Without the independent 3:32 PM camera snapshot, the script loses proof that the laptop survived past student departures. Rahul, Priya, and Sneha could NO LONGER be eliminated strictly by timestamp — widening the suspect pool from 1 to 4.',
    ruleImpact: 'Temporal Elimination Rule (RULE-5) weakens due to missing verified evidence.',
    isHypothetical: true,
    affectedFactIds: ['F-05'],
    comparison: {
      suspectPool: '4 unresolved suspects (widened +3)',
      scriptOutcome: 'Timeline gap between 3:08 PM & 3:48 PM',
      alibiConflicts: 'W-02 remains, but earlier window opens',
      certainty: 'Low — insufficient elimination proof',
    },
  },
  {
    id: 'student-reentry',
    label: 'What if a student re-entered at 3:42 PM?',
    modifiedEvent: 'Hypothetical: Insert RFID badge-in by Sneha at 3:42 PM',
    status: 'contradicted',
    affectedScene: 'Scene 3 → Scene 4 Transition',
    explanation:
      'If a verified student badge-in occurred at 3:42 PM, Scene 3 (door latched with zero external entries) would become invalid. However, physical access to the locked rack still requires a staff Access Card unless a key-sharing event occurred.',
    ruleImpact: 'Adds a second person with room presence — still distinguishes room access from rack access (RULE-3).',
    isHypothetical: true,
    affectedFactIds: ['F-03', 'F-06'],
    comparison: {
      suspectPool: '2 persons present after 3:32 PM',
      scriptOutcome: 'F-06 ("zero external entries") invalidated',
      alibiConflicts: 'Adds question of shared/stolen badge',
      certainty: 'Medium — rack key still points to CARD-STAFF-07',
    },
  },
  {
    id: 'no-report',
    label: 'What if the rack was locked & laptop stayed inside?',
    modifiedEvent: 'Hypothetical: Normal script completion at 4:05 PM',
    status: 'normal',
    affectedScene: 'Scene 5: Result',
    explanation:
      'If the equipment check returned CS-LPT-042 to the rack and no unauthorized 3:48 PM unlock occurred, the Computer Lab Script would achieve its standard expected Result — no incident ticket or investigation would be triggered.',
    ruleImpact: 'Zero contradictions; no anomaly flag raised by the AI engine.',
    isHypothetical: true,
    affectedFactIds: ['F-07', 'F-08', 'F-10'],
    comparison: {
      suspectPool: '0 suspects (no incident occurred)',
      scriptOutcome: 'Expected normal script completion',
      alibiConflicts: 'None detected (0 conflicts)',
      certainty: 'High — normal baseline satisfied',
    },
  },
  {
    id: 'corridor-empty',
    label: 'What if Arjun exited empty-handed at 3:40 PM?',
    modifiedEvent: 'Hypothetical: Align corridor CCTV with Arjun’s statement',
    status: 'ambiguous',
    affectedScene: 'Scene 4: Exit Verification',
    explanation:
      'If Corridor CCTV confirmed Arjun exited empty-handed at 3:40 PM, his witness statement would be corroborated — leaving the 3:48 PM rack unlock as an unresolved mystery (e.g., stolen/cloned badge card or hidden accomplice).',
    ruleImpact: 'Resolves Witness-vs-CCTV contradiction (CON-1), opening a Card Compromise hypothesis.',
    isHypothetical: true,
    affectedFactIds: ['F-08', 'W-02'],
    comparison: {
      suspectPool: 'Unresolved (cardholder cleared on CCTV)',
      scriptOutcome: 'Unexplained 3:48 PM rack unlock event',
      alibiConflicts: 'CON-1 removed; shifts to badge-theft check',
      certainty: 'Low — requires credential audit',
    },
  },
];
