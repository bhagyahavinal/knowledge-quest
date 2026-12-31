import { lazy, Suspense, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import {
  ArrowRight,
  Sparkles,
  BrainCircuit,
  Network,
  ListOrdered,
  ShieldCheck,
  Compass,
} from 'lucide-react';
import {
  WebGLFallbackBoundary,
  supportsWebGL,
  usePrefersReducedMotion,
} from '../components/three/WebGLFallbackBoundary';

const HeroBrainScene = lazy(() => import('../components/three/HeroBrainScene'));

const FEATURE_PILLARS = [
  {
    title: '3D Ontology Explorer',
    desc: 'Inspect IS-A hierarchies, people, objects, and locations in an interactive 3D knowledge graph.',
    icon: Network,
    color: '#A78BFA',
    to: '/ontology',
  },
  {
    title: 'Script Lab & 3D Timeline',
    desc: 'Reconstruct incident scripts, detect missing or out-of-order events, and scan contradictions.',
    icon: ListOrdered,
    color: '#06B6D4',
    to: '/script-lab',
  },
  {
    title: 'Symbolic AI Reasoning',
    desc: 'Watch 9-stage IF–THEN forward & backward chaining explain every lead without black-box guessing.',
    icon: BrainCircuit,
    color: '#6366F1',
    to: '/reasoning',
  },
  {
    title: 'Five Independent Cases',
    desc: 'Switch between five distinct investigations with isolated suspects, evidence, ontologies, and scores.',
    icon: ShieldCheck,
    color: '#22C55E',
    to: '/cases',
  },
];

function FallbackBrainOrb({ caseCode }) {
  return (
    <div className="relative mx-auto flex h-72 w-full max-w-md items-center justify-center rounded-2xl border border-cyan-500/25 bg-slate-950/70 sm:h-80">
      <div className="h-44 w-44 animate-pulse-slow rounded-full border border-cyan-400/40 bg-gradient-to-br from-indigo-500/25 via-cyan-500/15 to-purple-500/25 shadow-[0_0_60px_rgba(6,182,212,0.3)]" />
      <span className="absolute font-mono text-xs font-bold tracking-widest text-cyan-300">
        AI CORE · {caseCode}
      </span>
    </div>
  );
}

export default function LandingPage({ caseData }) {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const featuresRef = useRef(null);
  const webglReady = supportsWebGL();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !heroRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.kq-hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
      });
    }, heroRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollToFeatures = () => {
    featuresRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <motion.div
      ref={heroRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="space-y-12 pb-8"
    >
      {/* Full-Height 3D Command Centre Hero */}
      <section className="kq-glass relative overflow-hidden rounded-3xl border border-cyan-500/25 p-6 sm:p-10 lg:p-12">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-600/20 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-cyan-500/20 blur-[110px]" />

        <div className="relative grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="kq-hero-stagger inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI Knowledge Representation Platform
            </div>

            <h1 className="kq-hero-stagger mt-5 font-display text-4xl font-bold tracking-tight text-kq-text sm:text-5xl lg:text-6xl">
              KNOWLEDGE{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                QUEST
              </span>
            </h1>

            <p className="kq-hero-stagger mt-3 font-mono text-sm font-bold uppercase tracking-[0.18em] text-kq-secondary sm:text-base">
              THINK LIKE AN AI. SOLVE LIKE A DETECTIVE.
            </p>

            <p className="kq-hero-stagger mt-4 max-w-xl text-sm leading-relaxed text-kq-muted sm:text-base">
              Enter a futuristic cyber investigation command centre powered by{' '}
              <strong className="text-kq-text">Scripts</strong>,{' '}
              <strong className="text-kq-text">3D Ontologies</strong>, and{' '}
              <strong className="text-kq-text">Explainable Symbolic AI</strong>. Analyze five
              independent mysteries, detect contradictions, and trace every logical proof.
            </p>

            <div className="kq-hero-stagger mt-8 flex flex-wrap gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-kq-primary via-cyan-500 to-kq-secondary px-6 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_0_30px_-4px_rgba(6,182,212,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_40px_-2px_rgba(6,182,212,0.9)]"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative">ENTER INVESTIGATION</span>
                <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={scrollToFeatures}
                className="kq-glass inline-flex items-center gap-2 rounded-xl border border-kq-highlight/40 px-5 py-3.5 text-sm font-semibold text-kq-text transition hover:-translate-y-0.5 hover:border-cyan-400/60 hover:text-cyan-300"
              >
                <Compass className="h-4 w-4 text-kq-highlight" />
                EXPLORE FEATURES
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            {webglReady ? (
              <WebGLFallbackBoundary fallback={<FallbackBrainOrb caseCode={caseData.code} />}>
                <Suspense fallback={<FallbackBrainOrb caseCode={caseData.code} />}>
                  <HeroBrainScene
                    caseCode={caseData.code}
                    objectName={caseData.objects[0]?.name || 'Case Asset'}
                    locationName={caseData.locations[0]?.name || 'Case Location'}
                    reducedMotion={reducedMotion}
                  />
                </Suspense>
              </WebGLFallbackBoundary>
            ) : (
              <FallbackBrainOrb caseCode={caseData.code} />
            )}
          </div>
        </div>
      </section>

      {/* Interactive Feature Showcase */}
      <section ref={featuresRef} className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-kq-secondary">
              CORE CAPABILITIES
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-kq-text sm:text-3xl">
              Symbolic AI Investigation Architecture
            </h2>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-kq-secondary hover:underline"
          >
            Open Command Dashboard <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_PILLARS.map(({ title, desc, icon: Icon, color, to }) => (
            <Link
              key={title}
              to={to}
              className="kq-glass kq-glass-hover group flex flex-col rounded-2xl p-5"
            >
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl border transition-transform group-hover:scale-105"
                style={{
                  borderColor: `${color}55`,
                  backgroundColor: `${color}1A`,
                  color,
                }}
              >
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-kq-text group-hover:text-cyan-300">
                {title}
              </h3>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-kq-muted">{desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 font-mono text-[11px] font-bold" style={{ color }}>
                Launch module <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
