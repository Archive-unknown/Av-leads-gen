"""Generate GitHub Pages demo in docs/ from the original dist/ source."""
from pathlib import Path
import shutil
import re

source = Path("dist")
target = Path("docs")
base = "/Av-leads-gen"
if target.exists():
    shutil.rmtree(target)
shutil.copytree(source, target)
for file in target.rglob("*.html"):
    html = file.read_text()
    html = re.sub(r'(href|src)="(/(?!/)[^"]*)"', lambda m: f'{m[1]}="{base}{m[2]}"', html)
    file.write_text(html)
analytics = target / "assets/analytics.js"
analytics.write_text(analytics.read_text().replace("location.pathname.replace", "location.pathname.replace(/^\\/Av-leads-gen(?=\\/|$)/i,'').replace"))
app = target / "assets/app.js"
app.write_text(app.read_text().replace("source=location.pathname;", "source=location.pathname.replace(/^\\/Av-leads-gen(?=\\/|$)/i,'')||'/';"))
(target / ".nojekyll").touch()

# Mirror the generated Pages files at the branch root so either supported
# publishing folder serves the real website, not the repository README.
for entry in target.iterdir():
    destination = Path(entry.name)
    if entry.is_dir():
        shutil.copytree(entry, destination, dirs_exist_ok=True)
    else:
        shutil.copy2(entry, destination)
