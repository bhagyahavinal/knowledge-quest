import { EVIDENCE_ITEMS } from '../data/evidenceData.js';
import { MISSION_INFO, SUSPECTS } from '../data/missionData.js';

/**
 * Small, transparent local QA router. Answers are composed from the case
 * repository and always expose their supporting evidence and limitations.
 */
export function answerInvestigationQuestion(question, {
  evidence = EVIDENCE_ITEMS,
  suspects = SUSPECTS,
  mission = MISSION_INFO,
  events = [],
  analysis,
} = {}) {
  const text = String(question || '').trim().toLowerCase();
  const evidenceById = (id) => evidence.find((item) => item.id === id);
  const cite = (...ids) => ids.map((id) => evidenceById(id)).filter(Boolean);

  if (!text) {
    return { answer: 'Ask a question about a person, timeline, evidence item, or uncertainty in this case.', evidence: [], uncertainty: 'No question was provided.' };
  }
  if (mission.id !== 'CASE-001') {
    const resolveSources = (ids) => ids.map((id) => evidenceById(id)).filter(Boolean);
    if (/access|restricted|permission|login/.test(text)) {
      const records = evidence.filter((item) =>
        item.type === 'fact' && (/access|credential|permission|login|badge|token/i.test(`${item.title} ${item.detail}`) ||
          (item.claims || []).some((claim) => /credential|access|login/i.test(claim.predicate)))
      );
      return {
        answer: records.length
          ? `Case records related to access include ${records.map((item) => `${item.id}: ${item.detail}`).join(' ')}`
          : 'No verified access or permission record is present in this case file.',
        evidence: records,
        uncertainty: 'A badge, account, permission, or token event does not alone identify the human operator.',
      };
    }
    if (/contradict|statement|conflict|cctv/.test(text)) {
      const witnessRecords = evidence.filter((item) => item.type === 'witness');
      const linked = witnessRecords.flatMap((witness) => {
        const subjects = [
          ...(witness.claims || []).map((claim) => claim.subject),
          ...(witness.entityIds || []),
        ];
        const relatedFacts = evidence.filter((record) => record.type === 'fact' &&
          ((record.claims || []).some((claim) => subjects.includes(claim.subject)) ||
            (record.entityIds || []).some((id) => subjects.includes(id))));
        return relatedFacts.length ? [witness, ...relatedFacts] : [];
      });
      const records = [...new Map(linked.map((item) => [item.id, item])).values()];
      return {
        answer: records.length
          ? `Potentially conflicting witness and system records to compare: ${records.map((item) => `${item.id} (${item.title})`).join(', ')}. These are review candidates, not automatically resolved contradictions.`
          : 'No linked witness-versus-fact conflict is encoded in the current case records.',
        evidence: records,
        uncertainty: 'Compare the original records, timestamps, custody, and context; a mismatch does not establish intent.',
      };
    }
    if (/before|timeline|what happened|incident/.test(text)) {
      const orderedEvents = [...events].sort((a, b) => a.order - b.order);
      return {
        answer: orderedEvents.length
          ? `The case timeline is: ${orderedEvents.map((event) => `${event.time} — ${event.title}`).join('; ')}.`
          : 'No event timeline is available in this case file.',
        evidence: evidence.filter((item) => item.type === 'fact'),
        uncertainty: 'This is the case-file sequence; chronology does not establish causation by itself.',
      };
    }
    if (/eliminat|ruled out|cleared/.test(text)) {
      const eliminated = analysis?.suspectAssessments?.filter((item) => item.status === 'Temporally Ruled Out') || [];
      const records = resolveSources(eliminated.flatMap((item) => item.inferenceEvidenceIds || []));
      return {
        answer: eliminated.length
          ? `The current inference rules temporally rule out: ${eliminated.map((item) => item.name).join(', ')}. This result is limited to the encoded timeline assumptions.`
          : 'No suspect is currently temporally eliminated by the case rules.',
        evidence: records,
        uncertainty: 'Elimination depends on the completeness and accuracy of the access and event records.',
      };
    }
    if (/support|stronger|hypothesis|lead/.test(text)) {
      const lead = analysis?.supportedLead;
      const records = resolveSources(lead?.evidenceIds || []);
      return {
        answer: lead
          ? `${lead.name} is currently the strongest rule-supported investigative lead with ${lead.confidence}% heuristic evidence support, based on ${lead.evidenceIds.join(', ')}. This is a relative evidence-support measure, not a probability or finding of guilt.`
          : 'No hypothesis meets the current evidence convergence threshold.',
        evidence: records,
        uncertainty: 'Alternative explanations remain possible and should be tested against the original records.',
      };
    }
    if (/additional|more evidence|what.*help|next step|missing/.test(text)) {
      return {
        answer: 'Preserve original system exports, validate clock synchronization and chain of custody, independently verify any account/device attribution, interview witnesses without leading questions, and seek an independent record that could confirm or refute the transfer or movement.',
        evidence: evidence.filter((item) => item.type === 'fact').slice(0, 3),
        uncertainty: 'These are proposed checks, not claims that they have been completed.',
      };
    }
    if (/who are the suspects|list suspects|suspects/.test(text)) {
      return {
        answer: `The suspects in ${mission.code} (${mission.title}) are: ${suspects.map((s) => `${s.name} (${s.role})`).join(', ')}.`,
        evidence: [],
        uncertainty: 'Listing individuals in the dossier does not imply responsibility.',
      };
    }
    if (/what evidence|available evidence|evidence list/.test(text)) {
      const facts = evidence.filter((e) => e.type === 'fact').length;
      const witnesses = evidence.filter((e) => e.type === 'witness').length;
      const assumptions = evidence.filter((e) => e.type === 'assumption').length;
      return {
        answer: `${mission.code} contains ${evidence.length} records: ${facts} verified facts, ${witnesses} witness statements, and ${assumptions} excluded assumptions. Key records: ${evidence.slice(0, 4).map((e) => `${e.id} (${e.title})`).join(', ')}.`,
        evidence: evidence.slice(0, 4),
        uncertainty: 'Only verified records carry primary weight in deterministic inference.',
      };
    }
    if (/ontology|knowledge graph|relationship/.test(text)) {
      return {
        answer: `The ${mission.code} ontology models ${mission.ontologyNodes?.length || 0} entities and ${mission.ontologyEdges?.length || 0} semantic relationships (IS-A taxonomy, spatial LOCATED-AT, and access/association links) to ground rule-based inference.`,
        evidence: [],
        uncertainty: 'Ontology links capture domain structure and access, not intent.',
      };
    }
    if (/reasoning|conclusion|explain.*rule/.test(text)) {
      const lead = analysis?.supportedLead;
      return {
        answer: lead
          ? `Symbolic IF–THEN forward and backward chaining across ${mission.code} currently ranks ${lead.name} as the strongest evidence-supported lead (${lead.confidence}% heuristic score) citing ${lead.evidenceIds.join(', ')}.`
          : `Symbolic rules evaluate verified records, ontology inheritance, and timeline contradictions in ${mission.code}. Run AI Analysis in the Reasoning Centre to inspect every step.`,
        evidence: resolveSources(lead?.evidenceIds || []),
        uncertainty: 'Confidence is a heuristic evidence-support measure, never a finding of guilt.',
      };
    }
    return {
      answer: `I could not match that to a supported question for ${mission.title}. Ask about access, contradictions, the timeline, eliminated suspects, a supported hypothesis, or additional evidence.`,
      evidence: [],
      uncertainty: 'This assistant is a local rule-based retriever, not an LLM.',
    };
  }
  if (/access|laboratory|lab|who.*enter/.test(text)) {
    const records = cite('F-01', 'F-03', 'F-07', 'F-09');
    return {
      answer: 'The RFID entry record shows the listed lab entrants; the staff credential registry and rack log indicate Arjun held the equipment-rack credential. Students had standard badges, not rack credentials. Access demonstrates capability, not responsibility.',
      evidence: records,
      uncertainty: 'Credential assignment does not prove who physically used a card or why.',
    };
  }
  if (/contradict|statement|arjun.*say|alibi/.test(text)) {
    const records = cite('W-02', 'F-07', 'F-08');
    return {
      answer: 'Arjun stated that he left empty-handed at 3:40 PM. The rack log records the staff credential unlocking the rack at 3:48 PM, and corridor CCTV records Arjun exiting with a padded equipment case at 3:52 PM. These records conflict with that account.',
      evidence: records,
      uncertainty: 'The records conflict; validate the original footage, credential custody, clock synchronization, and context before drawing a conclusion.',
    };
  }
  if (/why.*student|students.*eliminat|eliminat/.test(text)) {
    const records = cite('F-03', 'F-04', 'F-05');
    return {
      answer: 'The student badge-out records place Priya, Rahul, and Sneha outside Lab-B by 3:20 PM with no later re-entry. An independent camera record confirms the laptop was still present at 3:32 PM. This supports a timeline-based elimination from the later removal window.',
      evidence: records,
      uncertainty: 'This depends on the accuracy and completeness of the access and camera records; it does not rule out every possible scenario.',
    };
  }
  if (/what happened.*after|after.*last.seen|timeline|last seen/.test(text)) {
    const records = cite('F-05', 'F-06', 'F-07', 'F-08', 'F-10');
    return {
      answer: 'After the 3:32 PM camera snapshot showed the laptop present, Lab-B latched at 3:38 PM with no external badge-ins. The rack opened at 3:48 PM, corridor CCTV captured Arjun carrying a padded case at 3:52 PM, and the laptop was reported missing at 4:05 PM.',
      evidence: records,
      uncertainty: 'The sequence establishes reported timestamps, not the complete physical chain of custody.',
    };
  }
  if (/important|strongest|key evidence/.test(text)) {
    const records = cite('F-05', 'F-07', 'F-08', 'W-02');
    return {
      answer: 'The most discriminating evidence is the combination of the 3:32 PM laptop-presence snapshot, the 3:48 PM rack unlock, the 3:52 PM padded-case exit capture, and the conflicting departure statement. No single record proves responsibility; their convergence warrants follow-up.',
      evidence: records,
      uncertainty: 'CCTV interpretation and credential attribution should be independently checked.',
    };
  }
  if (/additional|more evidence|what.*help|next step|missing/.test(text)) {
    return {
      answer: 'Useful next steps: preserve and independently verify original CCTV and RFID exports; check clock synchronization; inspect the padded case and laptop inventory/asset telemetry; audit card custody and possible cloning; interview witnesses without leading questions.',
      evidence: cite('F-05', 'F-07', 'F-08', 'W-02'),
      uncertainty: 'These are investigative suggestions, not claims that the checks have already been performed.',
    };
  }
  if (/who are the suspects|list suspects|suspects/.test(text)) {
    return {
      answer: `The four individuals in ${mission.code} (${mission.title}) are: ${suspects.map((s) => `${s.name} (${s.role})`).join(', ')}.`,
      evidence: [],
      uncertainty: 'Dossier listing indicates presence or role, not responsibility.',
    };
  }
  if (/what evidence|available evidence|evidence list/.test(text)) {
    const facts = evidence.filter((e) => e.type === 'fact').length;
    const witnesses = evidence.filter((e) => e.type === 'witness').length;
    const assumptions = evidence.filter((e) => e.type === 'assumption').length;
    return {
      answer: `${mission.code} contains ${evidence.length} records: ${facts} verified facts, ${witnesses} witness statements, and ${assumptions} assumptions. Key records include ${evidence.slice(0, 4).map((e) => `${e.id} (${e.title})`).join(', ')}.`,
      evidence: evidence.slice(0, 4),
      uncertainty: 'Assumptions are excluded from scoring; witness accounts require corroboration.',
    };
  }
  if (/ontology|knowledge graph|relationship/.test(text)) {
    return {
      answer: `The ${mission.code} ontology connects People, Objects, Locations, and IS-A classes across ${mission.ontologyNodes?.length || 0} nodes and ${mission.ontologyEdges?.length || 0} relationships, enabling inheritance and capability reasoning.`,
      evidence: [],
      uncertainty: 'Structural relationships do not prove conduct.',
    };
  }
  if (/reasoning|conclusion|explain.*rule/.test(text)) {
    const lead = analysis?.supportedLead;
    return {
      answer: lead
        ? `Deterministic IF–THEN forward and backward chaining ranks ${lead.name} as an evidence-supported lead (${lead.confidence}% heuristic support) based on ${lead.evidenceIds.join(', ')}.`
        : 'Rule-based inference combines verified presence, ontology inheritance, access checks, and contradiction detection to rank leads without assuming guilt.',
      evidence: cite(...(lead?.evidenceIds || ['F-07', 'F-08'])),
      uncertainty: 'Heuristic support score is not a probability of guilt; human review is required.',
    };
  }
  if (suspects.some((suspect) => text.includes(suspect.name.toLowerCase().split(' ')[0]))) {
    const suspect = suspects.find((item) => text.includes(item.name.toLowerCase().split(' ')[0]));
    const records = evidence.filter((item) => item.entityIds?.includes(suspect.id));
    return {
      answer: `${suspect.name} is described in the dossier as ${suspect.role}. The linked evidence includes ${records.map((item) => item.id).join(', ') || 'no records'}. Review verified records separately from testimony and assumptions; the engine does not infer guilt from presence or access.`,
      evidence: records,
      uncertainty: 'A complete conclusion requires corroboration and may include explanations not represented in this case file.',
    };
  }
  return {
    answer: `I could not match that to a supported local question about ${mission.title}. Try asking about access, a statement contradiction, the timeline, important evidence, a suspect, or what additional evidence is needed.`,
    evidence: [],
    uncertainty: 'This assistant is a local rule-based question router, not an LLM and does not invent answers.',
  };
}
