import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Archive,
  ArchiveRestore,
  Bold,
  Check,
  FolderPlus,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Moon,
  Pencil,
  Quote,
  Redo2,
  Search,
  Sun,
  Type,
  Underline,
  Undo2,
  X,
  Zap,
} from "lucide-react";

const STORAGE_KEY     = "atlas-notes:v2";      // v2 → reset des anciennes données
const THEME_KEY       = "atlas-notes:theme";
const CATEGORIES_KEY  = "atlas-notes:categories:v2"; // v2 → reset des catégories

const initialNotes      = [];
const defaultCategories = [];  // Aucune catégorie par défaut — l'user crée les siennes

function makeTimestamp() {
  try {
    return new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
  } catch {
    return "Maintenant";
  }
}

function readStoredValue(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function readStoredText(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function writeStoredValue(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function writeStoredText(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

function normalizeNote(note, index) {
  return {
    id: note.id || `note-${index + 1}`,
    title: note.title || "",
    folder: note.folder || "",
    tags: Array.isArray(note.tags) ? note.tags : [],
    updatedAt: note.updatedAt || makeTimestamp(),
    content: note.content || "",
    archived: Boolean(note.archived),
    archivedAt: note.archivedAt || null,
  };
}

function normalizeNotes(value) {
  if (!Array.isArray(value)) return [];
  return value.map(normalizeNote);
}

function uniqueStrings(values) {
  const seen = new Set();
  const result = [];
  values.forEach((value) => {
    const normalized = String(value || "").trim();
    if (!normalized) return;
    const key = normalized.toLowerCase();
    if (!seen.has(key)) { seen.add(key); result.push(normalized); }
  });
  return result;
}

function normalizeCategories(storedCategories, notes) {
  const storedList = Array.isArray(storedCategories) ? storedCategories : [];
  const fromNotes = uniqueStrings(notes.map((n) => n.folder).filter(Boolean));
  return uniqueStrings([...storedList, ...fromNotes]);
}

// ─── Composants partagés ─────────────────────────────────────────────────────

function Logo() {
  return (
    <div className="logo" aria-label="Atlas Notes">
      <svg viewBox="0 0 42 42" role="img" aria-hidden="true">
        <path d="M21 4 38 34H26.6l-5.5-9.7L15.5 34H4L21 4Z" />
        <path d="M21.1 13.8 29 28h-5.4l-2.5-4.6-2.7 4.6h-5.2l7.9-14.2Z" />
      </svg>
      <span>Atlas Notes</span>
    </div>
  );
}

function ThemeToggle({ theme, onToggle }) {
  return (
    <button className="ghost-button with-icon" type="button" onClick={onToggle}>
      {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
      <span>{theme === "dark" ? "Mode clair" : "Mode sombre"}</span>
    </button>
  );
}

// ─── Demo Player IA ──────────────────────────────────────────────────────────

// ═══════════════════════════════════════════════════════════════════════════
// DÉMO PREMIUM — Showcase animé des fonctionnalités
// Remplace la vidéo par une démonstration interactive et visuelle
// ═══════════════════════════════════════════════════════════════════════════

const DEMO_STEPS = [
  {
    id: "capture",
    icon: "✏️",
    label: "Capture rapide",
    title: "Nouvelle note en un clic",
    description: "Clique sur « Nouvelle note », commence à écrire. Titre, contenu, catégorie — sans friction.",
    color: "brand",
  },
  {
    id: "editor",
    icon: "🎨",
    label: "Édition riche",
    title: "Formate comme tu veux",
    description: "Toolbar flottante à la sélection. Titres, listes, citations, gras, italique, souligné.",
    color: "accent",
  },
  {
    id: "schema",
    icon: "⬡",
    label: "Schémas interactifs",
    title: "Canvas style Miro",
    description: "8 formes, flèches, resize 8 poignées. Insère le schéma directement dans ta note.",
    color: "brand",
  },
  {
    id: "cards",
    icon: "🃏",
    label: "Cards spéciales",
    title: "5 types de cards",
    description: "Idée clé, alerte, checklist, citation forte, chiffre clé — éditables en ligne.",
    color: "accent",
  },
  {
    id: "export",
    icon: "⬇",
    label: "Export multi-format",
    title: "TXT · MD · PDF · Word",
    description: "Exporte n'importe quelle note sans dépendance externe. Prête à partager.",
    color: "brand",
  },
  {
    id: "offline",
    icon: "📡",
    label: "Mode hors ligne",
    title: "Fonctionne sans internet",
    description: "Installe Atlas Notes sur ton bureau. Toutes tes notes restent disponibles hors connexion.",
    color: "accent",
  },
];

function DemoShowcase() {
  const [active, setActive] = useState(0);
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef(null);

  function goTo(idx) {
    if (animating || idx === active) return;
    setAnimating(true);
    setTimeout(() => {
      setActive(idx);
      setAnimating(false);
    }, 200);
  }

  // Auto-avance toutes les 3.5s
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setActive((cur) => (cur + 1) % DEMO_STEPS.length);
    }, 3500);
    return () => clearInterval(timerRef.current);
  }, []);

  function handleTabClick(idx) {
    clearInterval(timerRef.current);
    goTo(idx);
    timerRef.current = setInterval(() => {
      setActive((cur) => (cur + 1) % DEMO_STEPS.length);
    }, 3500);
  }

  const step = DEMO_STEPS[active];

  // Visuel animé pour chaque étape
  function StepVisual({ id }) {
    if (id === "capture") return (
      <div className="dsv-capture">
        <div className="dsv-sidebar">
          <div className="dsv-s-btn">+ Nouvelle note</div>
          {["Sans titre", "Business", "Cours"].map((n, i) => (
            <div key={n} className={`dsv-s-note ${i === 0 ? "dsv-s-note--active" : ""}`}>{n}</div>
          ))}
        </div>
        <div className="dsv-paper">
          <div className="dsv-title-bar">
            <span className="dsv-cursor">|</span>
          </div>
          <div className="dsv-line dsv-line--lg" style={{ animationDelay: "0.3s" }} />
          <div className="dsv-line dsv-line--md" style={{ animationDelay: "0.5s" }} />
          <div className="dsv-line dsv-line--sm" style={{ animationDelay: "0.7s" }} />
        </div>
      </div>
    );

    if (id === "editor") return (
      <div className="dsv-editor">
        <div className="dsv-toolbar">
          {["B", "I", "U", "H₂", "≡", "❝"].map(t => (
            <div key={t} className="dsv-tool">{t}</div>
          ))}
        </div>
        <div className="dsv-paper">
          <div className="dsv-ed-h1" />
          <div className="dsv-ed-h2" />
          <div className="dsv-ed-line" />
          <div className="dsv-ed-bq">
            <div className="dsv-ed-line dsv-ed-line--md" />
          </div>
          <div className="dsv-ed-line dsv-ed-line--lg" />
          <div className="dsv-ed-li-group">
            <div className="dsv-ed-li" />
            <div className="dsv-ed-li dsv-ed-li--sm" />
          </div>
        </div>
        <div className="dsv-float-tb">
          <span>B</span><span>I</span><span>U</span>
        </div>
      </div>
    );

    if (id === "schema") return (
      <div className="dsv-schema">
        <svg viewBox="0 0 240 140" width="240" height="140">
          <defs>
            <pattern id="dsv-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--line)" strokeWidth="0.4" opacity="0.5"/>
            </pattern>
          </defs>
          <rect width="240" height="140" fill="url(#dsv-grid)"/>
          <rect x="20" y="45" width="70" height="40" rx="6" fill="color-mix(in srgb, var(--brand), transparent 85%)" stroke="var(--brand)" strokeWidth="1.5"/>
          <text x="55" y="69" textAnchor="middle" fontSize="11" fill="var(--brand)" fontFamily="DM Sans,system-ui" fontWeight="600">Idée A</text>
          <line x1="90" y1="65" x2="115" y2="65" stroke="var(--muted)" strokeWidth="1.5" markerEnd="url(#arrow)"/>
          <polygon points="115,61 122,65 115,69" fill="var(--muted)"/>
          <rect x="122" y="45" width="75" height="40" rx="6" fill="color-mix(in srgb, var(--accent), transparent 82%)" stroke="var(--accent)" strokeWidth="1.5"/>
          <text x="159" y="69" textAnchor="middle" fontSize="11" fill="color-mix(in srgb, var(--accent), var(--ink) 40%)" fontFamily="DM Sans,system-ui" fontWeight="600">Solution</text>
          <circle cx="55" cy="65" r="5" fill="none" stroke="#3fa67d" strokeWidth="2" strokeDasharray="3 2"/>
          <circle cx="159" cy="65" r="5" fill="none" stroke="#3fa67d" strokeWidth="2" strokeDasharray="3 2"/>
        </svg>
      </div>
    );

    if (id === "cards") return (
      <div className="dsv-cards">
        <div className="dsv-card dsv-card--idea">💡 <span>Idée clé — Titre et texte éditables</span></div>
        <div className="dsv-card dsv-card--alert">⚠️ <span>Point important à ne pas oublier</span></div>
        <div className="dsv-card dsv-card--check">
          ✅ <span>Checklist</span>
          <div className="dsv-checklist">
            <div className="dsv-check-item">☐ Tâche 1</div>
            <div className="dsv-check-item">☐ Tâche 2</div>
          </div>
        </div>
      </div>
    );

    if (id === "export") return (
      <div className="dsv-export">
        <div className="dsv-export-note">
          <div className="dsv-export-ntitle" />
          <div className="dsv-export-nline" />
          <div className="dsv-export-nline dsv-export-nline--sm" />
        </div>
        <div className="dsv-export-arrow">→</div>
        <div className="dsv-export-badges">
          {[
            { label: "TXT", cls: "dsv-badge--txt" },
            { label: "MD",  cls: "dsv-badge--md"  },
            { label: "PDF", cls: "dsv-badge--pdf" },
            { label: "W",   cls: "dsv-badge--word"},
          ].map(b => (
            <div key={b.label} className={`dsv-badge ${b.cls}`}>{b.label}</div>
          ))}
        </div>
      </div>
    );

    if (id === "offline") return (
      <div className="dsv-offline">
        <div className="dsv-offline-icon">
          <svg viewBox="0 0 42 42" width="48" height="48">
            <rect width="42" height="42" rx="10" fill="var(--brand)" opacity="0.15"/>
            <path d="M21 6 36 32H26l-5-9-5 9H6Z" fill="var(--brand)"/>
          </svg>
        </div>
        <div className="dsv-offline-status">
          <div className="dsv-offline-dot" />
          <span>Disponible hors ligne</span>
        </div>
        <div className="dsv-offline-stats">
          <div className="dsv-offline-stat">
            <strong>100%</strong><span>Local</span>
          </div>
          <div className="dsv-offline-stat">
            <strong>0</strong><span>Compte requis</span>
          </div>
          <div className="dsv-offline-stat">
            <strong>PWA</strong><span>Installable</span>
          </div>
        </div>
      </div>
    );

    return null;
  }

  return (
    <div className="demo-showcase">
      {/* Tabs */}
      <div className="demo-tabs">
        {DEMO_STEPS.map((s, i) => (
          <button
            key={s.id}
            className={`demo-tab ${i === active ? "demo-tab--active" : ""}`}
            type="button"
            onClick={() => handleTabClick(i)}
          >
            <span className="demo-tab-icon">{s.icon}</span>
            <span className="demo-tab-label">{s.label}</span>
          </button>
        ))}
      </div>

      {/* Scène */}
      <div className="demo-stage">
        {/* Visuel gauche */}
        <div className={`demo-visual ${animating ? "demo-visual--out" : "demo-visual--in"}`}>
          <StepVisual id={step.id} />
        </div>

        {/* Texte droite */}
        <div className={`demo-content ${animating ? "demo-content--out" : "demo-content--in"}`}>
          <div className="demo-step-badge">
            <span>{step.icon}</span>
            {step.label}
          </div>
          <h3 className="demo-step-title">{step.title}</h3>
          <p className="demo-step-desc">{step.description}</p>

          {/* Indicateur de progression */}
          <div className="demo-progress">
            {DEMO_STEPS.map((_, i) => (
              <button
                key={i}
                className={`demo-dot ${i === active ? "demo-dot--active" : ""}`}
                type="button"
                onClick={() => handleTabClick(i)}
              />
            ))}
          </div>

          <div className="demo-nav">
            <button
              className="demo-nav-btn"
              type="button"
              disabled={active === 0}
              onClick={() => handleTabClick(Math.max(0, active - 1))}
            >← Précédent</button>
            <button
              className="demo-nav-btn demo-nav-btn--next"
              type="button"
              disabled={active === DEMO_STEPS.length - 1}
              onClick={() => handleTabClick(Math.min(DEMO_STEPS.length - 1, active + 1))}
            >Suivant →</button>
          </div>
        </div>
      </div>

      {/* Barre de progression continue */}
      <div className="demo-progressbar">
        {DEMO_STEPS.map((_, i) => (
          <div
            key={i}
            className={`demo-seg ${i === active ? "demo-seg--active" : i < active ? "demo-seg--done" : ""}`}
            onClick={() => handleTabClick(i)}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Landing ─────────────────────────────────────────────────────────────────

// ─── Cartes flottantes style Loki ────────────────────────────────────────────
function FloatingCard({ className, children, style }) {
  return (
    <div className={`lp-fcard ${className}`} style={style} aria-hidden="true">
      <div className="lp-fcard-bar">
        <span className="lp-fcard-dot lp-fcard-dot--r" />
        <span className="lp-fcard-dot lp-fcard-dot--y" />
        <span className="lp-fcard-dot lp-fcard-dot--g" />
      </div>
      <div className="lp-fcard-body">{children}</div>
    </div>
  );
}

function LandingPage({ onOpenEditor, theme, onToggleTheme }) {

  const features = [
    {
      icon: <Zap size={22} />,
      title: "Capture sans friction",
      text: "Nouvelle note en un clic. Titre, contenu, catégorie — rien de plus.",
    },
    {
      icon: <FolderPlus size={22} />,
      title: "Dossiers & catégories",
      text: "Crée tes propres dossiers, renomme-les, filtre en temps réel. Suppression des dossiers vides.",
    },
    {
      icon: <Archive size={22} />,
      title: "Archivage intelligent",
      text: "Archive les notes terminées. Restaure-les à tout moment. Ton espace reste propre.",
    },
    {
      icon: <Pencil size={22} />,
      title: "Édition riche",
      text: "Titres, listes, citations, gras, italique, souligné. Toolbar flottante à la sélection.",
    },
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="8" y="14" width="8" height="7" rx="1"/>
          <line x1="6.5" y1="10" x2="12" y2="14"/><line x1="17.5" y1="10" x2="12" y2="14"/>
        </svg>
      ),
      title: "Éditeur de schémas",
      text: "Canvas interactif style Miro — 8 formes, flèches, resize 8 poignées, labels éditables.",
    },
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="2" y="4" width="20" height="16" rx="2"/>
          <path d="M8 4v16M2 9h6"/>
        </svg>
      ),
      title: "Cards spéciales",
      text: "Idée clé, alerte, checklist, citation forte, chiffre clé — insérables et éditables en ligne.",
    },
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
      ),
      title: "Export multi-format",
      text: "Télécharge tes notes en TXT, Markdown, PDF ou Word (.docx) — sans dépendance externe.",
    },
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"/>
          <path d="M12 6v6l4 2"/>
        </svg>
      ),
      title: "Sauvegarde automatique",
      text: "Autosave toutes les 10 s + sauvegarde à la fermeture. Données 100 % locales, jamais en ligne.",
    },
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
      ),
      title: "Mode hors ligne (PWA)",
      text: "Installe Atlas Notes sur ton bureau. Fonctionne sans connexion après le premier chargement.",
    },
  ];

  const usecases = [
    { label: "Copywriting", sub: "Accroches, frameworks, swipe file" },
    { label: "Business", sub: "Offres, stratégie, positionnement" },
    { label: "Cours", sub: "Synthèses, fiches de révision" },
    { label: "Livres", sub: "Notes de lecture, citations clés" },
    { label: "Projets", sub: "Idées, specs, avancement" },
    { label: "Réflexion", sub: "Journal, introspection, clarté" },
  ];

  return (
    <div className="lp-root">
      <div className="lp-grain" aria-hidden="true" />
      <div className="lp-glow lp-glow-1" aria-hidden="true" />
      <div className="lp-glow lp-glow-2" aria-hidden="true" />

      {/* ── NAV ── */}
      <header className="lp-nav">
        <div className="lp-nav-inner">
          <Logo />
          <div className="lp-nav-right">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button className="lp-cta-ghost" type="button" onClick={onOpenEditor}>
              Ouvrir l'éditeur
            </button>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════
          HERO — style Loki : texte centré + apps flottantes
      ══════════════════════════════════════════ */}
      <section className="lp-hero2">
        <div className="lp-dots" aria-hidden="true" />

        {/* Carte haut-gauche — note riche */}
        <FloatingCard className="lp-fcard--tl">
          <div className="lp-fcard-note">
            <div className="lp-fcard-ntitle">Copywriting</div>
            <div className="lp-fcard-nline lp-fcard-nline--full" />
            <div className="lp-fcard-nline lp-fcard-nline--lg" />
            <div className="lp-fcard-blockquote">
              <div className="lp-fcard-nline lp-fcard-nline--md" />
            </div>
            <div className="lp-fcard-nline lp-fcard-nline--sm" />
          </div>
        </FloatingCard>

        {/* Carte haut-droite — éditeur de schémas */}
        <FloatingCard className="lp-fcard--tr">
          <div className="lp-fcard-schema">
            <div className="lp-fcard-sbox lp-fcard-sbox--brand">Idée A</div>
            <div className="lp-fcard-sarrow">→</div>
            <div className="lp-fcard-sbox lp-fcard-sbox--accent">Solution</div>
          </div>
        </FloatingCard>

        {/* Carte bas-gauche — sidebar dossiers */}
        <FloatingCard className="lp-fcard--bl">
          <div className="lp-fcard-sidebar">
            {["Marketing", "Business", "Cours"].map(c => (
              <div key={c} className="lp-fcard-sfolder">{c}</div>
            ))}
          </div>
        </FloatingCard>

        {/* Carte bas-droite — export */}
        <FloatingCard className="lp-fcard--br">
          <div className="lp-fcard-export">
            <div className="lp-fcard-ebadge lp-fcard-ebadge--pdf">PDF</div>
            <div className="lp-fcard-ebadge lp-fcard-ebadge--md">MD</div>
            <div className="lp-fcard-ebadge lp-fcard-ebadge--word">W</div>
            <div className="lp-fcard-elabel">Export</div>
          </div>
        </FloatingCard>

        {/* Carte milieu-gauche — card spéciale */}
        <FloatingCard className="lp-fcard--ml">
          <div className="lp-fcard-card lp-fcard-card--idea">
            💡 <span>Idée clé</span>
          </div>
        </FloatingCard>

        {/* Carte milieu-droite — sauvegarde */}
        <FloatingCard className="lp-fcard--mr">
          <div className="lp-fcard-save">
            <span className="lp-fcard-savedot" />
            ✓ Sauvegardé
          </div>
        </FloatingCard>

        {/* Contenu central */}
        <div className="lp-hero2-center">
          <div className="lp-badge">
            <span className="lp-badge-dot" />
            Knowledge workspace personnel
          </div>

          <h1 className="lp-hero2-h1">
            <span className="lp-hero2-outlined">TON ESPACE</span>
            {" "}DE{" "}
            <span className="lp-hero2-accent">RÉFLEXION</span>
          </h1>

          <p className="lp-hero2-lead">
            Notes · Schémas · Cards · Export · Hors ligne<br />
            Sauvegarde locale — aucun compte requis.
          </p>

          <div className="lp-hero2-actions">
            <button className="lp-cta-primary lp-cta-primary--large" type="button" onClick={onOpenEditor}>
              Commencer gratuitement
              <span className="lp-cta-arrow">→</span>
            </button>
            <span className="lp-hero-note">
              <span className="lp-dot-green" />
              100 % local · Aucune inscription
            </span>
          </div>
        </div>
      </section>

      {/* ── DÉMO PREMIUM ── */}
      <section className="lp-section lp-section--centered lp-section--demo">
        <div className="lp-section-inner lp-section-inner--centered">
          <div className="lp-section-label">Démonstration interactive</div>
          <h2 className="lp-h2">Vois comment ça fonctionne.</h2>
          <p className="lp-section-sub">
            Parcours chaque fonctionnalité — visuels animés, navigation libre.
          </p>
          <DemoShowcase />
        </div>
      </section>

      {/* ── FONCTIONNALITÉS ── */}
      <section className="lp-section lp-section--centered">
        <div className="lp-section-inner lp-section-inner--centered">
          <div className="lp-section-label">Fonctionnalités</div>
          <h2 className="lp-h2">Tout ce qu'il faut.<br />Rien de superflu.</h2>
          <div className="lp-features2">
            {features.map((f) => (
              <article className="lp-feature2" key={f.title}>
                <div className="lp-feature2-icon">{f.icon}</div>
                <h3 className="lp-feature2-title">{f.title}</h3>
                <p className="lp-feature2-text">{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── CAS D'USAGE ── */}
      <section className="lp-section lp-section--centered">
        <div className="lp-section-inner lp-section-inner--centered">
          <div className="lp-section-label">Cas d'usage</div>
          <h2 className="lp-h2">Pour tout ce que<br />tu apprends et construis.</h2>
          <div className="lp-usecases2">
            {usecases.map((u) => (
              <div className="lp-usecase2" key={u.label}>
                <strong className="lp-usecase2-label">{u.label}</strong>
                <span className="lp-usecase2-sub">{u.sub}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA FINAL ── */}
      <section className="lp-finale">
        <div className="lp-finale-inner">
          <h2 className="lp-finale-h2">Prêt à structurer<br />tes idées ?</h2>
          <button className="lp-cta-primary lp-cta-primary--large" type="button" onClick={onOpenEditor}>
            Ouvrir Atlas Notes
            <span className="lp-cta-arrow">→</span>
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="lp-footer">
        <div className="lp-footer-inner">
          <Logo />
          <span className="lp-footer-note">Sauvegarde 100 % locale. Tes notes ne quittent jamais ton appareil.</span>
        </div>
      </footer>
    </div>
  );
}

// ─── ToolbarButton — niveau module ───────────────────────────────────────────

function ToolbarButton({ label, icon, onAction }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onMouseDown={(e) => { e.preventDefault(); onAction(); }}
    >
      {icon}
    </button>
  );
}

// ─── Ligne de catégorie avec renommage inline ─────────────────────────────────

function CategoryRow({ category, isActive, count, onSelect, onRename, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(category);
  const inputRef = useRef(null);

  function startEdit(e) {
    e.stopPropagation();
    setDraft(category);
    setEditing(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  function commitRename() {
    const clean = draft.trim();
    if (clean && clean.toLowerCase() !== category.toLowerCase()) {
      onRename(category, clean);
    }
    setEditing(false);
  }

  function cancelRename() {
    setDraft(category);
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="folder-rename-row">
        <input
          ref={inputRef}
          className="folder-rename-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") { e.preventDefault(); commitRename(); }
            if (e.key === "Escape") cancelRename();
          }}
        />
        <button className="folder-rename-action confirm" type="button" onClick={commitRename} title="Valider">
          <Check size={13} />
        </button>
        <button className="folder-rename-action cancel" type="button" onClick={cancelRename} title="Annuler">
          <X size={13} />
        </button>
      </div>
    );
  }

  return (
    <button className={`ed-cat-item ${isActive ? "ed-cat-item--on" : ""}`} type="button" onClick={onSelect}>
      <span className="ed-cat-item-label">{category}</span>
      <span className="folder-item-right">
        <small className="ed-cat-count">{count}</small>
        <span
          className="folder-edit-btn"
          role="button"
          tabIndex={0}
          title="Renommer"
          onClick={startEdit}
          onKeyDown={(e) => e.key === "Enter" && startEdit(e)}
        >
          <Pencil size={11} />
        </span>
        {onDelete && count === 0 && (
          <span
            className="folder-edit-btn folder-delete-btn"
            role="button"
            tabIndex={0}
            title="Supprimer ce dossier vide"
            onClick={(e) => { e.stopPropagation(); onDelete(category); }}
            onKeyDown={(e) => e.key === "Enter" && (e.stopPropagation(), onDelete(category))}
          >
            <X size={11} />
          </span>
        )}
      </span>
    </button>
  );
}

// ─── Tags éditables ───────────────────────────────────────────────────────────

function TagEditor({ tags, onChange }) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef(null);

  function addTag() {
    const clean = draft.trim();
    if (!clean || tags.includes(clean)) { setDraft(""); return; }
    onChange([...tags, clean]);
    setDraft("");
  }

  function removeTag(tag) {
    onChange(tags.filter((t) => t !== tag));
  }

  return (
    <div className="tag-editor">
      {tags.map((tag) => (
        <span className="tag-chip" key={tag}>
          {tag}
          <button
            className="tag-chip-remove"
            type="button"
            onClick={() => removeTag(tag)}
            title={`Supprimer le tag "${tag}"`}
          >
            <X size={10} />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        className="tag-input"
        value={draft}
        placeholder={tags.length === 0 ? "Ajouter un tag..." : "+"}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); }
          if (e.key === "Backspace" && draft === "" && tags.length > 0) {
            onChange(tags.slice(0, -1));
          }
        }}
        onBlur={addTag}
      />
    </div>
  );
}

// ─── Modal de confirmation ────────────────────────────────────────────────────

const CONFIRM_WORD = "supprimer";

function ConfirmModal({ message, onConfirm, onCancel }) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef(null);
  const confirmed = draft.toLowerCase().trim() === CONFIRM_WORD;

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 80);
  }, []);

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>

        {/* Icône d'avertissement */}
        <div className="modal-warn-icon">⚠</div>

        <h3 className="modal-title">Supprimer cette note ?</h3>
        <p className="modal-msg">{message}</p>

        {/* Champ de confirmation */}
        <div className="modal-confirm-field">
          <label className="modal-confirm-label">
            Pour confirmer, tape <strong>{CONFIRM_WORD}</strong> ci-dessous :
          </label>
          <input
            ref={inputRef}
            className={`modal-confirm-input ${draft && !confirmed ? "modal-confirm-input--error" : ""} ${confirmed ? "modal-confirm-input--ok" : ""}`}
            type="text"
            placeholder={CONFIRM_WORD}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && confirmed) onConfirm();
              if (e.key === "Escape") onCancel();
            }}
            autoComplete="off"
            spellCheck={false}
          />
          {draft && !confirmed && (
            <span className="modal-confirm-hint">
              Le texte ne correspond pas
            </span>
          )}
          {confirmed && (
            <span className="modal-confirm-hint modal-confirm-hint--ok">
              ✓ Tu peux maintenant supprimer
            </span>
          )}
        </div>

        <div className="modal-actions">
          <button
            className="modal-btn modal-btn--cancel"
            type="button"
            onClick={onCancel}
          >
            Annuler
          </button>
          <button
            className={`modal-btn modal-btn--danger ${!confirmed ? "modal-btn--disabled" : ""}`}
            type="button"
            onClick={() => confirmed && onConfirm()}
            disabled={!confirmed}
            title={!confirmed ? `Tape "${CONFIRM_WORD}" pour confirmer` : ""}
          >
            Supprimer définitivement
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// HOOK — useNotes
// Encapsule toute la logique de filtrage, scope, dossier actif.
// Editor n'a plus qu'à appeler ce hook et consommer ses sorties.
// ═══════════════════════════════════════════════════════════════════════════

function useNotes(notes, activeId, setActiveId) {
  const [query,        setQuery]        = useState("");
  const [activeFolder, setActiveFolder] = useState("Toutes");
  const [scope,        setScope]        = useState("active");

  // Notes filtrées par scope (actives / archivées).
  const scopedNotes = useMemo(() => {
    const wantsArchived = scope === "archived";
    return notes.filter((n) => Boolean(n.archived) === wantsArchived);
  }, [notes, scope]);

  // Notes filtrées par dossier + recherche textuelle.
  const filteredNotes = useMemo(() => {
    return scopedNotes.filter((note) => {
      const matchesFolder = activeFolder === "Toutes" || note.folder === activeFolder;
      const src = `${note.title} ${note.folder} ${note.tags.join(" ")}`.toLowerCase();
      return matchesFolder && src.includes(query.toLowerCase());
    });
  }, [activeFolder, query, scopedNotes]);

  // Note active : on cherche d'abord par id dans le scope courant,
  // puis on tombe sur la première filtrée — jamais sur une note du mauvais scope.
  const activeNote = useMemo(() => {
    const inScope = scopedNotes.find((n) => n.id === activeId);
    if (inScope) return inScope;
    return filteredNotes[0] || null;
  }, [activeId, filteredNotes, scopedNotes]);

  // Sync activeId si la note résolue est différente.
  useEffect(() => {
    if (activeNote && activeNote.id !== activeId) setActiveId(activeNote.id);
  }, [activeNote]); // eslint-disable-line

  function folderCount(folder) {
    if (folder === "Toutes") return scopedNotes.length;
    return scopedNotes.filter((n) => n.folder === folder).length;
  }

  return {
    query, setQuery,
    activeFolder, setActiveFolder,
    scope, setScope,
    scopedNotes, filteredNotes, activeNote,
    folderCount,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// HOOK — usePersist
// Toute la logique de sauvegarde en un seul endroit :
//   - persist()            : écrit dans le state + localStorage
//   - persistWithFeedback(): idem + signal visuel "saving → saved → idle"
//   - beforeunload         : sauvegarde sur fermeture d'onglet
//   - autosave             : toutes les 10 secondes
// ═══════════════════════════════════════════════════════════════════════════

function usePersist(activeNote, editorRef, setNotes) {
  const [saveStatus, setSaveStatus] = useState("idle"); // "idle" | "saving" | "saved"
  const saveTimerRef = useRef(null);
  // Ref toujours à jour — évite les stale closures dans beforeunload.
  const persistRef   = useRef(null);

  function persist(noteId) {
    if (!editorRef.current || !noteId) return;
    const content = editorRef.current.innerHTML;
    setNotes((cur) => {
      const updated = cur.map((n) =>
        n.id === noteId ? { ...n, content, updatedAt: makeTimestamp() } : n
      );
      // Écriture directe — ne pas attendre le useEffect, crucial pour beforeunload.
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch {}
      return updated;
    });
  }

  function persistWithFeedback() {
    if (!activeNote || !editorRef.current) return;
    persist(activeNote.id);
    clearTimeout(saveTimerRef.current);
    setSaveStatus("saving");
    saveTimerRef.current = setTimeout(() => setSaveStatus("saved"),  600);
    saveTimerRef.current = setTimeout(() => setSaveStatus("idle"),  2400);
  }

  // Toujours à jour pour beforeunload.
  persistRef.current = () => {
    if (activeNote && editorRef.current) persist(activeNote.id);
  };

  // Sauvegarde sur fermeture d'onglet.
  useEffect(() => {
    function handleUnload() { persistRef.current?.(); }
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, []);

  // Autosave toutes les 10 secondes.
  useEffect(() => {
    const id = setInterval(() => {
      if (activeNote && editorRef.current) persistWithFeedback();
    }, 10_000);
    return () => clearInterval(id);
  }, [activeNote]); // eslint-disable-line

  const saveLabel = saveStatus === "saving" ? "Sauvegarde en cours…"
    : saveStatus === "saved"  ? "✓ Sauvegardé"
    : "Sauvegarde automatique";

  return { persist, persistWithFeedback, saveStatus, saveLabel };
}

// ═══════════════════════════════════════════════════════════════════════════
// COMPOSANT — WordCounter
// Compte mots et caractères en temps réel depuis le contentEditable.
// Utilise un MutationObserver pour ne pas écouter chaque frappe clavier.
// ═══════════════════════════════════════════════════════════════════════════

function WordCounter({ editorRef }) {
  const [stats, setStats] = useState({ words: 0, chars: 0 });

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;

    function compute() {
      const text = el.innerText || "";
      const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
      const chars = text.replace(/\n/g, "").length;
      setStats({ words, chars });
    }

    compute();
    const observer = new MutationObserver(compute);
    observer.observe(el, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [editorRef]);

  return (
    <div className="word-counter">
      <span>{stats.words} mot{stats.words !== 1 ? "s" : ""}</span>
      <span className="word-counter-sep">·</span>
      <span>{stats.chars} caractère{stats.chars !== 1 ? "s" : ""}</span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// COMPOSANT — ExportMenu
// Menu déroulant : export .txt, .md, copier dans le presse-papier.
// ═══════════════════════════════════════════════════════════════════════════

function ExportMenu({ note, editorRef }) {
  const [open, setOpen]     = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(null); // "pdf" | "word" | null
  const menuRef             = useRef(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function getPlainText() {
    return editorRef.current ? (editorRef.current.innerText || "") : "";
  }

  function getMarkdown() {
    const el = editorRef.current;
    if (!el) return "";
    return el.innerHTML
      .replace(/<h2[^>]*>(.*?)<\/h2>/gi, "\n## $1\n")
      .replace(/<blockquote[^>]*>(.*?)<\/blockquote>/gi, "\n> $1\n")
      .replace(/<strong[^>]*>(.*?)<\/strong>/gi, "**$1**")
      .replace(/<b[^>]*>(.*?)<\/b>/gi, "**$1**")
      .replace(/<em[^>]*>(.*?)<\/em>/gi, "*$1*")
      .replace(/<i[^>]*>(.*?)<\/i>/gi, "*$1*")
      .replace(/<u[^>]*>(.*?)<\/u>/gi, "_$1_")
      .replace(/<li[^>]*>(.*?)<\/li>/gi, "- $1")
      .replace(/<p[^>]*>(.*?)<\/p>/gi, "\n$1\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/\n{3,}/g, "\n\n").trim();
  }

  function download(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
  }

  function exportTxt() {
    download(getPlainText(), `${note?.title || "note"}.txt`, "text/plain");
  }

  function exportMd() {
    const header = `# ${note?.title || "note"}\n\n`;
    const tags   = note?.tags?.length ? `Tags: ${note.tags.join(", ")}\n\n` : "";
    download(header + tags + getMarkdown(), `${note?.title || "note"}.md`, "text/markdown");
  }

  // ── Export PDF via impression navigateur ─────────────────────────────────
  // On injecte une feuille de style d'impression dans un iframe isolé,
  // on y copie le contenu HTML de la note, puis on déclenche window.print().
  // Aucune dépendance externe, fonctionne dans tous les navigateurs modernes.
  function exportPdf() {
    setLoading("pdf");
    setOpen(false);

    const title   = note?.title || "Note";
    const tags    = note?.tags?.length ? note.tags.join("  ·  ") : "";
    const folder  = note?.folder || "";
    const content = editorRef.current?.innerHTML || "";

    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8"/>
  <title>${title}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;600&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'DM Sans', Georgia, serif;
      font-size: 11pt;
      line-height: 1.75;
      color: #11231a;
      background: #fff;
      padding: 0;
    }
    .page {
      max-width: 680px;
      margin: 0 auto;
      padding: 48pt 56pt;
    }
    .meta {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 28pt;
      padding-bottom: 14pt;
      border-bottom: 1px solid #d0ddd5;
      font-size: 9pt;
      color: #586b61;
      font-weight: 600;
    }
    .meta-folder { color: #124d36; font-weight: 700; }
    .meta-sep    { color: #d0ddd5; }
    .meta-tags span {
      display: inline-block;
      padding: 2pt 6pt;
      border-radius: 4pt;
      background: #e4ede7;
      color: #124d36;
      font-size: 8pt;
      font-weight: 700;
      margin-right: 4pt;
    }
    h1 {
      font-family: 'DM Serif Display', Georgia, serif;
      font-size: 28pt;
      font-weight: 400;
      line-height: 1.1;
      letter-spacing: -0.02em;
      color: #11231a;
      margin-bottom: 22pt;
    }
    h2 {
      font-family: 'DM Serif Display', Georgia, serif;
      font-size: 16pt;
      font-weight: 400;
      margin: 22pt 0 8pt;
      color: #11231a;
    }
    p  { margin-bottom: 10pt; }
    ul, ol { padding-left: 18pt; margin-bottom: 10pt; }
    li { margin: 4pt 0; }
    blockquote {
      margin: 16pt 0;
      padding: 10pt 14pt;
      border-left: 3pt solid #cec26a;
      border-radius: 0 5pt 5pt 0;
      background: #f9f7ec;
      color: #586b61;
      font-style: italic;
    }
    strong { font-weight: 700; }
    em     { font-style: italic; }
    u      { text-decoration: underline; }
    .footer {
      margin-top: 40pt;
      padding-top: 12pt;
      border-top: 1px solid #d0ddd5;
      font-size: 8pt;
      color: #899a92;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .page { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="meta">
      ${folder ? `<span class="meta-folder">${folder}</span><span class="meta-sep">›</span>` : ""}
      <span>${new Date().toLocaleDateString("fr-FR", { day:"2-digit", month:"long", year:"numeric" })}</span>
      ${tags ? `<span class="meta-sep">·</span><span class="meta-tags">${note.tags.map(t => `<span>${t}</span>`).join("")}</span>` : ""}
    </div>
    <h1>${title}</h1>
    <div class="content">${content}</div>
    <div class="footer">
      <span>Atlas Notes</span>
      <span>${title}</span>
    </div>
  </div>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:210mm;height:297mm;border:0;";
    document.body.appendChild(iframe);

    iframe.contentDocument.open();
    iframe.contentDocument.write(html);
    iframe.contentDocument.close();

    iframe.contentWindow.onafterprint = () => {
      document.body.removeChild(iframe);
      setLoading(null);
    };

    // Attendre le rendu des fonts avant d'imprimer.
    setTimeout(() => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch {}
      setLoading(null);
    }, 800);
  }

  // ── Export Word (.docx) ───────────────────────────────────────────────────
  // On génère un fichier .docx via le format XML WordprocessingML (OOXML).
  // Pas de dépendance externe — le blob est construit manuellement.
  async function exportWord() {
    setLoading("word");
    setOpen(false);

    const title   = note?.title || "Note";
    const folder  = note?.folder || "";
    const tags    = note?.tags?.length ? note.tags.join(", ") : "";
    const date    = new Date().toLocaleDateString("fr-FR", { day:"2-digit", month:"long", year:"numeric" });

    // Convertit le HTML de l'éditeur en paragraphes WordprocessingML.
    function htmlToDocxXml(html) {
      const tmp = document.createElement("div");
      tmp.innerHTML = html;

      function escXml(str) {
        return (str || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
      }

      function nodeToRun(node) {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = escXml(node.textContent);
          if (!text.trim()) return "";
          return `<w:r><w:t xml:space="preserve">${text}</w:t></w:r>`;
        }
        const tag = node.tagName?.toLowerCase();
        const inner = Array.from(node.childNodes).map(nodeToRun).join("");
        if (tag === "strong" || tag === "b") return `<w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">${escXml(node.textContent)}</w:t></w:r>`;
        if (tag === "em"     || tag === "i") return `<w:r><w:rPr><w:i/></w:rPr><w:t xml:space="preserve">${escXml(node.textContent)}</w:t></w:r>`;
        if (tag === "u")                     return `<w:r><w:rPr><w:u w:val="single"/></w:rPr><w:t xml:space="preserve">${escXml(node.textContent)}</w:t></w:r>`;
        return inner;
      }

      function nodeToBlock(node) {
        if (node.nodeType === Node.TEXT_NODE) {
          const t = node.textContent.trim();
          if (!t) return "";
          return `<w:p><w:r><w:t xml:space="preserve">${escXml(t)}</w:t></w:r></w:p>`;
        }
        const tag = node.tagName?.toLowerCase();
        if (!tag) return "";

        if (tag === "h2") {
          return `<w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="28"/></w:rPr><w:t xml:space="preserve">${escXml(node.textContent)}</w:t></w:r></w:p>`;
        }
        if (tag === "blockquote") {
          return `<w:p><w:pPr><w:ind w:left="360"/><w:pBdr><w:left w:val="single" w:sz="12" w:space="12" w:color="CEC26A"/></w:pBdr></w:pPr><w:r><w:rPr><w:i/><w:color w:val="586B61"/></w:rPr><w:t xml:space="preserve">${escXml(node.textContent)}</w:t></w:r></w:p>`;
        }
        if (tag === "ul" || tag === "ol") {
          return Array.from(node.querySelectorAll("li")).map((li, i) => {
            const bullet = tag === "ul" ? "•" : `${i+1}.`;
            return `<w:p><w:pPr><w:ind w:left="360" w:hanging="360"/></w:pPr><w:r><w:t xml:space="preserve">${bullet}  ${escXml(li.textContent)}</w:t></w:r></w:p>`;
          }).join("");
        }
        if (tag === "p" || tag === "div") {
          const runs = Array.from(node.childNodes).map(nodeToRun).join("");
          if (!runs.trim() && !node.textContent.trim()) return "";
          return `<w:p>${runs || `<w:r><w:t xml:space="preserve">${escXml(node.textContent)}</w:t></w:r>`}</w:p>`;
        }
        return `<w:p><w:r><w:t xml:space="preserve">${escXml(node.textContent)}</w:t></w:r></w:p>`;
      }

      return Array.from(tmp.childNodes).map(nodeToBlock).filter(Boolean).join("\n");
    }

    const contentXml = htmlToDocxXml(editorRef.current?.innerHTML || "");

    const metaLine = [folder, tags, date].filter(Boolean).join("   ·   ");

    const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas"
  xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<w:body>
  <w:p>
    <w:pPr><w:spacing w:after="120"/></w:pPr>
    <w:r><w:rPr><w:sz w:val="18"/><w:color w:val="586B61"/></w:rPr>
      <w:t xml:space="preserve">${metaLine.replace(/&/g,"&amp;")}</w:t>
    </w:r>
  </w:p>
  <w:p>
    <w:pPr><w:spacing w:after="240"/></w:pPr>
    <w:r><w:rPr><w:b/><w:sz w:val="52"/></w:rPr>
      <w:t xml:space="preserve">${title.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</w:t>
    </w:r>
  </w:p>
  ${contentXml}
  <w:sectPr>
    <w:pgSz w:w="11906" w:h="16838"/>
    <w:pgMar w:top="1417" w:right="1417" w:bottom="1417" w:left="1417"/>
  </w:sectPr>
</w:body>
</w:document>`;

    // Structure minimale d'un .docx (ZIP avec les fichiers OOXML requis).
    // On utilise une implémentation légère de zip en pur JS (pas de lib externe).
    const files = {
      "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml"  ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,
      "_rels/.rels": `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
      "word/document.xml": docXml,
      "word/_rels/document.xml.rels": `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
</Relationships>`,
    };

    // Encode les fichiers en UTF-8 et construit le ZIP manuellement.
    function strToBytes(str) {
      return new TextEncoder().encode(str);
    }

    function u16le(n) { return [n & 0xff, (n >> 8) & 0xff]; }
    function u32le(n) { return [n & 0xff, (n>>8)&0xff, (n>>16)&0xff, (n>>24)&0xff]; }

    function crc32(bytes) {
      let crc = 0xffffffff;
      const table = [];
      for (let i = 0; i < 256; i++) {
        let c = i;
        for (let j = 0; j < 8; j++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        table[i] = c;
      }
      for (const b of bytes) crc = table[(crc ^ b) & 0xff] ^ (crc >>> 8);
      return (crc ^ 0xffffffff) >>> 0;
    }

    const centralDir = [];
    const parts = [];
    let offset = 0;

    for (const [name, content] of Object.entries(files)) {
      const nameBytes    = new TextEncoder().encode(name);
      const contentBytes = strToBytes(content);
      const crc          = crc32(contentBytes);
      const size         = contentBytes.length;

      const local = [
        0x50,0x4b,0x03,0x04,
        ...u16le(20), ...u16le(0), ...u16le(0),
        ...u32le(crc), ...u32le(size), ...u32le(size),
        ...u16le(nameBytes.length), ...u16le(0),
        ...nameBytes, ...contentBytes,
      ];
      parts.push(new Uint8Array(local));

      centralDir.push([
        0x50,0x4b,0x01,0x02,
        ...u16le(20), ...u16le(20), ...u16le(0), ...u16le(0),
        ...u32le(crc), ...u32le(size), ...u32le(size),
        ...u16le(nameBytes.length), ...u16le(0), ...u16le(0),
        ...u16le(0), ...u16le(0), ...u32le(0), ...u32le(offset),
        ...nameBytes,
      ]);
      offset += local.length;
    }

    const cdBytes   = centralDir.map(e => new Uint8Array(e));
    const cdSize    = cdBytes.reduce((acc, b) => acc + b.length, 0);
    const eocd      = new Uint8Array([
      0x50,0x4b,0x05,0x06,
      ...u16le(0), ...u16le(0),
      ...u16le(centralDir.length), ...u16le(centralDir.length),
      ...u32le(cdSize), ...u32le(offset),
      ...u16le(0),
    ]);

    const zip = new Blob([...parts, ...cdBytes, eocd], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    const url = URL.createObjectURL(zip);
    const a   = document.createElement("a");
    a.href = url; a.download = `${title}.docx`; a.click();
    URL.revokeObjectURL(url);
    setLoading(null);
    setOpen(false);
  }

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(getPlainText());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
    setOpen(false);
  }

  if (!note) return null;

  return (
    <div className="export-menu" ref={menuRef}>
      <button
        className="ghost-button small with-icon"
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="Exporter la note"
      >
        <span>↓</span>
        <span>{loading ? "Export..." : copied ? "Copié !" : "Exporter"}</span>
      </button>

      {open && (
        <div className="export-dropdown">
          <button className="export-option" type="button" onClick={exportTxt}>
            <span className="export-option-icon">TXT</span>
            <span>Texte brut (.txt)</span>
          </button>
          <button className="export-option" type="button" onClick={exportMd}>
            <span className="export-option-icon">MD</span>
            <span>Markdown (.md)</span>
          </button>
          <div className="export-sep" />
          <button className="export-option" type="button" onClick={exportPdf} disabled={loading === "pdf"}>
            <span className="export-option-icon export-option-icon--pdf">PDF</span>
            <span>{loading === "pdf" ? "Génération en cours…" : "Document PDF (.pdf)"}</span>
          </button>
          <button className="export-option" type="button" onClick={exportWord} disabled={loading === "word"}>
            <span className="export-option-icon export-option-icon--word">W</span>
            <span>{loading === "word" ? "Génération en cours…" : "Word (.docx)"}</span>
          </button>
          <div className="export-sep" />
          <button className="export-option" type="button" onClick={copyToClipboard}>
            <span className="export-option-icon">⎘</span>
            <span>Copier dans le presse-papier</span>
          </button>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// COMPOSANT — NoteContextMenu
// Menu "⋯" sur chaque note : Dupliquer, Archiver/Restaurer, Supprimer.
// Regroupe les actions dispersées et libère de la place dans la topbar.
// ═══════════════════════════════════════════════════════════════════════════

function NoteContextMenu({ note, onDuplicate, onArchive, onRestore, onDelete }) {
  const [open, setOpen] = useState(false);
  const menuRef         = useRef(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function action(fn) {
    return (e) => { e.stopPropagation(); setOpen(false); fn(); };
  }

  return (
    <div className="ctx-menu" ref={menuRef}>
      <button
        className="ctx-trigger"
        type="button"
        title="Options"
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
      >
        ···
      </button>

      {open && (
        <div className="ctx-dropdown">
          <button className="ctx-option" type="button" onClick={action(onDuplicate)}>
            <span>⧉</span> Dupliquer
          </button>
          {!note.archived
            ? <button className="ctx-option" type="button" onClick={action(onArchive)}>
                <span>↓</span> Archiver
              </button>
            : <button className="ctx-option" type="button" onClick={action(onRestore)}>
                <span>↑</span> Restaurer
              </button>
          }
          <div className="ctx-sep" />
          <button className="ctx-option ctx-option--danger" type="button" onClick={action(onDelete)}>
            <span>✕</span> Supprimer
          </button>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MINI ÉDITEUR DE SCHÉMAS
// Canvas SVG interactif : formes drag & drop, connexions, labels, export SVG
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// MINI ÉDITEUR DE SCHÉMAS — style Miro
// Resize 8 poignées, drag, connect, labels éditables, export SVG
// ═══════════════════════════════════════════════════════════════════════════

const SHAPE_TYPES = [
  { id: "rect",          label: "Rectangle",       icon: "▭" },
  { id: "rounded",       label: "Arrondi",          icon: "▢" },
  { id: "circle",        label: "Cercle",           icon: "○" },
  { id: "diamond",       label: "Losange",          icon: "◇" },
  { id: "parallelogram", label: "Parallélogramme",  icon: "▱" },
  { id: "cylinder",      label: "Cylindre",         icon: "⊙" },
  { id: "cloud",         label: "Nuage",            icon: "☁" },
  { id: "text",          label: "Texte libre",      icon: "T" },
];

const COLORS = ["#124d36","#3fa67d","#cec26a","#586b61","#e53e3e","#3182ce","#805ad5","#11231a"];

// 8 poignées de resize : coins + milieux des côtés
const HANDLES = [
  { id:"nw", cx:0,   cy:0,   cursorX:-1, cursorY:-1 },
  { id:"n",  cx:0.5, cy:0,   cursorX:0,  cursorY:-1 },
  { id:"ne", cx:1,   cy:0,   cursorX:1,  cursorY:-1 },
  { id:"e",  cx:1,   cy:0.5, cursorX:1,  cursorY:0  },
  { id:"se", cx:1,   cy:1,   cursorX:1,  cursorY:1  },
  { id:"s",  cx:0.5, cy:1,   cursorX:0,  cursorY:1  },
  { id:"sw", cx:0,   cy:1,   cursorX:-1, cursorY:1  },
  { id:"w",  cx:0,   cy:0.5, cursorX:-1, cursorY:0  },
];

const CURSOR_MAP = {
  nw:"nw-resize", n:"n-resize", ne:"ne-resize",
  e:"e-resize", se:"se-resize", s:"s-resize",
  sw:"sw-resize", w:"w-resize",
};

function ShapeBody({ shape, selected }) {
  const { type, x, y, w, h, color } = shape;
  const stroke = selected ? "#3fa67d" : color;
  const sw = selected ? 2 : 1.5;
  const fill = `${color}1a`;

  if (type === "rect")          return <rect x={x} y={y} width={w} height={h} fill={fill} stroke={stroke} strokeWidth={sw}/>;
  if (type === "rounded")       return <rect x={x} y={y} width={w} height={h} rx={10} fill={fill} stroke={stroke} strokeWidth={sw}/>;
  if (type === "circle")        return <ellipse cx={x+w/2} cy={y+h/2} rx={w/2} ry={h/2} fill={fill} stroke={stroke} strokeWidth={sw}/>;
  if (type === "diamond") {
    const cx=x+w/2, cy=y+h/2;
    return <polygon points={`${cx},${y} ${x+w},${cy} ${cx},${y+h} ${x},${cy}`} fill={fill} stroke={stroke} strokeWidth={sw}/>;
  }
  if (type === "parallelogram") {
    const sk=16;
    return <polygon points={`${x+sk},${y} ${x+w},${y} ${x+w-sk},${y+h} ${x},${y+h}`} fill={fill} stroke={stroke} strokeWidth={sw}/>;
  }
  if (type === "cylinder") {
    const rx2=w/2, ry2=Math.min(10,h*0.2), mx=x+rx2;
    return <>
      <ellipse cx={mx} cy={y+h-ry2} rx={rx2} ry={ry2} fill={`${color}28`} stroke={stroke} strokeWidth={sw}/>
      <rect x={x} y={y+ry2} width={w} height={h-ry2*2} fill={fill} stroke="none"/>
      <line x1={x} y1={y+ry2} x2={x} y2={y+h-ry2} stroke={stroke} strokeWidth={sw}/>
      <line x1={x+w} y1={y+ry2} x2={x+w} y2={y+h-ry2} stroke={stroke} strokeWidth={sw}/>
      <ellipse cx={mx} cy={y+ry2} rx={rx2} ry={ry2} fill={`${color}28`} stroke={stroke} strokeWidth={sw}/>
    </>;
  }
  if (type === "cloud") {
    const cx2=x+w/2, cy2=y+h/2;
    return <>
      <ellipse cx={cx2}       cy={cy2+h*0.05} rx={w*0.38} ry={h*0.32} fill={fill} stroke={stroke} strokeWidth={sw}/>
      <ellipse cx={cx2-w*0.22} cy={cy2}        rx={w*0.22} ry={h*0.26} fill={fill} stroke={stroke} strokeWidth={sw}/>
      <ellipse cx={cx2+w*0.22} cy={cy2}        rx={w*0.22} ry={h*0.26} fill={fill} stroke={stroke} strokeWidth={sw}/>
      <ellipse cx={cx2}       cy={cy2-h*0.18} rx={w*0.28} ry={h*0.30} fill={fill} stroke={stroke} strokeWidth={sw}/>
    </>;
  }
  // text — juste un fond transparent cliquable
  return <rect x={x} y={y} width={w} height={h} fill="transparent" stroke={selected?"#3fa67d":"transparent"} strokeWidth={sw} strokeDasharray={selected?"0":"4 3"}/>;
}

function DiagramEditor({ onInsert, onClose }) {
  const MIN = 50;
  const [shapes,      setShapes]      = useState([]);
  const [conns,       setConns]       = useState([]);
  const [selected,    setSelected]    = useState(null);
  const [mode,        setMode]        = useState("select");
  const [connStart,   setConnStart]   = useState(null);
  const [editLabel,   setEditLabel]   = useState(null);
  const [labelDraft,  setLabelDraft]  = useState("");
  const [activeColor, setActiveColor] = useState(COLORS[0]);
  const [inter,       setInter]       = useState(null);
  const [tooltip,     setTooltip]     = useState(null); // {x,y,text}
  const svgRef        = useRef(null);
  const idRef         = useRef(0);
  const labelInputRef = useRef(null);

  function nextId() { return `s${++idRef.current}`; }

  // ── Supprimer avec la touche Delete / Backspace ────────────────────────────
  useEffect(() => {
    function onKey(e) {
      if (!selected) return;
      if (editLabel !== null) return; // on est en train de taper un label
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        setShapes(s => s.filter(sh => sh.id !== selected));
        setConns(c  => c.filter(co => co.from !== selected && co.to !== selected));
        setSelected(null);
      }
      if (e.key === "Escape") {
        setSelected(null);
        setConnStart(null);
        setMode("select");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, editLabel]);

  // ── Ajouter une forme ──────────────────────────────────────────────────────
  function addShape(type) {
    const id = nextId();
    // Dimensions généreuses par défaut
    const dims =
      type === "circle"   ? { w: 120, h: 120 } :
      type === "text"     ? { w: 150, h: 44  } :
      type === "cylinder" ? { w: 130, h: 100 } :
      type === "diamond"  ? { w: 140, h: 100 } :
                            { w: 170, h: 80  };
    // Décaler pour éviter l'empilement exact
    const n = shapes.length;
    const x = 80  + (n % 4) * 40;
    const y = 80  + (n % 3) * 40;
    setShapes(s => [...s, {
      id, type, color: activeColor, label: type === "text" ? "Texte" : "Étape",
      x, y, ...dims,
    }]);
    setSelected(id);
    setMode("select");
  }

  // ── Coordonnées SVG ────────────────────────────────────────────────────────
  function svgCoords(e) {
    const rect = svgRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  // ── MouseDown forme ────────────────────────────────────────────────────────
  function onShapeDown(e, id) {
    e.stopPropagation();
    if (mode === "connect") {
      if (!connStart) { setConnStart(id); return; }
      if (connStart !== id) {
        setConns(c => [...c, { id: nextId(), from: connStart, to: id, label: "" }]);
      }
      setConnStart(null);
      return;
    }
    setSelected(id);
    const { x, y } = svgCoords(e);
    const sh = shapes.find(s => s.id === id);
    setInter({ kind: "drag", id, ox: x - sh.x, oy: y - sh.y });
  }

  // ── MouseDown poignée resize ───────────────────────────────────────────────
  function onHandleDown(e, id, handle) {
    e.stopPropagation();
    const { x, y } = svgCoords(e);
    const sh = shapes.find(s => s.id === id);
    setInter({ kind: "resize", id, handle, ox: x, oy: y, origShape: { ...sh } });
    setTooltip(null);
  }

  // ── MouseMove ──────────────────────────────────────────────────────────────
  function onSvgMouseMove(e) {
    if (!inter) return;
    const { x, y } = svgCoords(e);
    if (inter.kind === "drag") {
      setShapes(s => s.map(sh =>
        sh.id === inter.id
          ? { ...sh, x: Math.max(0, x - inter.ox), y: Math.max(0, y - inter.oy) }
          : sh
      ));
    } else if (inter.kind === "resize") {
      const { origShape: o, handle, ox, oy } = inter;
      const dx = x - ox, dy = y - oy;
      let { x: nx, y: ny, w: nw, h: nh } = o;
      if (handle.cursorX ===  1) { nw = Math.max(MIN, o.w + dx); }
      if (handle.cursorX === -1) { nw = Math.max(MIN, o.w - dx); nx = o.x + (o.w - nw); }
      if (handle.cursorY ===  1) { nh = Math.max(MIN, o.h + dy); }
      if (handle.cursorY === -1) { nh = Math.max(MIN, o.h - dy); ny = o.y + (o.h - nh); }
      setShapes(s => s.map(sh => sh.id === inter.id ? { ...sh, x: nx, y: ny, w: nw, h: nh } : sh));
    }
  }

  function onSvgMouseUp() { setInter(null); }

  // ── Double-clic label ──────────────────────────────────────────────────────
  function onShapeDblClick(e, id) {
    e.stopPropagation();
    const sh = shapes.find(s => s.id === id);
    setEditLabel(id);
    setLabelDraft(sh.label || "");
    setTimeout(() => labelInputRef.current?.focus(), 0);
  }

  function commitLabel() {
    if (!editLabel) return;
    setShapes(s => s.map(sh => sh.id === editLabel ? { ...sh, label: labelDraft } : sh));
    setEditLabel(null);
  }

  // ── Supprimer sélection ────────────────────────────────────────────────────
  function deleteSelected() {
    if (!selected) return;
    setShapes(s => s.filter(sh => sh.id !== selected));
    setConns(c  => c.filter(co => co.from !== selected && co.to !== selected));
    setSelected(null);
  }

  // ── Centre forme ───────────────────────────────────────────────────────────
  function center(id) {
    const sh = shapes.find(s => s.id === id);
    return sh ? { x: sh.x + sh.w / 2, y: sh.y + sh.h / 2 } : { x: 0, y: 0 };
  }

  // ── Export SVG ─────────────────────────────────────────────────────────────
  function exportAndInsert() {
    if (shapes.length === 0) return;
    const pad = 24;
    const minX = Math.min(...shapes.map(s => s.x)) - pad;
    const minY = Math.min(...shapes.map(s => s.y)) - pad;
    const maxX = Math.max(...shapes.map(s => s.x + s.w)) + pad;
    const maxY = Math.max(...shapes.map(s => s.y + s.h)) + pad;
    const vw = maxX - minX, vh = maxY - minY;

    const shapesXml = shapes.map(sh => {
      const { type, x, y, w, h, color, label } = sh;
      const fill = `${color}1a`, stroke = color, sw = 1.5;
      let body = "";
      if (type === "rect")           body = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
      else if (type === "rounded")   body = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
      else if (type === "circle")    body = `<ellipse cx="${x+w/2}" cy="${y+h/2}" rx="${w/2}" ry="${h/2}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
      else if (type === "diamond")   { const cx=x+w/2,cy=y+h/2; body=`<polygon points="${cx},${y} ${x+w},${cy} ${cx},${y+h} ${x},${cy}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`; }
      else if (type === "parallelogram") { const sk=16; body=`<polygon points="${x+sk},${y} ${x+w},${y} ${x+w-sk},${y+h} ${x},${y+h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`; }
      else if (type === "cylinder")  { const rx2=w/2,ry2=Math.min(10,h*0.2),mx=x+rx2; body=`<ellipse cx="${mx}" cy="${y+h-ry2}" rx="${rx2}" ry="${ry2}" fill="${color}28" stroke="${stroke}" stroke-width="${sw}"/><rect x="${x}" y="${y+ry2}" width="${w}" height="${h-ry2*2}" fill="${fill}"/><line x1="${x}" y1="${y+ry2}" x2="${x}" y2="${y+h-ry2}" stroke="${stroke}" stroke-width="${sw}"/><line x1="${x+w}" y1="${y+ry2}" x2="${x+w}" y2="${y+h-ry2}" stroke="${stroke}" stroke-width="${sw}"/><ellipse cx="${mx}" cy="${y+ry2}" rx="${rx2}" ry="${ry2}" fill="${color}28" stroke="${stroke}" stroke-width="${sw}"/>`; }
      const lbl = label ? `<text x="${x+w/2}" y="${y+h/2}" text-anchor="middle" dominant-baseline="central" font-size="13" fill="${color}" font-family="system-ui,sans-serif" font-weight="600">${label.replace(/</g,"&lt;")}</text>` : "";
      return `<g>${body}${lbl}</g>`;
    }).join("");

    const connsXml = conns.map(co => {
      const a = center(co.from), b = center(co.to);
      const angle = Math.atan2(b.y-a.y, b.x-a.x), al=12, aw=5;
      const ax2=b.x-al*Math.cos(angle), ay2=b.y-al*Math.sin(angle);
      const p1x=ax2+aw*Math.cos(angle+Math.PI/2), p1y=ay2+aw*Math.sin(angle+Math.PI/2);
      const p2x=ax2+aw*Math.cos(angle-Math.PI/2), p2y=ay2+aw*Math.sin(angle-Math.PI/2);
      return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#586b61" stroke-width="1.5"/><polygon points="${b.x},${b.y} ${p1x},${p1y} ${p2x},${p2y}" fill="#586b61"/>`;
    }).join("");

    const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${vw} ${vh}" width="${vw}" height="${vh}">${connsXml}${shapesXml}</svg>`;
    const b64 = btoa(unescape(encodeURIComponent(svgStr)));
    onInsert(`data:image/svg+xml;base64,${b64}`);
    onClose();
  }

  const selShape = shapes.find(s => s.id === selected);
  const canvasCursor = mode === "connect"
    ? (connStart ? "crosshair" : "cell")
    : inter?.kind === "drag" ? "grabbing" : "default";

  return (
    <div className="dg-backdrop" onMouseMove={onSvgMouseMove} onMouseUp={onSvgMouseUp}>
      <div className="dg-modal" onClick={e => e.stopPropagation()}>

        {/* ── Header ── */}
        <div className="dg-header">
          <span className="dg-title">
            Éditeur de schéma
            <span className="dg-title-hint">· {shapes.length} forme{shapes.length !== 1 ? "s" : ""}</span>
          </span>
          <div className="dg-header-actions">
            <button
              className={`dg-mode-btn ${mode === "select" ? "dg-mode-btn--on" : ""}`}
              onClick={() => { setMode("select"); setConnStart(null); }}
              title="Mode sélection (S)"
            >↖ Sélection</button>
            <button
              className={`dg-mode-btn ${mode === "connect" ? "dg-mode-btn--on" : ""}`}
              onClick={() => { setMode("connect"); setSelected(null); }}
              title="Mode connexion (C)"
            >
              {mode === "connect" && connStart ? "⟶ Cliquer la cible…" : "⟶ Connecter"}
            </button>
            {selected && (
              <button className="dg-delete-btn-top" onClick={deleteSelected} title="Supprimer (Del)">
                ✕ Supprimer
              </button>
            )}
            {shapes.length > 0 && (
              <button className="dg-clear-btn" onClick={() => { setShapes([]); setConns([]); setSelected(null); }} title="Vider le canvas">
                ↺ Vider le canvas
              </button>
            )}
            <button className="dg-insert-btn" onClick={exportAndInsert} disabled={shapes.length === 0}>
              Insérer dans la note ↓
            </button>
            <button className="dg-close-btn" onClick={onClose}><X size={16}/></button>
          </div>
        </div>

        <div className="dg-body">
          {/* ── Panel formes ── */}
          <div className="dg-panel">
            <div className="dg-panel-label">Ajouter une forme</div>
            {SHAPE_TYPES.map(s => (
              <button key={s.id} className="dg-shape-btn" onClick={() => addShape(s.id)} title={s.label}>
                <span className="dg-shape-icon">{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}

            <div className="dg-panel-label" style={{ marginTop: 16 }}>Couleur active</div>
            <div className="dg-colors">
              {COLORS.map(c => (
                <button key={c} className={`dg-color ${activeColor === c ? "dg-color--on" : ""}`}
                  style={{ background: c }}
                  title={selected ? "Changer la couleur de la forme" : "Couleur des prochaines formes"}
                  onClick={() => {
                    setActiveColor(c);
                    if (selected) setShapes(s => s.map(sh => sh.id === selected ? { ...sh, color: c } : sh));
                  }}
                />
              ))}
            </div>

            {selShape && (
              <>
                <div className="dg-panel-label" style={{ marginTop: 16 }}>Forme sélectionnée</div>
                <div className="dg-dims">
                  <label>Largeur <span>{Math.round(selShape.w)}px</span></label>
                  <input type="range" min={MIN} max={400} value={selShape.w}
                    onChange={e => setShapes(s => s.map(sh => sh.id === selected ? { ...sh, w: +e.target.value } : sh))} />
                  <label>Hauteur <span>{Math.round(selShape.h)}px</span></label>
                  <input type="range" min={MIN} max={300} value={selShape.h}
                    onChange={e => setShapes(s => s.map(sh => sh.id === selected ? { ...sh, h: +e.target.value } : sh))} />
                </div>
                <div className="dg-panel-label" style={{ marginTop: 10 }}>Texte</div>
                <input className="dg-panel-label-input"
                  value={selShape.label || ""}
                  placeholder="Texte de la forme…"
                  onChange={e => setShapes(s => s.map(sh => sh.id === selected ? { ...sh, label: e.target.value } : sh))}
                />
              </>
            )}

            {/* Aide */}
            <div className="dg-panel-help">
              <div>🖱 <strong>Glisser</strong> → déplacer</div>
              <div>○ <strong>Poignées</strong> → redimensionner</div>
              <div>✦ <strong>Double-clic</strong> → éditer le texte</div>
              <div>⌫ <strong>Suppr.</strong> → supprimer</div>
            </div>
          </div>

          {/* ── Canvas ── */}
          <div className="dg-canvas-wrap">
            {editLabel !== null && (() => {
              const sh = shapes.find(s => s.id === editLabel);
              if (!sh) return null;
              return (
                <input ref={labelInputRef} className="dg-label-input"
                  style={{ left: sh.x + sh.w / 2 - 80, top: sh.y + sh.h / 2 - 16 }}
                  value={labelDraft}
                  onChange={e => setLabelDraft(e.target.value)}
                  onBlur={commitLabel}
                  onKeyDown={e => {
                    if (e.key === "Enter") commitLabel();
                    if (e.key === "Escape") setEditLabel(null);
                  }}
                />
              );
            })()}

            {/* État vide du canvas */}
            {shapes.length === 0 && (
              <div className="dg-empty">
                <div className="dg-empty-icon">⬡</div>
                <p>Clique sur une forme à gauche pour commencer</p>
              </div>
            )}

            <svg ref={svgRef} className="dg-canvas"
              style={{ cursor: canvasCursor }}
              onMouseDown={() => { if (mode === "select") setSelected(null); }}
            >
              <defs>
                <pattern id="dg-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--line)" strokeWidth="0.5" opacity="0.5"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#dg-grid)"/>

              {/* Connexions */}
              {conns.map(co => {
                const a = center(co.from), b = center(co.to);
                const angle = Math.atan2(b.y-a.y, b.x-a.x), al=12, aw=5;
                const ax2=b.x-al*Math.cos(angle), ay2=b.y-al*Math.sin(angle);
                const p1x=ax2+aw*Math.cos(angle+Math.PI/2), p1y=ay2+aw*Math.sin(angle+Math.PI/2);
                const p2x=ax2+aw*Math.cos(angle-Math.PI/2), p2y=ay2+aw*Math.sin(angle-Math.PI/2);
                const mx=(a.x+b.x)/2, my=(a.y+b.y)/2;
                return (
                  <g key={co.id}>
                    <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--muted)" strokeWidth={2}/>
                    <polygon points={`${b.x},${b.y} ${p1x},${p1y} ${p2x},${p2y}`} fill="var(--muted)"/>
                    {co.label && <text x={mx} y={my-8} textAnchor="middle" fontSize={11} fill="var(--muted)">{co.label}</text>}
                  </g>
                );
              })}

              {/* Formes */}
              {shapes.map(sh => (
                <g key={sh.id}
                  style={{ cursor: mode === "connect" ? "crosshair" : inter?.id === sh.id && inter.kind === "drag" ? "grabbing" : "grab" }}
                  onMouseDown={e => onShapeDown(e, sh.id)}
                  onDoubleClick={e => onShapeDblClick(e, sh.id)}
                >
                  <ShapeBody shape={sh} selected={sh.id === selected}/>
                  {sh.label && (
                    <text x={sh.x+sh.w/2} y={sh.y+sh.h/2}
                      textAnchor="middle" dominantBaseline="central"
                      fontSize={13} fill={sh.color}
                      fontFamily="DM Sans,system-ui,sans-serif" fontWeight="600"
                      style={{ userSelect: "none", pointerEvents: "none" }}>
                      {sh.label}
                    </text>
                  )}
                  {/* Poignées de resize — 8 points style Miro */}
                  {sh.id === selected && HANDLES.map(h => (
                    <g key={h.id}
                      onMouseDown={e => { e.stopPropagation(); onHandleDown(e, sh.id, h); }}
                      onMouseEnter={() => setTooltip({ x: sh.x+h.cx*sh.w, y: sh.y+h.cy*sh.h-16, text: "Redimensionner" })}
                      onMouseLeave={() => setTooltip(null)}
                    >
                      <circle
                        cx={sh.x + h.cx * sh.w} cy={sh.y + h.cy * sh.h}
                        r={7} fill="#fff" stroke="#3fa67d" strokeWidth={2}
                        style={{ cursor: CURSOR_MAP[h.id] }}
                      />
                    </g>
                  ))}
                </g>
              ))}

              {/* Indicateur connexion */}
              {connStart && (() => {
                const c = center(connStart);
                return <circle cx={c.x} cy={c.y} r={10} fill="none" stroke="#3fa67d" strokeWidth={2} strokeDasharray="4 2"/>;
              })()}

              {/* Tooltip */}
              {tooltip && (
                <g>
                  <rect x={tooltip.x-48} y={tooltip.y-16} width={96} height={20} rx={4} fill="var(--ink)" opacity={0.85}/>
                  <text x={tooltip.x} y={tooltip.y-3} textAnchor="middle" fontSize={10} fill="#fff" fontFamily="system-ui">{tooltip.text}</text>
                </g>
              )}
            </svg>

            <div className="dg-hint-bar">
              <span>⬡ Schéma · Mode : <strong>{mode === "select" ? "Sélection" : "Connexion"}</strong></span>
              {connStart && <span className="dg-hint-connect">Clique maintenant sur la forme cible →</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// CARDS SPÉCIALES — insérées dans le contentEditable comme HTML éditable
// 5 types : idée clé, alerte, checklist, citation forte, chiffre important
// ═══════════════════════════════════════════════════════════════════════════

const CARD_TYPES = [
  {
    id: "idea",
    label: "💡 Idée clé",
    html: `<div class="sc-card sc-card--idea" contenteditable="true" data-card="idea">
  <div class="sc-card-icon">💡</div>
  <div class="sc-card-body">
    <strong class="sc-card-title">Idée clé</strong>
    <p class="sc-card-text">Décris ton idée ici...</p>
  </div>
</div><p><br></p>`,
  },
  {
    id: "alert",
    label: "⚠️ Alerte",
    html: `<div class="sc-card sc-card--alert" contenteditable="true" data-card="alert">
  <div class="sc-card-icon">⚠️</div>
  <div class="sc-card-body">
    <strong class="sc-card-title">Point important</strong>
    <p class="sc-card-text">Note ce qui est critique ici...</p>
  </div>
</div><p><br></p>`,
  },
  {
    id: "checklist",
    label: "✅ Checklist",
    html: `<div class="sc-card sc-card--check" contenteditable="true" data-card="checklist">
  <div class="sc-card-body">
    <strong class="sc-card-title">✅ Checklist</strong>
    <ul class="sc-checklist">
      <li>Tâche 1</li>
      <li>Tâche 2</li>
      <li>Tâche 3</li>
    </ul>
  </div>
</div><p><br></p>`,
  },
  {
    id: "quote",
    label: "❝ Citation forte",
    html: `<div class="sc-card sc-card--quote" contenteditable="true" data-card="quote">
  <div class="sc-card-quote-mark">❝</div>
  <p class="sc-card-quote-text">Tape ta citation ici...</p>
  <span class="sc-card-quote-author">— Auteur</span>
</div><p><br></p>`,
  },
  {
    id: "stat",
    label: "📊 Chiffre clé",
    html: `<div class="sc-card sc-card--stat" contenteditable="true" data-card="stat">
  <div class="sc-card-stat-number">42</div>
  <div class="sc-card-stat-label">Indicateur clé</div>
  <div class="sc-card-stat-desc">Contexte ou source du chiffre</div>
</div><p><br></p>`,
  },
];

function CardMenu({ onInsert }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    function h(e) { if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  return (
    <div className="card-menu" ref={menuRef}>
      <button
        className="ed-toolbar-card-btn"
        type="button"
        title="Insérer une card"
        onMouseDown={e => { e.preventDefault(); setOpen(o => !o); }}
      >
        ⊞ Card
      </button>
      {open && (
        <div className="card-dropdown">
          {CARD_TYPES.map(ct => (
            <button key={ct.id} className="card-option" type="button"
              onMouseDown={e => {
                e.preventDefault();
                onInsert(ct.html);
                setOpen(false);
              }}>
              {ct.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Editor({ notes, setNotes, categories, setCategories, activeId, setActiveId, theme, onToggleTheme, onBackHome }) {
  const editorRef   = useRef(null);
  const titleRef    = useRef(null);
  const loadedIdRef = useRef(null);

  const [newCategory,   setNewCategory]   = useState("");
  const [deleteTarget,  setDeleteTarget]  = useState(null);
  const [sidebarOpen,   setSidebarOpen]   = useState(true);
  const [focusMode,     setFocusMode]     = useState(false);
  const [showCatInput,  setShowCatInput]  = useState(false);
  const [floatToolbar,  setFloatToolbar]  = useState({ visible: false, x: 0, y: 0 });
  const [diagramOpen,   setDiagramOpen]   = useState(false);

  const {
    query, setQuery,
    activeFolder, setActiveFolder,
    scope, setScope,
    filteredNotes, activeNote,
    folderCount,
  } = useNotes(notes, activeId, setActiveId);

  const { persist, persistWithFeedback, saveStatus, saveLabel } =
    usePersist(activeNote, editorRef, setNotes);

  // ── Effets ─────────────────────────────────────────────────────────────────

  useEffect(() => {
    if (activeFolder !== "Toutes" && !categories.includes(activeFolder))
      setActiveFolder("Toutes");
  }, [activeFolder, categories]);

  useEffect(() => {
    if (!editorRef.current || !activeNote) return;
    if (activeNote.id === loadedIdRef.current) return;
    if (loadedIdRef.current) persist(loadedIdRef.current);
    loadedIdRef.current = activeNote.id;
    editorRef.current.innerHTML = activeNote.content || "";
    if (!activeNote.title && titleRef.current) titleRef.current.focus();
  }, [activeNote]); // eslint-disable-line

  // Quitter le mode focus avec Escape.
  useEffect(() => {
    function onKey(e) { if (e.key === "Escape" && focusMode) setFocusMode(false); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusMode]);

  // Toolbar flottante à la sélection.
  useEffect(() => {
    function onSelectionChange() {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !editorRef.current?.contains(sel.anchorNode)) {
        setFloatToolbar((t) => ({ ...t, visible: false }));
        return;
      }
      const range = sel.getRangeAt(0);
      const rect  = range.getBoundingClientRect();
      const stage = editorRef.current.closest(".ed-stage");
      const stageRect = stage?.getBoundingClientRect() || { left: 0, top: 0 };
      setFloatToolbar({
        visible: true,
        x: rect.left - stageRect.left + rect.width / 2,
        y: rect.top  - stageRect.top  - 52,
      });
    }
    document.addEventListener("selectionchange", onSelectionChange);
    return () => document.removeEventListener("selectionchange", onSelectionChange);
  }, []);

  // ── Helpers ────────────────────────────────────────────────────────────────

  function updateActiveNote(patch) {
    if (!activeNote) return;
    setNotes((cur) => cur.map((n) => n.id === activeNote.id ? { ...n, ...patch, updatedAt: makeTimestamp() } : n));
  }

  function formatLabel(value) {
    const clean = value.trim().replace(/\s+/g, " ");
    if (!clean) return "";
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }

  // ── Actions notes ──────────────────────────────────────────────────────────

  function createNote() {
    persistWithFeedback();
    const id = crypto.randomUUID();
    const folder = activeFolder !== "Toutes" ? activeFolder : (categories[0] || "");
    const note = { id, title: "", folder, tags: [], updatedAt: makeTimestamp(), content: "", archived: false, archivedAt: null };
    if (scope === "archived") setScope("active");
    setNotes((cur) => [note, ...cur]);
    setActiveId(id);
    if (!sidebarOpen) setSidebarOpen(true);
  }

  function duplicateNote(note) {
    const id   = crypto.randomUUID();
    const copy = { ...note, id, title: `${note.title} (copie)`, updatedAt: makeTimestamp(), archived: false, archivedAt: null };
    setNotes((cur) => { const next = [...cur]; next.splice(cur.findIndex((n) => n.id === note.id) + 1, 0, copy); return next; });
    setActiveId(id);
  }

  function archiveNote(noteId) {
    persistWithFeedback();
    const at = makeTimestamp();
    setNotes((cur) => cur.map((n) => n.id === noteId ? { ...n, archived: true, archivedAt: at, updatedAt: at } : n));
  }

  function restoreNote(noteId) {
    const at = makeTimestamp();
    setNotes((cur) => cur.map((n) => n.id === noteId ? { ...n, archived: false, archivedAt: null, updatedAt: at } : n));
    setScope("active");
  }

  function executeDelete() {
    if (!deleteTarget) return;
    setNotes((cur) => {
      const updated = cur.filter((n) => n.id !== deleteTarget);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch {}
      return updated;
    });
    if (activeId === deleteTarget) {
      setActiveId(filteredNotes.find((n) => n.id !== deleteTarget)?.id || "");
      loadedIdRef.current = null;
    }
    setDeleteTarget(null);
  }

  // ── Actions catégories ─────────────────────────────────────────────────────

  function addCategory() {
    const candidate = formatLabel(newCategory);
    if (!candidate) return;
    const exists = categories.some((c) => c.toLowerCase() === candidate.toLowerCase());
    if (exists) {
      setNewCategory(""); setShowCatInput(false);
      setActiveFolder(categories.find((c) => c.toLowerCase() === candidate.toLowerCase()) || "Toutes");
      return;
    }
    setCategories((cur) => [...cur, candidate]);
    setActiveFolder(candidate);
    setNewCategory(""); setShowCatInput(false);
  }

  function renameCategory(oldName, newName) {
    const clean = formatLabel(newName);
    if (!clean) return;
    if (categories.some((c) => c.toLowerCase() === clean.toLowerCase() && c !== oldName)) return;
    setCategories((cur) => cur.map((c) => c === oldName ? clean : c));
    setNotes((cur) => cur.map((n) => n.folder === oldName ? { ...n, folder: clean } : n));
    if (activeFolder === oldName) setActiveFolder(clean);
  }

  // Supprime une catégorie — uniquement si elle est vide (aucune note associée).
  function deleteCategory(name) {
    const hasNotes = notes.some((n) => n.folder === name && !n.archived);
    if (hasNotes) return;
    setCategories((cur) => cur.filter((c) => c !== name));
    if (activeFolder === name) setActiveFolder("Toutes");
  }

  // ── Commandes éditeur ──────────────────────────────────────────────────────

  function cmd(command, value) {
    if (!editorRef.current) return;
    editorRef.current.focus();
    value !== undefined ? document.execCommand(command, false, value) : document.execCommand(command, false);
    requestAnimationFrame(persistWithFeedback);
    setFloatToolbar((t) => ({ ...t, visible: false }));
  }

  // Insère l'image SVG du schéma à la position du curseur dans l'éditeur.
  function insertDiagram(dataUrl) {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand("insertHTML", false,
      `<figure class="sc-diagram" contenteditable="false">
        <img src="${dataUrl}" alt="Schéma" style="max-width:100%;border-radius:8px;border:1px solid var(--line);"/>
        <figcaption contenteditable="true" style="text-align:center;font-size:12px;color:var(--muted);margin-top:6px;">Légende du schéma</figcaption>
       </figure><p><br></p>`
    );
    requestAnimationFrame(persistWithFeedback);
  }

  // Insère une card spéciale HTML à la position du curseur.
  // On utilise l'API Range directement — execCommand("insertHTML") est
  // peu fiable sur certains navigateurs avec du HTML complexe.
  function insertCard(html) {
    if (!editorRef.current) return;
    editorRef.current.focus();

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) {
      // Pas de sélection : insérer à la fin
      editorRef.current.innerHTML += html;
      requestAnimationFrame(persistWithFeedback);
      return;
    }

    const range = sel.getRangeAt(0);
    // Vérifier que le curseur est dans l'éditeur
    if (!editorRef.current.contains(range.commonAncestorContainer)) {
      editorRef.current.innerHTML += html;
      requestAnimationFrame(persistWithFeedback);
      return;
    }

    range.deleteContents();
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    const frag = document.createDocumentFragment();
    let lastNode = null;
    while (tmp.firstChild) {
      lastNode = tmp.firstChild;
      frag.appendChild(lastNode);
    }
    range.insertNode(frag);
    // Placer le curseur après l'élément inséré
    if (lastNode) {
      const newRange = document.createRange();
      newRange.setStartAfter(lastNode);
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);
    }
    requestAnimationFrame(persistWithFeedback);
  }

  // ── Rendu ──────────────────────────────────────────────────────────────────

  const isEmpty = notes.filter((n) => !n.archived).length === 0;

  return (
    <>
      {deleteTarget && (
        <ConfirmModal
          message="Supprimer cette note définitivement ? Cette action est irréversible."
          onConfirm={executeDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {diagramOpen && (
        <DiagramEditor
          onInsert={insertDiagram}
          onClose={() => setDiagramOpen(false)}
        />
      )}

      <div className={`ed-root ${focusMode ? "ed-root--focus" : ""} ${sidebarOpen ? "ed-root--sidebar-open" : "ed-root--sidebar-closed"}`}>

        {/* ════════════════════════════════════════════════
            RAIL LATÉRAL (icônes permanentes)
        ════════════════════════════════════════════════ */}
        <div className="ed-rail">
          <button className="ed-rail-btn ed-rail-btn--logo" type="button" onClick={onBackHome} title="Accueil">
            <svg viewBox="0 0 42 42" width="22" height="22">
              <path d="M21 4 38 34H26.6l-5.5-9.7L15.5 34H4L21 4Z" fill="currentColor"/>
              <path d="M21.1 13.8 29 28h-5.4l-2.5-4.6-2.7 4.6h-5.2l7.9-14.2Z" fill="currentColor" opacity=".5"/>
            </svg>
          </button>

          <div className="ed-rail-divider" />

          <button
            className={`ed-rail-btn ${sidebarOpen ? "ed-rail-btn--active" : ""}`}
            type="button" title="Notes" onClick={() => setSidebarOpen((o) => !o)}
          >
            <List size={18} />
          </button>

          <button className="ed-rail-btn" type="button" title="Nouvelle note" onClick={createNote}>
            <Type size={18} />
          </button>

          <button className="ed-rail-btn" type="button" title="Rechercher" onClick={() => { setSidebarOpen(true); setTimeout(() => document.querySelector(".ed-search")?.focus(), 120); }}>
            <Search size={18} />
          </button>

          <div className="ed-rail-spacer" />

          <button
            className={`ed-rail-btn ${focusMode ? "ed-rail-btn--active" : ""}`}
            type="button" title={focusMode ? "Quitter le focus (Esc)" : "Mode focus"}
            onClick={() => setFocusMode((f) => !f)}
          >
            {focusMode
              ? <X size={18} />
              : <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
            }
          </button>

          <button className="ed-rail-btn" type="button" title={theme === "dark" ? "Mode clair" : "Mode sombre"} onClick={onToggleTheme}>
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        {/* ════════════════════════════════════════════════
            SIDEBAR (panneau glissant)
        ════════════════════════════════════════════════ */}
        <aside className="ed-sidebar">
          {/* Header sidebar */}
          <div className="ed-sidebar-head">
            <div className="ed-search-wrap">
              <Search size={13} className="ed-search-icon" />
              <input className="ed-search" type="search" placeholder="Rechercher..." value={query} onChange={(e) => setQuery(e.target.value)} />
              {query && <button className="ed-search-clear" type="button" onClick={() => setQuery("")}><X size={12} /></button>}
            </div>
          </div>

          {/* Scope tabs */}
          <div className="ed-scope">
            <button className={scope === "active"   ? "ed-scope-btn ed-scope-btn--on" : "ed-scope-btn"} type="button" onClick={() => setScope("active")}>Actives <span>{notes.filter(n=>!n.archived).length}</span></button>
            <button className={scope === "archived" ? "ed-scope-btn ed-scope-btn--on" : "ed-scope-btn"} type="button" onClick={() => setScope("archived")}>Archives <span>{notes.filter(n=>n.archived).length}</span></button>
          </div>

          {/* Catégories */}
          <div className="ed-cats">
            <div className="ed-cats-head">
              <span>Dossiers</span>
              <button className="ed-cats-add" type="button" title="Nouveau dossier" onClick={() => setShowCatInput((v) => !v)}>
                <FolderPlus size={13} />
              </button>
            </div>

            {showCatInput && (
              <div className="ed-cat-input-wrap">
                <input
                  className="ed-cat-input"
                  autoFocus
                  placeholder="Nom du dossier..."
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") { e.preventDefault(); addCategory(); }
                    if (e.key === "Escape") { setShowCatInput(false); setNewCategory(""); }
                  }}
                />
                <button className="ed-cat-confirm" type="button" onClick={addCategory}><Check size={13} /></button>
              </div>
            )}

            <button className={`ed-cat-item ${activeFolder === "Toutes" ? "ed-cat-item--on" : ""}`} type="button" onClick={() => setActiveFolder("Toutes")}>
              <span>Toutes les notes</span>
              <span className="ed-cat-count">{folderCount("Toutes")}</span>
            </button>

            {categories.map((cat) => (
              <CategoryRow key={cat} category={cat} isActive={cat === activeFolder}
                count={folderCount(cat)} onSelect={() => setActiveFolder(cat)}
                onRename={renameCategory} onDelete={deleteCategory} />
            ))}
          </div>

          {/* Liste de notes */}
          <div className="ed-note-list">
            {filteredNotes.length === 0 && (
              <div className="ed-empty-list">
                <p>{scope === "archived" ? "Aucune note archivée." : "Aucune note."}</p>
              </div>
            )}
            {filteredNotes.map((note) => (
              <div key={note.id} className={`ed-note-card ${note.id === activeNote?.id ? "ed-note-card--on" : ""}`}>
                <button className="ed-note-card-btn" type="button" onMouseDown={persistWithFeedback} onClick={() => setActiveId(note.id)}>
                  <div className="ed-note-card-top">
                    <strong>{note.title || "Sans titre"}</strong>
                    <time>{note.updatedAt}</time>
                  </div>
                  {note.tags.length > 0 && (
                    <div className="ed-note-card-tags">
                      {note.tags.slice(0, 3).map((t) => <span key={t}>{t}</span>)}
                    </div>
                  )}
                </button>
                <NoteContextMenu note={note}
                  onDuplicate={() => duplicateNote(note)}
                  onArchive={() => archiveNote(note.id)}
                  onRestore={() => restoreNote(note.id)}
                  onDelete={() => setDeleteTarget(note.id)}
                />
              </div>
            ))}
          </div>

          {/* Bouton nouvelle note en bas */}
          <div className="ed-sidebar-foot">
            <button className="ed-new-note" type="button" onClick={createNote}>
              <Type size={15} />
              <span>Nouvelle note</span>
            </button>
          </div>
        </aside>

        {/* ════════════════════════════════════════════════
            ZONE D'ÉCRITURE
        ════════════════════════════════════════════════ */}
        <div className="ed-stage">

          {/* Topbar minimale */}
          {!focusMode && (
            <header className="ed-topbar">
              <div className="ed-topbar-left">
                {activeNote && (
                  <>
                    <span className="ed-breadcrumb">{activeNote.folder}</span>
                    <span className="ed-breadcrumb-sep">›</span>
                    <span className="ed-breadcrumb">{activeNote.title || "Sans titre"}</span>
                  </>
                )}
              </div>
              <div className="ed-topbar-right">
                <span className={`ed-save save-status--${saveStatus}`}>{saveLabel}</span>
                <ExportMenu note={activeNote} editorRef={editorRef} />
                {activeNote && !activeNote.archived && (
                  <button className="ed-topbar-btn" type="button" onClick={() => archiveNote(activeNote.id)} title="Archiver">
                    <Archive size={14} />
                  </button>
                )}
                {activeNote && activeNote.archived && (
                  <button className="ed-topbar-btn" type="button" onClick={() => restoreNote(activeNote.id)} title="Restaurer">
                    <ArchiveRestore size={14} />
                  </button>
                )}
                {activeNote && (
                  <button className="ed-topbar-btn ed-topbar-btn--danger" type="button" onClick={() => setDeleteTarget(activeNote.id)} title="Supprimer">
                    <X size={14} />
                  </button>
                )}
              </div>
            </header>
          )}

          {/* Toolbar flottante à la sélection */}
          {floatToolbar.visible && (
            <div className="ed-float-toolbar" style={{ left: floatToolbar.x, top: floatToolbar.y }}>
              <button onMouseDown={(e) => { e.preventDefault(); cmd("bold"); }} title="Gras"><Bold size={13} /></button>
              <button onMouseDown={(e) => { e.preventDefault(); cmd("italic"); }} title="Italique"><Italic size={13} /></button>
              <button onMouseDown={(e) => { e.preventDefault(); cmd("underline"); }} title="Souligné"><Underline size={13} /></button>
              <div className="ed-float-sep" />
              <button onMouseDown={(e) => { e.preventDefault(); cmd("formatBlock", "H2"); }} title="Titre"><Heading2 size={13} /></button>
              <button onMouseDown={(e) => { e.preventDefault(); cmd("formatBlock", "BLOCKQUOTE"); }} title="Citation"><Quote size={13} /></button>
              <button onMouseDown={(e) => { e.preventDefault(); cmd("insertUnorderedList"); }} title="Liste"><List size={13} /></button>
            </div>
          )}

          {/* Toolbar fixe (en dessous du topbar) */}
          {!focusMode && activeNote && (
            <div className="ed-toolbar">
              <button onMouseDown={(e) => { e.preventDefault(); cmd("undo"); }} title="Annuler"><Undo2 size={14} /></button>
              <button onMouseDown={(e) => { e.preventDefault(); cmd("redo"); }} title="Rétablir"><Redo2 size={14} /></button>
              <div className="ed-toolbar-sep" />
              <button onMouseDown={(e) => { e.preventDefault(); cmd("formatBlock", "P"); }} title="Paragraphe"><Type size={14} /></button>
              <button onMouseDown={(e) => { e.preventDefault(); cmd("formatBlock", "H2"); }} title="Titre H2"><Heading2 size={14} /></button>
              <div className="ed-toolbar-sep" />
              <button onMouseDown={(e) => { e.preventDefault(); cmd("bold"); }} title="Gras"><Bold size={14} /></button>
              <button onMouseDown={(e) => { e.preventDefault(); cmd("italic"); }} title="Italique"><Italic size={14} /></button>
              <button onMouseDown={(e) => { e.preventDefault(); cmd("underline"); }} title="Souligné"><Underline size={14} /></button>
              <div className="ed-toolbar-sep" />
              <button onMouseDown={(e) => { e.preventDefault(); cmd("insertUnorderedList"); }} title="Liste à puces"><List size={14} /></button>
              <button onMouseDown={(e) => { e.preventDefault(); cmd("insertOrderedList"); }} title="Liste numérotée"><ListOrdered size={14} /></button>
              <button onMouseDown={(e) => { e.preventDefault(); cmd("formatBlock", "BLOCKQUOTE"); }} title="Citation"><Quote size={14} /></button>
              <div className="ed-toolbar-sep" />
              <div className="ed-toolbar-extras">
                <CardMenu onInsert={insertCard} />
                <div className="ed-toolbar-extras-sep" />
                <button
                  className="ed-toolbar-diagram-btn"
                  type="button"
                  title="Créer un schéma"
                  onMouseDown={e => { e.preventDefault(); setDiagramOpen(true); }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="8" y="14" width="8" height="7" rx="1"/><line x1="6.5" y1="10" x2="12" y2="14"/><line x1="17.5" y1="10" x2="12" y2="14"/></svg>
                  Schéma
                </button>
              </div>
            </div>
          )}

          {/* Contenu principal */}
          <div className="ed-content">

            {/* ÉTAT VIDE — première utilisation */}
            {isEmpty && !activeNote && (
              <div className="ed-empty-state">
                <div className="ed-empty-icon">
                  <svg viewBox="0 0 42 42" width="52" height="52">
                    <path d="M21 4 38 34H26.6l-5.5-9.7L15.5 34H4L21 4Z" fill="currentColor" opacity=".15"/>
                    <path d="M21.1 13.8 29 28h-5.4l-2.5-4.6-2.7 4.6h-5.2l7.9-14.2Z" fill="currentColor" opacity=".4"/>
                  </svg>
                </div>
                <h2 className="ed-empty-title">Ton espace de réflexion t'attend.</h2>
                <p className="ed-empty-sub">Commence par créer ta première note — tes idées méritent un endroit propre.</p>
                <button className="ed-empty-cta" type="button" onClick={createNote}>
                  <Type size={16} />
                  Créer ma première note
                </button>
                <div className="ed-empty-hints">
                  <div className="ed-hint"><kbd>Tab</kbd> Passer au contenu</div>
                  <div className="ed-hint"><kbd>Esc</kbd> Mode focus</div>
                </div>
              </div>
            )}

            {/* ÉTAT VIDE — notes existent mais aucune sélectionnée */}
            {!isEmpty && !activeNote && (
              <div className="ed-empty-state ed-empty-state--select">
                <div className="ed-empty-icon">←</div>
                <p className="ed-empty-sub">Sélectionne une note pour l'ouvrir.</p>
              </div>
            )}

            {/* NOTE ACTIVE */}
            {activeNote && (
              <article className="ed-paper">
                {/* Meta */}
                <div className="ed-meta">
                  {categories.length > 0 ? (
                    <select
                      className="ed-folder-select"
                      value={activeNote.folder || ""}
                      onChange={(e) => updateActiveNote({ folder: e.target.value })}
                    >
                      {!activeNote.folder && <option value="">— Sans dossier —</option>}
                      {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  ) : (
                    <span className="ed-no-folder">Crée un dossier dans la sidebar →</span>
                  )}
                  <TagEditor tags={activeNote.tags} onChange={(tags) => updateActiveNote({ tags })} />
                </div>

                {/* Titre */}
                <input
                  ref={titleRef}
                  className="ed-title"
                  placeholder="Titre..."
                  value={activeNote.title}
                  onChange={(e) => updateActiveNote({ title: e.target.value })}
                  onKeyDown={(e) => { if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); editorRef.current?.focus(); } }}
                />

                {/* Corps */}
                <div
                  ref={editorRef}
                  className="ed-body"
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={persistWithFeedback}
                  data-placeholder="Commence à écrire..."
                  onKeyDown={(e) => { if (e.key === "Tab" && e.shiftKey) { e.preventDefault(); titleRef.current?.focus(); } }}
                />

                {/* Compteur */}
                <WordCounter editorRef={editorRef} />
              </article>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// ─── App root ─────────────────────────────────────────────────────────────────

export default function App() {
  // Lecture localStorage une seule fois, en dehors de tout useEffect,
  // pour éviter le flash de contenu vide.
  const [notes, setNotes] = useState(() =>
    normalizeNotes(readStoredValue(STORAGE_KEY, []))
  );
  const [categories, setCategories] = useState(() => {
    const savedNotes = normalizeNotes(readStoredValue(STORAGE_KEY, []));
    return normalizeCategories(readStoredValue(CATEGORIES_KEY, []), savedNotes);
  });
  const [activeId, setActiveId] = useState(() => {
    const savedNotes = normalizeNotes(readStoredValue(STORAGE_KEY, []));
    return savedNotes[0]?.id || "";
  });
  const [view,  setView]  = useState("landing");
  const [theme, setTheme] = useState(() => readStoredText(THEME_KEY, "light"));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    writeStoredText(THEME_KEY, theme);
  }, [theme]);

  // Persiste les notes — mais PAS via le useEffect de normalizeCategories
  // pour éviter la boucle notes → categories → notes.
  useEffect(() => {
    writeStoredValue(STORAGE_KEY, notes);
  }, [notes]);

  // Catégories : synchronisées avec les notes mais dans un seul sens.
  // On extrait les dossiers des notes existantes et on les fusionne,
  // sans jamais modifier notes depuis ici.
  useEffect(() => {
    setCategories((cur) => {
      const merged = normalizeCategories(cur, notes);
      // Éviter un re-render si rien n'a changé.
      if (merged.length === cur.length && merged.every((c, i) => c === cur[i])) return cur;
      return merged;
    });
  }, [notes]);

  useEffect(() => {
    writeStoredValue(CATEGORIES_KEY, categories);
  }, [categories]);

  function toggleTheme() {
    setTheme((cur) => (cur === "dark" ? "light" : "dark"));
  }

  if (view === "editor") {
    return (
      <Editor
        notes={notes}          setNotes={setNotes}
        categories={categories} setCategories={setCategories}
        activeId={activeId}    setActiveId={setActiveId}
        theme={theme}          onToggleTheme={toggleTheme}
        onBackHome={() => setView("landing")}
      />
    );
  }

  return <LandingPage theme={theme} onToggleTheme={toggleTheme} onOpenEditor={() => setView("editor")} />;
}