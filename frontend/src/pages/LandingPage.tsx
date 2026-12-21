import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Bell,
  ChevronRight,
  Cpu,
  Database,
  Eye,
  Globe2,
  Layers,
  Mountain,
  Route,
  Satellite,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { GlacierScene3D } from '@/components/three/GlacierScene3D';

const MODULES = [
  {
    code: '01',
    name: 'THADAM Watch',
    icon: Eye,
    color: 'text-[#38BDF8] bg-[#38BDF8]/12 border-[#38BDF8]/25',
    desc: 'Interactive glacier boundary, proglacial lake, terrain, and drainage layer monitoring with historical comparison timelines.',
    to: '/dashboard/watch',
  },
  {
    code: '02',
    name: 'THADAM Predict',
    icon: Activity,
    color: 'text-[#F59E0B] bg-[#F59E0B]/12 border-[#F59E0B]/25',
    desc: 'Transparent configurable rule-based GLOF risk assessment combining lake area, water level, temperature trend, and terrain context.',
    to: '/dashboard/predict',
  },
  {
    code: '03',
    name: 'THADAM Impact',
    icon: Users,
    color: 'text-[#67E8F9] bg-[#67E8F9]/12 border-[#67E8F9]/25',
    desc: 'Geospatial vulnerability explorer identifying exposed settlements, bridges, roads, schools, hospitals, and safe shelters.',
    to: '/dashboard/impact',
  },
  {
    code: '04',
    name: 'THADAM Route',
    icon: Route,
    color: 'text-[#34D399] bg-[#34D399]/12 border-[#34D399]/25',
    desc: 'Simulated valley evacuation route planning comparing primary ridge corridors, alternate tracks, elevation gain, and hazard crossings.',
    to: '/dashboard/route',
  },
  {
    code: '05',
    name: 'THADAM Connect',
    icon: Bell,
    color: 'text-[#EF4444] bg-[#EF4444]/12 border-[#EF4444]/25',
    desc: 'Structured emergency alert creation, severity classification, acknowledgement tracking, and stakeholder communication history.',
    to: '/dashboard/connect',
  },
  {
    code: '06',
    name: 'THADAM Rescue',
    icon: ShieldAlert,
    color: 'text-[#14B8A6] bg-[#14B8A6]/12 border-[#14B8A6]/25',
    desc: 'Coordinated response team readiness, resource tracking, and live task status workflows across Himalayan demonstration basins.',
    to: '/dashboard/rescue',
  },
];

const WORKFLOW = [
  { step: '1', title: 'Observe', icon: Satellite, desc: 'Ingest glacier, glacial lake, DEM, and meteorological indicators from open satellite & weather portals.' },
  { step: '2', title: 'Assess', icon: Cpu, desc: 'Evaluate weighted multi-factor GLOF indicators transparently with clear data-quality explanations.' },
  { step: '3', title: 'Map Impact', icon: Globe2, desc: 'Overlay downstream river corridors against settlements, bridges, schools, and health facilities.' },
  { step: '4', title: 'Respond', icon: ShieldCheck, desc: 'Simulate evacuation routes, issue mock alerts, and coordinate rescue team readiness tasks.' },
];

const TEAM = [
  { name: 'Kayalvizhi J', role: 'Team Elevate • Product & Environmental Research' },
  { name: 'Yashaswini M', role: 'Team Elevate • Data Analytics & Risk Modelling' },
  { name: 'Aarthi L', role: 'Team Elevate • Geospatial & UI/UX Engineering' },
  { name: 'Harini S', role: 'Team Elevate • Full-Stack, 3D & Cloud Integration' },
];

const TECH_GROUPS = [
  { group: 'Frontend & UI', items: ['React 18', 'Vite', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Lucide Icons'] },
  { group: '3D & Visualization', items: ['Three.js', 'React Three Fiber', 'Drei', 'Recharts'] },
  { group: 'Maps & GIS', items: ['Leaflet', 'OpenStreetMap', 'OpenTopoMap', 'GeoJSON', 'Turf.js'] },
  { group: 'Backend & Data', items: ['Python FastAPI', 'SQLAlchemy', 'PostgreSQL / PostGIS', 'SQLite Fallback', 'Pandas & NumPy'] },
];

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#071B2C] text-[#F8FAFC]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-sky-300/15 bg-[#071B2C]/88 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img src="/thadam-icon.svg" alt="THADAM logo" className="h-9 w-9 rounded-xl" />
            <div>
              <div className="text-base font-extrabold tracking-wide text-white">THADAM</div>
              <div className="text-[10px] font-medium uppercase tracking-widest text-[#67E8F9]">
                Track 04 • Team Elevate
              </div>
            </div>
          </div>
          <nav className="hidden items-center gap-6 text-sm text-[#A7B8C8] md:flex">
            <a href="#about" className="transition hover:text-white">About</a>
            <a href="#modules" className="transition hover:text-white">Modules</a>
            <a href="#how" className="transition hover:text-white">How It Works</a>
            <a href="#impact" className="transition hover:text-white">Impact</a>
            <a href="#team" className="transition hover:text-white">Team</a>
          </nav>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-[#38BDF8] px-4 py-2 text-sm font-semibold text-[#071B2C] transition hover:bg-[#67E8F9]"
          >
            Open Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-sky-300/10 py-14 lg:py-20">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-[#38BDF8]/10 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#67E8F9]/30 bg-[#0B2438] px-3.5 py-1.5 text-xs font-medium text-[#67E8F9]">
              <Mountain className="h-3.5 w-3.5" />
              Monitor Glaciers. Predict Risks. Protect Communities.
            </div>
            <h1 className="mt-5 text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl xl:text-[2.75rem]">
              UNDERSTANDING GLACIERS.
              <br />
              <span className="text-[#38BDF8]">ANTICIPATING RISKS.</span>
              <br />
              PROTECTING COMMUNITIES.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#A7B8C8]">
              An integrated glacier intelligence and disaster-response platform that transforms
              environmental observations into actionable insights for vulnerable communities.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#modules"
                className="inline-flex items-center gap-2 rounded-xl border border-sky-300/30 bg-[#0B2438] px-5 py-3 text-sm font-semibold text-white transition hover:border-[#38BDF8] hover:bg-[#133652]"
              >
                Explore THADAM
                <ChevronRight className="h-4 w-4 text-[#67E8F9]" />
              </a>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#14B8A6] px-5 py-3 text-sm font-bold text-[#071B2C] shadow-glow transition hover:opacity-95"
              >
                Open Monitoring Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-7 grid grid-cols-3 gap-3 border-t border-sky-300/15 pt-5 text-xs">
              <div>
                <div className="text-lg font-bold text-white">6</div>
                <div className="text-[#A7B8C8]">Intelligence Modules</div>
              </div>
              <div>
                <div className="text-lg font-bold text-[#67E8F9]">4</div>
                <div className="text-[#A7B8C8]">Himalayan Basins</div>
              </div>
              <div>
                <div className="text-lg font-bold text-[#34D399]">3D + GIS</div>
                <div className="text-[#A7B8C8]">Interactive Stack</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <GlacierScene3D
              lakeName="Himalayan Proglacial Basin"
              lakeRiskLabel="Drag to Orbit • Scroll to Zoom"
            />
          </motion.div>
        </div>
      </section>

      {/* 1. About THADAM */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#67E8F9]">About THADAM</span>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              From scattered satellite data to unified mountain resilience.
            </h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-sm leading-7 text-[#A7B8C8] sm:text-base">
              <strong className="text-white">THADAM</strong> (Advanced Strategic Tracking &amp; Resilient
              Glacier Disaster Intelligence and Emergency Response Platform) brings environmental
              observation, transparent Glacial Lake Outburst Flood (GLOF) risk assessment,
              community vulnerability mapping, evacuation route exploration, alert workflows, and
              response coordination into one cohesive ClimateTech interface.
            </p>
            <p className="mt-3 text-xs text-[#67E8F9]">
              Built as a working college innovation competition prototype (Track 04 – Environmental
              Innovation). All seeded glacier, risk, alert, and routing datasets are clearly labelled
              as demonstration data.
            </p>
          </div>
        </div>
      </section>

      {/* 2. The Environmental Challenge */}
      <section className="border-y border-sky-300/10 bg-[#0B2438]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#F59E0B]">
              The Environmental Challenge
            </span>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Warming peaks are expanding fragile glacial lakes across the Himalayas.
            </h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: Mountain,
                title: 'Accelerated Glacier Retreat',
                text: 'Rising high-altitude temperatures alter snowlines and accelerate meltwater accumulation behind loose moraine dams.',
              },
              {
                icon: Layers,
                title: 'Fragmented Monitoring Tools',
                text: 'Satellite imagery, terrain layers, hazard heuristics, and village readiness records often reside in separate silos.',
              },
              {
                icon: ShieldAlert,
                title: 'High Downstream Vulnerability',
                text: 'Narrow mountain valleys concentrate settlements, bridges, schools, health clinics, and hydro assets along flood corridors.',
              },
            ].map((item) => (
              <div key={item.title} className="thadam-card p-6">
                <item.icon className="h-6 w-6 text-[#38BDF8]" />
                <h3 className="mt-4 text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A7B8C8]">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Our Six Intelligence Modules */}
      <section id="modules" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#67E8F9]">
              Six Intelligence Modules
            </span>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              One integrated disaster-intelligence workspace.
            </h2>
          </div>
          <Link to="/dashboard" className="text-sm font-semibold text-[#38BDF8] hover:text-[#67E8F9]">
            Launch Dashboard →
          </Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <Link
              key={m.name}
              to={m.to}
              className="thadam-card thadam-card-hover group flex flex-col p-6"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${m.color}`}>
                  <m.icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold tracking-widest text-[#A7B8C8]/70">{m.code}</span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-white group-hover:text-[#67E8F9]">{m.name}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-[#A7B8C8]">{m.desc}</p>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#38BDF8]">
                Open Module <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. How THADAM Works */}
      <section id="how" className="border-y border-sky-300/10 bg-[#0B2438]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#14B8A6]">
              How THADAM Works
            </span>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              End-to-end environmental intelligence pipeline
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW.map((w) => (
              <div key={w.step} className="thadam-card relative p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14B8A6]/15 text-[#34D399]">
                    <w.icon className="h-5 w-5" />
                  </div>
                  <span className="text-2xl font-extrabold text-sky-400/25">{w.step}</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A7B8C8]">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Environmental and Social Impact */}
      <section id="impact" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#34D399]">
              Environmental &amp; Social Impact
            </span>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Designed to support preparedness, transparency, and community safety.
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#A7B8C8]">
              By translating complex cryosphere indicators into clear visuals, risk explanations,
              and structured evacuation checklists, THADAM aims to bridge the gap between scientific
              monitoring teams, district planners, and local mountain communities.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { title: 'Explainable Risk Logic', text: 'Every demo score reveals its exact factor weights and limitations.' },
              { title: 'Open Data Ready', text: 'Architected for Copernicus Sentinel, NASA, ERA5, ICIMOD, and OpenStreetMap.' },
              { title: 'Community-First GIS', text: 'Highlights schools, hospitals, bridges, and elevated shelters downstream.' },
              { title: 'Zero Black-Box Claims', text: 'Clearly separates live Open-Meteo weather fetches from sample datasets.' },
            ].map((item) => (
              <div key={item.title} className="thadam-card p-5">
                <ShieldCheck className="h-5 w-5 text-[#34D399]" />
                <h3 className="mt-3 text-sm font-bold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A7B8C8]">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Technology Stack */}
      <section className="border-y border-sky-300/10 bg-[#0B2438]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#38BDF8]">
            <Database className="h-4 w-4" /> Technology Stack
          </div>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Modern full-stack geospatial &amp; 3D engineering
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TECH_GROUPS.map((tg) => (
              <div key={tg.group} className="thadam-card p-5">
                <h3 className="text-sm font-bold text-[#67E8F9]">{tg.group}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {tg.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-sky-300/20 bg-[#071B2C] px-2.5 py-1 text-xs font-medium text-[#F8FAFC]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Meet Team Elevate */}
      <section id="team" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#67E8F9]">
            Meet Team Elevate
          </span>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Chennai Institute of Technology, Chennai, Tamil Nadu, India
          </h2>
          <p className="mt-2 text-sm text-[#A7B8C8]">Track 04 – Environmental Innovation</p>
        </div>
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map((member) => (
            <div key={member.name} className="thadam-card thadam-card-hover p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#38BDF8]/25 to-[#14B8A6]/25 text-lg font-extrabold text-[#67E8F9]">
                {member.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')}
              </div>
              <h3 className="mt-4 text-base font-bold text-white">{member.name}</h3>
              <p className="mt-1 text-xs text-[#A7B8C8]">{member.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-sky-300/15 bg-[#051422] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-[#A7B8C8] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <img src="/thadam-icon.svg" alt="THADAM" className="h-6 w-6 rounded-md" />
            <span>
              <strong className="text-white">THADAM</strong> — Monitor Glaciers. Predict Risks. Protect Communities.
            </span>
          </div>
          <div>Team Elevate • Chennai Institute of Technology • Prototype Demonstration</div>
        </div>
      </footer>
    </div>
  );
};
