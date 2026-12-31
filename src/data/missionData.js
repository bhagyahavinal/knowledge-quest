/**
 * Core mission metadata for CASE #001: THE MISSING LAPTOP.
 * All suspect records, locations, objects, and solution details are kept
 * strictly consistent with evidenceData.js, scriptData.js, and ontologyData.js.
 */

export const MISSION_INFO = {
  id: 'CASE-001',
  code: 'CASE #001',
  title: 'The Missing Laptop',
  subtitle: 'Computer Laboratory B — Meridian College',
  date: 'Friday, Academic Week 8',
  window: '2:00 PM – 4:15 PM',
  assetId: 'CS-LPT-042',
  summary:
    'A high-specification department laptop (Asset ID: CS-LPT-042) disappeared from Computer Laboratory B between the afternoon AI lab session and the evening batch. Four individuals were linked to the lab during this window. Use Scripts to reconstruct the timeline, Ontologies to map entity relationships, and Rule-Based AI Reasoning to separate verified facts from assumptions and identify who is logically responsible.',
  objectives: [
    'Review the mission dossier, suspect profiles, and classified evidence.',
    'Reconstruct the chronological Lab-B incident timeline in the Script Lab.',
    'Explore the domain ontology graph connecting people, objects, locations, and classes.',
    'Execute the Rule-Based Reasoning Engine to detect contradictions and derived inferences.',
    'Submit your final suspect deduction backed by verified evidence.',
  ],
  solution: {
    culpritId: 'arjun',
    culpritName: 'Arjun Verma',
    summary:
      'Verified camera and access-card records prove CS-LPT-042 was still inside Lab-B at 3:32 PM — after Priya (3:08 PM), Rahul (3:15 PM), and Sneha (3:20 PM) had all exited with no re-entry logs. Arjun’s staff Access Card (CARD-STAFF-07) unlocked the equipment rack from inside at 3:48 PM, contradicting his statement that he left Lab-B at 3:40 PM empty-handed. At 3:52 PM, the Corridor Security Camera captured him exiting with a padded equipment case matching the laptop dimensions.',
    keyFactIds: ['F-04', 'F-05', 'F-06', 'F-07', 'F-08', 'W-02'],
  },
};

export const SUSPECTS = [
  {
    id: 'rahul',
    name: 'Rahul Sharma',
    role: 'Student',
    designation: '3rd Year B.Tech (CS)',
    accessLevel: 'Standard Student Badge',
    accent: '#06B6D4',
    initials: 'RS',
    avatarGradient: 'from-cyan-500/30 via-blue-600/20 to-indigo-600/30',
    lastKnownLocation: 'Library (3:22 PM)',
    alibi: 'Attended the AI lab session, left his blue bag near Workstation 4 briefly, then exited Lab-B at 3:15 PM to return a reference textbook to the Library.',
    relevantEvidence: [
      'Badge-in at Lab-B recorded at 2:05 PM; badge-out recorded at 3:15 PM.',
      'No re-entry badge scan recorded after 3:15 PM.',
      'Library desk timestamp confirms textbook return at 3:22 PM.',
      'Laptop was still verified on Desk 1 at 3:32 PM — 17 minutes after Rahul left.',
    ],
    keyNote: 'Presence during the lab session does NOT establish responsibility.',
  },
  {
    id: 'priya',
    name: 'Priya Nair',
    role: 'Class Representative',
    designation: '3rd Year B.Tech (CS) — CR',
    accessLevel: 'Standard Student Badge (No Rack Key)',
    accent: '#A78BFA',
    initials: 'PN',
    avatarGradient: 'from-violet-500/30 via-purple-600/20 to-fuchsia-600/20',
    lastKnownLocation: 'Classroom 204 (3:12 PM)',
    alibi: 'Left Lab-B at 3:08 PM to submit the attendance register in Classroom 204 and attended a student council briefing until 4:00 PM.',
    relevantEvidence: [
      'Badge-out from Lab-B recorded at 3:08 PM with no subsequent re-entry.',
      'Faculty advisor confirms Priya’s arrival in Classroom 204 at 3:12 PM.',
      'A rumor claimed she owned a spare lab key, which is contradicted by the Key Registry.',
      'Laptop was verified intact at 3:32 PM — 24 minutes after Priya exited.',
    ],
    keyNote: 'Always verify uncorroborated rumors against official records.',
  },
  {
    id: 'arjun',
    name: 'Arjun Verma',
    role: 'Lab Assistant',
    designation: 'Department Technical Staff',
    accessLevel: 'Staff Access Card + Equipment Rack Key',
    accent: '#F59E0B',
    initials: 'AV',
    avatarGradient: 'from-amber-500/30 via-orange-600/20 to-rose-600/20',
    lastKnownLocation: 'College Corridor (3:52 PM)',
    alibi: 'Claims he finished the routine equipment check at 3:30 PM, left Lab-B empty-handed at 3:40 PM to talk with security, and returned at 4:05 PM.',
    relevantEvidence: [
      'Assigned staff Access Card CARD-STAFF-07 with equipment rack privileges.',
      'Rack optical sensor logs CARD-STAFF-07 unlocking the rack at 3:48 PM.',
      'Corridor Security Camera logs him exiting at 3:52 PM carrying a padded equipment case.',
      'No exit scan appears between 3:30 PM and 3:48 PM despite his 3:40 PM claim.',
    ],
    keyNote: 'Multiple verified records conflict directly with his stated timeline.',
  },
  {
    id: 'sneha',
    name: 'Sneha Patel',
    role: 'Student',
    designation: '3rd Year B.Tech (CS)',
    accessLevel: 'Standard Student Badge',
    accent: '#22C55E',
    initials: 'SP',
    avatarGradient: 'from-emerald-500/30 via-teal-600/20 to-cyan-600/20',
    lastKnownLocation: 'Library Kiosk (3:26 PM)',
    alibi: 'Exited Lab-B at 3:20 PM to collect printed assignment sheets from the Library kiosk. Realized later she left a notebook tote near Workstation 6.',
    relevantEvidence: [
      'Badge-out from Lab-B recorded at 3:20 PM with no re-entry after 3:20 PM.',
      'Library print kiosk receipt logs her student ID at 3:26 PM.',
      'Her forgotten tote sparked initial suspicion, but contained only notebooks.',
      'Laptop was still verified in Lab-B at 3:32 PM — 12 minutes after Sneha exited.',
    ],
    keyNote: 'A forgotten personal item is circumstantial — not proof of theft.',
  },
];

export const LOCATIONS = [
  {
    id: 'lab',
    name: 'Computer Laboratory B',
    code: 'BLDG-CS / LAB-B',
    description: 'Primary AI computing lab housing 30 workstations, the locked equipment rack, and the automated overhead snapshot camera.',
    keyEvents: 'Session 2:05–3:20 PM; CS-LPT-042 verified at 3:32 PM; rack opened at 3:48 PM.',
  },
  {
    id: 'classroom',
    name: 'Classroom 204',
    code: 'BLDG-CS / RM-204',
    description: 'Adjacent lecture hall used for attendance submission and the 3:12 PM student council briefing.',
    keyEvents: 'Priya verified present from 3:12 PM to 4:00 PM.',
  },
  {
    id: 'library',
    name: 'Central Library',
    code: 'BLDG-LIB / FL-1',
    description: 'Quiet study wing with digital book-return desk and automated ID-authenticated print kiosk.',
    keyEvents: 'Rahul returned a book at 3:22 PM; Sneha printed notes at 3:26 PM.',
  },
  {
    id: 'corridor',
    name: 'College Corridor',
    code: 'BLDG-CS / COR-EAST',
    description: 'East wing passage linking Lab-B to the parking exit, continuously monitored by CAM-COR-02.',
    keyEvents: 'Camera captured Arjun exiting with a padded equipment case at 3:52 PM.',
  },
];

export const OBJECTS = [
  {
    id: 'laptop',
    name: 'Missing Laptop',
    code: 'CS-LPT-042',
    category: 'Electronic Device',
    description: 'Silver 14-inch department AI benchmark laptop stored inside Lab-B’s equipment rack.',
    status: 'Missing as of 4:05 PM',
  },
  {
    id: 'bag',
    name: 'Student Bag',
    code: 'OBJ-BAG-W4',
    category: 'Personal Item',
    description: 'Rahul’s blue backpack placed near Workstation 4 during the lab session and carried out flat at 3:15 PM.',
    status: 'Inspected / Cleared',
  },
  {
    id: 'access-card',
    name: 'Access Card',
    code: 'CARD-STAFF-07',
    category: 'Security Credential',
    description: 'Encrypted staff RFID badge assigned exclusively to Arjun Verma with equipment rack unlock rights.',
    status: 'Logged Rack Unlock @ 3:48 PM',
  },
  {
    id: 'camera',
    name: 'Security Camera',
    code: 'CAM-COR-02 & CAM-LAB-01',
    category: 'Electronic Device',
    description: 'Automated CCTV unit covering the east College Corridor and the Lab-B Desk 1 overhead snapshot feed.',
    status: 'Operational / Timestamp Verified',
  },
];
