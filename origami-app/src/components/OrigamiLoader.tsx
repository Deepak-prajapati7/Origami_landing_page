import React from 'react';
import { OrigamiThemeConfig } from '../themes/origamiThemes';

interface OrigamiLoaderProps {
  theme: OrigamiThemeConfig;
  modelName: string;
  visible: boolean;
}

/**
 * Elegant 3D CSS paper-folding loading animation:
 * A translucent square sheet folds along real diagonal & center creases
 * into an origami silhouette before transitioning into Stage 01.
 */
export const OrigamiLoader: React.FC<OrigamiLoaderProps> = ({ theme, modelName, visible }) => {
  return (
    <div
      className={`origami-loader-overlay ${visible ? 'is-visible' : 'is-hidden'}`}
      aria-live="polite"
      aria-label={`Preparing ${modelName}`}
    >
      <div className="origami-loader-stage">
        <div
          className="loader-paper-sheet"
          style={
            {
              '--paper-base': theme.paperBase,
              '--paper-inner': theme.paperInner,
              '--paper-sheen': theme.paperSheen,
              '--paper-glow': theme.accentGlow,
            } as React.CSSProperties
          }
        >
          {/* Base diamond core */}
          <div className="loader-facet loader-core" />
          {/* Four articulated folding flaps */}
          <div className="loader-hinge loader-hinge-top">
            <div className="loader-flap loader-flap-top" />
          </div>
          <div className="loader-hinge loader-hinge-right">
            <div className="loader-flap loader-flap-right" />
          </div>
          <div className="loader-hinge loader-hinge-bottom">
            <div className="loader-flap loader-flap-bottom" />
          </div>
          <div className="loader-hinge loader-hinge-left">
            <div className="loader-flap loader-flap-left" />
          </div>
        </div>
        <div
          className="loader-caption"
          style={{ color: theme.textMuted }}
        >
          FOLDING {modelName}
        </div>
        <div className="loader-progress-track" aria-hidden="true">
          <div
            key={`${theme.id}-${modelName}-${visible}`}
            className="loader-progress-fill"
            style={{ backgroundColor: theme.paperSheen }}
          />
        </div>
      </div>
    </div>
  );
};
