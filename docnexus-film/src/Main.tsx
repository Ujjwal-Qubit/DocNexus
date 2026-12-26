import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';

import { Scene1Spotlight, SCENE_1_DEFAULTS } from './shots/Scene1Spotlight';
import { Scene2DeckDeal, SCENE_2_DEFAULTS } from './shots/Scene2DeckDeal';
import { Scene3TypeAndFilter, SCENE_3_DEFAULTS } from './shots/Scene3TypeAndFilter';
import { Scene4GroundedChat, SCENE_4_DEFAULTS } from './shots/Scene4GroundedChat';
import { Scene5KnowledgeGraph, SCENE_5_DEFAULTS } from './shots/Scene5KnowledgeGraph';
import { Scene6GovernanceAudit, SCENE_6_DEFAULTS } from './shots/Scene6GovernanceAudit';
import { Scene7EnsembleFinale, SCENE_7_DEFAULTS } from './shots/Scene7EnsembleFinale';

import { Caption, CAPTION_DEFAULTS } from './components/Caption';
import { FlashCut } from './components/FlashCut';

export const DOCNEXUS_SHOTS = {
  morning: { from: 0, duration: 180 },
  influx: { from: 180, duration: 210 },
  query: { from: 390, duration: 190 },
  chat: { from: 580, duration: 210 },
  graph: { from: 790, duration: 220 },
  governance: { from: 1010, duration: 120 },
  finale: { from: 1130, duration: 160 },
};

export const DOCNEXUS_TOTAL = 1290; // 43.0 seconds @ 30 fps

export const CAPTIONS = [
  { from: 30, duration: 75, text: 'Grounded Document Intelligence for Enterprises', sub: 'TRACEABLE PASSAGES · ZERO HALLUCINATION' },
  { from: 210, duration: 85, text: 'Multi-Format Ingestion · Triple-Tier Access Vault', sub: 'PDF · DOCX · PPTX · MARKDOWN' },
  { from: 420, duration: 85, text: 'Natural Language Questions · Real-Time Filtering', sub: 'HYBRID SEARCH WITH LOCAL EMBEDDINGS' },
  { from: 610, duration: 95, text: 'Inline Source Citations · Exact Page Verification', sub: 'CLICK CITATION TO INSPECT SOURCE PASSAGE' },
  { from: 810, duration: 95, text: 'Interactive Knowledge Graph · Local Entity Mapping', sub: 'EXTRACTED VIA LOCAL OLLAMA (QWEN2.5:3B)' },
  { from: 1020, duration: 75, text: 'Strict Role-Based Access · Immutable Audit Trail', sub: '4-TIER GOVERNANCE & PERMISSION CONTROLS' },
  { from: 1145, duration: 90, text: 'DocNexus · Enterprise Vault & Document Intelligence', sub: 'EXPLORE YOUR CORPORATE KNOWLEDGE SAFELY' },
];

export const FLASH_CUTS = [
  { from: 386, duration: 8 },  // Transition from deck deal to search
  { from: 1124, duration: 10 }, // Pre-finale grand impact drop
];

export const SFX = [
  { from: 2, src: 'whoosh-fast.mp3', volume: 0.35, duration: 40, action: 'S1 theater switch' },
  { from: 60, src: 'whoosh-big.mp3', volume: 0.45, duration: 60, action: 'S1 card rise' },
  { from: 82, src: 'sparkle.mp3', volume: 0.40, duration: 50, action: 'S1 contour laser pass 1' },
  { from: 105, src: 'sparkle.mp3', volume: 0.28, duration: 40, action: 'S1 contour laser pass 2' },
  { from: 142, src: 'transition-snap.mp3', volume: 0.50, duration: 30, action: 'S1 card reseat' },

  { from: 180, src: 'whoosh-big.mp3', volume: 0.45, duration: 55, action: 'S2 deck deal pull back' },
  { from: 220, src: 'whoosh-fast.mp3', volume: 0.35, duration: 40, action: 'S2 cards surge' },
  { from: 310, src: 'pop.mp3', volume: 0.40, duration: 25, action: 'S2 grid fill' },
  { from: 370, src: 'impact-cine.mp3', volume: 0.55, duration: 60, action: 'S2 runway lock' },

  { from: 390, src: 'transition-soft.mp3', volume: 0.30, duration: 40, action: 'S3 search entrance' },
  { from: 415, src: 'keyboard.mp3', volume: 0.50, duration: 75, action: 'S3 unhurried typing' },
  { from: 555, src: 'click-camera.mp3', volume: 0.60, duration: 25, action: 'S3 ripple click confirmation' },
  { from: 575, src: 'whoosh-fast.mp3', volume: 0.40, duration: 30, action: 'S3 flash cut transition' },

  { from: 640, src: 'click-camera.mp3', volume: 0.45, duration: 25, action: 'S4 citation chip click' },
  { from: 650, src: 'transition-snap.mp3', volume: 0.45, duration: 35, action: 'S4 passage drawer slide' },

  { from: 790, src: 'whoosh-big.mp3', volume: 0.50, duration: 55, action: 'S5 graph materialization' },
  { from: 880, src: 'sparkle.mp3', volume: 0.35, duration: 50, action: 'S5 graph node cluster bloom' },

  { from: 1010, src: 'transition-snap.mp3', volume: 0.40, duration: 30, action: 'S6 audit ledger lock' },

  { from: 1130, src: 'riser-cine.mp3', volume: 0.60, duration: 70, action: 'S7 finale riser buildup' },
  { from: 1200, src: 'impact-cine.mp3', volume: 0.70, duration: 80, action: 'S7 grand ensemble impact hit' },
  { from: 1215, src: 'sparkle.mp3', volume: 0.45, duration: 60, action: 'S7 gold dust glow' },
];

export interface DocNexusMainProps {
  bgm?: boolean;
}

export const DocNexusMain: React.FC<DocNexusMainProps> = ({ bgm = true }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#06090e', overflow: 'hidden' }}>
      {/* Global CSS Fonts */}
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
          * { box-sizing: border-box; }
        `}
      </style>

      {/* Background BGM Audio Track */}
      {bgm && (
        <Audio
          src={staticFile('audio/bgm.mp3')}
          volume={0.32}
        />
      )}

      {/* SFX Audio Tracks */}
      {SFX.map((cue, i) => (
        <Sequence key={i} from={cue.from} durationInFrames={cue.duration}>
          <Audio src={staticFile(`audio/${cue.src}`)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* Visual Scenes */}
      <Sequence from={DOCNEXUS_SHOTS.morning.from} durationInFrames={DOCNEXUS_SHOTS.morning.duration}>
        <Scene1Spotlight />
      </Sequence>

      <Sequence from={DOCNEXUS_SHOTS.influx.from} durationInFrames={DOCNEXUS_SHOTS.influx.duration}>
        <Scene2DeckDeal />
      </Sequence>

      <Sequence from={DOCNEXUS_SHOTS.query.from} durationInFrames={DOCNEXUS_SHOTS.query.duration}>
        <Scene3TypeAndFilter />
      </Sequence>

      <Sequence from={DOCNEXUS_SHOTS.chat.from} durationInFrames={DOCNEXUS_SHOTS.chat.duration}>
        <Scene4GroundedChat />
      </Sequence>

      <Sequence from={DOCNEXUS_SHOTS.graph.from} durationInFrames={DOCNEXUS_SHOTS.graph.duration}>
        <Scene5KnowledgeGraph />
      </Sequence>

      <Sequence from={DOCNEXUS_SHOTS.governance.from} durationInFrames={DOCNEXUS_SHOTS.governance.duration}>
        <Scene6GovernanceAudit />
      </Sequence>

      <Sequence from={DOCNEXUS_SHOTS.finale.from} durationInFrames={DOCNEXUS_SHOTS.finale.duration}>
        <Scene7EnsembleFinale />
      </Sequence>

      {/* Flash Cut Transitions */}
      {FLASH_CUTS.map((cut, i) => (
        <Sequence key={i} from={cut.from} durationInFrames={cut.duration}>
          <FlashCut duration={cut.duration} />
        </Sequence>
      ))}

      {/* Narrative Subtitle Captions */}
      {CAPTIONS.map((cap, i) => (
        <Sequence key={i} from={cap.from} durationInFrames={cap.duration}>
          <Caption text={cap.text} sub={cap.sub} duration={cap.duration} bottom={76} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
