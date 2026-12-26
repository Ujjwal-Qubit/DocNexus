import { createElement, type FC } from 'react';
import {
  DOCNEXUS_SHOTS,
  DOCNEXUS_TOTAL,
  DocNexusMain,
  CAPTIONS,
  FLASH_CUTS,
  SFX,
} from './Main';

import { Scene1Spotlight, SCENE_1_DEFAULTS } from './shots/Scene1Spotlight';
import { Scene2DeckDeal, SCENE_2_DEFAULTS } from './shots/Scene2DeckDeal';
import { Scene3TypeAndFilter, SCENE_3_DEFAULTS } from './shots/Scene3TypeAndFilter';
import { Scene4GroundedChat, SCENE_4_DEFAULTS } from './shots/Scene4GroundedChat';
import { Scene5KnowledgeGraph, SCENE_5_DEFAULTS } from './shots/Scene5KnowledgeGraph';
import { Scene6GovernanceAudit, SCENE_6_DEFAULTS } from './shots/Scene6GovernanceAudit';
import { Scene7EnsembleFinale, SCENE_7_DEFAULTS } from './shots/Scene7EnsembleFinale';

import { Caption, CAPTION_DEFAULTS } from './components/Caption';
import { FlashCut } from './components/FlashCut';

// Schema field helper
type Field = Record<string, unknown> & { type: string; key: string; label: string; default: unknown };
const text = (key: string, label: string, def: string): Field => ({ type: 'text', key, label, default: def });
const numberField = (key: string, label: string, def: number): Field => ({ type: 'number', key, label, default: def });

// Caption Unit Adapter
type CaptionProps = Partial<typeof CAPTION_DEFAULTS> & { text?: string; sub?: string; bottom?: number; duration?: number };
export const CaptionUnit: FC<CaptionProps> = ({ text = '', sub = '', bottom = 76, duration = 60, ...style }) =>
  createElement(Caption, { text, sub, bottom, duration, ...style });
CaptionUnit.displayName = 'Caption';

export const FlashUnit: FC<{ duration?: number }> = ({ duration = 10 }) => createElement(FlashCut, { duration });
FlashUnit.displayName = 'FlashCut';

export const WORKBENCH = {
  name: 'DocNexus · Grounded Intelligence Film',
  fps: 30,
  width: 1920,
  height: 1080,
  total: DOCNEXUS_TOTAL,
  background: '#06090e',
  shots: [
    {
      id: 'morning',
      label: 'S1 The Intelligence Atom (Spotlight Hero)',
      from: DOCNEXUS_SHOTS.morning.from,
      duration: DOCNEXUS_SHOTS.morning.duration,
      component: Scene1Spotlight as FC<Record<string, unknown>>,
      props: { ...SCENE_1_DEFAULTS },
      schema: [
        text('kicker', 'Eyebrow Kicker', SCENE_1_DEFAULTS.kicker),
        text('title', 'Header Title', SCENE_1_DEFAULTS.title),
        text('annotationLine1', 'Annotation Line 1', SCENE_1_DEFAULTS.annotationLine1),
        text('annotationLine2', 'Annotation Line 2', SCENE_1_DEFAULTS.annotationLine2),
      ],
    },
    {
      id: 'influx',
      label: 'S2 Multi-Format Ingestion & Scope Vault',
      from: DOCNEXUS_SHOTS.influx.from,
      duration: DOCNEXUS_SHOTS.influx.duration,
      component: Scene2DeckDeal as FC<Record<string, unknown>>,
      props: { ...SCENE_2_DEFAULTS },
      schema: [
        text('kicker', 'Eyebrow Kicker', SCENE_2_DEFAULTS.kicker),
        text('title', 'Scene Title', SCENE_2_DEFAULTS.title),
        numberField('totalDocs', 'Total Documents', SCENE_2_DEFAULTS.totalDocs),
      ],
    },
    {
      id: 'query',
      label: 'S3 Natural Language Query & Filter',
      from: DOCNEXUS_SHOTS.query.from,
      duration: DOCNEXUS_SHOTS.query.duration,
      component: Scene3TypeAndFilter as FC<Record<string, unknown>>,
      props: { ...SCENE_3_DEFAULTS },
      schema: [
        text('query', 'Natural Language Search Query', SCENE_3_DEFAULTS.query),
        text('targetDoc', 'Target Document Name', SCENE_3_DEFAULTS.targetDoc),
      ],
    },
    {
      id: 'chat',
      label: 'S4 Grounded Chat & Verified Passage Drawer',
      from: DOCNEXUS_SHOTS.chat.from,
      duration: DOCNEXUS_SHOTS.chat.duration,
      component: Scene4GroundedChat as FC<Record<string, unknown>>,
      props: { ...SCENE_4_DEFAULTS },
      schema: [
        text('kicker', 'Eyebrow Kicker', SCENE_4_DEFAULTS.kicker),
        text('title', 'Scene Title', SCENE_4_DEFAULTS.title),
      ],
    },
    {
      id: 'graph',
      label: 'S5 Force-Directed Knowledge Graph Matrix',
      from: DOCNEXUS_SHOTS.graph.from,
      duration: DOCNEXUS_SHOTS.graph.duration,
      component: Scene5KnowledgeGraph as FC<Record<string, unknown>>,
      props: { ...SCENE_5_DEFAULTS },
      schema: [
        text('kicker', 'Eyebrow Kicker', SCENE_5_DEFAULTS.kicker),
        text('title', 'Scene Title', SCENE_5_DEFAULTS.title),
        numberField('nodeCount', 'Entity Count', SCENE_5_DEFAULTS.nodeCount),
        numberField('edgeCount', 'Edge Count', SCENE_5_DEFAULTS.edgeCount),
      ],
    },
    {
      id: 'governance',
      label: 'S6 Enterprise RBAC & Immutable Audit Trail',
      from: DOCNEXUS_SHOTS.governance.from,
      duration: DOCNEXUS_SHOTS.governance.duration,
      component: Scene6GovernanceAudit as FC<Record<string, unknown>>,
      props: { ...SCENE_6_DEFAULTS },
      schema: [
        text('kicker', 'Eyebrow Kicker', SCENE_6_DEFAULTS.kicker),
        text('title', 'Scene Title', SCENE_6_DEFAULTS.title),
      ],
    },
    {
      id: 'finale',
      label: 'S7 Release Ensemble Finale',
      from: DOCNEXUS_SHOTS.finale.from,
      duration: DOCNEXUS_SHOTS.finale.duration,
      component: Scene7EnsembleFinale as FC<Record<string, unknown>>,
      props: { ...SCENE_7_DEFAULTS },
      schema: [
        text('brandName', 'Brand Wordmark', SCENE_7_DEFAULTS.brandName),
        text('tagline', 'Brand Tagline', SCENE_7_DEFAULTS.tagline),
        text('url', 'Access URL', SCENE_7_DEFAULTS.url),
      ],
    },
  ],
  transitions: FLASH_CUTS.map((cut, i) => ({
    id: `flash-${i}`,
    label: `Flash Cut ${i + 1}`,
    from: cut.from,
    duration: cut.duration,
    component: FlashUnit as FC<Record<string, unknown>>,
    props: { duration: cut.duration },
  })),
  captions: CAPTIONS.map((cap, i) => ({
    id: `caption-${i}`,
    label: `Caption ${i + 1}`,
    from: cap.from,
    duration: cap.duration,
    component: CaptionUnit as FC<Record<string, unknown>>,
    props: { text: cap.text, sub: cap.sub, duration: cap.duration, ...CAPTION_DEFAULTS },
  })),
  sfx: SFX.map((s, i) => ({
    id: `sfx-${i}`,
    label: s.action,
    from: s.from,
    duration: s.duration,
    src: s.src,
    volume: s.volume,
  })),
  bgm: [{ from: 0, duration: DOCNEXUS_TOTAL, src: 'audio/bgm.mp3', volume: 0.32 }],
  original: DocNexusMain,
};
