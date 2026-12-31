/**
 * Script Engine — validates user-arranged incident timelines,
 * generates step-by-step feedback, and explains why an event is out of order.
 */

import { CORRECT_EVENT_SEQUENCE } from '../data/scriptData.js';

/**
 * Evaluate the user's current ordered array of event objects.
 * Returns correctness flags, score contribution, and targeted explanations.
 */
export function evaluateEventSequence(userEvents, expectedEvents = CORRECT_EVENT_SEQUENCE) {
  const expectedMap = new Map(
    expectedEvents.map((evt, index) => [evt.id, { event: evt, expectedIndex: index }])
  );
  const seen = new Set();

  const feedback = userEvents.map((evt, currentIndex) => {
    const meta = expectedMap.get(evt.id);
    const expectedIndex = meta ? meta.expectedIndex : -1;
    const duplicate = seen.has(evt.id);
    seen.add(evt.id);
    const isCorrect = currentIndex === expectedIndex && !duplicate;

    let explanation = '';
    if (duplicate) {
      explanation = `Duplicate event "${evt.title}" appears more than once; keep each script event exactly once.`;
    } else if (!meta) {
      explanation = `This event is not part of the selected reference script. Add it to the reference sequence before validating it.`;
    } else if (isCorrect) {
      explanation = `Exact match! "${evt.title}" belongs at step ${expectedIndex + 1} (${evt.time}).`;
    } else if (currentIndex < expectedIndex) {
      const earlierGap = expectedIndex - currentIndex;
      explanation = `Placed ${earlierGap} ${earlierGap === 1 ? 'position' : 'positions'} too early. Timestamp ${evt.time} (${evt.scene}) must occur after earlier scenes in the script.`;
    } else {
      const laterGap = currentIndex - expectedIndex;
      explanation = `Placed ${laterGap} ${laterGap === 1 ? 'position' : 'positions'} too late. Timestamp ${evt.time} (${evt.scene}) happens earlier in the chronological script.`;
    }

    return {
      id: evt.id,
      title: evt.title,
      time: evt.time,
      currentIndex,
      expectedIndex,
      isCorrect,
      explanation,
    };
  });

  const correctCount = feedback.filter((item) => item.isCorrect).length;
  const presentIds = new Set(userEvents.map((event) => event.id));
  const missingEvents = expectedEvents.filter((event) => !presentIds.has(event.id));
  const dependencyErrors = [];
  const positionById = new Map(userEvents.map((event, index) => [event.id, index]));
  userEvents.forEach((event) => {
    (event.dependsOn || []).forEach((dependencyId) => {
      if (!positionById.has(dependencyId)) {
        dependencyErrors.push(`${event.title} requires missing event ${dependencyId}.`);
      } else if (positionById.get(dependencyId) >= positionById.get(event.id)) {
        dependencyErrors.push(`${event.title} must occur after ${dependencyId}.`);
      }
    });
  });
  const total = expectedEvents.length;
  const isComplete = userEvents.length === total &&
    feedback.every((item) => item.isCorrect) &&
    missingEvents.length === 0 &&
    dependencyErrors.length === 0;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  return {
    isComplete,
    correctCount,
    total,
    accuracy,
    feedback,
    missingEvents: missingEvents.map((event) => event.id),
    dependencyErrors,
    summaryMessage: isComplete
      ? 'Script Sequence Verified! Every scene and timestamp aligns chronologically — remember, the sequence alone shows WHEN events happened, not who is responsible.'
      : `${correctCount} of ${total} events are correctly placed. ${missingEvents.length} event(s) are missing and ${dependencyErrors.length} dependency issue(s) were found. Review the highlighted explanations and rearrange the cards.`,
  };
}

/**
 * Reorder an array cleanly by moving an item from fromIndex to toIndex.
 */
export function moveItem(list, fromIndex, toIndex) {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length
  ) {
    return list;
  }
  const updated = [...list];
  const [moved] = updated.splice(fromIndex, 1);
  updated.splice(toIndex, 0, moved);
  return updated;
}

/**
 * Return initial shuffled event objects matching INITIAL_SHUFFLED_IDS.
 */
export function getInitialEvents(shuffledIds, eventSequence = CORRECT_EVENT_SEQUENCE) {
  const byId = new Map(eventSequence.map((evt) => [evt.id, evt]));
  return shuffledIds.map((id) => byId.get(id)).filter(Boolean);
}
