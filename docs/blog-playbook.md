# Blog Playbook (for the Mon/Wed/Fri drafting run)

Read this whole file before writing. The model post is `src/blog/why-do-my-feet-burn-at-night.html`.

## Drafting a post (scheduled run)
1. Clone `drrhude/colleyvillechiropractic` and branch from `main`.
2. Pick the topic: the first row in `docs/blog-plan.md` with no `src/blog/<slug>.html` on `main` and no `blog/<slug>` branch on origin (`git ls-remote --heads origin 'blog/*'`).
   - If 6 or more `blog/*` draft PRs are already open, write nothing and report that drafts are waiting on review.
3. Read the care pages the row links to (`tools/content.py`, by service key) and `docs/keyword-map.md`. Every fact about the clinic (prices, what we offer, how a program works) must match those pages.
4. Write `src/blog/<slug>.html`, copying the model post's structure:
   - `"status": "draft"` and `"date": ""` (the date is set on the day it publishes).
   - `title` under ~65 characters ending in `| Colleyville Chiropractic`; `desc` 140 to 160 characters; `h1` as two short lines.
   - Open with the answer-first `<div class="answer">` block, then 4 to 6 `<h2>` sections, 800 to 1,100 words, short paragraphs and lists.
   - Health topics get one `<div class="callout">` with red-flag symptoms and when to get urgent care.
   - 3 or 4 `faqs`, 2 or 3 `related` service keys from the plan row, a `book` key (`chiro`, `neuropath`, `shockwave`, `massage`, `rehab`), and at least two in-text links to care pages using `{{root}}path/`.
   - Mention Colleyville (and Southlake or Keller where natural) once or twice, not stuffed.
5. Run `python3 tools/build.py`. It should report `+ 1 draft post(s)`. Commit everything (source and generated pages).
6. Push branch `blog/<slug>` and open a **draft** PR titled `Blog draft: <working title> (<slot>)`. In the body: the slot date, target searches, and the post's first two paragraphs.
7. Report the PR link. Never merge, never publish.

## Voice and rules
- Written as Dr. Rudy: plain English, warm, direct, a little personality. Evidence-based, nothing "woo-woo".
- Clinic name: **Colleyville Chiropractic** or **Colleyville Chiropractic | CVC Spine**. Never "& Sport", never "Align Co.".
- Phone: **(817) 420-7696** only. Booking runs through Jane (the `book` key handles the link).
- Never say we offer physical therapy (Texas protected title). Say functional rehab or physical rehab.
- Never say we offer SoftWave or StemWave. We use radial shockwave.
- Neuropathy: never promise to reverse or cure it. Say symptoms, sensation and balance can improve. Call electrical stimulation "nerve re-education" and light therapy "photobiomodulation". Shockwave for nerves is "early but promising". Don't describe NeuroPath supplements by ingredient; say "targeted nutritional support". NeuroPath works alongside medical care.
- Never tell readers to stop or change a medication; send them to their prescriber.
- No patient names, stories or results. No made-up statistics or study citations. If a fact isn't common, well-established knowledge, leave it out.
- No dashes as punctuation. Headings are title-cased by the build.

## Publishing (only after Dr. Rudy says yes to that specific post)
A scheduled run never publishes. Publishing is done in a session where Dr. Rudy approved that post in his own words.
1. On the post's branch, set `"status": "published"` and `"date": "<today, YYYY-MM-DD>"`.
2. Bring in `main` (`git fetch --depth=50 origin main && git rebase origin/main`). Generated pages will conflict when another post merged first; keep `main`'s versions of generated files, then re-run `python3 tools/build.py`, which regenerates them all.
3. Commit, push, mark the PR ready for review and squash-merge it.
4. A few minutes later, check https://www.colleyvillechiropractic.com/blog/<slug>/ loads and that /blog/ lists it.
The first published post also turns on /blog/, the footer "Blog" link, and the blog entries in sitemap.xml and llms.txt.
