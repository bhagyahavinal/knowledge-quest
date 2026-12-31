import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  ListOrdered,
  Network,
  Scale,
  CheckCircle2,
  XCircle,
  GitFork,
} from 'lucide-react';

const TABS = [
  { id: 'kr', label: 'A. Knowledge Representation', icon: BookOpen },
  { id: 'scripts', label: 'B. Scripts', icon: ListOrdered },
  { id: 'ontologies', label: 'C. Ontologies', icon: Network },
  { id: 'compare', label: 'D. Scripts vs Ontologies', icon: Scale },
];

const QUIZ_QUESTIONS = [
  {
    id: 'forward-chain',
    prompt: 'What does forward chaining do?',
    options: ['Starts with known facts and applies matching rules', 'Starts with a goal and searches backward', 'Randomly selects a conclusion'],
    answer: 0,
    explanation: 'Forward chaining is data-driven: known facts trigger IF–THEN rules.',
  },
  {
    id: 'ontology-is-a',
    prompt: 'In an ontology, what does IS-A usually express?',
    options: ['A temporal event order', 'A class or type relationship', 'A confidence percentage'],
    answer: 1,
    explanation: 'IS-A connects a class instance or subclass to a more general type.',
  },
  {
    id: 'evidence-caution',
    prompt: 'Does access to a location alone prove that a person caused an incident?',
    options: ['Yes, access proves responsibility', 'Only if the suspect is present', 'No, access is context and needs corroborating evidence'],
    answer: 2,
    explanation: 'Access and presence are contextual facts, not proof of responsibility by themselves.',
  },
];

export default function Learn({ markLearnVisited, recordQuizAnswer, progress }) {
  const [activeTab, setActiveTab] = useState('kr');
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [quizResult, setQuizResult] = useState(null);

  useEffect(() => {
    markLearnVisited();
  }, [markLearnVisited]);

  const question = QUIZ_QUESTIONS[quizIndex];
  const submitQuizAnswer = () => {
    if (selectedAnswer === null) return;
    const correct = selectedAnswer === question.answer;
    setQuizResult({ correct, explanation: question.explanation });
    recordQuizAnswer(question.id, correct);
  };
  const nextQuizQuestion = () => {
    setQuizIndex((index) => (index + 1) % QUIZ_QUESTIONS.length);
    setSelectedAnswer(null);
    setQuizResult(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Header */}
      <section className="kq-glass rounded-3xl p-6 sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-kq-primary/35 bg-kq-primary/12 px-3 py-1 font-mono text-xs font-semibold text-kq-highlight">
          <BookOpen className="h-3.5 w-3.5" />
          LEARNING CENTRE
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-kq-text">
          Knowledge Representation in AI
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-kq-muted sm:text-base">
          Undergraduate-friendly reference guide covering how Artificial Intelligence stores,
          structures, and reasons over real-world knowledge using{' '}
          <strong className="text-kq-secondary">Scripts</strong> and{' '}
          <strong className="text-kq-highlight">Ontologies</strong>.
        </p>

        {/* Section Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                activeTab === id
                  ? 'border-kq-primary bg-kq-primary/20 text-kq-text'
                  : 'border-kq-border bg-kq-bg2/60 text-kq-muted hover:text-kq-text'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* A. Knowledge Representation */}
      {activeTab === 'kr' && (
        <section className="kq-glass space-y-5 rounded-3xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-kq-text">
            What is Knowledge Representation (KR)?
          </h2>
          <p className="text-sm leading-relaxed text-kq-muted sm:text-base">
            In Artificial Intelligence, <strong className="text-kq-text">Knowledge Representation</strong>{' '}
            is the field dedicated to representing information about the world in a structured form
            that a computer system can use to solve complex tasks — such as answering questions,
            diagnosing problems, understanding stories, or solving fictional investigation cases.
          </p>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-kq-border bg-kq-bg2/60 p-5">
              <h3 className="font-display text-sm font-bold text-kq-secondary">
                1. Representation
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-kq-muted">
                Encoding facts, events, objects, and rules into unambiguous symbolic structures
                (graphs, frames, scripts, logic).
              </p>
            </div>
            <div className="rounded-2xl border border-kq-border bg-kq-bg2/60 p-5">
              <h3 className="font-display text-sm font-bold text-kq-highlight">
                2. Reasoning (Inference)
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-kq-muted">
                Deriving new conclusions automatically from existing stored knowledge — without
                needing every fact explicitly typed in.
              </p>
            </div>
            <div className="rounded-2xl border border-kq-border bg-kq-bg2/60 p-5">
              <h3 className="font-display text-sm font-bold text-emerald-400">
                3. Explainability
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-kq-muted">
                Showing a clear, auditable chain of facts and rules so humans can verify <em>why</em>{' '}
                an AI reached a decision.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-kq-primary/30 bg-kq-primary/10 p-5 text-sm text-kq-muted">
            <strong className="text-kq-text">Classic KR Techniques include:</strong> Semantic
            Networks, Frames, First-Order Logic, Production Rules (IF–THEN),{' '}
            <strong className="text-kq-secondary">Scripts</strong>, and{' '}
            <strong className="text-kq-highlight">Ontologies</strong>.
          </div>
        </section>
      )}

      {/* B. Scripts */}
      {activeTab === 'scripts' && (
        <section className="space-y-6">
          <div className="kq-glass rounded-3xl p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-kq-secondary">
              Scripts in Artificial Intelligence
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-kq-muted sm:text-base">
              Introduced by Roger Schank and Robert Abelson (1977), a{' '}
              <strong className="text-kq-text">script</strong> is a structured representation of a
              stereotypical sequence of events occurring in a familiar context (like visiting a
              restaurant, booking a flight, or attending a college computer lab).
            </p>

            <h3 className="mt-6 font-display text-lg font-bold text-kq-text">
              Core Components of a Script
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { name: 'Entry Conditions', desc: 'Facts that must be true before the script begins (e.g., lab is open).' },
                { name: 'Roles', desc: 'Actors participating in the situation (e.g., Customer, Waiter, Lab Assistant).' },
                { name: 'Props', desc: 'Objects used inside the script (e.g., Menu, Laptop, Access Card).' },
                { name: 'Scenes', desc: 'Ordered sub-events forming the normal timeline (Entering → Ordering → Eating → Exiting).' },
                { name: 'Results', desc: 'Expected state after the script completes (e.g., bill paid, laptop secured).' },
              ].map((item) => (
                <div key={item.name} className="rounded-2xl border border-kq-border bg-kq-bg2/60 p-4">
                  <h4 className="font-display text-xs font-bold uppercase text-kq-secondary">
                    {item.name}
                  </h4>
                  <p className="mt-1.5 text-xs text-kq-muted">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/8 p-5">
              <h3 className="font-display text-sm font-bold text-amber-400">
                Restaurant Example (Quick Flow)
              </h3>
              <p className="mt-2 font-mono text-xs text-kq-text">
                [Hungry + Money] → Entering (Take Seat) → Ordering (Read Menu, Tell Waiter) →
                Eating (Meal Served) → Exiting (Pay Bill, Leave Tip) → [No Longer Hungry]
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="kq-glass rounded-2xl p-6">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" /> Advantages
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-kq-muted">
                <li>• Predicts missing or unstated events naturally in stories and logs.</li>
                <li>• Detects anomalies quickly when real events deviate from normal scenes.</li>
                <li>• Easy for humans to understand, audit, and maintain.</li>
              </ul>
            </div>
            <div className="kq-glass rounded-2xl p-6">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-rose-400">
                <XCircle className="h-4 w-4" /> Disadvantages
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-kq-muted">
                <li>• Less flexible for completely novel or unpredictable situations.</li>
                <li>• Cannot easily represent deep concept hierarchies on its own.</li>
                <li>• Hard to scale to thousands of unstructured real-world domains manually.</li>
              </ul>
            </div>
          </div>

          <div className="kq-glass rounded-2xl p-6">
            <h3 className="font-display text-base font-bold text-kq-text">
              Real-World Applications
            </h3>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {[
                'Chatbots & Dialog Flow Managers',
                'Fraud & Cyber Incident Timeline Analysis',
                'Clinical Care Pathways (Hospitals)',
                'Automated Story Understanding',
                'Smart Home Routine Automation',
              ].map((app) => (
                <span
                  key={app}
                  className="rounded-xl border border-kq-secondary/35 bg-kq-secondary/10 px-3 py-1.5 font-medium text-kq-secondary"
                >
                  {app}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* C. Ontologies */}
      {activeTab === 'ontologies' && (
        <section className="space-y-6">
          <div className="kq-glass rounded-3xl p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-kq-highlight">
              Ontologies in Artificial Intelligence
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-kq-muted sm:text-base">
              An <strong className="text-kq-text">ontology</strong> is a formal, explicit
              specification of concepts (classes), their properties, relationships, and logical
              rules (axioms) within a shared domain. Think of it as the structured blueprint of{' '}
              <em>what exists</em> and <em>how things relate</em>.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { name: 'Classes', desc: 'Categories or concepts (e.g., Person, Student, Electronic Device).' },
                { name: 'Instances', desc: 'Specific individuals inside a class (e.g., Rahul, Laptop CS-LPT-042).' },
                { name: 'Properties', desc: 'Attributes describing entities (e.g., badgeID, timestamp, roomCode).' },
                { name: 'Relationships', desc: 'Typed edges connecting entities (e.g., IS-A, WORKS-AT, OWNS).' },
                { name: 'Axioms', desc: 'Logical constraints/rules (e.g., Only Employees hold rack keys).' },
              ].map((item) => (
                <div key={item.name} className="rounded-2xl border border-kq-border bg-kq-bg2/60 p-4">
                  <h4 className="font-display text-xs font-bold uppercase text-kq-highlight">
                    {item.name}
                  </h4>
                  <p className="mt-1.5 text-xs text-kq-muted">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Animal Taxonomy Example */}
            <div className="mt-6 rounded-2xl border border-kq-highlight/30 bg-kq-highlight/8 p-5">
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-kq-highlight">
                <GitFork className="h-4 w-4" /> Familiar Example: Animal Taxonomy
              </h3>
              <div className="mt-3 flex flex-col items-center gap-2 font-mono text-xs">
                <div className="rounded-xl border border-kq-highlight/50 bg-kq-bg2 px-4 py-1.5 font-bold text-kq-text">
                  Animal (Root Class)
                </div>
                <div className="text-kq-muted">↑ IS-A (Subclass of Animal)</div>
                <div className="flex flex-wrap justify-center gap-4">
                  <div className="rounded-xl border border-kq-secondary/50 bg-kq-bg2 px-4 py-1.5 font-semibold text-kq-secondary">
                    Mammal
                  </div>
                  <div className="rounded-xl border border-emerald-500/50 bg-kq-bg2 px-4 py-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                    Bird
                  </div>
                </div>
                <div className="text-kq-muted">↑ IS-A (Instances inherit parent properties)</div>
                <div className="flex flex-wrap justify-center gap-4">
                  <div className="rounded-xl border border-amber-500/50 bg-kq-bg2 px-4 py-1.5 font-medium text-amber-700 dark:text-amber-400">
                    Dog (“Bruno”) — hasFur: true
                  </div>
                  <div className="rounded-xl border border-amber-500/50 bg-kq-bg2 px-4 py-1.5 font-medium text-amber-700 dark:text-amber-400">
                    Eagle (“Sky”) — canFly: true
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="kq-glass rounded-2xl p-6">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" /> Advantages
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-kq-muted">
                <li>• Reusable shared vocabulary across applications and teams.</li>
                <li>• Supports automatic inheritance and transitive logical reasoning.</li>
                <li>• Bridges heterogeneous datasets cleanly via semantic web standards (OWL/RDF).</li>
              </ul>
            </div>
            <div className="kq-glass rounded-2xl p-6">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-rose-400">
                <XCircle className="h-4 w-4" /> Disadvantages
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-kq-muted">
                <li>• Expensive and time-consuming to design carefully for large domains.</li>
                <li>• Does not naturally capture step-by-step temporal sequences without pairing with Scripts.</li>
                <li>• Requires careful maintenance to avoid contradictory axioms.</li>
              </ul>
            </div>
          </div>

          <div className="kq-glass rounded-2xl p-6">
            <h3 className="font-display text-base font-bold text-kq-text">
              Real-World Applications
            </h3>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {[
                'Medical Coding (SNOMED CT)',
                'Google Knowledge Graph & Semantic Search',
                'E-Commerce Product Taxonomies',
                'Cyber Threat Intelligence (STIX/TAXII)',
                'Bioinformatics (Gene Ontology)',
              ].map((app) => (
                <span
                  key={app}
                  className="rounded-xl border border-kq-highlight/35 bg-kq-highlight/10 px-3 py-1.5 font-medium text-kq-highlight"
                >
                  {app}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* D. Comparison Table */}
      {activeTab === 'compare' && (
        <section className="kq-glass overflow-hidden rounded-3xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-kq-text">
            Scripts vs. Ontologies — Side-by-Side Comparison
          </h2>
          <p className="mt-2 text-sm text-kq-muted">
            Together, they complement each other powerfully: Scripts capture <em>time and action</em>,
            while Ontologies capture <em>concepts and structure</em>.
          </p>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-kq-border text-xs uppercase tracking-wider">
                  <th className="py-3 pr-4 text-kq-muted">Dimension</th>
                  <th className="px-4 py-3 text-kq-secondary">Scripts</th>
                  <th className="py-3 pl-4 text-kq-highlight">Ontologies</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-kq-border text-xs sm:text-sm">
                {[
                  ['Primary Representation', 'Sequences of events', 'Concepts, properties & relationships'],
                  ['Core Focus', 'Activities, routines & timelines', 'Structured domain knowledge & taxonomy'],
                  ['Question Answered', '“What happens (and in what order)?”', '“What exists and how is it connected?”'],
                  ['Key Building Blocks', 'Entry conditions, roles, props, scenes, results', 'Classes, instances, properties, relations, axioms'],
                  ['Example in an investigation', 'Ordered incident events', 'Suspects, evidence, objects, and locations connected by typed relations'],
                  ['Everyday Example', 'Restaurant visit workflow', 'Animal classification taxonomy'],
                  ['Best Used For', 'Anomaly detection, planning & expectations', 'Semantic search, inheritance & rule inference'],
                ].map(([dim, scriptVal, ontoVal]) => (
                  <tr key={dim} className="transition hover:bg-kq-primary/5">
                    <td className="py-3.5 pr-4 font-semibold text-kq-text">{dim}</td>
                    <td className="px-4 py-3.5 text-kq-muted">{scriptVal}</td>
                    <td className="py-3.5 pl-4 text-kq-muted">{ontoVal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <section className="kq-glass rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-bold text-kq-highlight">KNOWLEDGE QUIZ · {quizIndex + 1}/{QUIZ_QUESTIONS.length}</p>
            <h2 className="mt-1 font-display text-lg font-bold text-kq-text">{question.prompt}</h2>
          </div>
          <span className="text-xs text-kq-muted">{progress?.quizCorrectIds?.length || 0} correct answers · +5 XP each</span>
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          {question.options.map((option, index) => (
            <button key={option} type="button" aria-pressed={selectedAnswer === index} disabled={Boolean(quizResult)}
              onClick={() => setSelectedAnswer(index)}
              className={`rounded-xl border p-3 text-left text-xs ${selectedAnswer === index ? 'border-kq-highlight bg-kq-highlight/10 text-kq-text' : 'border-kq-border bg-kq-bg2/60 text-kq-muted'} disabled:opacity-70`}>
              {option}
            </button>
          ))}
        </div>
        {quizResult && <p className={`mt-3 text-xs ${quizResult.correct ? 'text-emerald-400' : 'text-amber-400'}`} aria-live="polite">{quizResult.correct ? 'Correct — +5 XP (once per question).' : 'Not quite.'} {quizResult.explanation}</p>}
        <div className="mt-3 flex justify-end">
          {quizResult
            ? <button type="button" onClick={nextQuizQuestion} className="rounded-lg bg-kq-primary px-3 py-2 text-xs font-bold text-white">Next question</button>
            : <button type="button" disabled={selectedAnswer === null} onClick={submitQuizAnswer} className="rounded-lg bg-kq-primary px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Check answer</button>}
        </div>
      </section>
    </motion.div>
  );
}
