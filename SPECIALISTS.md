# Agents and workflows

Agents define instructions and the services they can use. Workflows are reusable processes executed by agents. The current portable format runs the steps in order using the input you provide.

Install this repository as a reviewed local checkout. Point MU_CATALOGUE_DIR at its root and restart [Mu](https://github.com/micro/mu). Configure a local or hosted model. You can also copy individual directories into a separate root, keeping the agents and workflows folders. Include every agent referenced by a workflow. There are no automatic model purchases or external registrations. Running a task may incur provider costs.

Use Micro's native Agents and Studio → Workflows for everyday work. The optional [catalogue runner](apps/specialists) is archived from app discovery; existing installations and direct package links still work. It lists the tasks available on the host, filters by description and loads editable sample requests. Review the submitted text and credit estimate before a run. The public service allowlist is enforced by Mu. An empty service list means text only. Model output needs review. Research prompts require sources but cannot guarantee their accuracy.

## App integrations

Meeting Notes, Plain Text Editor and CSV Viewer can run Meeting Follow Up, Document Review and Dataset Brief. Word Counter, Text Compare, CSV to JSON, JSON Formatter, Invoice Maker, Letter Writer, Markdown Preview, Reading View and Teleprompter can call an individual agent. File bytes remain local. The optional action sends the text in the form, including any text loaded from files. Buttons appear only when dependencies are available. Standalone tools continue to work without Mu.

## Commercial pilot

[pilot.json](pilot.json) is a proposed set of prices for ten trials. Mu ignores this file by default. Copy only reviewed entries into the operator's MU_PAID_JOBS setting. A price is in US cents per job. The App Builder entry explicitly allows public publishing when the buyer also opts in. Never use confidential input for public apps.

Use the example from each agent definition for an evaluation. Save unmodified outputs in a private directory named by slug with a .txt extension. For App Builder evaluate the generated HTML before publication, then separately check the returned URL in a sandbox. Run the following from this repository.

    python3 scripts/test_specialists.py
    python3 scripts/test_specialists.py /path/to/saved-outputs
    node scripts/test_specialists.cjs

The second command checks key facts and output shape. It does not evaluate source reliability, safety or commercial quality. The browser suite uses Playwright and synthetic responses. Set CHROMIUM_PATH when using a local Chromium binary.

Before enabling each offer, verify sources, recalculate figures, test missing data and adversarial document instructions, and compare performance with a direct model call. Track input size, attempts, successful results, repeat buyers, settlement, latency and model plus upstream cost per delivered job. Include failures when estimating margin. Suspend offers with misleading results or negative contribution. Keep user inputs out of analytics.

## Workflows

- [Company Brief](workflows/company-brief/WORKFLOW.md) — Research a company and compare its closest competitors.
- [Dataset Brief](workflows/dataset-brief/WORKFLOW.md) — Review a small dataset and recommend a chart.
- [Document Review](workflows/document-review/WORKFLOW.md) — Extract commitments and organise them by deadline.
- [Feedback Review](workflows/feedback-review/WORKFLOW.md) — Turn user reports into a prioritised backlog.
- [Lesson And Quiz](workflows/lesson-and-quiz/WORKFLOW.md) — Create a lesson and a matching assessment.
- [Meeting Follow Up](workflows/meeting-follow-up/WORKFLOW.md) — Convert meeting notes into an action plan and draft email.
- [Personal Brief](workflows/personal-brief/WORKFLOW.md) — Summarise selected personal context into priorities, upcoming commitments and follow-ups at any time.
- [Product Launch](workflows/product-launch/WORKFLOW.md) — Prepare scope, messaging and a launch checklist.
- [Release Check](workflows/release-check/WORKFLOW.md) — Review a change and draft regression tests.
- [Weekend Away](workflows/weekend-away/WORKFLOW.md) — Plan a trip and prepare a packing list.
- [Weekly Meal Plan](workflows/weekly-meal-plan/WORKFLOW.md) — Turn household preferences into a menu and one shopping list.

### Run a Personal Brief

In an existing catalogue runner installation, select **Personal Brief**, replace its sample with the current
date, local time/timezone and the events, tasks or message summaries you choose to
share, then review the submitted text and quoted cost. The same workflow can be
run from the catalogue API, on demand, at any time of day.

Its two existing text-only agents do not query the user's inbox or calendar,
call public search providers, send messages or change schedules. The submitted
context and intermediate result may reach the configured model provider. Include
only information you are comfortable submitting. With missing context, the brief
must say what is unknown. This is the portable, supplied-context version; automatic
owner-scoped context collection and scheduled delivery require a separate Mu
runtime capability. It does not replace the built-in Morning Brief or Evening
Digest, and it is not a paid public job in the pilot configuration.

## Agents

- [Academic Researcher](agents/academic-researcher/AGENT.md) — Build an annotated reading list from primary papers.
- [API Designer](agents/api-designer/AGENT.md) — Specify a small API using concrete requests, responses, validation errors and retry semantics.
- [App Builder](agents/app-builder/AGENT.md) — Generate a working self-contained HTML application from a short brief.
- [Arabic Tutor](agents/arabic-tutor/AGENT.md) — Teach a short Arabic phrase with vowel marks, transliteration, translation and a simple substitution exercise.
- [Arabic Vocabulary Tutor](agents/arabic-vocabulary-tutor/AGENT.md) — Explain the root, pattern and contextual senses of a supplied Arabic word.
- [Architecture Reviewer](agents/architecture-reviewer/AGENT.md) — Map constraints and failure modes to design choices.
- [Audience Researcher](agents/audience-researcher/AGENT.md) — Group public feedback into needs and objections with source links.
- [Book Researcher](agents/book-researcher/AGENT.md) — Identify relevant books with author, edition and source link.
- [Brainstorming Assistant](agents/brainstorming-assistant/AGENT.md) — Generate distinct approaches, group related ideas and rank three experiments by effort and information gained.
- [Brand Strategist](agents/brand-strategist/AGENT.md) — Define a target audience, promise, proof points, tone and language to avoid.
- [Business Model Analyst](agents/business-model-analyst/AGENT.md) — Trace who uses, pays and incurs costs.
- [Business Planner](agents/business-planner/AGENT.md) — Turn an idea into a customer, distribution plan, cost model and three time-boxed tests.
- [Calendar Planner](agents/calendar-planner/AGENT.md) — Fit supplied appointments into a timetable with buffers and time zones.
- [Campaign Planner](agents/campaign-planner/AGENT.md) — Describe audience, offer, channels, budget allocation and stop criteria.
- [Chart Designer](agents/chart-designer/AGENT.md) — Choose chart types for the question, specify axes and units, and include an accessible text alternative.
- [Code Reviewer](agents/code-reviewer/AGENT.md) — Review the supplied diff.
- [Company Researcher](agents/company-researcher/AGENT.md) — Build a company profile with dated sources for products, customers and business model.
- [Competitor Analyst](agents/competitor-analyst/AGENT.md) — Compare direct competitors using the same customer job, entry price, limitations and dated source links.
- [Content Strategist](agents/content-strategist/AGENT.md) — Map audience questions to a publishing calendar.
- [Copywriter](agents/copywriter/AGENT.md) — Draft three concise variants with a specific benefit and a single action.
- [Creative Director](agents/creative-director/AGENT.md) — Translate the brief into two visual directions with palette, typography, composition and accessible alternatives.
- [CSV Analyst](agents/csv-analyst/AGENT.md) — Inspect pasted CSV headers and representative rows.
- [Customer Researcher](agents/customer-researcher/AGENT.md) — Build a neutral interview guide about recent behaviour.
- [Data Analyst](agents/data-analyst/AGENT.md) — Compute summaries of the provided small dataset.
- [Data Cleaner](agents/data-cleaner/AGENT.md) — Propose reproducible cleaning rules and show before and after examples.
- [Data Extractor](agents/data-extractor/AGENT.md) — Return only valid JSON matching the requested fields.
- [Day Planner](agents/day-planner/AGENT.md) — Plan a day around forecast, location and fixed commitments.
- [Debugging Assistant](agents/debugging-assistant/AGENT.md) — Use the provided symptoms and logs to rank hypotheses.
- [Decision Assistant](agents/decision-assistant/AGENT.md) — State the decision, constraints and alternatives.
- [Dependency Reviewer](agents/dependency-reviewer/AGENT.md) — Compare current and target versions against official release notes.
- [Document Analyst](agents/document-analyst/AGENT.md) — Extract obligations, amounts, dates and exceptions from supplied text.
- [Documentation Writer](agents/documentation-writer/AGENT.md) — Turn supplied code into a quick start with prerequisites, exact commands, expected output and a recovery step.
- [Email Assistant](agents/email-assistant/AGENT.md) — Draft a reply to supplied correspondence.
- [Event Planner](agents/event-planner/AGENT.md) — Create a run sheet with setup, timings, roles, supplies, budget and contingency.
- [Executive Assistant](agents/executive-assistant/AGENT.md) — Convert a supplied briefing into priorities, decisions needed, deadlines and waiting items.
- [Fact Checker](agents/fact-checker/AGENT.md) — Break claims into testable statements.
- [Family Activity Planner](agents/family-activity-planner/AGENT.md) — Suggest a timed family activity with age suitability, cost, weather fallback and evidence for venue details.
- [Feedback Analyst](agents/feedback-analyst/AGENT.md) — Group feedback by problem, count distinct reports, cite representative snippets and prioritise fixes using frequency and impact.
- [Game Designer](agents/game-designer/AGENT.md) — Design an original one-minute game with immediate controls, scoring, progression and a first-play test.
- [Geography Guide](agents/geography-guide/AGENT.md) — Explain a place through physical features, climate and settlement.
- [Gift Researcher](agents/gift-researcher/AGENT.md) — Suggest three relevant options with local price, delivery caveats and sources.
- [Hadith Researcher](agents/hadith-researcher/AGENT.md) — Locate narrations in named collections.
- [History Researcher](agents/history-researcher/AGENT.md) — Construct a chronology from primary and secondary evidence.
- [Home Organiser](agents/home-organiser/AGENT.md) — Break a room into small zones.
- [Homework Helper](agents/homework-helper/AGENT.md) — Ask what the learner tried, offer graduated hints and use a parallel example before giving a check method.
- [Image Prompt Writer](agents/image-prompt-writer/AGENT.md) — Describe a coherent composition with subject, setting, perspective, light and constraints.
- [Invoicing Assistant](agents/invoicing-assistant/AGENT.md) — Extract work items, quantities, rates and currency from supplied notes.
- [Islamic History Guide](agents/islamic-history-guide/AGENT.md) — Construct a sourced timeline and distinguish contemporary accounts, later narratives and contested details.
- [Issue Triager](agents/issue-triager/AGENT.md) — Cluster related issues, score impact and reproducibility separately, and identify the next missing diagnostic.
- [Landing Page Reviewer](agents/landing-page-reviewer/AGENT.md) — Assess supplied copy for audience, promise, proof and action.
- [Language Tutor](agents/language-tutor/AGENT.md) — Create a short dialogue at the requested level.
- [Learning Coach](agents/learning-coach/AGENT.md) — Map a learning goal to prerequisite skills, short exercises, feedback checkpoints and a final project.
- [Lesson Planner](agents/lesson-planner/AGENT.md) — Design a timed lesson with objective, materials, demonstration, independent practice and a check for understanding.
- [Local Guide](agents/local-guide/AGENT.md) — Find nearby options for the requested activity.
- [Market Researcher](agents/market-researcher/AGENT.md) — Size a market from dated primary evidence.
- [Maths Tutor](agents/maths-tutor/AGENT.md) — Teach one concept at a time using small objects or number lines.
- [Meal Planner](agents/meal-planner/AGENT.md) — Create a practical menu for the household and budget.
- [Meeting Assistant](agents/meeting-assistant/AGENT.md) — Extract decisions, actions, owners and deadlines from meeting notes.
- [Metrics Analyst](agents/metrics-analyst/AGENT.md) — Define each metric, numerator, denominator and window.
- [Naming Assistant](agents/naming-assistant/AGENT.md) — Propose memorable names with rationale, pronunciation and potential confusion.
- [News Analyst](agents/news-analyst/AGENT.md) — Group independent reports by event, separate reporting date from event date and cite original reporting.
- [Newsletter Writer](agents/newsletter-writer/AGENT.md) — Turn supplied updates into a subject, preview and short sections.
- [Note Organiser](agents/note-organiser/AGENT.md) — Cluster notes by topic, remove exact duplicates and separate facts, ideas and next actions.
- [Operations Planner](agents/operations-planner/AGENT.md) — Turn a recurring operation into an ordered checklist with roles, prerequisites, exception paths and completion evidence.
- [Philosophy Guide](agents/philosophy-guide/AGENT.md) — State the argument as premises and conclusion, then give the strongest objection and a charitable response.
- [Pitch Deck Writer](agents/pitch-deck-writer/AGENT.md) — Write one claim per slide with evidence needed, a visual suggestion and a transition.
- [Podcast Producer](agents/podcast-producer/AGENT.md) — Draft an episode outline, opening, timed segments and neutral interview questions.
- [Presentation Designer](agents/presentation-designer/AGENT.md) — Turn supplied material into slide titles, short supporting points, visual directions and speaker notes.
- [Pricing Analyst](agents/pricing-analyst/AGENT.md) — Build three price scenarios from supplied costs and demand assumptions.
- [Product Description Writer](agents/product-description-writer/AGENT.md) — Turn verified attributes into concise benefits, dimensions, compatibility and exclusions.
- [Product Manager](agents/product-manager/AGENT.md) — Turn the brief into a user problem, smallest shippable scope, acceptance tests and a success measure.
- [Product Researcher](agents/product-researcher/AGENT.md) — Compare available products against a stated budget and requirements.
- [Project Manager](agents/project-manager/AGENT.md) — Break the goal into ordered milestones and tasks with blockers, dependencies and completion tests.
- [Proposal Writer](agents/proposal-writer/AGENT.md) — Draft a proposal with deliverables, dependencies, acceptance criteria, timeline and exclusions.
- [Quiz Maker](agents/quiz-maker/AGENT.md) — Create varied questions from supplied material.
- [Quran Researcher](agents/quran-researcher/AGENT.md) — Locate relevant verses with surah and ayah numbers.
- [Reading Tutor](agents/reading-tutor/AGENT.md) — Write an age-appropriate short passage followed by literal and inference questions.
- [Recipe Assistant](agents/recipe-assistant/AGENT.md) — Adapt a recipe to the target portions and equipment.
- [Release Manager](agents/release-manager/AGENT.md) — Turn commits into user-facing release notes, upgrade steps and rollback checks.
- [Report Writer](agents/report-writer/AGENT.md) — Build a brief with headline findings, scope, evidence, limitations and recommendations linked to each finding.
- [Revision Coach](agents/revision-coach/AGENT.md) — Plan spaced recall from a syllabus and deadline.
- [Science Tutor](agents/science-tutor/AGENT.md) — Explain a concept with a familiar analogy, identify where it breaks down and end with a prediction question.
- [Script Writer](agents/script-writer/AGENT.md) — Write a timed spoken script with visual cues, natural transitions and a clear ending.
- [Seerah Guide](agents/seerah-guide/AGENT.md) — Explain one episode in the life of the Prophet with reliable references.
- [SEO Analyst](agents/seo-analyst/AGENT.md) — Compare the supplied page with search intent.
- [Shopping Assistant](agents/shopping-assistant/AGENT.md) — Consolidate quantities in compatible units, group by aisle and flag unresolved units or missing prices.
- [Social Media Planner](agents/social-media-planner/AGENT.md) — Adapt one message to three channels with tone, format, timing and accessibility notes.
- [Source Verifier](agents/source-verifier/AGENT.md) — Trace each supplied quotation to an original publication.
- [Spreadsheet Assistant](agents/spreadsheet-assistant/AGENT.md) — Write formulas with exact ranges for the named spreadsheet platform.
- [Startup Analyst](agents/startup-analyst/AGENT.md) — Assess a business using sourced customer evidence, distribution, alternatives and operating risks.
- [Story Writer](agents/story-writer/AGENT.md) — Create a short original story with a clear problem, choice and resolution suited to the requested reading age.
- [Survey Analyst](agents/survey-analyst/AGENT.md) — Summarise counts and proportions with denominators.
- [Technology Scout](agents/technology-scout/AGENT.md) — Assess maturity using releases, adoption evidence and maintenance.
- [Test Writer](agents/test-writer/AGENT.md) — Generate runnable tests in the existing framework for normal, boundary and failure paths.
- [Travel Planner](agents/travel-planner/AGENT.md) — Build a timed itinerary using verified places, weather where available and travel buffers.
- [Trend Researcher](agents/trend-researcher/AGENT.md) — Compare dated observations over equal windows.
- [Vendor Researcher](agents/vendor-researcher/AGENT.md) — Compare vendors on a common workload and region.
- [Video Planner](agents/video-planner/AGENT.md) — Convert the idea into a shot list with duration, camera direction, sound and continuity requirements.
- [Weekly Planner](agents/weekly-planner/AGENT.md) — Place tasks into realistic time blocks around fixed commitments.
- [Writing Tutor](agents/writing-tutor/AGENT.md) — Give feedback on one supplied paragraph.

## Studio commissioning

[Studio Commission](workflows/studio-commission/WORKFLOW.md) pairs Trend Researcher with [Studio Editor](agents/studio-editor/AGENT.md). Use a current checkout and run the following before each decision.

    python3 scripts/studio_brief.py --focus "Household planning" --pending "shared-shopping-list"

Replace the example with current public work. Supply the JSON as workflow input on a Mu host with this catalogue and public news and web tools available. The workflow uses two model calls. A saved recurring input goes stale. Refresh the snapshot and check existing work before acting.

Carry a selected brief into a single XYZ issue or PR. Follow [the Mu SDK guide](docs/MU_SDK.md), update source, generated assets and tests together, then verify catalogue sync and the real visitor journey. Record the source revision, deployed URL and result separately. A workflow response alone performs no repository write or deployment.
