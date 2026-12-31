import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileSearch,
  MapPin,
  Box,
  Target,
  CheckCircle2,
  ArrowRight,
  Clock,
  Layers,
} from 'lucide-react';
import SuspectCard from '../components/SuspectCard';
import EvidenceCard from '../components/EvidenceCard';
import { EVIDENCE_CATEGORIES } from '../data/evidenceData';

export default function Mission({ markBriefingReviewed, progress, caseData }) {
  const [evidenceFilter, setEvidenceFilter] = useState('all');
  const { suspects, locations, objects } = caseData;
  const evidenceItems = caseData.evidence;

  useEffect(() => {
    markBriefingReviewed();
  }, [markBriefingReviewed]);

  const filteredEvidence =
    evidenceFilter === 'all'
      ? evidenceItems
      : evidenceItems.filter((item) => item.type === evidenceFilter);

  const countByType = (type) => evidenceItems.filter((item) => item.type === type).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-8"
    >
      {/* Dossier Header */}
      <section className="kq-glass relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-amber-500/12 blur-[80px]" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/12 px-3 py-1 font-mono text-xs font-semibold text-amber-400">
                <FileSearch className="h-3.5 w-3.5" />
                {caseData.code}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-kq-border bg-kq-bg2 px-3 py-1 text-xs text-kq-muted">
                <Clock className="h-3.5 w-3.5 text-kq-secondary" />
                {caseData.window}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {progress.briefingReviewed ? 'Briefing Logged (+10 pts)' : 'Reviewing'}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold text-kq-text sm:text-4xl">
              {caseData.title}
            </h1>
            <p className="mt-1 text-sm font-medium text-kq-secondary">
              {caseData.subtitle} • Asset {caseData.assetId}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-kq-muted sm:text-base">
              {caseData.summary}
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-kq-border bg-kq-bg2/80 p-5 lg:w-80">
            <h2 className="flex items-center gap-2 font-display text-sm font-bold text-kq-text">
              <Target className="h-4 w-4 text-kq-primary" />
              Mission Objectives
            </h2>
            <ol className="mt-3 space-y-2 text-xs text-kq-muted">
              {caseData.objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-kq-primary/20 font-mono text-[10px] font-bold text-kq-highlight">
                    {idx + 1}
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ol>
            <Link
              to="/script-lab"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-kq-primary to-kq-secondary px-4 py-2.5 text-xs font-semibold text-white shadow-glow-indigo transition hover:brightness-110"
            >
              Proceed to Script Lab
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Suspects */}
      <section>
        <div className="mb-4">
          <h2 className="font-display text-xl font-bold text-kq-text sm:text-2xl">
            Suspect Profiles ({suspects.length})
          </h2>
          <p className="text-sm text-kq-muted">
            Every suspect has a distinct role and verifiable records. Do not jump to conclusions from assumptions alone.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {suspects.map((suspect) => (
            <SuspectCard key={suspect.id} suspect={suspect} />
          ))}
        </div>
      </section>

      {/* Locations & Objects */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="kq-glass rounded-2xl p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-kq-text">
            <MapPin className="h-5 w-5 text-emerald-400" />
            Campus Locations ({locations.length})
          </h2>
          <div className="mt-4 space-y-3">
            {locations.map((loc) => (
              <div
                key={loc.id}
                className="rounded-xl border border-kq-border bg-kq-bg2/60 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-kq-text">
                    {loc.name}
                  </h3>
                  <span className="font-mono text-[10px] font-semibold text-emerald-400">
                    {loc.code}
                  </span>
                </div>
                <p className="mt-1 text-xs text-kq-muted">{loc.description}</p>
                <p className="mt-1.5 text-[11px] text-kq-secondary">
                  Key Event: {loc.keyEvents}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="kq-glass rounded-2xl p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-kq-text">
            <Box className="h-5 w-5 text-amber-400" />
            Tracked Objects ({objects.length})
          </h2>
          <div className="mt-4 space-y-3">
            {objects.map((obj) => (
              <div
                key={obj.id}
                className="rounded-xl border border-kq-border bg-kq-bg2/60 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-kq-text">
                    {obj.name}
                  </h3>
                  <span className="font-mono text-[10px] font-semibold text-amber-400">
                    {obj.code}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-medium text-kq-highlight">
                  Class: {obj.category}
                </p>
                <p className="mt-1 text-xs text-kq-muted">{obj.description}</p>
                <p className="mt-1.5 text-[11px] text-kq-text">
                  Status: <span className="text-kq-muted">{obj.status}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Evidence Classification Panel */}
      <section>
        <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-kq-text sm:text-2xl">
              <Layers className="h-5 w-5 text-kq-secondary" />
              Classified Evidence Panel
            </h2>
            <p className="text-sm text-kq-muted">
              Distinguishing objective Verified Facts from Witness Statements, Assumptions, and Derived Conclusions.
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setEvidenceFilter('all')}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              evidenceFilter === 'all'
                ? 'border-kq-primary bg-kq-primary/20 text-kq-text'
                : 'border-kq-border bg-kq-card text-kq-muted hover:text-kq-text'
            }`}
          >
            All Evidence ({evidenceItems.length})
          </button>
          {Object.values(EVIDENCE_CATEGORIES).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setEvidenceFilter(cat.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                evidenceFilter === cat.id
                  ? cat.bgClass
                  : 'border-kq-border bg-kq-card text-kq-muted hover:text-kq-text'
              }`}
            >
              {cat.plural} ({countByType(cat.id)})
            </button>
          ))}
        </div>

        {evidenceFilter !== 'all' && (
          <div className="mb-4 rounded-xl border border-kq-border bg-kq-bg2/60 px-4 py-2.5 text-xs text-kq-muted">
            <strong className="text-kq-text">
              {EVIDENCE_CATEGORIES[evidenceFilter].plural}:{' '}
            </strong>
            {EVIDENCE_CATEGORIES[evidenceFilter].description}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvidence.map((item) => (
            <EvidenceCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </motion.div>
  );
}
