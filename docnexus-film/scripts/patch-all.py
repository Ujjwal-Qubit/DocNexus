import re

# 1. Update Scene7EnsembleFinale.tsx
p_s7 = 'docnexus-film/src/shots/Scene7EnsembleFinale.tsx'
with open(p_s7, 'r', encoding='utf-8') as f:
    s7 = f.read()

# Replace tagline font size and URL styling
s7 = re.sub(
    r"fontSize:\s*22,\s*fontWeight:\s*600,\s*color:\s*'#94a3b8',\s*letterSpacing:\s*'-0.01em',\s*maxWidth:\s*720,",
    "fontSize: 28,\n                fontWeight: 600,\n                color: '#94a3b8',\n                letterSpacing: '-0.01em',\n                maxWidth: 820,",
    s7
)

s7 = re.sub(
    r"marginTop:\s*16,\s*padding:\s*'8px 24px',[\s\S]*?fontSize:\s*14,[\s\S]*?letterSpacing:\s*'0.06em',",
    """marginTop: 24,
                padding: '12px 36px',
                borderRadius: 9999,
                background: 'rgba(14, 165, 133, 0.2)',
                border: '1.5px solid rgba(14, 165, 133, 0.5)',
                boxShadow: '0 0 24px rgba(14, 165, 133, 0.25)',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 32,
                fontWeight: 700,
                color: '#34d399',
                letterSpacing: '0.06em',""",
    s7
)

with open(p_s7, 'w', encoding='utf-8') as f:
    f.write(s7)
print("Scene7 updated")

# 2. Update Scene1Spotlight.tsx
p_s1 = 'docnexus-film/src/shots/Scene1Spotlight.tsx'
with open(p_s1, 'r', encoding='utf-8') as f:
    s1 = f.read()

# Position left annotation safely so it doesn't get clipped when zoomed
s1 = re.sub(
    r"position:\s*'absolute',\s*left:\s*220,\s*top:\s*420,",
    "position: 'absolute',\n            left: 380,\n            top: 400,\n            maxWidth: 340,",
    s1
)
s1 = re.sub(
    r"fontSize:\s*36,\s*fontWeight:\s*800,",
    "fontSize: 30,\n              fontWeight: 800,",
    s1
)

with open(p_s1, 'w', encoding='utf-8') as f:
    f.write(s1)
print("Scene1 updated")

# 3. Update Scene5KnowledgeGraph.tsx
p_s5 = 'docnexus-film/src/shots/Scene5KnowledgeGraph.tsx'
with open(p_s5, 'r', encoding='utf-8') as f:
    s5 = f.read()

# Shift floating HUD to avoid left sidebar navigation collision
s5 = re.sub(
    r"position:\s*'absolute',\s*top:\s*60,\s*left:\s*100,\s*display:\s*'flex',",
    """position: 'absolute',
          top: 48,
          left: 320,
          background: 'rgba(6, 9, 14, 0.82)',
          backdropFilter: 'blur(16px)',
          padding: '16px 28px',
          borderRadius: 20,
          border: '1px solid rgba(25, 34, 48, 0.85)',
          boxShadow: '0 12px 36px rgba(0,0,0,0.6)',
          display: 'flex',""",
    s5
)

with open(p_s5, 'w', encoding='utf-8') as f:
    f.write(s5)
print("Scene5 updated")

# 4. Update Scene3TypeAndFilter.tsx
p_s3 = 'docnexus-film/src/shots/Scene3TypeAndFilter.tsx'
with open(p_s3, 'r', encoding='utf-8') as f:
    s3 = f.read()

# Calibrate pointer target to hit the Inspect button on the contract card (x: 1345, y: 475)
s3 = re.sub(
    r"interpolate\(frame,\s*\[140,\s*165\],\s*\[600,\s*960\]\)",
    "interpolate(frame, [140, 165], [600, 1345])",
    s3
)
s3 = re.sub(
    r"interpolate\(frame,\s*\[140,\s*165\],\s*\[780,\s*560\]\)",
    "interpolate(frame, [140, 165], [780, 475])",
    s3
)

with open(p_s3, 'w', encoding='utf-8') as f:
    f.write(s3)
print("Scene3 updated")

# 5. Update Scene4GroundedChat.tsx
p_s4 = 'docnexus-film/src/shots/Scene4GroundedChat.tsx'
with open(p_s4, 'r', encoding='utf-8') as f:
    s4 = f.read()

s4 = s4.replace("PDF plucker extraction", "pdfplumber High-Precision Extraction")

with open(p_s4, 'w', encoding='utf-8') as f:
    f.write(s4)
print("Scene4 updated")

# 6. Update Main.tsx
p_main = 'docnexus-film/src/Main.tsx'
with open(p_main, 'r', encoding='utf-8') as f:
    main = f.read()

# Limit FlashCut to 2 high-impact moments
old_flash = """export const FLASH_CUTS = [
  { from: 176, duration: 8 },
  { from: 386, duration: 8 },
  { from: 576, duration: 10 },
  { from: 786, duration: 10 },
  { from: 1006, duration: 8 },
  { from: 1124, duration: 12 },
];"""

new_flash = """export const FLASH_CUTS = [
  { from: 386, duration: 8 },  // Transition from deck deal to search
  { from: 1124, duration: 10 }, // Pre-finale grand impact drop
];"""

main = main.replace(old_flash, new_flash)

# Fix keyboard.mp3 sync: change from 440 to 415 (frame 25 in Scene 3)
main = re.sub(
    r"\{\s*from:\s*440,\s*src:\s*'keyboard\.mp3'",
    "{ from: 415, src: 'keyboard.mp3'",
    main
)

with open(p_main, 'w', encoding='utf-8') as f:
    f.write(main)
print("Main updated")

print("ALL FILES SUCCESSFULLY PATCHED!")
