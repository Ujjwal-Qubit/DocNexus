import os

p = r"C:\Users\sanje\.gemini\config\skills\video-shotcraft\workbench\scripts\gen-index.mjs"
with open(p, "r", encoding="utf-8") as f:
    c = f.read()

target = "  mkdirSync(dirname(linkPath), { recursive: true });\n  symlinkSync(target, linkPath);\n  return true;"
target_crlf = "  mkdirSync(dirname(linkPath), { recursive: true });\r\n  symlinkSync(target, linkPath);\r\n  return true;"

replacement = """  mkdirSync(dirname(linkPath), { recursive: true });
  if (process.platform === 'win32') {
    try { symlinkSync(abs, linkPath, 'junction'); } catch {
      try { symlinkSync(target, linkPath); } catch {}
    }
  } else {
    symlinkSync(target, linkPath);
  }
  return true;"""

if target_crlf in c:
    c = c.replace(target_crlf, replacement)
    print("Replaced CRLF")
elif target in c:
    c = c.replace(target, replacement)
    print("Replaced LF")
else:
    print("Target not found!")

with open(p, "w", encoding="utf-8") as f:
    f.write(c)
print("Done!")
