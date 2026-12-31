import { EVIDENCE_ITEMS } from './evidenceData.js';
import { MISSION_INFO, OBJECTS, LOCATIONS, SUSPECTS } from './missionData.js';
import { ONTOLOGY_NODES, ONTOLOGY_EDGES } from './ontologyData.js';
import { CORRECT_EVENT_SEQUENCE, LAB_SCRIPT_META, INITIAL_SHUFFLED_IDS, WHAT_IF_SCENARIOS } from './scriptData.js';
import { INFERENCE_RULES, REASONING_RULES } from '../logic/reasoningEngine.js';

const ruleForLead = (signalPredicate, name, condition) => ({
  id: `LEAD-${signalPredicate.toUpperCase()}`,
  name,
  condition,
  action: 'Then derive a potential investigative lead for follow-up; this does not establish guilt.',
  premises: [
    { subject: '?person', predicate: 'used-credential', object: '?resource' },
    { subject: '?person', predicate: signalPredicate, object: '?item' },
  ],
  conclusion: { subject: '?person', predicate: 'potential-lead', object: '?item' },
});

function makeOntology(id, suspects, location, object) {
  const nodes = [
    { id: `${id}-person-class`, label: 'Person', subtitle: 'Root class', category: 'class', position: { x: 260, y: 30 }, properties: { Description: 'Human entities in the case.' } },
    { id: `${id}-object-class`, label: 'Case Object', subtitle: 'Tracked entity', category: 'class', position: { x: 760, y: 30 }, properties: { Description: 'The asset or information at the centre of the case.' } },
    ...suspects.map((person, index) => ({ id: person.id, label: person.name.split(' ')[0], subtitle: person.role, category: 'person', position: { x: index * 190, y: 250 }, properties: { FullName: person.name, Role: person.role, Access: person.accessLevel } })),
    { id: object.id, label: object.name, subtitle: object.code, category: 'object', position: { x: 730, y: 280 }, properties: { Status: object.status, Description: object.description } },
    { id: location.id, label: location.name, subtitle: location.code, category: 'location', position: { x: 1050, y: 280 }, properties: { Description: location.description } },
  ];
  const edges = [
    ...suspects.map((person, index) => ({ id: `${id}-person-${index}`, source: person.id, target: `${id}-person-class`, label: 'IS-A', kind: 'taxonomy', description: `${person.name} is classified as a Person in this case.` })),
    { id: `${id}-obj-type`, source: object.id, target: `${id}-object-class`, label: 'IS-A', kind: 'taxonomy', description: `${object.name} is a tracked case object.` },
    { id: `${id}-at`, source: object.id, target: location.id, label: 'LOCATED-AT', kind: 'spatial', description: `${object.name} was recorded at ${location.name} in the case timeline.` },
    ...suspects.map((person, index) => ({ id: `${id}-relation-${index}`, source: person.id, target: location.id, label: person.id === suspects[0].id ? 'HAS-ACCESS' : 'ASSOCIATED-WITH', kind: 'role', description: `Case records associate ${person.name} with ${location.name}; relationship is not proof of responsibility.` })),
  ];
  return { nodes, edges };
}

function makeScenario(config) {
  const suspects = config.people.map((person, index) => ({
    id: `${config.id.toLowerCase()}-${person.key}`,
    name: person.name,
    role: person.role,
    designation: person.role,
    accessLevel: person.access,
    accent: ['#06B6D4', '#A78BFA', '#F59E0B', '#22C55E'][index % 4],
    initials: person.name.split(' ').map((part) => part[0]).join(''),
    avatarGradient: 'from-cyan-500/30 to-indigo-600/30',
    lastKnownLocation: person.location,
    alibi: person.alibi,
    relevantEvidence: [],
    keyNote: 'Presence and access are not evidence of intent.',
  }));
  const location = { id: `${config.id.toLowerCase()}-location`, name: config.location, code: config.locationCode, description: config.locationDescription, keyEvents: config.window };
  const object = { id: `${config.id.toLowerCase()}-target`, name: config.objectName, code: config.objectCode, category: config.objectCategory, description: config.objectDescription, status: config.status };
  const evidence = config.records(suspects, location, object);
  const ontology = makeOntology(config.id.toLowerCase(), suspects, location, object);
  suspects.forEach((person) => {
    person.relevantEvidence = evidence.filter((item) => item.entityIds.includes(person.id)).map((item) => item.detail);
  });
  const events = config.events.map((event, index) => ({
    id: `${config.id.toLowerCase()}-event-${index + 1}`,
    order: index + 1,
    time: event.time,
    title: event.title,
    scene: event.scene,
    detail: event.detail,
    entity: event.entity,
    dependsOn: index ? [`${config.id.toLowerCase()}-event-${index}`] : [],
  }));
  const scriptMeta = {
    title: `${config.title} Incident Script`,
    situation: config.summary,
    entryConditions: [`${config.location} is operating during the investigation window.`, `${object.name} is recorded in the case inventory.`],
    roles: suspects.map((person) => `${person.role}: ${person.name}.`),
    props: [object.name, ...config.props],
    scenes: [...new Set(events.map((event) => event.scene))],
    results: ['Expected state is derived from the verified records; event order alone does not identify responsibility.'],
  };
  const customRule = ruleForLead(config.signal, config.ruleName, config.ruleCondition);
  return {
    id: config.id,
    code: config.code,
    title: config.title,
    subtitle: config.subtitle,
    date: config.date,
    window: config.window,
    assetId: object.code,
    summary: config.summary,
    description: config.summary,
    difficulty: config.difficulty,
    objectives: [
      'Review the case dossier and classify evidence reliability.',
      'Reconstruct the timeline in the Script Lab.',
      'Inspect the case ontology and its relationships.',
      'Run the rule-based inference engine and inspect the proof references.',
      'Submit a supported investigative lead with remaining uncertainty noted.',
    ],
    solution: { summary: 'The engine derives a supported lead from the selected case records. This is not a finding of guilt.', keyFactIds: [] },
    suspects,
    locations: [location],
    objects: [object],
    evidence,
    ontologyNodes: ontology.nodes,
    ontologyEdges: ontology.edges,
    events,
    scriptMeta,
    initialEventIds: events.map((event) => event.id).reverse(),
    whatIfScenarios: [{
      id: 'baseline',
      label: 'Observed case record',
      modifiedEvent: 'Current evidence-backed timeline',
      status: 'review',
      affectedScene: 'All recorded scenes',
      explanation: 'This sequence represents the current fictional case file. It is not a claim that every event or actor has been independently proven.',
      ruleImpact: `Applies ${customRule.name} and the shared contradiction checks.`,
      isHypothetical: false,
      affectedFactIds: evidence.filter((item) => item.type === 'fact').slice(0, 4).map((item) => item.id),
      comparison: {
        suspectPool: `${suspects.length} persons in the case`,
        scriptOutcome: 'Chronology available for review',
        alibiConflicts: `${evidence.filter((item) => item.type === 'witness').length} witness record(s) require corroboration`,
        certainty: 'Evidence support only; uncertainty remains',
      },
    }],
    rules: [...INFERENCE_RULES.filter((rule) => rule.id !== 'FWD-LEAD'), customRule, INFERENCE_RULES.find((rule) => rule.id === 'FWD-CONFLICT')],
    displayRules: [
      ...REASONING_RULES.filter((rule) => rule.id !== 'RULE-5'),
      { id: customRule.id, name: customRule.name, condition: `IF ${customRule.condition}`, action: customRule.action },
      { id: 'RULE-5', name: 'Evidence Convergence', condition: 'IF independent records converge on an entity', action: 'THEN rank a supported lead while preserving alternative explanations.' },
    ],
    scoring: { briefing: 10, script: 30, ontology: 20, reasoning: 20, deduction: 20 },
    status: 'active',
  };
}

const extraCases = [
  makeScenario({
    id: 'CASE-002', code: 'CASE #002', title: 'The Mysterious Server Breach',
    subtitle: 'Meridian College · Central Records Server', date: 'Monday, Academic Week 9',
    window: '8:45 PM – 10:40 PM', difficulty: 'Advanced',
    summary: 'Confidential academic records were changed after suspicious access to a college server. Review authentication logs, network records, permissions, and conflicting testimony; identify what is supported without treating an IP address alone as identity.',
    location: 'Central Server Room', locationCode: 'IT / SRV-01', locationDescription: 'Restricted server room housing the academic records system.',
    objectName: 'Academic Records Database', objectCode: 'DB-ACAD-01', objectCategory: 'Digital Record',
    objectDescription: 'Student academic records whose modification is reported in the incident ticket.', status: 'Modified; audit pending',
    signal: 'transferred-target-data', ruleName: 'Credential + Data Transfer Convergence',
    ruleCondition: 'a credential-use record and an independent outbound transfer record identify the same person and target data',
    people: [
      { key: 'maya', name: 'Maya Sen', role: 'Systems Administrator', access: 'Privileged server account', location: 'Server room (10:26 PM)', alibi: 'Says her maintenance session ended at 10:10 PM.' },
      { key: 'dev', name: 'Dev Malhotra', role: 'Registrar', access: 'Records application access', location: 'Registrar office', alibi: 'Reports finishing an approved records correction before 9:30 PM.' },
      { key: 'noor', name: 'Noor Ali', role: 'Network Analyst', access: 'Read-only monitoring access', location: 'Network operations centre', alibi: 'Was monitoring an unrelated network alert.' },
    ],
    objectDescription: 'Database audit export and immutable checksums are available for review.',
    props: ['Authentication service', 'Firewall export', 'Admin token', 'Audit snapshot'],
    records: (people, place, target) => [
      { id: 'S2-F01', type: 'fact', title: 'Database Snapshot Before Changes', timestamp: '9:02 PM', source: 'Signed database audit', entityIds: [target.id, place.id], detail: 'Checksum snapshot records the target database before the reported changes.', reliability: 'High (Signed System Log)', claims: [{ subject: target.id, predicate: 'verified-present', object: place.id, time: '9:02 PM' }] },
      { id: 'S2-F02', type: 'fact', title: 'Privileged Session Token Accepted', timestamp: '10:18 PM', source: 'Authentication audit', entityIds: [people[0].id, place.id], detail: 'A privileged token assigned to Maya was accepted by the server. Token use does not independently identify the operator.', reliability: 'High (Automated Log)', claims: [{ subject: people[0].id, predicate: 'used-credential', object: 'server-token', time: '10:18 PM' }] },
      { id: 'S2-F03', type: 'fact', title: 'Outbound Archive Transfer', timestamp: '10:21 PM', source: 'Firewall flow record', entityIds: [people[0].id, target.id], detail: 'An encrypted archive matching the affected records left the server subnet. The source session mapped to the privileged token; recipient identity is unknown.', reliability: 'High (Timestamped Network Log)', claims: [{ subject: people[0].id, predicate: 'transferred-target-data', object: target.id, time: '10:21 PM' }] },
      { id: 'S2-F04', type: 'fact', title: 'Database Records Modified', timestamp: '10:24 PM', source: 'Immutable database audit', entityIds: [target.id], detail: 'A signed audit trail records changes to several student record fields after the snapshot.', reliability: 'High (Immutable Audit)', claims: [{ subject: target.id, predicate: 'modified', object: 'records', time: '10:24 PM' }] },
      { id: 'S2-F05', type: 'fact', title: 'Server Room Badge Exit', timestamp: '10:26 PM', source: 'Door access log', entityIds: [people[0].id, place.id], detail: 'Maya’s badge records an exit after the token activity. This establishes badge activity, not who carried it.', reliability: 'High (Automated Log)', claims: [{ subject: people[0].id, predicate: 'verified-exit', object: place.id, time: '10:26 PM' }] },
      { id: 'S2-W01', type: 'witness', title: 'Maintenance Session End Claim', timestamp: '10:10 PM (claimed)', source: 'Maya Sen', entityIds: [people[0].id], detail: 'Maya said her maintenance session ended at 10:10 PM; the token and transfer records occur later.', reliability: 'Conflicted (Needs Corroboration)', claims: [{ subject: people[0].id, predicate: 'claimed-departure', object: place.id, time: '10:10 PM' }] },
      { id: 'S2-A01', type: 'assumption', title: 'Unverified External Attacker Theory', timestamp: 'Unverified', source: 'Team chat speculation', entityIds: [target.id], detail: 'A chat message speculates that an outside attacker changed the records; no attribution evidence is attached.', reliability: 'Unverified (Speculation)' },
    ],
    events: [
      { time: '9:02 PM', title: 'Signed database snapshot is created', scene: 'Scene 1 · Baseline', detail: 'A checksum snapshot establishes the pre-incident state.', entity: 'Database · Audit' },
      { time: '10:18 PM', title: 'Privileged token is accepted', scene: 'Scene 2 · Access', detail: 'The authentication record identifies the assigned token, not necessarily its operator.', entity: 'Token · Server' },
      { time: '10:21 PM', title: 'Outbound archive transfer is logged', scene: 'Scene 3 · Network Event', detail: 'Firewall flow shows encrypted bytes leaving the server subnet.', entity: 'Firewall · Records' },
      { time: '10:24 PM', title: 'Database changes are recorded', scene: 'Scene 4 · Modification', detail: 'Immutable audit records show affected fields changed.', entity: 'Database · Audit' },
      { time: '10:40 PM', title: 'Incident is reported to IT response', scene: 'Scene 5 · Discovery', detail: 'Registrar raises a records integrity ticket.', entity: 'Registrar · Ticket' },
    ],
  }),
  makeScenario({
    id: 'CASE-003', code: 'CASE #003', title: 'The Missing Examination Paper',
    subtitle: 'Meridian College · Examination Office', date: 'Thursday, Examination Week',
    window: '7:30 AM – 9:00 AM', difficulty: 'Intermediate',
    summary: 'A sealed examination paper is missing from a secured office before the exam. Compare custody records, access logs, CCTV, and statements while separating documented movement from assumptions.',
    location: 'Examination Office', locationCode: 'ADMIN / EXAM-02', locationDescription: 'Secured office where sealed examination packets are checked and released.',
    objectName: 'Sealed Mathematics Paper', objectCode: 'EXAM-MATH-07', objectCategory: 'Document',
    objectDescription: 'A sealed question-paper packet logged in the morning custody register.', status: 'Missing before release',
    signal: 'moved-target-item', ruleName: 'Access + Document Movement Convergence',
    ruleCondition: 'a restricted-area credential and a separately recorded movement of the target packet identify the same person',
    people: [
      { key: 'leela', name: 'Leela Iyer', role: 'Examination Officer', access: 'Office key and packet register', location: 'Examination Office', alibi: 'Says she handed the packet to the chief invigilator.' },
      { key: 'karan', name: 'Karan Das', role: 'Office Assistant', access: 'Office badge; no packet release authority', location: 'Records corridor', alibi: 'Reports delivering stationery.' },
      { key: 'meera', name: 'Meera Joshi', role: 'Faculty Member', access: 'Scheduled examination access', location: 'Faculty room', alibi: 'Was preparing the exam room.' },
    ],
    props: ['Sealed packet', 'Custody register', 'Office badge', 'Corridor camera'],
    records: (people, place, target) => [
      { id: 'S3-F01', type: 'fact', title: 'Packet Logged in Secure Cabinet', timestamp: '7:35 AM', source: 'Signed custody register', entityIds: [target.id, place.id], detail: 'The packet seal and cabinet inventory were recorded intact at opening.', reliability: 'High (Signed Register)', claims: [{ subject: target.id, predicate: 'verified-present', object: place.id, time: '7:35 AM' }] },
      { id: 'S3-F02', type: 'fact', title: 'Officer Badge Opens Office', timestamp: '8:03 AM', source: 'Access controller', entityIds: [people[0].id, place.id], detail: 'Leela’s badge authenticated at the office door. Authentication alone does not establish packet handling.', reliability: 'High (Automated Log)', claims: [{ subject: people[0].id, predicate: 'used-credential', object: 'office-badge', time: '8:03 AM' }] },
      { id: 'S3-F03', type: 'fact', title: 'Packet Transfer Recorded', timestamp: '8:11 AM', source: 'Two-person register entry', entityIds: [people[0].id, target.id], detail: 'A packet transfer entry signed with Leela’s initials records the target packet leaving the cabinet; recipient signature is blank.', reliability: 'Medium-High (Register Entry)', claims: [{ subject: people[0].id, predicate: 'moved-target-item', object: target.id, time: '8:11 AM' }] },
      { id: 'S3-F04', type: 'fact', title: 'Cabinet Inventory Discrepancy', timestamp: '8:20 AM', source: 'Second officer check', entityIds: [target.id, place.id], detail: 'A second officer records that the packet is not in the cabinet. No conclusion about its destination is made.', reliability: 'High (Witnessed Inventory)', claims: [{ subject: target.id, predicate: 'reported-missing', object: place.id, time: '8:20 AM' }] },
      { id: 'S3-F05', type: 'fact', title: 'Corridor Camera Shows Assistant Empty-Handed', timestamp: '8:14 AM', source: 'CCTV review', entityIds: [people[1].id], detail: 'Karan is visible carrying stationery; no packet is discernible in the footage.', reliability: 'Medium-High (CCTV Review)' },
      { id: 'S3-W01', type: 'witness', title: 'Officer Says Packet Was Handed Over', timestamp: '8:10 AM (claimed)', source: 'Leela Iyer', entityIds: [people[0].id], detail: 'Leela states that she handed the sealed packet to the chief invigilator at 8:10 AM; the register recipient field is blank.', reliability: 'Conflicted (Recipient Unverified)', claims: [{ subject: people[0].id, predicate: 'claimed-departure', object: place.id, time: '8:10 AM' }] },
      { id: 'S3-A01', type: 'assumption', title: 'Rumour About a Student Copy', timestamp: 'Unverified', source: 'Anonymous note', entityIds: [], detail: 'An anonymous note alleges a student had a copy; no source or supporting document is identified.', reliability: 'Unverified (Rumour)' },
    ],
    events: [
      { time: '7:35 AM', title: 'Sealed packet is logged in cabinet', scene: 'Scene 1 · Secure Storage', detail: 'Custody register records the packet seal and cabinet inventory.', entity: 'Packet · Cabinet' },
      { time: '8:03 AM', title: 'Officer badge opens examination office', scene: 'Scene 2 · Access', detail: 'Access control verifies the assigned badge authentication.', entity: 'Officer · Door' },
      { time: '8:11 AM', title: 'Packet movement entry is written', scene: 'Scene 3 · Custody Transfer', detail: 'Register records a packet movement with no recipient signature.', entity: 'Officer · Packet' },
      { time: '8:20 AM', title: 'Second inventory finds cabinet empty', scene: 'Scene 4 · Discovery', detail: 'Second officer documents the missing packet.', entity: 'Inventory · Cabinet' },
      { time: '9:00 AM', title: 'Exam coordinator pauses paper release', scene: 'Scene 5 · Response', detail: 'Coordinator reports the issue and follows exam security procedure.', entity: 'Coordinator · Exam' },
    ],
  }),
  makeScenario({
    id: 'CASE-004', code: 'CASE #004', title: 'The Laboratory Mystery',
    subtitle: 'Meridian College · Materials Laboratory', date: 'Tuesday, Academic Week 10',
    window: '4:00 PM – 6:20 PM', difficulty: 'Intermediate',
    summary: 'A calibrated spectrometer is missing after an afternoon lab session. Use equipment inventory, access records, experiment schedules, and witness reports to identify a lead and open questions.',
    location: 'Materials Laboratory', locationCode: 'SCI / MAT-01', locationDescription: 'Instrument lab with a badge-controlled equipment store and experiment benches.',
    objectName: 'Portable Spectrometer', objectCode: 'SCI-SP-018', objectCategory: 'Scientific Equipment',
    objectDescription: 'Portable calibrated spectrometer assigned to the instrument store.', status: 'Unaccounted for',
    signal: 'moved-target-item', ruleName: 'Access + Equipment Movement Convergence',
    ruleCondition: 'a store credential and an independent equipment movement record identify the same person and instrument',
    people: [
      { key: 'ravi', name: 'Ravi Menon', role: 'Laboratory Assistant', access: 'Instrument-store credential', location: 'Materials Lab (6:02 PM)', alibi: 'Claims the instrument was secured before he left.' },
      { key: 'tara', name: 'Tara Bose', role: 'Research Student', access: 'Scheduled bench access', location: 'Library (5:20 PM)', alibi: 'Was signed out of the experiment group.' },
      { key: 'prof', name: 'Professor Sen', role: 'Faculty Member', access: 'Supervisory lab access', location: 'Faculty block', alibi: 'Reviewed experiment results after the lab.' },
    ],
    props: ['Spectrometer', 'Calibration case', 'Inventory sheet', 'Lab access reader'],
    records: (people, place, target) => [
      { id: 'S4-F01', type: 'fact', title: 'Instrument Inventory Verified', timestamp: '4:05 PM', source: 'Dual-signed inventory', entityIds: [target.id, place.id], detail: 'The spectrometer serial number is checked into the instrument store at the start of the session.', reliability: 'High (Dual-Signed Inventory)', claims: [{ subject: target.id, predicate: 'verified-present', object: place.id, time: '4:05 PM' }] },
      { id: 'S4-F02', type: 'fact', title: 'Store Credential Used', timestamp: '5:48 PM', source: 'Instrument-store access log', entityIds: [people[0].id, place.id], detail: 'Ravi’s store credential authenticates during cleanup. The log does not independently prove who held it.', reliability: 'High (Automated Log)', claims: [{ subject: people[0].id, predicate: 'used-credential', object: 'store-keycard', time: '5:48 PM' }] },
      { id: 'S4-F03', type: 'fact', title: 'Instrument Case Moved to Service Corridor', timestamp: '5:52 PM', source: 'Fixed camera review', entityIds: [people[0].id, target.id], detail: 'A person matching Ravi’s uniform moves a calibration case toward the service corridor; item identity is partly obscured.', reliability: 'Medium-High (CCTV Review)', claims: [{ subject: people[0].id, predicate: 'moved-target-item', object: target.id, time: '5:52 PM' }] },
      { id: 'S4-F04', type: 'fact', title: 'Tara Signs Out Before Cleanup', timestamp: '5:10 PM', source: 'Experiment schedule', entityIds: [people[1].id, place.id], detail: 'Tara’s experiment group signs out before the instrument-store access event.', reliability: 'High (Signed Schedule)' },
      { id: 'S4-W01', type: 'witness', title: 'Assistant Reports Cabinet Secured', timestamp: '5:30 PM (claimed)', source: 'Ravi Menon', entityIds: [people[0].id, place.id], detail: 'Ravi says he secured the instrument cabinet before leaving; credential activity and camera footage occur later.', reliability: 'Conflicted (Check Logs)', claims: [{ subject: people[0].id, predicate: 'claimed-departure', object: place.id, time: '5:30 PM' }] },
      { id: 'S4-F05', type: 'fact', title: 'Evening Inventory Reports Missing Unit', timestamp: '6:20 PM', source: 'Lab inventory ticket', entityIds: [target.id, place.id], detail: 'The evening inventory finds the store empty and opens an incident ticket.', reliability: 'High (Incident Record)' },
      { id: 'S4-A01', type: 'assumption', title: 'Unverified Student Bag Suspicion', timestamp: 'Unverified', source: 'Lab rumour', entityIds: [people[1].id], detail: 'A rumour links Tara’s bag to the instrument, but no inspection or supporting record exists.', reliability: 'Unverified (Rumour)' },
    ],
    events: [
      { time: '4:05 PM', title: 'Instrument serial is verified in store', scene: 'Scene 1 · Inventory', detail: 'Dual-signed inventory records the equipment at session start.', entity: 'Instrument · Store' },
      { time: '5:10 PM', title: 'Student experiment group signs out', scene: 'Scene 2 · Departure', detail: 'Signed schedule closes the student experiment session.', entity: 'Students · Schedule' },
      { time: '5:48 PM', title: 'Store credential authenticates', scene: 'Scene 3 · Access', detail: 'Access log records use of the assigned store credential.', entity: 'Credential · Store' },
      { time: '5:52 PM', title: 'Calibration case moves toward service corridor', scene: 'Scene 4 · Movement', detail: 'Camera review is inconclusive about the exact item inside the case.', entity: 'Case · Corridor' },
      { time: '6:20 PM', title: 'Evening inventory reports a missing unit', scene: 'Scene 5 · Discovery', detail: 'The missing equipment is reported for follow-up.', entity: 'Inventory · Instrument' },
    ],
  }),
  makeScenario({
    id: 'CASE-005', code: 'CASE #005', title: 'The Confidential File Leak',
    subtitle: 'Northstar Analytics · Secure Workspace', date: 'Wednesday, Review Week',
    window: '1:00 PM – 5:30 PM', difficulty: 'Advanced',
    summary: 'A confidential business document appears outside the organisation. Examine access permissions, file audit events, transfer records, device assignments, and staff testimony. An account or device match alone does not prove a person caused the exposure.',
    location: 'Secure Workspace', locationCode: 'NSTAR / SEC-03', locationDescription: 'Permission-controlled file workspace with device and transfer auditing.',
    objectName: 'Project Atlas Forecast', objectCode: 'DOC-ATLAS-22', objectCategory: 'Confidential Document',
    objectDescription: 'A restricted forecast document later found in an external location.', status: 'Potentially exposed',
    signal: 'transferred-target-data', ruleName: 'Permission + Transfer Convergence',
    ruleCondition: 'a permissioned account and an independent transfer record both link to the same confidential document',
    people: [
      { key: 'elena', name: 'Elena Park', role: 'Product Manager', access: 'Project Atlas document permission', location: 'Secure Workspace (4:42 PM)', alibi: 'Reports reviewing the forecast on her assigned device.' },
      { key: 'omar', name: 'Omar Reed', role: 'IT Administrator', access: 'Audit administration; no business need to export', location: 'IT operations', alibi: 'Says he was handling an unrelated account reset.' },
      { key: 'jules', name: 'Jules Carter', role: 'Finance Analyst', access: 'Read-only forecast access', location: 'Finance office', alibi: 'Was preparing a scheduled internal report.' },
    ],
    props: ['Managed laptop', 'Document repository', 'Transfer gateway', 'Permission audit'],
    records: (people, place, target) => [
      { id: 'S5-F01', type: 'fact', title: 'Document Permission Snapshot', timestamp: '1:05 PM', source: 'Repository ACL audit', entityIds: [target.id, people[0].id, people[2].id], detail: 'Access-control snapshot grants Elena edit access and Jules read-only access to the target document.', reliability: 'High (Signed ACL Export)', claims: [{ subject: target.id, predicate: 'verified-present', object: place.id, time: '1:05 PM' }] },
      { id: 'S5-F02', type: 'fact', title: 'Document Opened on Managed Device', timestamp: '4:31 PM', source: 'Endpoint audit', entityIds: [people[0].id, target.id], detail: 'Elena’s assigned managed laptop opens the forecast. This records account/device activity, not the human operator.', reliability: 'High (Endpoint Log)', claims: [{ subject: people[0].id, predicate: 'used-credential', object: 'managed-account', time: '4:31 PM' }] },
      { id: 'S5-F03', type: 'fact', title: 'External Transfer Flagged', timestamp: '4:37 PM', source: 'Transfer gateway', entityIds: [people[0].id, target.id], detail: 'Gateway flags an encrypted transfer of a document-sized object from the session tied to Elena’s account. Payload identity is not yet verified.', reliability: 'Medium-High (Gateway Log)', claims: [{ subject: people[0].id, predicate: 'transferred-target-data', object: target.id, time: '4:37 PM' }] },
      { id: 'S5-F04', type: 'fact', title: 'Document Found Outside Workspace', timestamp: '5:12 PM', source: 'External recipient report', entityIds: [target.id], detail: 'A partner reports receiving a copy that visually resembles the forecast. Hash-level confirmation is pending.', reliability: 'Inconclusive (Unverified Copy)' },
      { id: 'S5-F05', type: 'fact', title: 'Account Session Ends', timestamp: '4:42 PM', source: 'Identity provider', entityIds: [people[0].id, place.id], detail: 'Elena’s account session closes after the flagged transfer event.', reliability: 'High (Identity Log)', claims: [{ subject: people[0].id, predicate: 'verified-exit', object: place.id, time: '4:42 PM' }] },
      { id: 'S5-W01', type: 'witness', title: 'Manager Says No Export Was Approved', timestamp: '4:50 PM', source: 'Manager statement', entityIds: [people[0].id], detail: 'The manager states that no external export of the forecast was approved during the review.', reliability: 'Medium (Witness Statement)' },
      { id: 'S5-A01', type: 'assumption', title: 'Assumption Based on Account Ownership', timestamp: 'Unverified', source: 'Initial incident chat', entityIds: [people[0].id], detail: 'An early message attributes the transfer to Elena solely because the account name appeared in a log.', reliability: 'Unverified (Attribution Assumption)' },
    ],
    events: [
      { time: '1:05 PM', title: 'Repository permissions are snapshotted', scene: 'Scene 1 · Permissions', detail: 'ACL export records intended document access.', entity: 'Repository · Document' },
      { time: '4:31 PM', title: 'Forecast opens on a managed endpoint', scene: 'Scene 2 · Access', detail: 'Endpoint audit associates the event with an account and device.', entity: 'Account · Device' },
      { time: '4:37 PM', title: 'Gateway flags an outbound transfer', scene: 'Scene 3 · Transfer', detail: 'Transfer metadata is captured; payload identity remains unverified.', entity: 'Gateway · Document' },
      { time: '4:42 PM', title: 'Account session ends', scene: 'Scene 4 · Session End', detail: 'Identity provider records session termination.', entity: 'Account · Session' },
      { time: '5:12 PM', title: 'Partner reports receiving a similar document', scene: 'Scene 5 · Discovery', detail: 'The copy requires hash and provenance validation.', entity: 'Partner · Copy' },
    ],
  }),
];

const firstCase = {
  ...MISSION_INFO,
  difficulty: 'Intermediate',
  suspects: SUSPECTS,
  locations: LOCATIONS,
  objects: OBJECTS,
  evidence: EVIDENCE_ITEMS,
  ontologyNodes: ONTOLOGY_NODES,
  ontologyEdges: ONTOLOGY_EDGES,
  events: CORRECT_EVENT_SEQUENCE,
  scriptMeta: LAB_SCRIPT_META,
  initialEventIds: INITIAL_SHUFFLED_IDS,
  whatIfScenarios: WHAT_IF_SCENARIOS,
  rules: INFERENCE_RULES,
  displayRules: REASONING_RULES,
  scoring: { briefing: 10, script: 30, ontology: 20, reasoning: 20, deduction: 20 },
  status: 'active',
};

export const CASES = [firstCase, ...extraCases];
export const DEFAULT_CASE_ID = firstCase.id;
export const CASES_BY_ID = Object.fromEntries(CASES.map((item) => [item.id, item]));

export function getCase(caseId) {
  return CASES_BY_ID[caseId] || CASES_BY_ID[DEFAULT_CASE_ID];
}
