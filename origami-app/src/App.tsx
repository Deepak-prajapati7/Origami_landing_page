import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Layers, Search } from 'lucide-react';
import {
  ORIGAMI_THEMES,
  THEME_ORDER,
  ThemeId,
} from './themes/origamiThemes';
import { OrigamiCanvas } from './components/OrigamiCanvas';

const NAV_ITEMS = ['HOME', 'COLLECTION', 'ABOUT', 'JOURNAL', 'CONTACT'] as const;

const THEME_ORIGAMI_NAME: Record<ThemeId, string> = {
  obsidian: 'OBSIDIAN SILHOUETTE',
  emerald: 'EMERALD SILHOUETTE',
  amber: 'AMBER SILHOUETTE',
};

export function App() {
  const [themeId, setThemeId] = useState<ThemeId>('obsidian');
  const [activeNav, setActiveNav] = useState<string>('HOME');
  const [arrowPulse, setArrowPulse] = useState<'prev' | 'next' | null>(null);

  const theme = ORIGAMI_THEMES[themeId];
  const origamiName = THEME_ORIGAMI_NAME[themeId];

  const handleNextTheme = useCallback(() => {
    setArrowPulse('next');
    window.setTimeout(() => setArrowPulse(null), 260);
    const idx = THEME_ORDER.indexOf(themeId);
    const nextTheme = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    setThemeId(nextTheme);
  }, [themeId]);

  const handlePrevTheme = useCallback(() => {
    setArrowPulse('prev');
    window.setTimeout(() => setArrowPulse(null), 260);
    const idx = THEME_ORDER.indexOf(themeId);
    const prevTheme =
      THEME_ORDER[(idx - 1 + THEME_ORDER.length) % THEME_ORDER.length];
    setThemeId(prevTheme);
  }, [themeId]);

  // Keyboard navigation (Left / Right arrows switch themes)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') handleNextTheme();
      if (e.key === 'ArrowLeft') handlePrevTheme();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNextTheme, handlePrevTheme]);

  return (
    <div
      className="editorial-viewport"
      style={
        {
          '--bg-deep': theme.bgDeep,
          '--bg-mid': theme.bgMid,
          '--bg-light': theme.bgLight,
          '--text-primary': theme.textPrimary,
          '--text-muted': theme.textMuted,
          '--border-subtle': theme.borderSubtle,
          '--title-gradient': theme.titleGradient,
          '--accent-glow': theme.accentGlow,
        } as React.CSSProperties
      }
    >
      {/* Atmospheric multi-stop background */}
      <div className="atmospheric-backdrop" />

      {/* Real-time Interactive 3D WebGL Origami & Volumetric Rays */}
      <OrigamiCanvas themeId={themeId} />

      {/* Reference Editorial UI Overlay */}
      <div className="ui-frame">
        {/* Top Navigation Bar */}
        <header className="top-nav">
          <nav className="nav-links" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setActiveNav(item)}
                  className={`nav-item ${isActive ? 'is-active' : ''}`}
                >
                  {isActive && <span className="nav-dot" aria-hidden="true" />}
                  <span>{item}</span>
                </button>
              );
            })}
          </nav>

          <div className="nav-icons">
            <button
              type="button"
              className="icon-btn"
              aria-label="Search"
              onClick={handleNextTheme}
              title="Next origami theme"
            >
              <Search size={14} strokeWidth={1.35} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Collection"
              onClick={handleNextTheme}
              title="Switch theme"
            >
              <Bookmark size={14} strokeWidth={1.35} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Layers"
              onClick={handleNextTheme}
              title="Switch theme"
            >
              <Layers size={14} strokeWidth={1.35} />
            </button>
          </div>
        </header>

        {/* Main Editorial Grid */}
        <main className="editorial-main">
          {/* Left Column */}
          <section className="left-column">
            <div className="micro-copy">
              <span>A</span>
              <span>QUIETER</span>
              <span>YOU</span>
              <span className="micro-rule" />
            </div>

            <div className="hero-title-wrap">
              <h1 className="hero-title" aria-label="Inner Peace">
                <span className="title-line">INNER</span>
                <span className="title-line">PEACE</span>
              </h1>
              {/* Signature delicate swooping hairline arcs from the reference */}
              <svg
                className="title-arcs"
                viewBox="0 0 420 220"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M 10 88 Q 165 24 332 68"
                  stroke="currentColor"
                  strokeWidth="0.75"
                  opacity="0.45"
                />
                <path
                  d="M 48 62 Q 210 112 368 176"
                  stroke="currentColor"
                  strokeWidth="0.7"
                  opacity="0.35"
                />
              </svg>
            </div>

            <div className="micro-copy">
              <span>A MORE</span>
              <span>BEAUTIFUL</span>
              <span>TOMORROW</span>
              <span className="micro-rule" />
            </div>

            <div className="cta-row">
              <button
                type="button"
                className="explore-pill"
                onClick={handleNextTheme}
              >
                <span>EXPLORE</span>
                <ArrowRight size={13} strokeWidth={1.35} className="cta-arrow" />
              </button>
            </div>
          </section>

          {/* Right Column */}
          <aside className="right-column">
            {/* Top-Right Vertical Theme Index & Previous/Next Navigation */}
            <div className="stage-index-block">
              <div
                className="theme-index-list"
                role="tablist"
                aria-label="Origami Themes"
              >
                {THEME_ORDER.map((id) => {
                  const t = ORIGAMI_THEMES[id];
                  const active = id === themeId;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        if (id !== themeId) setThemeId(id);
                      }}
                      className={`index-num ${active ? 'is-active' : ''}`}
                      title={`${t.label} — ${THEME_ORIGAMI_NAME[id]}`}
                    >
                      {t.indexLabel}
                    </button>
                  );
                })}
              </div>

              <div className="stage-readout">
                <span className="stage-counter">{theme.label}</span>
                <span className="stage-name">{origamiName}</span>
              </div>

              {/* Previous / Next Theme Navigation Arrows */}
              <div className="fold-nav-arrows">
                <button
                  type="button"
                  onClick={handlePrevTheme}
                  className={`fold-arrow-btn ${arrowPulse === 'prev' ? 'is-pulsing' : ''}`}
                  aria-label="Previous origami theme"
                  title="Previous theme (Left Arrow)"
                >
                  <ArrowLeft size={14} strokeWidth={1.3} />
                </button>
                <button
                  type="button"
                  onClick={handleNextTheme}
                  className={`fold-arrow-btn ${arrowPulse === 'next' ? 'is-pulsing' : ''}`}
                  aria-label="Next origami theme"
                  title="Next theme (Right Arrow)"
                >
                  <ArrowRight size={14} strokeWidth={1.3} />
                </button>
              </div>
            </div>

            {/* Mid-Right Micro-copy */}
            <div className="micro-copy right-micro">
              <span>RITUALS</span>
              <span>FOR A CALMER</span>
              <span>BRIGHTER</span>
              <span>YOU</span>
              <span className="micro-rule" />
            </div>

            {/* Square Origami Macro Thumbnail (Theme Switcher) */}
            <button
              type="button"
              onClick={handleNextTheme}
              className="origami-thumb-card"
              aria-label={`Current theme: ${theme.label}. Click to switch theme.`}
              title={`Theme ${theme.indexLabel}: ${theme.label} — Click to switch`}
            >
              {THEME_ORDER.map((id) => (
                <img
                  key={id}
                  src={`/themes/${id}.jpg`}
                  alt=""
                  className={`thumb-img ${id === themeId ? 'is-active' : ''}`}
                  draggable={false}
                />
              ))}
            </button>

            {/* Bottom-Right Micro-copy */}
            <div className="micro-copy right-micro">
              <span>MINDFUL</span>
              <span>LIVING</span>
              <span>EVERYDAY</span>
              <span className="micro-rule" />
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}

export default App;
