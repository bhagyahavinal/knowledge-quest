/**
 * Deterministic symbolic inference over case evidence. This engine does not
 * decide guilt: it ranks evidence-supported investigative leads and exposes
 * every source and rule used so a person can review the result.
 */
import { EVIDENCE_ITEMS } from '../data/evidenceData.js';
import { ONTOLOGY_NODES, ONTOLOGY_EDGES } from '../data/ontologyData.js';
import { CORRECT_EVENT_SEQUENCE } from '../data/scriptData.js';
import { MISSION_INFO, SUSPECTS } from '../data/missionData.js';

export const REASONING_RULES = [
  {
    id: 'RULE-1',
    name: 'Verified Presence Inference',
    condition: 'IF a reliable record links an entity to a location',
    action: 'THEN infer presence only; presence is not evidence of guilt.',
  },
  {
    id: 'RULE-2',
    name: 'Ontology Taxonomic Inheritance',
    condition: 'IF an entity IS-A subclass or instance of a category',
    action: 'THEN inherit the reachable ancestor classes.',
  },
  {
    id: 'RULE-3',
    name: 'Access ≠ Responsibility',
    condition: 'IF a verified credential is assigned to and used by a person',
    action: 'THEN infer capability and opportunity, never responsibility by access alone.',
  },
  {
    id: 'RULE-4',
    name: 'Evidence Contradiction',
    condition: 'IF a claimed timeline conflicts with an independent verified record',
    action: 'THEN report the conflict with both sources and their reliability.',
  },
  {
    id: 'RULE-5',
    name: 'Evidence Convergence',
    condition: 'IF independent post-event evidence converges on an entity',
    action: 'THEN rank it as a lead; keep unsupported alternatives and uncertainty visible.',
  },
];

const reliabilityWeight = (item) => {
  if (item.type === 'assumption') return 0;
  if (/medium-high/i.test(item.reliability || '')) return 0.7;
  if (/high|automated|timestamped|encrypted|signed/i.test(item.reliability || '')) return 0.9;
  if (item.type === 'witness') return 0.55;
  return 0.35;
};

export const INFERENCE_RULES = [
  {
    id: 'FWD-ELIMINATE',
    premises: [
      { subject: '?person', predicate: 'departed-before-last-seen', object: '?item' },
      { subject: '?person', predicate: 'no-reentry', object: '?location' },
      { subject: '?item', predicate: 'verified-present', object: '?location' },
    ],
    conclusion: { subject: '?person', predicate: 'eliminated-for-removal-window', object: '?item' },
  },
  {
    id: 'FWD-LEAD',
    premises: [
      { subject: '?person', predicate: 'used-credential', object: '?resource' },
      { subject: '?person', predicate: 'carried-matching-item', object: '?item' },
    ],
    conclusion: { subject: '?person', predicate: 'potential-lead', object: '?item' },
  },
  {
    id: 'FWD-CONFLICT',
    premises: [
      { subject: '?person', predicate: 'claimed-departure', object: '?location' },
      { subject: '?person', predicate: 'verified-exit', object: '?location' },
    ],
    conclusion: { subject: '?person', predicate: 'timeline-conflict', object: '?location' },
  },
];

const isVariable = (value) => typeof value === 'string' && value.startsWith('?');
const resolvePattern = (pattern, bindings) => Object.fromEntries(
  Object.entries(pattern).map(([key, value]) => [key, isVariable(value) ? bindings[value] : value])
);

function unify(pattern, fact, initialBindings = {}) {
  const bindings = { ...initialBindings };
  for (const key of ['subject', 'predicate', 'object']) {
    const expected = pattern[key];
    const actual = fact[key];
    if (isVariable(expected)) {
      if (bindings[expected] !== undefined && bindings[expected] !== actual) return null;
      bindings[expected] = actual;
    } else if (expected !== actual) {
      return null;
    }
  }
  return bindings;
}

/**
 * Apply production rules until no new facts can be derived (bounded fixed
 * point). Every inferred fact retains the evidence IDs of its premises.
 */
export function forwardChain(initialFacts, rules = INFERENCE_RULES, maxIterations = 12) {
  const facts = initialFacts.map((fact) => ({
    ...fact,
    evidenceIds: fact.evidenceIds || (fact.evidenceId ? [fact.evidenceId] : []),
    inferred: false,
  }));
  const factKey = (fact) => `${fact.subject}|${fact.predicate}|${fact.object}`;
  const known = new Set(facts.map(factKey));
  let iterations = 0;
  let changed = true;

  while (changed && iterations < maxIterations) {
    changed = false;
    iterations += 1;
    rules.forEach((rule) => {
      let matches = [{ bindings: {}, premises: [] }];
      rule.premises.forEach((pattern) => {
        matches = matches.flatMap((match) => facts.flatMap((fact) => {
          const bindings = unify(pattern, fact, match.bindings);
          return bindings ? [{ bindings, premises: [...match.premises, fact] }] : [];
        }));
      });
      matches.forEach(({ bindings, premises }) => {
        const conclusion = resolvePattern(rule.conclusion, bindings);
        if (Object.values(conclusion).some((value) => value === undefined)) return;
        const key = factKey(conclusion);
        if (known.has(key)) return;
        const inferred = {
          ...conclusion,
          ruleId: rule.id,
          inferred: true,
          evidenceIds: [...new Set(premises.flatMap((fact) => fact.evidenceIds || []))],
          confidence: premises.length
            ? Math.round(Math.min(...premises.map((fact) => fact.confidence ?? reliabilityWeight(fact.evidence) * 100)))
            : 0,
        };
        known.add(key);
        facts.push(inferred);
        changed = true;
      });
    });
  }
  return { facts, iterations, converged: !changed };
}

/** Backward-chain a goal and return an auditable proof tree if one exists. */
export function backwardChain(goal, rules = INFERENCE_RULES, initialFacts = [], maxDepth = 8, seen = new Set()) {
  const matches = (pattern, fact, existing = {}) => {
    const bindings = { ...existing };
    for (const key of ['subject', 'predicate', 'object']) {
      const expected = pattern[key];
      if (isVariable(expected)) {
        if (bindings[expected] !== undefined && bindings[expected] !== fact[key]) return null;
        bindings[expected] = fact[key];
      } else if (expected !== fact[key]) {
        return null;
      }
    }
    return bindings;
  };
  const direct = initialFacts.find((fact) => matches(goal, fact) !== null);
  if (direct) return { proved: true, source: direct.evidenceId || direct.ruleId, evidenceIds: direct.evidenceIds || [direct.evidenceId].filter(Boolean) };
  if (maxDepth <= 0) return { proved: false, reason: 'maximum proof depth reached' };
  const derived = forwardChain(initialFacts, rules, maxDepth).facts.find((fact) =>
    fact.inferred &&
    fact.subject === goal.subject &&
    fact.predicate === goal.predicate &&
    fact.object === goal.object
  );
  if (derived) {
    return {
      proved: true,
      ruleId: derived.ruleId,
      evidenceIds: derived.evidenceIds,
      proofMethod: 'backward goal verification against forward-derived facts',
    };
  }

  for (const rule of rules) {
    const bindings = matches(rule.conclusion, goal);
    if (!bindings) continue;
    const signature = `${rule.id}|${JSON.stringify(bindings)}`;
    if (seen.has(signature)) continue;
    const nextSeen = new Set(seen).add(signature);
    const premises = rule.premises.map((premise) =>
      resolvePattern(premise, bindings)
    ).map((premise) => backwardChain(premise, rules, initialFacts, maxDepth - 1, nextSeen));
    if (premises.every((proof) => proof.proved)) {
      return {
        proved: true,
        ruleId: rule.id,
        premises,
        evidenceIds: [...new Set(premises.flatMap((proof) => proof.evidenceIds || []))],
      };
    }
  }
  return { proved: false, reason: 'no matching facts or rules' };
}

function getAncestors(nodeId, nodes, edges) {
  const chain = [];
  const visited = new Set([nodeId]);
  let current = nodeId;
  while (true) {
    const edge = edges.find((item) => item.source === current && item.label === 'IS-A');
    const parent = edge && nodes.find((item) => item.id === edge.target);
    if (!parent || visited.has(parent.id)) break;
    chain.push(parent);
    visited.add(parent.id);
    current = parent.id;
  }
  return chain;
}

function collectClaims(evidence) {
  return evidence.flatMap((item) =>
    (item.claims || []).map((claim) => ({ ...claim, evidenceId: item.id, evidence: item }))
  );
}

function buildContradictions(evidence, claims) {
  const conflicts = [];
  claims.filter((claim) => claim.predicate === 'claimed-departure').forEach((claim) => {
    const laterExit = claims.find((other) =>
      other.subject === claim.subject &&
      other.predicate === 'verified-exit' &&
      other.object === claim.object
    );
    const laterCredentialUse = claims.find((other) =>
      other.subject === claim.subject &&
      other.predicate === 'used-credential'
    );
    if (!laterExit && !laterCredentialUse) return;
    const corroboratingIds = [laterExit, laterCredentialUse].filter(Boolean).map((item) => item.evidenceId);
    conflicts.push({
      id: `CON-${conflicts.length + 1}`,
      severity: corroboratingIds.length > 1 ? 'high' : 'medium',
      title: 'Claimed departure conflicts with verified activity',
      sourceA: `${claim.evidenceId}: stated departure at ${claim.time || 'an earlier time'}`,
      sourceB: corroboratingIds.map((id) => {
        const item = evidence.find((record) => record.id === id);
        return `${id}: ${item?.title || 'verified activity'}`;
      }).join(' and '),
      resolution: 'The records conflict; the engine preserves both claims and ranks the automated record higher in reliability. This conflict is not, by itself, proof of intent.',
      evidenceIds: [claim.evidenceId, ...corroboratingIds],
    });
  });
  return conflicts;
}

function evaluateSuspects(suspects, evidence, claims, contradictions, inferredFacts) {
  return suspects.map((suspect) => {
    const linkedFacts = evidence.filter((item) =>
      item.type === 'fact' && item.entityIds?.includes(suspect.id)
    );
    const elimination = inferredFacts.find((fact) =>
      fact.subject === suspect.id && fact.predicate === 'eliminated-for-removal-window'
    );
    const leadFact = inferredFacts.find((fact) =>
      fact.subject === suspect.id && fact.predicate === 'potential-lead'
    );
    const eliminated = Boolean(elimination);
    const supportEvidenceIds = leadFact?.evidenceIds || [];
    const supportRecords = evidence.filter((item) => supportEvidenceIds.includes(item.id));
    const contradiction = contradictions.find((item) =>
      item.evidenceIds.some((id) => evidence.find((record) => record.id === id)?.entityIds?.includes(suspect.id))
    );
    const reliability = supportRecords.length
      ? supportRecords.reduce((total, item) => total + reliabilityWeight(item), 0) / supportRecords.length
      : 0;
    const confidence = eliminated ? 0 : Math.round(Math.min(0.94, supportRecords.length * 0.24 * reliability + (contradiction ? 0.2 : 0)) * 100);
    let status = 'Unresolved';
    let badge = 'Insufficient evidence';
    if (eliminated) {
      status = 'Temporally Ruled Out';
      badge = 'Exited before item last seen';
    } else if (supportRecords.length >= 2) {
      status = 'Evidence-supported lead';
      badge = `Converging records • ${confidence}%`;
    } else if (supportRecords.length > 0) {
      status = 'Needs corroboration';
      badge = `Limited evidence • ${confidence}%`;
    }

    return {
      id: suspect.id,
      name: suspect.name,
      role: suspect.role,
      status,
      badge,
      color: eliminated ? '#22C55E' : supportRecords.length >= 2 ? '#F59E0B' : '#06B6D4',
      confidence,
      evidenceIds: [...new Set([...supportRecords.map((item) => item.id), ...(contradiction?.evidenceIds || [])])],
      inferenceEvidenceIds: elimination?.evidenceIds || leadFact?.evidenceIds || [],
      reason: eliminated
        ? 'A verified departure and no-re-entry record place this person outside the lab before the item was verified present. This supports elimination for this timeline only.'
        : supportRecords.length
        ? `Evidence linked to this person includes ${supportRecords.map((item) => item.id).join(', ')}${contradiction ? ` and a timeline conflict (${contradiction.id})` : ''}. Access or presence alone does not establish responsibility.`
        : `${linkedFacts.length} linked verified record(s) were examined, but no independent post-event evidence in this dataset supports a stronger conclusion.`,
    };
  });
}

/**
 * Run data-driven inference. Callers may provide alternate case data using the
 * same schema, which keeps rules independent from a particular scenario.
 */
export function runReasoningEngine({
  evidence = EVIDENCE_ITEMS,
  suspects = SUSPECTS,
  nodes = ONTOLOGY_NODES,
  edges = ONTOLOGY_EDGES,
  events = CORRECT_EVENT_SEQUENCE,
  mission = MISSION_INFO,
  rules = INFERENCE_RULES,
  displayRules = REASONING_RULES,
} = {}) {
  const facts = evidence.filter((item) => item.type === 'fact');
  const witnesses = evidence.filter((item) => item.type === 'witness');
  const assumptions = evidence.filter((item) => item.type === 'assumption');
  const claims = collectClaims(evidence);
  const contradictions = buildContradictions(evidence, claims);
  const forwardResult = forwardChain(claims, rules);
  const suspectAssessments = evaluateSuspects(suspects, evidence, claims, contradictions, forwardResult.facts);
  const ranked = [...suspectAssessments].sort((a, b) => b.confidence - a.confidence);
  const supportedLead = ranked[0]?.confidence >= 30 && ranked[0]?.evidenceIds.length >= 2
    ? ranked[0]
    : null;
  const targetId = claims.find((claim) => claim.predicate === 'verified-present')?.subject || 'laptop';
  const targetLabel = nodes.find((node) => node.id === targetId)?.label || targetId;
  const laptopPresent = claims.find((claim) => claim.subject === targetId && claim.predicate === 'verified-present');
  const leadEvidence = supportedLead
    ? evidence.filter((item) => supportedLead.evidenceIds.includes(item.id))
    : [];
  const leadProof = supportedLead
    ? backwardChain(
      { subject: supportedLead.id, predicate: 'potential-lead', object: targetId },
      rules,
      claims
    )
    : null;
  const ancestry = Object.fromEntries(nodes.map((node) => [node.id, getAncestors(node.id, nodes, edges)]));

  const steps = [
    {
      stepNumber: 1, ruleId: 'RULE-1', ruleName: 'Verified Presence Inference', badgeColor: '#06B6D4',
      observedFact: `${facts.length} verified records were examined. ${laptopPresent ? `${laptopPresent.evidenceId} places ${targetLabel} at ${laptopPresent.object} at ${laptopPresent.time}.` : 'No structured verified-presence claim for the target item was found.'}`,
      ontologyLink: 'Presence assertions are grounded in the entity links on the evidence records.',
      inference: laptopPresent ? 'The item was verified at the recorded location and time; people present at other times are not inferred responsible from presence alone.' : 'No presence inference was generated because the evidence set did not contain a verified-presence claim.',
      limitation: 'A presence record establishes location only, not action or intent.', status: 'verified',
      evidenceIds: laptopPresent ? [laptopPresent.evidenceId] : [],
      confidence: laptopPresent ? Math.round(reliabilityWeight(laptopPresent.evidence) * 100) : 0,
    },
    {
      stepNumber: 2, ruleId: 'RULE-2', ruleName: 'Ontology Taxonomic Inheritance', badgeColor: '#A78BFA',
      observedFact: `${nodes.length} nodes and ${edges.length} relationships were traversed. IS-A ancestry is calculated from the selected graph at runtime.`,
      ontologyLink: Object.entries(ancestry).filter(([, chain]) => chain.length).slice(0, 5).map(([id, chain]) => `${nodes.find((n) => n.id === id)?.label} → ${chain.map((n) => n.label).join(' → ')}`).join(' • ') || 'No IS-A ancestry found.',
      inference: 'Ancestor classes are inferred by repeated IS-A traversal until a root or a cycle boundary is reached.',
      limitation: 'Class membership describes type and capability; it does not demonstrate conduct.', status: 'inferred',
      evidenceIds: [], confidence: nodes.length ? 100 : 0,
    },
    {
      stepNumber: 3, ruleId: 'RULE-3', ruleName: 'Access ≠ Responsibility', badgeColor: '#F59E0B',
      observedFact: `${claims.filter((claim) => claim.predicate === 'used-credential').length} credential-use claim(s) and ${claims.filter((claim) => claim.predicate === 'assigned-credential').length} credential-assignment claim(s) were found.`,
      ontologyLink: claims.filter((claim) => claim.predicate === 'used-credential' || claim.predicate === 'assigned-credential').map((claim) => `${claim.evidenceId}: ${claim.subject} ${claim.predicate} ${claim.object}`).join(' • ') || 'No credential claims found.',
      inference: 'Credential assignment/use is treated as opportunity evidence. Stronger ranking requires independent corroborating evidence.',
      limitation: 'A credential can be shared, stolen, or misused; verify identity and custody before attributing an action.', status: 'caution',
      evidenceIds: claims.filter((claim) => claim.predicate.includes('credential')).map((claim) => claim.evidenceId),
      confidence: claims.some((claim) => claim.predicate === 'used-credential') ? 90 : 0,
    },
    {
      stepNumber: 4, ruleId: 'RULE-4', ruleName: 'Evidence Contradiction', badgeColor: '#EF4444',
      observedFact: contradictions.length ? contradictions.map((item) => `${item.sourceA} conflicts with ${item.sourceB}.`).join(' ') : 'No contradiction was derived from structured claims.',
      ontologyLink: 'Contradictions are generated from conflicting structured claims and retain references to both source records.',
      inference: `${contradictions.length} conflict(s) were flagged without silently discarding either source.`,
      limitation: 'A contradiction signals a need for review; reliability ranking is not a substitute for independent validation.', status: contradictions.length ? 'contradiction' : 'verified',
      evidenceIds: contradictions.flatMap((item) => item.evidenceIds), confidence: contradictions.length ? 85 : 100,
    },
    {
      stepNumber: 5, ruleId: 'RULE-5', ruleName: 'Evidence Convergence', badgeColor: '#22C55E',
      observedFact: supportedLead ? `${supportedLead.name} has ${leadEvidence.length} linked records across ${new Set(leadEvidence.map((item) => item.type)).size} evidence category/categories.` : 'No entity met the minimum convergence threshold for a lead.',
      ontologyLink: supportedLead ? `${supportedLead.name}: ${supportedLead.evidenceIds.join(', ')}` : 'No supported lead relationship was established.',
      inference: supportedLead ? `${supportedLead.name} is ranked as an evidence-supported investigative lead (${supportedLead.confidence}% heuristic confidence), not declared guilty. Forward chaining derived the lead; backward proof ${leadProof?.proved ? `succeeds via ${leadProof.ruleId}` : 'is unavailable'}.` : 'The available evidence does not justify selecting a lead.',
      limitation: `Alternative explanations remain possible. ${assumptions.length} assumption(s) were excluded, and all witness claims require corroboration.`,
      status: supportedLead ? 'lead' : 'uncertain', evidenceIds: supportedLead?.evidenceIds || [], confidence: supportedLead?.confidence || 0,
    },
  ];

  const excludedAssumptions = assumptions.map((item) => ({ id: item.id, title: item.title, reason: `${item.reliability} — excluded from inference scoring.` }));
  const thinkingStages = [
    { id: 'read-facts', stageNumber: 1, title: 'Reading Evidence', shortLabel: 'Evidence', color: '#22C55E', summary: `Loaded ${facts.length} verified facts, ${witnesses.length} witness statements, and excluded ${assumptions.length} assumptions.`, artifacts: facts.slice(0, 4).map((item) => `${item.id}: ${item.title}`) },
    { id: 'identify-relations', stageNumber: 2, title: 'Traversing Ontology', shortLabel: 'Relations', color: '#A78BFA', summary: `Traversed ${nodes.length} nodes and ${edges.length} links; computed IS-A ancestry dynamically.`, artifacts: edges.slice(0, 4).map((edge) => `${edge.source} ${edge.label} ${edge.target}`) },
    { id: 'examine-timeline', stageNumber: 3, title: 'Examining Timeline', shortLabel: 'Timeline', color: '#06B6D4', summary: `Reviewed ${events.length} ordered script events.`, artifacts: events.map((event) => `${event.time}: ${event.title}`) },
    { id: 'apply-rules', stageNumber: 4, title: 'Applying IF–THEN Rules', shortLabel: 'Rules', color: '#6366F1', summary: `Evaluated ${rules.length} executable rules and ${displayRules.length} displayed rule descriptions against evidence claims.`, artifacts: displayRules.map((rule) => `${rule.id}: ${rule.name}`) },
    { id: 'produce-inferences', stageNumber: 5, title: 'Producing Inferences', shortLabel: 'Inferences', color: '#F59E0B', summary: `Generated ${contradictions.length} contradiction(s) and ${suspectAssessments.filter((item) => item.status === 'Temporally Ruled Out').length} temporal elimination(s).`, artifacts: suspectAssessments.map((item) => `${item.name}: ${item.status}`) },
    { id: 'final-conclusion', stageNumber: 6, title: 'Reviewing Supported Lead', shortLabel: 'Conclusion', color: '#10B981', summary: supportedLead ? `Lead: ${supportedLead.name} (${supportedLead.confidence}% heuristic confidence). Not a guilt determination.` : 'No supported lead met the evidence threshold.', artifacts: supportedLead ? [`Lead: ${supportedLead.name}`, `Sources: ${supportedLead.evidenceIds.join(', ')}`, 'Uncertainty remains; human review required.'] : ['Insufficient evidence for a lead.'] },
  ];

  return {
    executedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    thinkingStages,
    steps,
    contradictions,
    excludedAssumptions,
    stats: {
      verifiedFactsCount: facts.length, witnessCount: witnesses.length,
      assumptionsExcludedCount: assumptions.length, ontologyNodesCount: nodes.length,
      ontologyEdgesCount: edges.length, scriptEventsCount: events.length,
      contradictionsCount: contradictions.length,       rulesFiredCount: displayRules.length,
      successfulInferences: steps.filter((step) => step.evidenceIds.length > 0).length,
      forwardInferences: forwardResult.facts.filter((fact) => fact.inferred).length,
      forwardIterations: forwardResult.iterations,
    },
    suspectAssessments,
    forwardInferences: forwardResult.facts.filter((fact) => fact.inferred),
    leadProof,
    supportedLead,
    supportedSolution: supportedLead ? {
      culpritId: supportedLead.id,
      culpritName: supportedLead.name,
      summary: `Evidence currently supports ${supportedLead.name} as an investigative lead. This is a rule-based ranking, not a finding of guilt.`,
      keyFactIds: supportedLead.evidenceIds,
    } : null,
    engineDisclaimer: 'Transparent deterministic rule-based inference only. Confidence is a heuristic evidence-support score, not a probability of guilt; access or presence alone is never treated as proof.',
  };
}
