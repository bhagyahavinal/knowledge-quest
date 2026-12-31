/**
 * Ontology Knowledge Graph data for CASE #001.
 * Defines Classes, People, Objects, and Locations along with typed,
 * meaningful relationships (IS-A, PRESENT-AT, WORKS-AT, OWNS, etc.)
 * strictly consistent with missionData.js and evidenceData.js.
 *
 * Every instance node links to an explicit OWL-style Class via IS-A
 * so the domain taxonomy has zero dangling instances.
 */

export const ONTOLOGY_CATEGORY_META = {
  class: {
    id: 'class',
    label: 'Classes',
    singular: 'Class',
    color: '#A78BFA',
    border: '#A78BFA',
    bg: 'rgba(167, 139, 250, 0.16)',
    description: 'Abstract domain concepts forming the taxonomy hierarchy.',
  },
  person: {
    id: 'person',
    label: 'People',
    singular: 'Person',
    color: '#06B6D4',
    border: '#06B6D4',
    bg: 'rgba(6, 182, 212, 0.16)',
    description: 'Named human instances involved in the laboratory mystery.',
  },
  object: {
    id: 'object',
    label: 'Objects',
    singular: 'Object',
    color: '#F59E0B',
    border: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.16)',
    description: 'Physical artifacts, devices, and security items in the case.',
  },
  location: {
    id: 'location',
    label: 'Locations',
    singular: 'Location',
    color: '#22C55E',
    border: '#22C55E',
    bg: 'rgba(34, 197, 94, 0.16)',
    description: 'Spatial rooms and corridors linked to verified presence logs.',
  },
};

export const ONTOLOGY_NODES = [
  // ── CLASSES (Top Taxonomy Layers — generously spaced for readability) ──
  {
    id: 'cls-person',
    label: 'Person',
    subtitle: 'Root Class',
    category: 'class',
    position: { x: 260, y: 10 },
    properties: {
      Type: 'OWL Class (Root)',
      Description: 'Any human actor capable of holding roles, locations, or objects.',
      Subclasses: 'Student, Employee',
    },
  },
  {
    id: 'cls-student',
    label: 'Student',
    subtitle: 'Subclass of Person',
    category: 'class',
    position: { x: 100, y: 145 },
    properties: {
      Type: 'OWL Class',
      ParentClass: 'Person',
      Privileges: 'Standard lab badge only (no equipment rack key).',
    },
  },
  {
    id: 'cls-employee',
    label: 'Employee',
    subtitle: 'Subclass of Person',
    category: 'class',
    position: { x: 430, y: 145 },
    properties: {
      Type: 'OWL Class',
      ParentClass: 'Person',
      Privileges: 'Staff credential access to lab equipment racks.',
    },
  },
  {
    id: 'cls-artifact',
    label: 'Physical Item',
    subtitle: 'Root Class',
    category: 'class',
    position: { x: 785, y: 10 },
    properties: {
      Type: 'OWL Class (Root)',
      Description: 'Trackable physical objects or accessories inside the campus domain.',
      Subclasses: 'Electronic Device (direct instances: Student Bag, Access Card)',
    },
  },
  {
    id: 'cls-device',
    label: 'Electronic Device',
    subtitle: 'Subclass of Item',
    category: 'class',
    position: { x: 785, y: 145 },
    properties: {
      Type: 'OWL Class',
      ParentClass: 'Physical Item',
      Description: 'Powered computing or surveillance hardware tracked by asset ID.',
      Instances: 'Laptop (CS-LPT-042), Security Camera',
    },
  },
  {
    id: 'cls-location',
    label: 'Location',
    subtitle: 'Root Class',
    category: 'class',
    position: { x: 1215, y: 145 },
    properties: {
      Type: 'OWL Class (Root)',
      Description: 'Physical room or passage inside Meridian College campus.',
      Instances: 'Computer Laboratory, Classroom, Library, College Corridor',
    },
  },

  // ── PEOPLE (Middle Left Layer) ──
  {
    id: 'rahul',
    label: 'Rahul',
    subtitle: 'Student',
    category: 'person',
    position: { x: 0, y: 315 },
    properties: {
      FullName: 'Rahul Sharma',
      Role: 'Student (3rd Year CS)',
      AccessLevel: 'Standard Student Badge',
      LabExit: '3:15 PM (Verified)',
      AlibiLocation: 'Library (3:22 PM)',
    },
  },
  {
    id: 'priya',
    label: 'Priya',
    subtitle: 'Class Rep',
    category: 'person',
    position: { x: 190, y: 315 },
    properties: {
      FullName: 'Priya Nair',
      Role: 'Class Representative (Student)',
      AccessLevel: 'Standard Student Badge (No Rack Key)',
      LabExit: '3:08 PM (Verified)',
      AlibiLocation: 'Classroom 204 (3:12 PM)',
    },
  },
  {
    id: 'sneha',
    label: 'Sneha',
    subtitle: 'Student',
    category: 'person',
    position: { x: 380, y: 315 },
    properties: {
      FullName: 'Sneha Patel',
      Role: 'Student (3rd Year CS)',
      AccessLevel: 'Standard Student Badge',
      LabExit: '3:20 PM (Verified)',
      AlibiLocation: 'Library Kiosk (3:26 PM)',
    },
  },
  {
    id: 'arjun',
    label: 'Arjun',
    subtitle: 'Lab Assistant',
    category: 'person',
    position: { x: 570, y: 315 },
    properties: {
      FullName: 'Arjun Verma',
      Role: 'Lab Assistant (Employee)',
      AccessLevel: 'Staff Card CARD-STAFF-07 + Rack Key',
      LabEntry: '2:00 PM (Duty Check-In, F-01)',
      RackEvent: '3:48 PM (Verified Unlock, F-07)',
      CorridorCCTV: '3:52 PM (With Padded Case, F-08)',
    },
  },

  // ── OBJECTS (Bottom Center-Left Layer) ──
  {
    id: 'bag',
    label: 'Student Bag',
    subtitle: 'OBJ-BAG-W4',
    category: 'object',
    position: { x: 90, y: 550 },
    properties: {
      AssetCode: 'OBJ-BAG-W4',
      Class: 'Physical Item',
      Owner: 'Rahul Sharma',
      Status: 'Placed near Workstation 4 at 2:15 PM; cleared.',
    },
  },
  {
    id: 'access-card',
    label: 'Access Card',
    subtitle: 'CARD-STAFF-07',
    category: 'object',
    position: { x: 460, y: 550 },
    properties: {
      AssetCode: 'CARD-STAFF-07',
      Class: 'Physical Item (Security Credential)',
      IssuedTo: 'Arjun Verma',
      Privilege: 'Unlocks Lab-B Equipment Rack',
      LastUsed: '3:48 PM inside Lab-B',
    },
  },
  {
    id: 'laptop',
    label: 'Laptop',
    subtitle: 'CS-LPT-042',
    category: 'object',
    position: { x: 760, y: 360 },
    properties: {
      AssetCode: 'CS-LPT-042',
      Class: 'Electronic Device',
      LastSeen: '3:32 PM on Desk 1 (CAM-LAB-01)',
      CurrentStatus: 'Missing as of 4:05 PM',
    },
  },
  {
    id: 'camera',
    label: 'Security Camera',
    subtitle: 'CAM-LAB-01 / COR-02',
    category: 'object',
    position: { x: 820, y: 550 },
    properties: {
      Units: 'CAM-LAB-01 (Lab-B) & CAM-COR-02 (Corridor)',
      Class: 'Electronic Device',
      Status: 'Operational — timestamp verified',
    },
  },

  // ── LOCATIONS (Right Cluster) ──
  {
    id: 'lab',
    label: 'Computer Laboratory',
    subtitle: 'LAB-B',
    category: 'location',
    position: { x: 1080, y: 315 },
    properties: {
      RoomCode: 'BLDG-CS / LAB-B',
      Security: 'RFID Door + Rack Optical Sensor',
      KeyEvent: 'Laptop intact at 3:32 PM; Rack opened at 3:48 PM',
    },
  },
  {
    id: 'classroom',
    label: 'Classroom',
    subtitle: 'Room 204',
    category: 'location',
    position: { x: 1320, y: 315 },
    properties: {
      RoomCode: 'BLDG-CS / RM-204',
      Purpose: 'Attendance desk & council briefing',
      KeyEvent: 'Priya verified present at 3:12 PM',
    },
  },
  {
    id: 'library',
    label: 'Library',
    subtitle: 'Floor 1',
    category: 'location',
    position: { x: 1080, y: 550 },
    properties: {
      RoomCode: 'BLDG-LIB / FL-1',
      Features: 'Book-return desk & print kiosk',
      KeyEvent: 'Rahul (3:22 PM) & Sneha (3:26 PM) verified',
    },
  },
  {
    id: 'corridor',
    label: 'College Corridor',
    subtitle: 'East Wing',
    category: 'location',
    position: { x: 1320, y: 550 },
    properties: {
      RoomCode: 'BLDG-CS / COR-EAST',
      Monitoring: 'Covered by CAM-COR-02',
      KeyEvent: 'Arjun exited with padded case at 3:52 PM',
    },
  },
];

export const ONTOLOGY_EDGES = [
  // ── Class Hierarchy (IS-A Taxonomy) ──
  { id: 'e-stu-per', source: 'cls-student', target: 'cls-person', label: 'IS-A', kind: 'taxonomy', description: 'Every Student is a Person and inherits Person attributes.' },
  { id: 'e-emp-per', source: 'cls-employee', target: 'cls-person', label: 'IS-A', kind: 'taxonomy', description: 'Every Employee is a Person and inherits Person attributes.' },
  { id: 'e-dev-art', source: 'cls-device', target: 'cls-artifact', label: 'IS-A', kind: 'taxonomy', description: 'Every Electronic Device is a specialized Physical Item.' },

  // ── People → Class ──
  { id: 'e-rah-stu', source: 'rahul', target: 'cls-student', label: 'IS-A', kind: 'taxonomy', description: 'Rahul is an instance of the Student class.' },
  { id: 'e-pri-stu', source: 'priya', target: 'cls-student', label: 'IS-A', kind: 'taxonomy', description: 'Priya (Class Rep) is an instance of the Student class.' },
  { id: 'e-sne-stu', source: 'sneha', target: 'cls-student', label: 'IS-A', kind: 'taxonomy', description: 'Sneha is an instance of the Student class.' },
  { id: 'e-arj-emp', source: 'arjun', target: 'cls-employee', label: 'IS-A', kind: 'taxonomy', description: 'Arjun (Lab Assistant) is an instance of the Employee class.' },

  // ── Objects → Class ──
  { id: 'e-lap-dev', source: 'laptop', target: 'cls-device', label: 'IS-A', kind: 'taxonomy', description: 'Missing Laptop (CS-LPT-042) is an instance of Electronic Device.' },
  { id: 'e-cam-dev', source: 'camera', target: 'cls-device', label: 'IS-A', kind: 'taxonomy', description: 'Security Camera is an instance of Electronic Device.' },
  { id: 'e-bag-art', source: 'bag', target: 'cls-artifact', label: 'IS-A', kind: 'taxonomy', description: 'Student Bag (OBJ-BAG-W4) is an instance of Physical Item.' },
  { id: 'e-crd-art', source: 'access-card', target: 'cls-artifact', label: 'IS-A', kind: 'taxonomy', description: 'Access Card (CARD-STAFF-07) is an instance of Physical Item.' },

  // ── Locations → Class ──
  { id: 'e-lab-loc', source: 'lab', target: 'cls-location', label: 'IS-A', kind: 'taxonomy', description: 'Computer Laboratory B is an instance of Location.' },
  { id: 'e-cls-loc', source: 'classroom', target: 'cls-location', label: 'IS-A', kind: 'taxonomy', description: 'Classroom 204 is an instance of Location.' },
  { id: 'e-lib-loc', source: 'library', target: 'cls-location', label: 'IS-A', kind: 'taxonomy', description: 'Central Library is an instance of Location.' },
  { id: 'e-cor-loc', source: 'corridor', target: 'cls-location', label: 'IS-A', kind: 'taxonomy', description: 'College Corridor is an instance of Location.' },

  // ── Spatial & Presence Relations ──
  { id: 'e-rah-lab', source: 'rahul', target: 'lab', label: 'PRESENT-AT (2:05–3:15)', kind: 'spatial', description: 'Verified badge-in at 2:05 PM and badge-out at 3:15 PM (F-01, F-03).' },
  { id: 'e-rah-lib', source: 'rahul', target: 'library', label: 'VERIFIED-AT (3:22)', kind: 'spatial', description: 'Library book-return timestamp confirms Rahul was in the Library (F-04).' },
  { id: 'e-pri-cls', source: 'priya', target: 'classroom', label: 'VERIFIED-AT (3:12)', kind: 'spatial', description: 'Exited Lab-B at 3:08 PM; confirmed in Classroom 204 at 3:12 PM (F-04).' },
  { id: 'e-sne-lib', source: 'sneha', target: 'library', label: 'VERIFIED-AT (3:26)', kind: 'spatial', description: 'Exited Lab-B at 3:20 PM; Library kiosk printed her receipt at 3:26 PM (F-04).' },
  { id: 'e-arj-lab', source: 'arjun', target: 'lab', label: 'WORKS-AT', kind: 'role', description: 'Arjun is the assigned Lab Assistant responsible for Lab-B equipment (F-01).' },
  { id: 'e-arj-cor', source: 'arjun', target: 'corridor', label: 'CAPTURED-AT (3:52)', kind: 'evidence', description: 'Corridor CCTV captured Arjun exiting with a padded equipment case at 3:52 PM (F-08).' },

  // ── Object Interactions ──
  { id: 'e-rah-bag', source: 'rahul', target: 'bag', label: 'OWNS', kind: 'object', description: 'Rahul owns OBJ-BAG-W4, placed near Workstation 4 at 2:15 PM (F-02).' },
  { id: 'e-arj-crd', source: 'arjun', target: 'access-card', label: 'ASSIGNED-CARD', kind: 'object', description: 'CARD-STAFF-07 is exclusively issued to Arjun Verma (F-09).' },
  { id: 'e-crd-lap', source: 'access-card', target: 'laptop', label: 'UNLOCKED-RACK (3:48)', kind: 'evidence', description: 'CARD-STAFF-07 unlocked the rack storing CS-LPT-042 at 3:48 PM (F-07).' },
  { id: 'e-lap-lab', source: 'laptop', target: 'lab', label: 'LAST-SEEN (3:32)', kind: 'evidence', description: 'CAM-LAB-01 confirmed CS-LPT-042 inside Lab-B at 3:32 PM (F-05).' },
  { id: 'e-cam-cor', source: 'camera', target: 'corridor', label: 'MONITORS', kind: 'spatial', description: 'CAM-COR-02 monitors the east College Corridor continuously.' },
  { id: 'e-cam-lab', source: 'camera', target: 'lab', label: 'MONITORS', kind: 'spatial', description: 'CAM-LAB-01 captures automated overhead snapshots of Lab-B Desk 1.' },
];
