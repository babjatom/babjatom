---
name: write-public-cv
description: >-
  Write or revise Tomas Babjak's public CV from persona facts. Use when editing
  the CV HTML or PDF, or tailoring a CV from a pasted job description.
---

# Write a public CV

Facts come from `tomi-interview-bot/persona.md` and from what Tomi confirms in conversation. There is one public CV: `tomi-playground/cv/cv.html`, printed to `tomi-playground/public/tomi-babjak-cv.pdf`. The title is Senior Full-stack Engineer.

## Facts

1. Copy employers, dates, tools, and numbers from the persona or from Tomi.
2. If there is no number, describe the mechanism. Do not invent a percentage, a user count, or a latency figure.
3. Write a number once, plainly: "20M+" or "~20M", never "about 20M+" or "on the order of".
4. Years only on dates, no months.
5. Each job gets a short meta line: city and a half-line on what the company does.

## Header

Name, title, email, LinkedIn, GitHub, and site. No phone number and no country.

## Bullet

1. Start with a past-tense verb and the thing built or changed. End with the result or the constraint.
2. Vary bullet length. Some bullets are one line, some are two.
3. Name team size when leading a team.
4. Leave out trivia (machine types, cache placement, analytics SDKs).
5. Do not mention coding agents, specs-to-agents, or AI review steps in bullets. AI tools appear once, in the Skills row.
6. Do not open a bullet with Documented, Supported, Participated, or Collaborated.

Read [examples.md](examples.md) before you rewrite bullets.

## Page order

1. Header.
2. Summary: three sentences. Career length and the CTO years, what Tomi is best at with real anchors, then "Currently working in ..." for the stack. No filler such as "from small fixes to complex systems" or "I pick the tools that fit each problem".
3. Skills: five rows at most (Languages, Frontend, Backend & data, Cloud & ops, AI tooling). Leave out tools not used in the last five years.
4. Experience, newest first. Keep every employer so the dates stay continuous. Roles before 2014 get one bullet and no stack line.
5. Projects, one plain sentence or two each.
6. Education: institution and years only. Do not claim a degree.
7. Interests: plane spotting.

## Job description match

Ask Tomi Match to your JD is visitor-facing. Specs live in `tomi-playground/specs/ask-tomi.feature`. The Worker contract lives in `tomi-interview-bot/specs/cv-match.feature`.

1. The browser parses PDF or DOCX and sends `jd_text` to `POST /cv-match`.
2. The Worker picks the closest base CV title (frontend, backend, or full-stack).
3. It always builds a new CV for that job: skills the job names come first (languages and frameworks, then the rest), and job bullets that match real features come first.
4. Use only persona facts. If the job names a tool that is not in the persona, leave it out.
5. Do not change employers or dates. Do not add a fourth title.
6. The visitor sees a short chat summary, then Preview. Preview opens the full matched CV in a new tab. Do not add a sidebar route.

## After an edit

1. Update `cv/cv.html`. Styles live in `cv/cv.css`.
2. Run `pnpm install` in `tomi-playground` (the CSS loads Inter from node_modules), then print: `google-chrome --headless=new --no-pdf-header-footer --print-to-pdf=public/tomi-babjak-cv.pdf "file://$PWD/cv/cv.html"`. Check that page 1 is full.
3. If the visitor-facing download changes, update `specs/ask-tomi.feature` first.
