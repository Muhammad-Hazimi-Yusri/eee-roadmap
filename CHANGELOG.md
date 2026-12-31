# Changelog

All notable changes to this project will be documented in this file.

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

> **Versioning Convention:**
> - `vX.Y.0` — Feature milestone
> - `vX.Y.Z` — Bug fixes and patches within that milestone
> - Detailed patch history lives in git commits, not this changelog

---

## [0.41.9] - 2026-12-31

### Fixed

- **Glossary tooltips with the wrong meaning.** The glossary ignored capitals and context, so about 50 notes explained a word wrongly: "ask" as amplitude-shift keying, pF as power factor, FSM as a finite-state machine in the grid-code note, reactive power Q as quality factor. Short forms now match by their exact capitals, and one short form can mean different things in different notes. The build stops if two meanings overlap.
- **No tooltips in the notes.** Signed out, every note is redrawn a moment after it opens and lost its tooltips; signed in, the first one on each page did, and any note after saving or cancelling an edit. They are attached again after every redraw.
- Explanations in a tooltip are shortened between words, never in the middle of a formula.
- **Marks that opened nothing.** Words were underlined and could be tabbed to in the field guide, on the print pages and in the home page demo, where no tooltip exists. They are plain text now.
- "Appears in" on the glossary page follows the same rules, and five "See also" links lead to the right term.

### Added

- Glossary entries: reactive power, frequency sensitive mode, PV bus, performance index, DC power flow, DC gain.

## [0.41.8] - 2026-12-31

### Fixed

- **Formulas that showed as code.** The glossary marked words inside formulas too: `\pi` became "PI controller", and LED, PV or rms in a subscript became links. That broke 50 formulas in the notes, and again on the print pages. Formulas are now left alone, and words in the text around them are still marked.

## [0.41.7] - 2026-12-31

### Fixed

- **G98 protection settings** now come from EREC G98 Issue 2 itself. G98 gives no delay for loss of mains; the 0.5 s shown before is from G99. Two other notes repeated it.
- **Changing G98 settings:** after commissioning this needs the DNO's written agreement. The note said the installer can't change them at all.
- **Telling the DNO:** G98 asks for the installer's accreditation or qualification, not for MCS. Connect Direct also needs a photo of the cut-out.
- **UK mains voltage:** the regional table said ±10% for the UK. The law says +10%/−6%, and the note now links to it and to the 2026 proposal to change it.
- **PWM frequency:** IGBT motor drives switch at about 2-16 kHz, not 10-100 kHz. Pins 4 and 13 of the Arduino Mega run at 980 Hz.
- **Microvia:** now defined by shape, as IPC does, instead of by the older 0.15 mm rule. The via lesson says the same.

## [0.41.6] - 2026-12-31

### Fixed

- **Two pages were too wide on narrow phones.** At 320 px, the home page was 29 px too wide and the roadmaps page 4 px, so they moved sideways. Both fit now, and a test checks five pages at that width.

## [0.41.5] - 2026-12-29

### Fixed

- **Tightenings from a second reading of the corrected statements.**
  - The row for the deepest dip is for wind, solar and batteries (PPMs). The row for synchronous machines now gives the GB values below 110 kV too: 0.30 pu for Type B, 0.10 pu for C and D.
  - Northern Ireland: the frequency times of CC8.8.6 are for transmission connections. The high-frequency duty covers wind, solar and batteries of 5 MW or more connected since April 2005.
  - Northern Ireland, distribution: the rules for frequency, voltage and ride-through that start at 5 MW cover plant connected since April 2005.
  - Northern Ireland, 275 and 400 kV: the ride-on table ends at 1.09 and 1.05 pu, but CC5.4.1 asks every user to run within ±10%. The guide now says so, and advises 1.10 pu at 275 kV and a question to SONI at 400 kV.

## [0.41.4] - 2026-12-29

### Fixed

- **A fresh engineering check of the whole field guide, with the sources open.** Every worked example, every formula and all 13 ride-through curves were right. These statements were wrong or left out something that matters:
  - **Synchronous condensers, Ireland:** EirGrid's PC.A8.3 obliges every user to supply an EMT model. The page said only where specified.
  - **Northern Ireland, models:** due with the connection application. Six months before energisation is only the latest date.
  - **GB storage below 49.5 Hz:** the rule covers storage connected from 20 May 2020 and bought from 20 May 2019, not every battery.
  - **High frequency:** the NI duty to cut 2–5% per 0.1 Hz covers conventional units as well as wind, solar and batteries. In Ireland, synchronous units of any age must have responded by 50.2 Hz. G99 plant contracted for FSM starts at 50.5 Hz.
  - **Fast fault current:** the 1.0 pu at half voltage is for balanced faults. Unbalanced faults have their own rule.
  - **GB ride-through study:** repeated for outages and, from 100 MW, with half the units on.
  - Smaller gaps: the 2022 exemption for batteries doesn't cover an inverter shared with generation, the maximum fault level needs saturated reactances, and NI models must serve harmonic studies.
  - **Ireland, planning tests:** the page left out N-G-1, a trip while one generator is already off. It is a standard test, with no load shedding allowed.
  - **GB transmission batteries, high frequency:** the output cut carries on past zero into charging.
  - **Protection:** in Ireland active power has priority over reactive current in a fault. In NI, generator earthing is agreed with SONI.
  - **Plant picker:** a wind farm at sea that lands on a DNO network was called Large from 10 MW. That limit only covers direct connections to an offshore transmission system.

## [0.41.3] - 2026-12-29

### Fixed

- **The documents on the credits page are links again.** 32 names had lost their address, so they couldn't be clicked. A test now checks that each has one.

## [0.41.2] - 2026-12-29

### Fixed

- **Screen readers can name the small arrow next to "Sign in".** It was announced only as "button". A new test checks the sign-in button in every state, which the browser tests never saw before.

## [0.41.1] - 2026-12-29

### Fixed

- **Four links to EirGrid led to "Access denied".** EirGrid has closed those pages to the public. The planning, operating security and power quality standards now open the PDF itself, and the ten-year statement leads to the Utility Regulator's page with the 2024 edition.

## [0.41.0] - 2026-12-29

### Added

- **The field guide for GB, Ireland and Northern Ireland grid connection goes live.** Everything listed under 0.29.0 to 0.40.13 was built apart from the live site and is published with this version.

### Changed

- It is joined with the live site's fixes 0.28.1 to 0.28.4: kept notes and drafts, separate progress for each person, the safety notes and the picture credits. Where both had changed a note, the guide's more exact wording stays, with the same warnings.

## [0.40.13] - 2026-12-29

### Fixed

- **Ctrl+K in the Grid Code viewer opens one search, not two.** The site's own search opened on top of the viewer's and took the cursor, so Escape closed only one of them. On that page the shortcut now belongs to the viewer, and Escape always closes its search.

## [0.40.12] - 2026-12-29

### Fixed

- **The Grid Code viewer fits a phone screen.** The row of buttons above the PDF didn't wrap, which made the page about twice as wide as the phone, and taps under the PDF were hard to aim. The buttons wrap now, and the list under the PDF (related clauses, outline, forms, notes) has room of its own instead of one cut-off line. A new browser test checks both views at two phone widths.

## [0.40.11] - 2026-12-29

### Fixed

- **Tools start on a phone without scrolling first.** The new "field guide" menu entry adds a row to the header on phones, which pushed the Grid Code viewer just below the first screen, where it waited at "Loading standards catalogue…". Browser tools now start 400 px before they come into view.
- **The plant picker fits the smallest phones (320 px) too.** Its longest list was 19 px too wide.

## [0.40.10] - 2026-12-29

### Fixed

- **The field guide's front page and plant list fit a phone screen again.** Long clause names in the plant picker's answer pushed the page up to 146 px wider than the screen. They wrap now, and on phones each label stands above its answer. A new browser test tries every plant and place.

## [0.40.9] - 2026-12-29

### Fixed

- **The safety warnings of 0.28.4 are in this version too**, so that a later merge can't bring back the old text: 30 bench notes (measuring, soldering, capacitors, converters, circuit boards) and 39 notes on power systems, solar and batteries. Several earlier safety notes got a last repair as well.
  - Where this version already had the more exact wording, it stays, and only the warning is added. Examples are the order of the fault currents, the voltage factors and the phase shift of transformers.

## [0.40.8] - 2026-12-29

### Fixed

- **Every correction of 0.40.7 checked a second time, without knowing which text was new.** Of the 125 outside the safety notes, the corrected text was preferred in 119 and six were ties. The checkers' improvements are in: 59 more precise sentences, such as what happens when transformers with different clock numbers are paralleled, and how far below $Z_1$ the zero-sequence impedance changes the order of fault currents.
- **13 safety notes rewritten** the way they are in 0.28.4: solar shutdown, arc flash, RCDs, earthing, cable damage, mains spacing and oscilloscope probes. The cautious choice is the default and each note names its country.
- **87 pictures had an address that can't load.** They are corrected, and nine that showed something else or had labels in another language are replaced or described better.

## [0.40.7] - 2026-12-29

### Fixed

- **Power tracks: 168 corrections after three independent fact checks.** Three checkers each read all 248 notes in the Power Systems Fundamentals, Advanced Power System Analysis and Distributed Generation tracks, and in the Power Systems part of Advanced. They compared them with the grid codes, public sources for the standards, and their own calculations. The ones that matter most:
  - **Safety:** arc-flash categories 1 and 2 left out face and head protection. The PV shutdown steps said to wait for the capacitors before opening the DC isolator, while the panels still keep them charged. RCDs for sockets and home lighting are required on TN supplies, not just recommended.
  - **Faults:** the order of fault currents for solidly earthed systems could not occur. The cable damage formula left out the conductor size. The arcing current formula was not the one in IEEE 1584-2018.
  - **Protection:** fault current falls with distance from the source; the note said the opposite. Zone-selective interlocking was described the wrong way round.
  - **G99:** under-frequency protection waits 20 s at 47.5 Hz, it doesn't trip within 20 s. The point of common coupling is not the site's own connection point. The main Engineering Recommendations are mandatory. G100 is separate from active network management.
  - **Studies:** PSS/E scripts must check `psspy.solved()`, because `ierr == 0` also comes back for a case that did not converge. The Gauss-Seidel formula was the Jacobi one. The load flow example did not balance.
- 19 links to nrel.gov, which closed in May 2026. Five now lead to the same report at OSTI. Fourteen are gone, because the report was about something else.

## [0.40.6] - 2026-12-25

### Fixed

- **Progress could be lost when signed in.** The site compared this device's copy with the cloud copy and let one replace the other. Now every tick and untick carries its own time, and copies are merged item by item.
  - Closing the tab within a second of a tick, or a failed upload, lost that tick on the next page load.
  - Signing in while the download failed replaced the cloud copy with whatever was on that device.
  - A second device with an older copy wiped newer ticks, and brought back items that had been unticked.
  - A save that could not be read was replaced by an empty one. It is now set aside first.
  - Importing with "replace" now holds after a sync.
- **Custom tracks and notes could be wiped.** If they failed to load, the next save replaced them all. That save is now refused.
- Older saves keep working, and fields this version does not know are kept.

## [0.40.5] - 2026-12-25

### Fixed

- Interactive lessons, read by a second reviewer for the first time: 18 errors corrected in 11 of the 25 lessons.
  - Protection: two relays with the same curve are graded at the highest fault current, where the margin is smallest. The lesson said the lowest.
  - Faults: at a zero-sequence ratio of 3, a line-to-ground fault is 0.6 of the three-phase current, not the highest.
  - Swing: the rotor angle at heavy load is 21°, not 70°; the 1.5 s inertia case stays stable; the unstable case clears at 0.45 s.
  - Load flow: Grid Code voltage limits by voltage level, a symmetric Y-bus with transformer taps, and what losing line 7-9 really does.
  - Harmonics, MOS band diagrams, MOSFET output slope, truth table naming and trace width.

### Added

- Sequence impedances, relay time multiplier and pickup, and the Y-bus are explained where a lesson first needs them. The guide's front page spells out PPM and Non-RfG.

## [0.40.4] - 2026-12-25

### Fixed

- Clause cards, the short summaries behind each reference: 477 read by a second reviewer against their page, 14 corrected.
  - RfG Article 13: automatic disconnection in place of LFSM-O is for Type A only. The card had allowed it for Type B.
  - Limited notifications (ECP.9, CP.9, G99 19.6): a fault not solved in 28 days plus up to 56 days of investigation also brings one.
  - ECC.6.1.2: HVDC systems must stay on for longer than generators.
  - SONI: the 0.8 lagging and 0.95 leading power factor is for Non-RfG units; CC8.8 is left out for units on distribution; G98/NI and G99/NI are for independent generating plant.
  - EirGrid and SONI: a unit may also desynchronise without an instruction to avoid imminent danger.

## [0.40.3] - 2026-12-25

### Fixed

- Certificates under G99: a Small station with a NESO agreement (BEGA) gets the DNO's notices first, then NESO's balancing compliance notifications. The row had said NESO's ION and FON.
- Northern Ireland, new wind and solar on distribution: the code does not settle which frequency rules bind, and the overview table now says so, as the frequency page already did.

## [0.40.2] - 2026-12-25

### Fixed

- Loss of mains, GB: no RoCoF relay at a site of 50 MW or more. The Grid Code sheets had said NESO must agree one.
- Loss of mains, Northern Ireland: new wind and solar farms of 5 MW or more must be able to run as an island if SONI asks. The row gave only the rule for batteries, which must shut down.
- Batteries that cannot reverse, Ireland and Northern Ireland: the automatic low-frequency disconnection must be there. Only putting it in use waits for the operator's direction.
- GB batteries that cannot reach export within 20 s of 49.2 Hz must cut import to zero at once.
- Northern Ireland: the FSM starting delay is 0 s for RfG plant, and longer needs evidence to SONI. The wide-range governor is for PPMs of 5 MW or more.
- Embedded Large stations under G99 follow the Grid Code for the energising notice too.

### Changed

- The lines reworded for the test reader have been read by another reviewer, who also redid the GB battery example.

## [0.40.1] - 2026-12-25

### Changed

- Worked examples: a formula that divides twice is drawn as one fraction instead of three stacked ones. The build checks that both forms give the same value.
- Worked examples: more room between the rows of a formula that wraps on a phone.
- Search: a whole-sheet result no longer repeats the country in its title.

## [0.40.0] - 2026-12-25

### Added

- Worked example: a GB battery is charging when frequency falls to 49.3 Hz. At the shallowest droop the code allows, import reaches zero at exactly the frequency where the code trips it.
- Search: a question that names only a plant and a place, such as "60 MW wind farm Northern Ireland", gives the whole sheet first. Scottish city names count as Scotland.

### Changed

- Fixes from a test reader preparing five client calls from the site alone (11 of 17 answers complete, none missing):
  - Final certificate dates say why they differ: 28 days for synchronous plant, 6 months for inverter plant.
  - The second GB ride-through test opens by saying who it is for. A Small station under G99 has no such test.
  - Battery response to low frequency is given as a share of full power per 0.1 Hz, not only as droop.
  - MVAr below 20% output is on the GB sheets, with its base.
  - The NI wind and solar sheet warns about the dispatch code's steeper high-frequency cut on the line itself.
- Cells that said only "Same" now stand on their own.

## [0.39.3] - 2026-12-25

### Fixed

- Northern Ireland: SONI's PPM Settings Schedule counts as part of the Grid Code and may set a droop or deadband that the code leaves open. The site had said there was no default. The schedule is not held here, so the lines now point to it.
- Northern Ireland distribution: protection on plant of 5 MW or more follows G59/1/NI or its successor. One cell said the code names no document.
- Northern Ireland off-frequency times: the 60-minute rule on distribution is for power park modules of 5 MW or more.
- G99: Types B and C owe the DNO an agreed Site Responsibility Schedule and energising date, although they need no energising notice.
- GB: NESO must agree any RoCoF relay, whatever the size. Heat-led CHP is safe to call exempt only for Types B and C.
- Older GB plant: back-up protection may take 800 ms in England and Wales if completed before 20 January 2016.

### Changed

- The reworded lines from 0.39.0 and 0.39.1 have been read by another reviewer.

## [0.39.2] - 2026-12-25

### Changed

- Search: a question that names a plant now favours that plant's sheet and leaves out sheets for other plants. "Gas engine" no longer brings up synchronous condensers, and "Scotland" finds the Scottish rules.

### Fixed

- Plant sheets: the links under the title ran together in one line. They are separate buttons again.

## [0.39.1] - 2026-12-25

### Fixed

- Northern Ireland batteries: the code does give a response time. Reserve is full by 5 s and held to 90 s. The sheet said there was none, and the frequency page left it out.
- Northern Ireland sheets: lines on clearance time, power quality and protection settings now say which part is for transmission, and what to ask on distribution.
- Northern Ireland sheets: what changes below 5 MW and below 10 MW, and that a battery needs its ION before it charges, not only before it exports.
- GB trip settings in Scotland: batteries count as power park modules, so the trips are a requirement. The battery sheet had them as a question for NESO.
- GB fast fault current: the 65% at 60 ms is of the rise from the current before the fault, and the clock starts when voltage passes 0.9 pu.
- GB high frequency: what cannot be cut within 10 s is due within 3 minutes.
- GB studies: the network's lowest fault level is taken at the Supergrid connection point, which is not the entry point of an embedded plant.
- Gas engines: a Type D engine in a Medium station needs a power system stabiliser. Types B and C in a Medium station need an energising notice.
- G99 sheets: the 50 MVA fault level to assume until the DNO answers, 2 s for full lead to full lag, and the 50.9 Hz limit on the "half within 10 s" rule.
- G99 batteries: Types B to D need the DNO's authorisation to reconnect automatically. For a battery added later beside solar, G99's own table and figure disagree, and the sheet says so.
- Northern Ireland wind and solar on distribution: the clause that points to G99/NI covers only smaller plant that is not centrally dispatched, so it does not decide which frequency rules a farm of 5 MW or more follows.
- Ireland: after a trip caused by a grid disturbance, RfG plant may not reconnect at all without EirGrid's permission. One cell said only automatic reconnection was barred.
- Planning data: Ireland and G99 want a first set with the application itself.
- G99 stations with a NESO agreement (BEGA) get NESO's notices too, whatever their size.

### Changed

- All eleven plant sheets have had their second review. Lines reworded since then show "not yet checked".

## [0.39.0] - 2026-12-25

### Added

- One-page sheets for eleven common plants: batteries, new wind and solar farms, gas engines and synchronous condensers in GB, Ireland and Northern Ireland. Each says what the plant counts as, its numbers and where they are measured, what is due and when, and what to ask. Every line cites its clause, and shows "not yet checked" until a second reviewer has read it.
- The clauses on a sheet can be hidden, and start hidden on a phone. Sheets print without the menus.
- Condensers: stay-on times, the voltage range for full MVAr (the Irish code contradicts itself, and the site says so), and what is not printed for inertia and fault current.
- Northern Ireland: MVAr limits in the 10 s after a dip, two different slopes above 50.2 Hz, and which frequency rules reach a wind or solar farm on distribution.
- When planning data is due, in all four rulebooks.

- GB rows on the speed of LFSM-O and on ride-through at very low output, where the Grid Code and G99 differ for batteries.

### Fixed

- Irish overvoltage: plant must stay on up to 123, 245 and 420 kV without a time limit. The row called that the normal range, which ends lower.
- GB limits before the voltage control tests pass are on how much of the park is connected, not on its MW output.
- Ireland's 90 minutes off-frequency is two bands of 90 minutes, and Irish and NI batteries may come back automatically through a protection scheme or low-frequency relay.
- G99 has no curve for dips over 140 ms, but Medium and Large stations must meet the Grid Code's.
- Irish sheets: MVAr, voltage range and voltage control figures are for onshore farms.

### Changed

- The front page points to the sheets for a call in ten minutes.
- The commit script checks code style before it changes the version.

## [0.38.0] - 2026-12-25

### Added

- "Place your plant": country, technology, MW and kV give the Type, the station size and the rulebook, each with its clause. A 30 MW wind farm on a DNO network in the north of Scotland now lands on the Grid Code, not G99.
- The rulebook map says that Type goes by module and station size by the whole site, what RfG status changes for a new wind or solar farm, and what Registered Capacity, MEC, BEGA, BELLA and LEEMPS mean.
- A row on staying on through overvoltage.
- 19 clause entries from this change and 7 for the plant sheets to come.

### Changed

- 29 statements that could be read two ways, or that disagreed with another page, now say one thing. Among them: the 60 minute stay-on time and when it restarts, breaker-fail totals in GB, 1 s of power recovery only after faults over 140 ms, and Ireland's 30% of harmonic headroom, which is for one user.
- The droop chart no longer says that NI batteries follow TSO-set modes.

### Fixed

- Worked example on the voltage at the inverter: before the reactive current rises, the inverter sees 0.24 pu, not 0.15.

## [0.37.2] - 2026-12-25

### Fixed

- Search no longer drops good answers because of one weak word. "Battery 49.2 Hz Northern Ireland how long" used to return a single result about voltage dips; it now returns the stay-on times.
- Search knows more trade words (NVD, SSO, FSM, auto-reclose, breaker fail, gas engine, power factor, MEC) and word endings.
- A search that names a country no longer shows table cells for another one.
- When a word is not on the site, the message names the word and says that the results are for the rest of the search.

### Added

- A test that scores the search on 71 real questions: an answer must be in the top three for at least 85% of the reader's searches and 90% of an unseen set.

## [0.37.1] - 2026-12-25

### Fixed

- Losing a tower line in GB: the network rule covers lines above 200 kV, and any voltage on NGET's or SHET's lines. Three entries left that out.
- New firmware before the final certificate: telling NESO and the DNO is a duty, not a tip.
- G99 after a significant change: the whole module must meet the latest G99, not only the part changed.
- Encrypted models: the refusal is NESO's. A DNO may accept a black box under G99.
- Transmission-connected plant in GB is under the ECC at any size.
- Batteries in Ireland and Northern Ireland that cannot switch to generating: a 49.5 Hz, 1 minute rule for disconnecting their demand.
- Voltage dips in GB: when the 10% and 12% limits tighten.

### Changed

- 94 statements have had their second review.

## [0.37.0] - 2026-12-25

### Added

- Fault ride-through: three worked examples. How low the voltage may still be one second in (GB, an Irish wind farm, an Irish battery), how the GB and Irish rules split inverter current, and what the inverter sees when the code's voltage is set at the connection point.
- Synchronous condensers: how many MW one gives while frequency falls.

### Fixed

- G99 site tests: Type C and D synchronous plant also has the falling-frequency output test, and witnessed Type A tests need 15 days' notice, not 28.
- G99's exemption covers synchronous flywheels, not every flywheel.
- A test that starts the standards build no longer times out on a busy computer.

## [0.36.1] - 2026-12-24

### Added

- 40 table cells that were blank, most of them for G99. Where a document gives no figure, the cell says so and names the nearest clause.
- Irish Non-RfG synchronous plant: 5% retained voltage for 150 ms and 50% for 450 ms, as two separate dips.
- 15 clause entries.

### Changed

- The site build stops on a table cell that exists but has no text.

## [0.36.0] - 2026-12-24

**Six questions the guide could not answer**

### Added

- Firmware or controller changes, before and after the final certificate: who to tell and what to resubmit in GB, G99, Ireland and NI. No code read is written for a change before the final certificate, and the guide says so.
- Encrypted models: the EirGrid and SONI codes are silent, and what they ask for instead.
- Voltage unbalance: a 1% target for the Irish transmission system, and which of 1% and 2% applies at 132 kV in GB.
- Daily switching in Ireland: the 3% step does not change with how often, up to ten an hour.
- Whether 132 kV is transmission: yes in Scotland and offshore, normally not in England and Wales.
- 28 clause entries.

### Changed

- Losing a tower line in GB: the network must hold, but a plant fed by that line may be cut off, up to 1,800 MW. Two rows used to read as a contradiction.

## [0.35.3] - 2026-12-24

### Fixed

- GB trip settings now include Scotland, where power park modules must trip outside 47 to 52 Hz and outside 80 to 120% voltage (115% at 275 kV) after the stated times.
- Nine statements narrowed to the plant their clause covers, among them who agrees protection settings with EirGrid and which NI plant the trip rules reach.

## [0.35.2] - 2026-12-24

### Added

- Statements that no second reviewer has passed in their present wording say "not yet checked" where they stand, not only in the count at the top of the page.

## [0.35.1] - 2026-12-24

**Corrections from two fact-checkers and a second test reader**

### Fixed

- NI batteries do have a voltage table: 0.9 to 1.1 pu, then 1.15 pu for 10 s and 1.2 pu for 2 s. The guide said there was none.
- The NI duty to cut output at 50.2 Hz now reads the same in the table, the chart note and the front page.
- Ireland and NI reactive chart below 12% output: a narrower box with no printed value, not a taper to zero.
- Seventeen statements that were true for one kind of plant but read as if they covered another.

### Changed

- Search knows more trade words (overvoltage, firmware, PSS/E, double circuit), finds G99 rows from "England" or "DNO", and says when the guide has no answer for a country.

## [0.35.0] - 2026-12-24

**What to hand over at each gate, which frequency mode you are in, and charts you can read on a phone**

### Added

- What must be in place before energising (EON), before synchronising (ION) and before the final certificate (FON), for GB, G99, Ireland and NI. Where a code names a checklist without printing it, the guide says so.
- The evidence NESO wants for grid forming, by name, and why 5 degrees and 60 degrees are different promises.
- Irish frequency modes explained; who needs FSM; what droop is a percentage of; what a charging battery does at 48.8 Hz, with a worked example.
- How long to stay connected in each frequency band, as five table rows for GB, G99, Ireland and NI.
- Reactive capability chart for GB Type C and D plant, with sliders for plant size and output that give the answer in MVAr.
- 41 clause entries and three operator web pages.

### Changed

- Interactive charts are drawn at the width of the screen, so their labels stay readable on a phone.

### Fixed

- NI: every power park module of 5 MW or more, batteries and older wind farms included, must cut output from 50.2 Hz. The guide implied that only RfG plant had to.
- The Irish droop example called 50.2 Hz the deadband edge without saying it was assumed. The code gives no default.
- G99 forms: the A2 forms are for Type A only.

## [0.34.0] - 2026-12-24

**Tested on 24 client questions: the gaps it found, and a search that understands values**

A reader who had only the site answered 24 typical client questions: 12 fully, 9 partly, 3 not at all. This release works on the 12 that fell short.

### Added

- Voltage range a plant must stay connected for, by country and voltage level. The network's own planning limits are now labelled as such, because a search used to offer them as the answer.
- Which plant stays under the old rules: dates for GB, G99, Ireland and NI, and what repowering changes in each.
- MVAr figures for GB and G99 Type C and D plant at full and low output, and what the GB figure does not say about a battery that is importing.
- G99 batteries commissioned before 1 September 2022 are exempt from ride through and most frequency duties.
- How many MW makes a power station "Large" in each part of GB; how much fast fault current each code asks for, and on which base.
- Pitfalls: a network limit is not your plant's duty; being under the harmonic planning level is not a pass.

### Changed

- Search finds the range a value falls in ("47.3 Hz"), weighs rare words above common ones, knows more of the words people use, shows whole statements, and names any word the guide never mentions.
- The firm export example gives both answers up front: MVAr falling with MW, and MVAr held.

### Fixed

- Protection: twelve reviewer findings, including voltage and frequency trips for Ireland and NI.
- G99 cells that showed a dash although another page had the answer (fault current timing, measurement point).

## [0.33.0] - 2026-12-24

**Protection, every topic checked by a second reviewer, and the last of the older notes corrected**

### Added

- Field guide topic **Protection, fault clearance and loss of mains**: clearance times, back-up, G99 settings and loss of mains across GB, Ireland and NI, with three worked examples. Its independent check is not recorded yet.
- `content/field-guide/_checks.yaml`: the page behind each checked statement. The checks page now separates statements compared with a page (✓) from those a reviewer agreed from theory or arithmetic (≈).
- A worked example loses its tick when any number or step in it changes, not only its question.
- Irish and NI rule that storage unable to switch to generating must disconnect itself after a minute below 49.5 Hz.

### Fixed

- Ride-through explorer: the exact design fault on stepped curves (for example 0 pu for 140 ms on GB synchronous plant at 110 kV and above) was reported as "below this curve". It must be ridden through.
- Planning standards: the capacitor example used EirGrid's own planning limit for a user's bank. A user's 3% applies at the minimum fault level, which cuts the largest single step from about 44 to 26 MVAr.
- Planning standards: Irish voltage step and after-trip limits are tested before tap changers act; an NI connection is studied at registered capacity, not at 70 to 90% wind.
- Models: a GB PPM of 100 MW or more is held to 70% output until its LFSM-O tests pass; plan on an EMT model in Ireland.
- Inertia example: eight condensers, not seven, bring RoCoF to 0.5 Hz/s.
- Undervoltage protection: PPMs in Scotland must trip below 80% for more than 2.5 s.
- Clause register: G99 Annex A.2 forms are for Type A. Types C and D use Form C2-1, Type B Form B2-1.
- Older notes, the remaining files re-read: PCB via inductance was 40 times too small, the parity example was wrong, a high-voltage spacing formula was unsafe and is removed, AVR flash and EEPROM are separate address spaces, the n-type Hall coefficient is negative, NMOS drain and source current directions were swapped, and about 25 smaller points.

## [0.32.0] - 2026-12-24

**Two more topics, a credits page, and fixes to older pages**

### Added

- Field guide topic **Planning standards and load flow**: SQSS, EirGrid and SONI planning and operating limits side by side, a voltage-limit ladder and three worked examples. Its independent check is not recorded yet.
- Field guide topic **Power quality**: harmonics (G5/5, EirGrid), rapid voltage change and flicker (P28/2), unbalance, with the P28/2 envelopes drawn and three worked examples. Its independent check is not recorded yet.
- **Credits** page, linked from the footer: publishers of every document the guide cites, software with licences, and the author and licence of each Wikimedia picture.
- `npm run validate` now fails if a Wikimedia picture has no recorded credit, which also catches broken picture links. `npm run fetch:image-credits` looks up new ones.

### Fixed

- 18 pictures on the learning pages pointed at files that do not exist. 12 are replaced; 6 had no good match and are removed.
- Second independent pass over GB and G99 statements: no number was wrong, 16 statements were made more precise. The long-dip percentages are now labelled as retained voltage, not depth; read as depth they would describe a much weaker test.
- Clause register: DCC Article 14 is short-circuit requirements, not fault ride-through; HVDC Article 11 is frequency ranges; G5/5 Stage 3 is clause 10, not 9. Every entry now has a page number.
- Older notes on G5, P28 and P29 updated to the current issues. P28/2 allows a 3% settled step in every category, not 6%.
- All 193 power systems notes re-read, about 45 corrections. The ones that taught something wrong: a stabiliser raises excitation when the rotor speeds up (the note said the opposite); cables generate reactive power, they do not consume it; UK 11 kV and 33 kV networks are impedance earthed; Zone 2 must reach at least 120% of the line; LV X/R is 0.2 to 0.5; losses at 11 kV are about 1,300 times those at 400 kV, not 36 times; autotransformer line current is the direct-on-line current times tap squared; G99 underfrequency trips after 20 s at 47.5 Hz.
- Distributed generation notes: about 50 corrections against EREC G99 Issue 2. The GB Type bands were wrong (Type D starts at 50 MW, not 10 MW), so were the G98 and G99 trip settings, and Volt-Watt control was called mandatory when it is not.
- Fault level and grid strength checked by a separate reviewer: one worked example understated a condenser's first-instant fault infeed (500 MVA instead of about 740) and is corrected.
- Electromagnetics: a 1 m dish at 10 GHz gives about 38 dBi, not 30.
- Power electronics and control notes: Dyn11 leads by 30°, it does not lag; tracking a ramp without error needs two integrators; lead and lag compensators were described the wrong way round; a voltage sag depends on the impedance to the fault, not to the load.
- 19 of 36 picture captions stated the wrong licence. All now name the author and the licence recorded on Wikimedia Commons.

---

## [0.31.0] - 2026-12-24

**Field guide: three new topics and a search that answers questions**

### Added

- **Search every statement** from the field guide hub, with the trade's own synonyms (BESS, storage and ESPS; FRT and ride through) and Ireland kept apart from Northern Ireland. A search can be linked: `/field-guide/?q=battery+ride+through+NI`.
- **Fault level & short-circuit studies**, **Grid strength, converter stability & grid forming**, and **Dynamic models and compliance studies**: each with a diagram, a side-by-side table, worked examples and references. Their independent checks are not recorded yet, and the pages say so.
- 6 documents and 102 clause entries, including the SQSS, the ETYS fault level narrative and both Irish and NI operating security standards.
- `scripts/merge-field-guide-draft.mjs`, which adds a drafted topic without overwriting existing references.

---

## [0.30.0] - 2026-12-24

**Field guide checked against the current codes, line by line**

Three separate reviewers compared every statement, clause entry and curve with the source documents: 367 checks, 16 plainly wrong and 136 needing a condition or a better citation. Most errors had one cause: a rule for one class of plant written as if it applied to all.

### Fixed

- **Batteries in Ireland and NI are Non-RfG units** whatever their date, so they take the 0.15 pu / 625 ms ride-through curve and the Non-RfG frequency bands. The guide had implied the RfG ones.
- **Frequency ranges**: the Irish figures given for all PPMs were the Non-RfG ones; GB's timed bands (ECC.6.1.2) were missing.
- **Fault ride through**: NI distribution-connected PPMs have their own curve (CC.S2.2.3.4); GB Type C/D plant has a second test for dips longer than 140 ms (ECC.6.3.15.9); GB's active power recovery times were missing.
- **Slope**: EirGrid counts the full lag-to-lead swing and GB counts zero to full Q, so the same percentage is twice as stiff in Ireland. The slope chart now has both.
- **Clause library**: wrong titles and summaries for BC2, BC2.11, CP.11, ECC.6.1.6 and G99 harmonics (now 9.4.3), and scope added to many more.
- **EU code PDFs download again**, from legislation.gov.uk. EUR-Lex answers scripts with a bot challenge.

### Added

- **Worked examples**, computed at build time by `scripts/field-guide-examples.mjs`. The build fails if a result disagrees with the value the author worked out separately.
- **Checks page** at `/field-guide/checks/`: every statement, whether it has been independently checked, and a link to the PDF page that supports it. A check is tied to a hash of the wording, so editing a statement clears its tick (`scripts/field-guide-claims.mjs`).
- New curves: Ireland synchronous generators, NI distribution-connected PPMs, GB long dips.

### Changed

- Documents moved to their current issues: GB Grid Code Issue 6 Revision 47 (full-text PDF, so GB clauses now have page links), EirGrid Grid Code Version 18, SONI Grid Code 1 November 2026, Distribution Code Issue 62.
- The hub's topic map is now three plain bands: the network, the plant, the proof.

---

## [0.29.0] - 2026-10-24

**Consultant field guide — GB, Ireland & NI grid connection requirements, every claim tied to a clause**

### Added

- **Field guide** at `/field-guide/` (header link "field guide"): a hub plus five topics — the rulebook map, inertia & synchronous condensers, fault ride-through, reactive capability & voltage control, and frequency response. Each topic has the big picture, visuals, key ideas, a side-by-side requirement matrix (GB transmission · G99 · Ireland · NI · RfG), pitfalls, study practice, textbook reading and links to the roadmap topics that teach the underlying concepts.
- **Interactive charts** (`src/components/field-guide/`): FRT curve explorer with a "test a dip" overlay, LFSM/FSM droop explorer (including EirGrid's measure-from-50 Hz rule), RoCoF/inertia calculator with a synchronous-condenser adder, slope voltage control, and P–Q / U–Q capability envelopes. Static diagrams for the who's-who, document stack, Type banding, EON/ION/FON lifecycle, frequency timeline, FFCI and synchronous condenser anatomy.
- **`src/lib/field-guide/curves.ts`** — FRT curves generated from the codes' own parameter tables (RfG Figure 3 shape checked against the regulation), droop/LFSM/FSM, RoCoF and slope maths, with 20 unit tests.
- **`scripts/build-field-guide.mjs`** (runs in `build:data`) — resolves every clause, document, textbook section and concept reference in `content/field-guide/*.yaml` and fails the build on any unresolved one; 12 tests.
- **`content/field-guide/_sources.yaml`** — bibliography (Machowski 3rd ed., Kundur 1994, Glover 6th ed., Grainger & Stevenson, CIGRE TB 885 and Green Books, IEEE stability definitions 2021) with a per-section verification status: checked, inferred or memory.
- **Ireland & Northern Ireland in the standards catalogue**: EirGrid Grid Code v17, SONI Grid Code (20 July 2026), EirGrid/SONI synchronous condenser implementation note, EirGrid SCU EMT model specification and the Ireland RfG banding position; new `EirGrid`/`SONI` publishers, `IE`/`NI` jurisdictions and a `SynCon` project type in the Grid Code Viewer facets.
- **~60 new clause anchors** (GB ECC subsections and definitions, EirGrid PPM1/SCU1/PC.A8/CC.15.10, SONI CC Schedules 2 and 4, RfG Articles 5–21, G99 sections 10–13 and Annexes C.7/D.4) with PDF page pins where a stable PDF exists, and cross-references linking equivalent clauses across jurisdictions.

### Fixed

- **Mislabelled clauses in `content/standards/_clauses.yaml`**, checked against the source documents:
  - G99 `13.3` is Type C/D fault ride through (was "Loss of Mains Protection"; LoM is `10.4`), `13.6` is Type C/D fast fault current injection (was "Fault Ride Through"), `12.5` is Type B reactive capability (was "Type A"), `11` is Type A technical requirements (was "Type A Protection").
  - RfG Articles 13/14/15 are the general requirements for types A/B/C (were labelled B/C/D); Article 16 (type D) added.
  - GB: `ECC.6.3.15.10` is "other FRT requirements" (not HVRT), `CC.6.3.15.3` is legacy FRT exceptions (not loss of mains), `ECP.A.5.6.3` is an excitation-limiter test (not frequency response — that is `ECP.A.5.8`/`ECP.A.6.6`), `ECP.A.6` is the PPM test appendix (not pre-ION), and the `ECC.A.6.x` entries are the excitation appendix (PSS is `ECC.A.6.2.5`).
  - Cross-references built on those labels were re-pointed (e.g. the ECC.6.3.15 distribution mirror is now G99 `13.3`).
- `gn-grid-forming` version updated to Issue 4 to match NESO's listing.

---

## [0.28.4] - 2026-12-29

### Fixed

- **13 safety notes that could have led somebody into danger.** Each was checked again without knowing which text was new, against official guidance and makers' manuals. The notes now name the country whose rules they describe, and take the cautious choice where there is doubt.
  - **Solar:** the shutdown order said to wait for the capacitors before opening the DC isolator, while the panels still keep them charged. A battery does the same, so it is isolated before the wait too. The cables from the panels stay live in daylight.
  - **Arc flash:** face, head and hand protection was missing or incomplete, and the note chose PPE in a way NFPA 70E doesn't allow. The arcing current formula and the advice above 15 kV were wrong.
  - **Shock:** RCDs for sockets and home lighting are required on every UK supply type, not just recommended. The earthing note now warns about a broken neutral-earth conductor.
  - **Mains on a circuit board:** a formula gave spacings far too small for mains. The oscilloscope note now warns about the earth clip and probe ratings.
  - **Cable damage:** the formula left out the size of the conductor.
- **30 notes for the bench now have the warning they lacked**, from measuring and soldering to converters and circuit boards. They were found and checked in the same way.
  - **Multimeter:** move the red lead back after measuring current, never break into a mains circuit, and don't take a zero reading as proof that a wire is dead.
  - **Capacitors:** discharge them through a resistor and measure before touching. A rectifier on 230 V mains holds about 325 V DC. Only X and Y types belong on mains.
  - **Soldering:** flux fume, flammable cleaner, lead on the hands and a hot iron left alone.
  - **Other:** wire colours are not the same on mains, breadboards are for low voltage only, a heatsink can be live, and mains on a circuit board needs millimetres of spacing.
- **39 notes on power systems, solar and batteries now have the warning they lacked**, or a wrong sentence put right.
  - **At home:** never plug a generator or battery inverter into a socket, a battery can't be switched off, solar strings are live in daylight, and treat the neutral as live.
  - **At work:** never open a current transformer's secondary under load, a stopped motor drive is not isolated, capacitors stay charged, and mismatched transformers must never be connected in parallel.
  - **Put right:** the order of the fault currents close to a solidly earthed transformer, the phase shift of a Dy11 transformer, and the voltage factor for supplies that may be 10% high.
- **103 pictures that never showed.** 88 had a wrong address. 15 don't exist: ten are replaced, five removed. Pictures that showed something other than their description are replaced too.

### Added

- **Credits page**, linked from the footer: the author and licence of every Wikimedia picture, the software and the hosted EU documents.

## [0.28.3] - 2026-12-28

### Fixed

- **Deleting your own track could delete your notes on the site's track of the same name.** A custom track called "Fundamentals", "Core" or "Advanced" got the same address as the official one. New tracks get an address of their own. Deleting an older track at an official address leaves all notes there.
- **Two people using one browser got each other's ticks.** Progress now belongs to the person who signed in. Signing out first sends the last changes, then puts that person's ticks away; they come back at the next sign-in. If the changes can't be sent, the site says so and keeps them. Signing out also works when the server can't be reached.
- **Two topics with the same title in a custom track shared one note.** Each topic now has its own. A note that was shared is kept in both.
- **A note on your own track had two homes.** One written in the track editor was missing from the concept window's edit box, and vanished from view when you added to it there. There is one place now. Where the two differed, both texts are kept.
- Notes made in the Preview of a new track:
  - They could move to another new track that was saved first.
  - One still being typed was left behind by Save.
  - Renaming the topic afterwards hid them.
- The ✕ on a section, topic, concept, link or prerequisite can be undone until the track is saved, also after a reload. Cancel in the editor's note box asks before it drops a change.
- Save now also takes a concept name or link that was typed but not added.
- Coming back to one draft many times no longer pushes out other drafts.
- Drafts survive the whole browser being killed or the battery dying: they are also kept in IndexedDB, which is written to the disk at once.
- Two custom tracks with a topic and concept of the same name no longer share ticks.
- Ticks and notes on concepts that were renamed on the site are shown again. `npm run validate` now fails if a published concept disappears without an entry in `content/renamed-concepts.json`.
- When progress arrives from another device or tab, the page shows it at once. It no longer reloads itself while you are using it.
- Track editor: text typed right after dragging a section or topic could land in another one, if the page was busy.
- Signing in brings you back to the track or draft you were on.
- The Verilog playground and the per-unit list keep what you typed. Lists that an example replaced can be brought back.
- Grid Code viewer: removing an uploaded PDF asks first, and a damaged list of pins is set aside instead of replaced.

## [0.28.2] - 2026-12-28

### Fixed

- **Text you were typing could be lost.** Notes and custom tracks were only stored when Save was pressed. Closing the tab, reloading, Cancel, or closing the window threw the rest away.
  - Every change is now kept on the device as you type, and offered again when you come back. The editor says when it was last kept.
  - Each tab keeps its own draft. Up to 30 are kept, or about 2 million characters; beyond that the oldest goes first.
  - A draft goes away once it has reached your account, or when you discard it (two clicks).
  - If the browser's storage is full, the editor says so and the page asks before closing.
- **An older copy could overwrite a newer one.** If a note or track was changed in another tab or on another device since you started, the site now asks: keep both, use yours, or go back.
- Two devices saving different notes or tracks at the same moment now both keep their changes.
- An imported track survives a reload before it is saved.
- Track editor:
  - After dragging a section or topic, typing changed the wrong one.
  - Adding a topic no longer clears a half-written note, concept name or resource.
  - Renaming a track or topic no longer hides its notes: the track's address and the topic ids stay the same.
  - The "Order" number is saved, and quotes in a title are kept.
- Notes on concepts with a colon in their name are shown again after saving.

## [0.28.1] - 2026-12-27

### Fixed

- **Progress could be lost when signed in.** The site compared this device's copy with the cloud copy and let one replace the other. Now every tick and untick carries its own time, and copies are merged item by item.
  - Closing the tab within a second of a tick, or a failed upload, lost that tick on the next page load.
  - Signing in while the download failed replaced the cloud copy with whatever was on that device.
  - A second device with an older copy wiped newer ticks, and brought back items that had been unticked.
  - A save that could not be read was replaced by an empty one. It is now set aside first.
  - Importing with "replace" now holds after a sync.
- **Custom tracks and notes could be wiped.** If they failed to load, the next save replaced them all. That save is now refused.
- Older saves keep working, and fields this version does not know are kept.

## [0.28.0] - 2026-05-31

**Grid Code Viewer hardening — test coverage + user-facing error handling**

> Note: the changelog was not maintained between 0.22.15 and 0.27.4 (the Grid Code & Standards Viewer milestone shipped via PRs #17–#24); that history lives in git.

### Added

- **`reindex.ts` orchestrator tests** (`src/lib/grid-code/__tests__/reindex.test.ts`, 11 tests) — phase ordering, version-stamp-last, clause filtering, the no-clauses branch, both failure modes (partial-write-preserved contract), in-flight de-duplication + clear-on-settle, progress forwarding, timeout passthrough, and timeout aggregation. `reindex.ts` coverage 0% → 97%.
- **`pdf-extract.ts` tier tests** — exported the document-taking helpers (`selectDocumentOutline`, `resolveIdsToPages`, `extractEmbeddedOutline`, `extractTocOutline`, `extractHeadingLines`, `resolveDestPage`, `splitOutlineTitle`/`cleanOutlineTitle`, `parseTocStructureLine`) behind a behaviour-preserving seam, then added 33 tests against a fake PDF document (tier selection, dest resolution, embedded-outline walking, ToC/heading tiers, timeout paths). Branch coverage ~38% → 85%; `lib/grid-code` folder 50% → 83%.
- **Upload-flow e2e** (`tests/integration/grid-code-upload.spec.ts`) — drives a real browser through upload → extract → outline plus the new error toasts, backed by committed fixtures (`tests/fixtures/grid-code-sample.pdf` generated by `make-sample-pdf.mjs`, and a not-a-PDF fixture).
- **`IndexingResult`** returned from `runDocIndexing` (`{ clausesIndexed, outlineEntries, timedOut, stamped }`) plus an `onTimeout` hook threaded through every extractor timeout site, so callers can tell a complete result from a truncated one.
- **`isQuotaError`** helper (`local-pdfs.ts`) for detecting IndexedDB quota exhaustion.

### Changed

- **Surfaced previously-silent failures to the user** through the existing toast layer:
  - **Upload** (`UploadDropzone.tsx`): pre-flight storage-quota warning (`navigator.storage.estimate`); quota-aware store-failure message; background-indexing failure and timeout now raise toasts instead of only logging to the console.
  - **Viewer** (`ViewerSplitPane.tsx`): auto and manual re-index failures raise error toasts; a timed-out (partial) re-index raises an "outline may be incomplete" notice.

### Fixed

- **Unhandled promise rejection on indexing failure** — `runDocIndexing` chained `run.finally(cleanup)`, which forked a second promise that re-threw on rejection, producing an unhandled rejection on every failed extraction (in addition to the caller-handled one). Replaced with a settle-only `then(clear, clear)` cleanup (`reindex.ts`).

---

## [0.22.15] - 2026-03-10

**UX/Navigation cleanup & two-way roadmap-lab linking**

### Fixed

- **"Lesson complete" banner always visible** — CSS `display: flex` on `.stepper__complete` overrode the HTML `hidden` attribute; added `[hidden]` selector to restore correct behavior (`TutorialStepper.astro`)
- **PCB layer stackup selector broken** — TypeScript `as HTMLElement` casts in a `<script is:inline>` block are invalid JS; removed casts so the vanilla JS event handler works (`LayerStackupDiagram.astro`)

### Changed

- **Header navigation redesigned** — Replaced 7 nav links (roadmaps, circuits, power systems, labs, demo, features, github) with 3: `roadmaps`, `labs` (with dropdown listing all 5 domains), `github`; dropdown uses pure CSS hover with invisible bridge pseudo-element for reliable mouse tracking
- **Labs page: removed Phase labels** — Stripped dev-facing "Phase 1/2/3" badges from domain sections; domains now show just the domain name
- **Consolidated domain index pages** — `/learn/circuits/`, `/learn/pcb/`, `/learn/digital/`, `/learn/semiconductor/`, `/learn/power-systems/` now redirect to `/labs/#section` instead of rendering separate browse pages; `/labs/` is the single entry point for all lessons

### Added

- **Two-way roadmap-lab linking** — All 21 lessons are now reachable from the roadmap AND link back to their roadmap topic
  - **Roadmap → Lab:** `Roadmap.astro` now supports arrays of `interactive` links per topic; added `interactive` blocks to `fundamentals.yaml` (dc-circuits: 3 circuit lessons, diodes: 2 semiconductor lessons) and `core.yaml` (transistors: 2 semiconductor lessons, boolean-logic-gates: +truth-tables, sequential-circuits: 2 digital lessons, pcb-fundamentals: 5 PCB lessons); all 21 lessons now linked (was 8/21)
  - **Lab → Roadmap:** Added `relatedConcepts` backlinks to all 21 lesson JSON files; added `relatedConcepts` rendering + CSS to circuits `[lesson].astro` (other 4 domains already had it); added `RelatedConcept` type to `CircuitLesson` interface

---

## [0.22.14] - 2026-02-28

**Phase 3 — Power Systems Analysis interactive learning modules**

### Added

#### Library modules (pure TypeScript, no browser deps, unit-tested)

- **`src/lib/power/types.ts`** — core interfaces: `Bus` (id, name, type ∈ {slack|PV|PQ}, Vmag, theta, Qmin, Qmax, Gsh, Bsh, baseKV, position), `Line` (r, x, bCh, ratingMVA), `Transformer` (turnsRatio, r, x, ratingMVA), `Generator` (P, vmPU, Pmax, Pmin, Qmax, Qmin), `Load` (P, Q), `PowerNetwork` (buses, lines, transformers, generators, loads, baseMVA); result types: `BusResult` (Vmag, theta, Pinj, Qinj), `LineResult` (Pij, Qij, loadingFraction, lossP), `PowerFlowResults` (converged, iterations, maxMismatch, mismatchHistory, buses, lines, totals)

- **`src/lib/power/ybus.ts`** — Y-bus admittance matrix builder using `mathjs` complex arithmetic; pi-model line stamping: `Y[i][i] += (g+jb) + jb_ch/2`, `Y[i][j] -= (g+jb)`, shunt admittance for bus Gsh/Bsh; off-nominal transformer stamping (turns ratio `a`): `Y[i][i] += y_t/a²`, `Y[j][j] += y_t`, `Y[i][j] -= y_t/a` (critical: tap-side self-admittance uses `a²` not `a`); exports `buildYBus` (returns Y matrix, busIndex map, n) and `extractGB` (splits complex Y into real G and imaginary B arrays)

- **`src/lib/power/jacobian.ts`** — Newton-Raphson Jacobian in polar form (Glover-Sarma-Overbye formulation); sub-matrices H = ∂P/∂θ, N = |V|·∂P/∂|V|, M = ∂Q/∂θ, L = |V|·∂Q/∂|V|; diagonal elements: `H[i,i] = −Q_i − B[i,i]|V_i|²`, `N[i,i] = P_i + G[i,i]|V_i|²`, `M[i,i] = P_i − G[i,i]|V_i|²`, `L[i,i] = Q_i − B[i,i]|V_i|²`; off-diagonal: `H[i,j] = |V_i||V_j|(G_ij sinθ_ij − B_ij cosθ_ij)`, `N[i,j] = |V_i||V_j|(G_ij cosθ_ij + B_ij sinθ_ij)`, `M[i,j] = −N[i,j]` (not `−H`), `L[i,j] = H[i,j]` (not `−N`); full Jacobian dimension `(nNonSlack + nPQ) × (nNonSlack + nPQ)`

- **`src/lib/power/newton-raphson.ts`** — full AC power flow via Newton-Raphson; flat start (PQ: |V|=1 pu, θ=0; PV: |V|=setpoint, θ=0; slack: fixed); mismatch vector `[ΔP_nonSlack ; ΔQ_PQ]`; `lusolve` from mathjs for LU decomposition (same pattern as `mna-solver.ts`); state update: `θ_i += Δθ_i`, `|V_i| += |V_i| × Δ(|V|/|V|)_i` (|V|-scaled Jacobian; correction entry is fractional, not direct); convergence: `max(|ΔP|, |ΔQ|) < 1e-6 pu`, max 50 iterations; divergence guard at 1e6; post-processes pi-model line flows, off-nominal transformer flows, bus injections, totals (slack absorbs balance)

- **`src/lib/power/gauss-seidel.ts`** — AC power flow via Gauss-Seidel for teaching comparison (linear vs quadratic convergence); PQ bus update: `V_k^(k+1) = (1/Y_kk) × [S_k*/V_k* − Σ_{j≠k} Y_kj·V_j]` with acceleration factor α=1.6; PV bus: compute Q_k from current voltages, clamp to [Qmin, Qmax], solve angle update, restore |V| to setpoint; tolerance 1e-4, max 200 iterations; complex arithmetic via `mathjs` (`complex`, `add`, `subtract`, `multiply`, `divide`, `abs`); conjugate computed manually as `complex(v.re, −v.im)` (not a named ESM export in mathjs v15)

- **`src/lib/power/fault-analysis.ts`** — 3-phase balanced fault analysis; builds Y-bus via `buildYBus`; `mathjs` `inv` to form Z-bus = Y-bus⁻¹; Thevenin impedance at fault bus k: Z_kk from Z-bus diagonal; fault current: `I_fault = V_prefault / Z_kk` (pu); faulted bus voltages: `V_i^fault = V_i^0 − Z_ik × I_fault`; kA conversion via `baseMVA / (√3 × baseKV)` at fault bus; returns per-bus voltage profile for single-line diagram overlay

#### Unit tests

- **`src/lib/power/__tests__/ybus.test.ts`** — 17 tests: single-line Y-bus from components; off-diagonal symmetry (Y[i][j] = Y[j][i] for lossless lines); diagonal self-admittance accumulation; shunt admittance stamping; off-nominal transformer: verify `Y[i][i]` uses `y_t/a²` not `y_t`; IEEE 14-bus construction (14×14 complex matrix, correct non-zero off-diagonals count)

- **`src/lib/power/__tests__/newton-raphson.test.ts`** — 40 tests: simple 3-bus (converged=true, iterations≤3, power balance); IEEE 14-bus vs MATPOWER case14 published results: all 14 buses validated for |V| (±0.002 pu) and θ (±0.1°), total active loss ≈ 0.134 pu (±0.005), convergence in ≤10 iterations; divergence guard (open-circuit network → no crash)

- **`src/lib/power/__tests__/gauss-seidel.test.ts`** — 6 tests: simple 3-bus converges (converged=true); GS iterations > NR iterations (linear vs quadratic convergence); all bus voltages agree with NR solution to within 0.01 pu; PV bus |V| held to setpoint; Q-clamp enforcement; acceleration factor improves iteration count

#### Network data — `src/data/power-networks/`

- **`tutorials/simple-3bus.json`** — 3-bus network: bus 1 (slack, 1.05 pu), bus 2 (PV, P=40 MW, Vmag=1.0 pu), bus 3 (PQ, P=−100 MW, Q=−50 MVAr); 2 transmission lines; hand-calculable reference case for teaching NR algorithm

- **`tutorials/ieee-14bus.json`** — IEEE 14-bus standard test system: 14 buses, 5 generators (buses 1, 2, 3, 6, 8), 11 loads, 17 transmission lines, 3 off-nominal transformers (4→7 a=0.978, 4→9 a=0.969, 5→6 a=0.932), baseMVA=100; per-unit branch parameters from MATPOWER case14; includes SVG layout positions for single-line diagram rendering

- **`tutorials/dg-integration.json`** — 5-bus distribution network with solar PV integration: bus 1 (HV slack), bus 2 (generation PV bus), bus 3 (PV bus modelling solar inverter at unity power factor), buses 4–5 (PQ loads); demonstrates distributed generation PV bus modelling

- **`reference/ieee-test-cases.json`** — MATPOWER case14 expected power flow results: per-bus |V|, θ, P_inj, Q_inj used as tolerance-checked reference in `newton-raphson.test.ts`

- **`_schema/network.schema.json`** — JSON Schema for `PowerNetwork` interface; validates bus types, line parameters, transformer turns ratio

#### Lesson data — `src/data/power-systems/`

- **5 lesson JSON files**: `per-unit-system.json` (beginner, simulator: `per-unit`), `power-flow-3bus.json` (beginner, simulator: `power-flow`, networkId: `simple-3bus`), `power-flow-ieee14.json` (intermediate, simulator: `power-flow`, networkId: `ieee-14bus`), `algorithm-comparison.json` (intermediate, simulator: `algorithm-comparison`, networkId: `simple-3bus`), `fault-analysis.json` (advanced, simulator: `fault-analysis`, networkId: `simple-3bus`, faultBus: 3)

#### React components — `src/components/simulators/power/`

- **`PowerFlowSimulator.tsx`** (`client:visible`) — orchestrator component; holds network, algorithm (NR/GS), and results state; "Run Power Flow" button dispatches to `solveNewtonRaphson` or `solveGaussSeidel`; composes `SingleLineDiagram` + `LineLoadingOverlay` + `VoltageProfileChart` + `BusInspector`; supports `mode="fault"` prop for fault analysis dispatch via `faultBus`

- **`SingleLineDiagram.tsx`** — pure React/SVG single-line diagram (no D3 dependency); SVG symbols: bus bar (`<rect>` 80×8 px), generator (circle r=16 + "G" text, `#2563eb`), transformer (two overlapping circles ±8 px, `--color-copper`), load (downward triangle, `#dc2626`); pointer-event pan/zoom on SVG viewport; `onClick` bus → `BusInspector` callback; accepts network topology + optional results overlay prop

- **`BusInspector.tsx`** (`client:idle`) — click-to-inspect side panel; displays: V (pu + kV = V_pu × baseKV), θ (degrees), P_inj (MW = P_pu × baseMVA), Q_inj (MVAr); styled with design tokens; closes on Escape key or outside click

- **`VoltageProfileChart.tsx`** — inline SVG bar chart; one bar per bus ordered by bus ID; bar height proportional to |V| pu; ±5% dashed bands at 0.95 and 1.05 pu; bar color: green if within limits, orange if outside; Y-axis 0.80–1.20 pu; X-axis bus ID labels

- **`LineLoadingOverlay.tsx`** — overlays colored stroke on `<line>` elements in `SingleLineDiagram`; color: green < 60% thermal rating, orange 60–90%, red > 90%; loading fraction from `LineResult.loadingFraction`

- **`ConvergenceChart.tsx`** — SVG log-scale mismatch-vs-iteration chart; plots both NR and GS mismatch traces in algorithm-comparison mode; Y-axis: log₁₀(mismatch) 0 to −8; X-axis: iteration count; horizontal dashed line at convergence tolerance; visually shows NR (~5 iterations) vs GS (~80 iterations) convergence speed difference

- **`PerUnitConverter.tsx`** (`client:idle`) — real-time per-unit system calculator; inputs: V_base (kV), S_base (MVA), phase selection (1-phase / 3-phase); computes Z_base = V_base²/S_base, I_base = S_base/(√3·V_base) for 3-phase; inline result display with formula derivation; unit conversion between pu ↔ ohms/amps/volts/VA

#### Astro pages — `src/pages/learn/power-systems/`

- **`index.astro`** — lesson browser; `import.meta.glob` auto-discovery of `src/data/power-systems/*.json`; card grid sorted by difficulty (beginner → intermediate → advanced); hover border `#2563eb` (power blue); difficulty badges; link to `playground` page

- **`[lesson].astro`** — lesson detail page; double `import.meta.glob` in `getStaticPaths()` loads lesson JSON (from `src/data/power-systems/`) and network JSON (from `src/data/power-networks/**/*.json`); matches `lesson.simulatorProps.networkId` to network `id` field; simulator branching: `'power-flow'` → `PowerFlowSimulator`, `'fault-analysis'` → `PowerFlowSimulator mode="fault"`, `'per-unit'` → `PerUnitConverter`, `'algorithm-comparison'` → `ConvergenceChart`; `TutorialStepper.astro` reused from Phase 1

- **`playground.astro`** — JupyterLite + Pyodide browser notebook; `<iframe src="https://jupyterlite.github.io/demo/lab/index.html">` (30–80 MB WebAssembly Python runtime, loads lazily); loading spinner overlay removed on `onload`; starter code snippet for `micropip.install('pandapower')` + IEEE 14-bus power flow run; no server required

### Changed

- **`src/lib/learn/types.ts`** — `'power-systems'` added to domain union type

- **`src/components/Header.astro`** — `{ href: '/learn/power-systems/', label: 'power systems' }` nav entry added after `circuits`

### Technical notes

- No new npm packages required — `mathjs` v15.1.1 (already installed for MNA solver) provides `complex`, `lusolve`, and `inv` for all power flow and fault analysis math
- `conjugate` is not a named ESM export in mathjs v15; in the Gauss-Seidel solver all conjugates computed manually as `complex(v.re, −v.im)`
- `{{expr}}` syntax in Astro `<pre><code>` blocks is parsed as an outer `{` template expression plus inner `{expr}` JS object literal (invalid); use HTML entities `&#123;...&#125;` for literal curly braces in pre-formatted code content
- IEEE 14-bus validation: NR converges in 5–7 iterations; all 14 bus voltages within 0.002 pu and angles within 0.1° of MATPOWER case14 published results; 5 bugs fixed during implementation (M diagonal column index, |V| update not fractional, M/L off-diagonal swapped, `conjugate` import, S_k conjugate sign in GS)
- Unit tests: 284 → **347** (63 new across 3 test files); build: ~57 → **~64 static pages** (7 new power-systems routes: 1 browser, 5 lessons, 1 playground)
- Concept library unchanged: **427 concepts** across 14 domains (`power-systems.yaml` pre-existed with 193 concepts; no new concept IDs required for Phase 3 lessons)

---

## [0.22.13] - 2026-02-27

**Phase 2 — PCB Design, Digital Electronics & Semiconductor Physics interactive learning modules**

### Added

#### React integration

- **`@astrojs/react` integration** — first-class React 19 support for interactive visualisers; production dependencies added: `react` ^19.2.4, `react-dom` ^19.2.4, `@types/react` ^19.2.14, `@types/react-dom` ^19.2.3; `wavedrom` ^3.5.0 and `web-gerber` ^1.0.1 also added

#### Library modules (pure TypeScript, no browser deps, unit-tested)

- **`src/lib/impedance/microstrip.ts`** — Wheeler (1977) two-branch microstrip impedance formula; narrow trace branch (`W/H < 1`): `Z0 = (87/√(εr+1.41)) · ln(5.98H / (0.8W+T))`; wide trace branch (`W/H ≥ 1`): `Z0 = (120π/√erEff) / (W/H + 1.393 + 0.667·ln(W/H+1.444))`; effective permittivity: `erEff = (εr+1)/2 + (εr−1)/2·(1+12H/W)^−0.5`; exports `MicrostripParams`, `MicrostripResult` interfaces; returns `null` for non-physical inputs (W, H, T ≤ 0 or εr < 1)

- **`src/lib/impedance/stripline.ts`** — Schneider centered-strip formula: `Z0 = (60/√εr) · ln(4b / (0.67π(0.8W+T)))`; returns `null` for non-physical inputs

- **`src/lib/semiconductor/carrier-stats.ts`** — physical constants (`q`, `k`, `eps0`, `epsSi`); `intrinsicConcentration(T)` using the Sze temperature model (cm⁻³); `fermiDirac(E, Ef, T)` occupation probability; `electronMobility(Nd)` and `holeMobility(Na)` using the Caughey-Thomas ionised-impurity scattering model (cm²/V·s)

- **`src/lib/semiconductor/poisson-solver.ts`** — 1D finite-difference Poisson solver via Thomas algorithm (tridiagonal, no external deps); solves `−ε·d²ψ/dx² = ρ(x)` with Dirichlet BCs; central-difference E-field: `E[i] = −(ψ[i+1]−ψ[i−1])/(2·Δx)`; exports `PoissonParams` and `PoissonResult` interfaces

#### Unit tests

- **`src/lib/impedance/microstrip.test.ts`** — FR4 (εr=4.4) reference cases: W=1.9 mm, H=1.6 mm, T=35 µm → Z₀ ≈ 50 Ω ± 0.5 Ω (PCBWay reference); W=0.5 mm, H=0.8 mm, T=35 µm → Z₀ ≈ 75 Ω ± 1.0 Ω; `null` for negative inputs

- **`src/lib/semiconductor/poisson-solver.test.ts`** — uniform donor slab vs. analytical `(qNd/2ε)x²` parabola (< 1 % error); zero charge density → linear potential; BC correctness (left/right voltage match)

#### PCB Design domain — static Astro components

- **`src/components/simulators/pcb/LayerStackupDiagram.astro`** — inline SVG PCB cross-section; `layers` prop (2/4/6/8); colour-coded layers: copper (orange `#b87333`), prepreg (tan `#d4c5a0`), core (dark tan `#a89060`), silkscreen (white); each layer annotated with name + typical thickness; optional `interactive` prop adds a `<select>` switcher that swaps the SVG via vanilla JS `addEventListener` — no `client:` directive

- **`src/components/simulators/pcb/ViaTypeVisualizer.astro`** — four side-by-side SVG cross-sections: through-hole, blind, buried, microvia; barrel drawn in copper colour; annotated with connected layers and typical use case; zero JS

- **`src/components/simulators/pcb/KiCanvasEmbed.astro`** — `<kicanvas-embed controls>` web component loaded from `kicanvas.org` CDN; optional `src` prop for KiCad file URL; drag-drop instruction text shown when no `src` provided

#### PCB Design domain — React components

- **`src/components/simulators/pcb/ImpedanceCalculator.tsx`** (`client:idle`) — microstrip / stripline mode selector; linked slider + `<input type="number">` for W, H, T, εr; live Z₀ and εr_eff display; out-of-range warning banner; inline SVG mini-chart plotting Z₀ vs W/H with current operating point marked; calls `microstripZ0`/`striplineZ0` from lib; all styles inline (CSS Modules not used)

- **`src/components/simulators/pcb/TraceRoutingDemo.tsx`** (`client:visible`) — canvas tutorial with three mode tabs: "45° Routing", "Differential Pairs", "Return Path"; pre-drawn good/bad patterns per mode; hover tooltips with design annotations; prev/next step navigator

- **`src/components/simulators/pcb/DRCDemo.tsx`** (`client:visible`) — SVG PCB layout with five DRC violations highlighted in red (minimum clearance, trace width, annular ring, soldermask sliver, silkscreen overlap); click a violation → side panel shows rule name, design consequence, and fix recommendation

- **`src/components/simulators/pcb/GerberViewer.tsx`** (`client:only="react"`) — drag-drop zone accepting `.gbr`/`.gtl`/`.gbl`/`.gts`/`.gbs` Gerber files; parses with `web-gerber` → SVG render; layer selector for copper/silkscreen/drill show/hide; pointer-event zoom + pan on canvas

#### PCB Design domain — lesson data and pages

- **4 PCB lesson JSON files** (`src/data/pcb/`):
  - `stackup-basics.json` (beginner, `layer-stackup`) — 4 tutorial steps through 2/4/6-layer configs
  - `via-types.json` (beginner, `via-types`) — 4 steps comparing through-hole, blind, buried, and microvia use cases
  - `impedance-control.json` (intermediate, `impedance`) — 5 steps: trace width effect, εr effect, stripline comparison, tolerance
  - `trace-routing.json` (intermediate, `trace-routing`) — 5 steps: 45° routing, differential pairs, return paths, DRC violations

- **`/learn/pcb/` lesson browser** (`src/pages/learn/pcb/index.astro`) — `import.meta.glob` auto-discovery; card grid sorted by difficulty; hover border `--color-pcb`

- **`/learn/pcb/[lesson]/` detail page** (`src/pages/learn/pcb/[lesson].astro`) — `getStaticPaths()` from pcb JSON; switches on `lesson.simulator` to mount the correct component; breadcrumb + difficulty badges

#### Digital Electronics domain — static Astro components

- **`src/components/simulators/digital/WaveDromDiagram.astro`** — WaveDrom timing diagram rendered via CDN (`cdnjs.cloudflare.com/wavedrom/3.5.0`); `<script type="WaveDrom">` JSON embed pattern; `WaveDrom.ProcessAll()` called on `DOMContentLoaded`; no `client:` directive; `source` and optional `title` props

- **`src/components/simulators/digital/CircuitVerseEmbed.astro`** — iframe for CircuitVerse digital logic simulations; `sandbox="allow-scripts allow-same-origin allow-forms"`; configurable `embedUrl` and `height` (default 600 px); fallback link for iframe-blocked browsers

#### Digital Electronics domain — React components

- **`src/components/simulators/digital/TruthTableGenerator.tsx`** (`client:idle`) — full recursive-descent boolean expression evaluator; tokeniser + parser supporting `AND OR NOT XOR NAND NOR XNOR` and nested parentheses; evaluates all 2ⁿ input combinations; renders truth table with output=1 rows highlighted; Sum of Products (SOP) expression in collapsible `<details>` element

- **`src/components/simulators/digital/VerilogPlayground.tsx`** (`client:visible`) — Verilog-to-simulation pipeline; default 4-bit ripple adder example in textarea; WASM not loaded at module level; "Load Verilog Playground" button triggers lazy `await Promise.all([import('@yowasp/yosys'), import('yosys2digitaljs'), import('digitaljs')])`; status machine: idle → loading → synthesising → running / error; synthesis errors displayed inline; all three packages marked as Rollup `external` (not pre-installed; loaded on demand)

#### Digital Electronics domain — lesson data and pages

- **4 digital lesson JSON files** (`src/data/digital/`):
  - `timing-diagrams.json` (beginner, `wavedrom`) — D flip-flop WaveJSON, 5 steps
  - `logic-gates.json` (beginner, `truth-table`) — AND/OR/NOT/XOR/NAND truth tables, 6 steps
  - `truth-tables.json` (intermediate, `truth-table`) — majority function, XOR chains, XNOR, NAND, 5 steps
  - `verilog-intro.json` (intermediate, `verilog`) — 4-bit adder synthesis walkthrough, 5 steps

- **`/learn/digital/` lesson browser** (`src/pages/learn/digital/index.astro`)

- **`/learn/digital/[lesson]/` detail page** (`src/pages/learn/digital/[lesson].astro`)

#### Semiconductor Physics domain — React components

- **`src/components/simulators/semiconductor/PNJunctionViz.tsx`** (`client:visible`) — abrupt PN junction analytical model; sliders: Na (10¹⁴–10¹⁸ cm⁻³), Nd (10¹⁴–10¹⁸), Vbias (−1 to +0.7 V); computed: `Vbi = (kT/q)·ln(Na·Nd/ni²)`, depletion widths `xn`/`xp` adjusted for applied bias, `Emax`, Shockley saturation current density `Js`; four synchronised inline SVG panels: charge density ρ(x), electric field E(x), electrostatic potential ψ(x), I-V curve with live operating-point marker

- **`src/components/simulators/semiconductor/MOSFETCrossSectionViz.tsx`** (`client:visible`) — SVG cross-section: p-substrate, n⁺ source/drain, gate oxide, poly gate; green inversion layer appears when Vgs > Vth (1 V default); depletion boundary (dashed line); pinch-off marker when Vds > Vgs − Vth; region label (CUTOFF / LINEAR / SATURATION) with equations; Id-Vds family of curves for 4 Vgs values; saturation boundary dashed; highlighted operating point

- **`src/components/simulators/semiconductor/BandDiagramSim.tsx`** (`client:visible`) — three modes: PN Junction, MOS Capacitor, MOSFET Channel; bias slider; `solvePoisson1D` from lib computes electrostatic potential profile; SVG renders Ec (blue polyline), Ev (red), Ei (dashed grey), Ef/EFn/EFp (green); quasi-Fermi levels (EFn, EFp) appear and split under non-zero bias

- **`src/components/simulators/semiconductor/CarrierAnimation.tsx`** (`client:visible`) — canvas particle system: 30 carriers (electrons = blue filled ●, holes = red open ○); Brownian random-walk at E=0; net drift velocity added when E-field applied; controls: E-field (V/cm), temperature (K), doping (cm⁻³); transport metrics overlay: μn, μp (Caughey-Thomas), vd = μE, D = μkT/q (Einstein relation); `requestAnimationFrame` loop with `useEffect` cleanup on unmount

#### Semiconductor Physics domain — lesson data and pages

- **4 semiconductor lesson JSON files** (`src/data/semiconductor/`):
  - `pn-junction.json` (intermediate, `pn-junction`) — 5 steps: equilibrium, forward bias, reverse bias, I-V curve, breakdown
  - `mosfet-operation.json` (intermediate, `mosfet`) — 5 steps: cutoff, linear, saturation, pinch-off, I-V family
  - `band-diagrams.json` (advanced, `band-diagram`) — 5 steps: PN junction equilibrium, forward bias quasi-Fermi levels, MOS-cap bending, MOSFET channel
  - `carrier-transport.json` (intermediate, `carrier-animation`) — 5 steps: thermal diffusion, drift, ionised-impurity scattering, temperature dependence, Einstein relation

- **`/learn/semiconductor/` lesson browser** (`src/pages/learn/semiconductor/index.astro`)

- **`/learn/semiconductor/[lesson]/` detail page** (`src/pages/learn/semiconductor/[lesson].astro`)

#### Concept library additions

- **`content/concepts/pcb-design.yaml`** — 20 new concepts: `trace-routing`, `impedance-control`, `pcb-stackup`, `layer-types`, `via-through-hole`, `via-blind`, `via-buried`, `microvia`, `design-rules`, `drc`, `gerber-format`, `controlled-impedance`, `differential-pairs`, `return-path`, `copper-pours`, `design-for-manufacture`, `pcb-materials`, `surface-finish`, `component-placement`, `signal-integrity`

- **`content/concepts/semiconductor-physics.yaml`** — 15 new concepts: `si-pn-junction`, `depletion-region`, `built-in-potential`, `band-theory`, `fermi-level`, `intrinsic-semiconductor`, `carrier-concentration`, `drift-diffusion`, `mosfet-structure`, `mosfet-iv-characteristics`, `channel-formation`, `pinch-off`, `carrier-mobility`, `hall-effect`, `semiconductor-doping`

### Changed

- **`astro.config.mjs`** — `react()` from `@astrojs/react` added to `integrations` array; `vite.build.rollupOptions.external` set to `['@yowasp/yosys', 'yosys2digitaljs', 'digitaljs']` so Rollup does not fail when the lazy-loaded WASM packages are absent at build time

- **`content/concepts/semiconductor-physics.yaml`** — concept IDs `pn-junction` → `si-pn-junction` and `mosfet-operation` → `mosfet-iv-characteristics` to avoid collision with pre-existing IDs in `electronics.yaml`; all four intra-domain `prerequisites` entries updated (`depletion-region`, `built-in-potential`, `mosfet-structure`, `pinch-off`)

### Technical notes

- All React components use inline styles; Astro scoped CSS does not propagate across the React hydration boundary
- WaveDrom is loaded from Cloudflare CDN via an inline `<script>`; the `wavedrom` npm package is installed but not bundled
- `@yowasp/yosys`, `yosys2digitaljs`, `digitaljs` are not pre-installed; build succeeds because they are Rollup-external; VerilogPlayground handles import failures gracefully via try/catch
- Concept library: 392 → **427 concepts** across 12 → **14 domains**
- Build: ~45 → **~57 pages**; 12 new interactive lesson routes added (`/learn/pcb/`, `/learn/digital/`, `/learn/semiconductor/`)

---

## [0.22.12] - 2026-02-27

**Phase 1 Circuit Simulator — Falstad iframe embed, MNA solver, tutorial stepper, 3 fundamentals lessons**

### Added

- **`FalstadEmbed.astro`** (`src/components/simulators/circuit/`) — iframe wrapper for Falstad's CircuitJS1 hosted at `falstad.com`; circuit text is passed via the `ctz` URL parameter (URL-encoded at build time in Astro frontmatter); GPL-2.0 isolation is maintained by iframe-only usage — the GPL source is never imported or bundled; configurable `height` (default 480 px) and `editable` (default `true`) props; `loading="lazy"` with `sandbox="allow-scripts allow-same-origin allow-popups allow-forms"`; attribution footer linking to falstad.com

- **MNA solver** (`src/lib/circuit/mna-solver.ts`) — Modified Nodal Analysis engine using `mathjs` `lusolve` for LU decomposition; builds a `(n + v) × (n + v)` conductance matrix where `n` = non-ground nodes and `v` = voltage sources; stamps: resistors (conductance ±G at diagonal and off-diagonal), voltage sources (extra branch-current column + KCL/constraint rows), current sources (RHS vector only); accepts a `overrides` map for per-component value substitution (enables slider-driven re-simulation); `checkExpected(result, expected)` helper returns `{ pass, failures }` for probe tolerance checking; `solve()` handles all nodes including multi-ground circuits
  - 12 unit tests (`mna-solver.test.ts`) covering three circuits: Ohm's Law (I=V/R, ground voltage, override), Voltage Divider (Vout=Vin×R2/(R1+R2), equal divider edge case), Series-Parallel KCL (KCL holds at junction to < 1e-10 error, KVL via expected values)

- **`TutorialStepper.astro`** (`src/components/simulators/circuit/`) — step-by-step walkthrough overlay; step counter (`Step N / total`), instruction paragraph, optional `<details>` hint reveal per step; prev/next buttons, dot-indicator bar (active/visited states), completion banner with restart; current step persisted to `sessionStorage` keyed by `circuit-step-{lessonId}`; 0.2 s fade animation on step transition; fully vanilla JS, no React or Svelte dependency; `<style>` block with design-token CSS matching the global palette

- **Circuit lesson JSON schema** (`src/data/circuits/_schema/circuit.schema.json`) — JSON Schema draft-07; validates `id` (kebab-case), `category` (7-value enum), `difficulty` (3-value enum), `simulator` (3-value enum), `components[]` (typed with `type`, `id`, `nodes`, optional `value`/`unit`), `probes[]`, `expected` map with per-probe `{ value, tolerance, unit }`, `tutorial.steps[]` with `instruction`, optional `hint`, `unlocks`, and `validation` sub-object

- **3 fundamentals lessons** (`src/data/circuits/fundamentals/`):
  - `ohms-law.json` — 9 V source, 1 kΩ resistor; 4 tutorial steps guiding V=IR with resistance override exercise; Falstad circuit string included
  - `voltage-divider.json` — 10 V, R1=1 kΩ / R2=2 kΩ; Vout = 6.667 V expected (0.01 V tolerance); 4 steps including equal-divider and R1-change experiments; Falstad string included
  - `kvl-kcl.json` — 12 V, R1=1 kΩ series, R2=2 kΩ ‖ R3=3 kΩ parallel; V_junction ≈ 6.545 V; 4 steps verifying KVL loop equation and KCL branch currents; Falstad string included

- **`/learn/circuits/` lesson browser** (`src/pages/learn/circuits/index.astro`) — auto-discovers all circuit JSON files via `import.meta.glob('../../data/circuits/**/*.json')`; groups by category; sorts by difficulty within each group; difficulty and "N steps" badges per card; links to individual lesson pages; responsive CSS grid layout

- **`/learn/circuits/[category]/[lesson]/` lesson page** (`src/pages/learn/circuits/[category]/[lesson].astro`) — static paths generated at build time from the same `import.meta.glob`; two-column layout on ≥ 1024 px (simulator left, tutorial + expected-values table right); breadcrumb nav; difficulty + category badges; `← All circuit lessons` footer link

- **`circuits` nav link** added to `Header.astro` `navLinks` array (between `roadmaps` and `demo`)

- **`mathjs` v15.1.1** added as a production dependency (Apache-2.0) for matrix LU decomposition in the MNA solver

### Technical notes

- All new circuit pages pass `tsc --noEmit` (strict mode); 12 new MNA solver unit tests pass; `knip` reports no new unused exports from circuit code; full `astro build` succeeds (29 pages, 4 new circuit routes)
- `ComponentType` and `ValidationType` union types in `types.ts` are file-private (no `export`) — referenced only by interfaces in the same file
- Falstad circuit strings are URL-encoded at build time in Astro frontmatter using `encodeURIComponent`; no client-side encoding required

---

## [0.22.11] - 2026-02-26

**Custom track editor: markdown toolbar + Edit/Preview toggle for inline concept notes**

### Added

- **Markdown toolbar** — 10-button formatting toolbar rendered above the concept notes textarea in the custom track editor; available actions: Bold (`**...**`), Italic (`_..._`), Heading (`## `), Link (`[text](url)`), Image (`![alt](url)`), LaTeX inline (`$...$`), LaTeX block (`\n$$\n...\n$$\n`), Bulleted list (`- `), Inline code (`` `...` ``), Code block (` ```...``` `)
  - Buttons fire on `mousedown` + `preventDefault()` so textarea focus is never lost
  - Selected text is wrapped by the prefix/suffix; with no selection a placeholder is inserted and auto-selected for immediate replacement
  - Heading and bulleted list apply a line-prefix (inserted at the start of the current line rather than at the cursor)
  - Visual separators (`cnote-tb-sep`) group related buttons: text styling | links/images | math | lists/code
- **Edit/Preview toggle** — segmented `Edit` / `Preview` button pair in the editor header, right-aligned next to the concept label
  - **Edit mode** (default): toolbar + textarea visible
  - **Preview mode**: edit panel hidden; current textarea content rendered as HTML via the existing `parseNotesClient()` utility (full support for markdown, KaTeX math, images, and PDF embeds) into a `.concept-notes-preview-panel.notes-render` div that inherits site-wide notes typography
  - Switching between modes is instant — no page refresh, no network call
  - Switching back to Edit always restores the unmodified textarea content
- `insertMarkdown(ta, action)` helper — cursor-aware insertion logic defined once in the outer `<script>` scope; used by all toolbar button handlers; handles both line-prefix and wrap-style actions via a single lookup map

### Changed

- Editor HTML template refactored: `.concept-notes-header` flex row holds the label (left) and mode toggle (right); textarea wrapped in `.concept-notes-edit-panel` alongside the new toolbar; `.concept-notes-preview-panel` added below as a sibling panel
- Save button reads `.concept-notes-textarea` value directly — functions correctly regardless of which mode is active when clicked

---

## [0.22.10] - 2026-02-26

**ConceptWindows: collapse to titlebar, pin (lock position), per-window transparency**

### Added

- **Collapse button** (`concept-window-collapse`) — new control that collapses a window to its titlebar only, preserving position and width; content and all resize handles hidden; window height set to `auto`
  - Chevron-up icon when expanded (click to collapse), chevron-down when collapsed (click to expand) — same dual-SVG swap pattern as maximize/restore
  - Pre-collapse height stored in memory (`preCollapseHeight`) and restored on expand, clamped to current viewport
  - `isCollapsed` persisted in `eee-open-windows-{trackSlug}` alongside `isMinimized`/`isMaximized`; restored correctly on page reload
  - CSS class `.concept-window--collapsed` hides `.concept-window-content` and `.resize-handle`; `<style is:global>` block only (Astro scoping does not apply to template-cloned elements)
  - Disabled (`.concept-window-btn:disabled` → `opacity: 0.35; pointer-events: none`) when window is maximized; maximize button disabled when window is collapsed
  - dblclick-to-maximize on titlebar guarded against collapsed state
  - `revalidateAllWindows()` skips collapsed windows (no positional rescale)
  - Button order in controls: **pin, collapse, opacity, minimize, maximize, close**

- **Pin button** (`concept-window-pin`) — locks the window position; dragging and resizing are silently blocked while pinned
  - Outline pushpin SVG when unpinned; filled pushpin when pinned — toggled via `.icon-unpin` / `.icon-pin` display swap
  - CSS class `.concept-window--pinned`: `border-color: #4a90d9` (light) / `#6aaff5` (dark); pin button inherits tint color
  - `isPinned` persisted in open-windows storage; restored on page reload
  - Mouse drag (`mousedown`) and touch drag (`touchstart`) both check `win.isPinned` before activating
  - `startResize()` returns `false` immediately if `win.isPinned`
  - **Pin All / Unpin All** buttons added to `RoadmapSettings.astro` as a new "Windows:" setting row; dispatch `concept-windows-pin-all` / `concept-windows-unpin-all` CustomEvents on `document`; `initSettingsEvents()` in ConceptWindows listens and calls `togglePin()` on every open window

- **Opacity button** (`concept-window-opacity`) — small layers SVG in controls; click reveals a compact popover (`concept-window-opacity-popover`) anchored to the titlebar bottom-right (`.concept-window-titlebar` is now `position: relative`)
  - Popover contains an `<input type="range" min="30" max="100">` and a live percentage label
  - Slider range: 30–100 (0.3–1.0); never fully invisible
  - Opacity applied to `.concept-window-content` only — titlebar stays fully opaque for usability
  - When opacity < 1.0: `.concept-window-content--frosted` adds `backdrop-filter: blur(2px)` and an inset highlight ring; window `box-shadow` reduced proportionally for a "thin paper" feel
  - When opacity = 1.0: frosted class removed, `box-shadow` reset to CSS default
  - Popover closes on any `mousedown` outside the window (capture-phase listener)
  - `opacity` field persisted in open-windows storage; restored on page reload; re-applied after un-minimizing
  - `applyWindowOpacity()` also syncs the popover value label when called from bulk operations
  - **Global transparency slider** added to `RoadmapSettings.astro` — "Transparency:" label + range input (30–100) + live percentage display; persists to `eee-concept-window-global-opacity`; dispatches `concept-windows-global-opacity` CustomEvent with `{ opacity }` detail; `initSettingsEvents()` applies to all open windows immediately and syncs per-window sliders; new windows inherit the global default via `loadGlobalOpacity()` at open time

- `updateWindowButtonStates(win)` helper — centralises all button `disabled` toggling and icon-swap logic; called at the end of `collapseWindow`, `expandWindow`, `togglePin`, `toggleMaximize`, `minimizeWindow`, and `restoreWindow` to keep UI in sync with state
- `initSettingsEvents()` — new init function (called alongside `initTaskbarActions`) that registers all document-level CustomEvent listeners from `RoadmapSettings`
- `loadGlobalOpacity()` — reads `eee-concept-window-global-opacity` from localStorage, clamped to 0.3–1.0, with NaN/missing fallback to 1.0

### Changed
- `OpenWindow` interface: added `isCollapsed: boolean`, `isPinned: boolean`, `opacity: number`, `preCollapseHeight?: number`
- `SavedWindowState` interface: added `isCollapsed`, `isPinned`, `opacity` (all backward-compatible; old data defaults to `false`/`1.0`)
- `saveOpenWindows()`: persists all three new fields
- `restoreOpenWindows()`: applies collapse → pin → opacity → minimize/maximize in that order on restore
- `windowData` initialised with `isCollapsed: false`, `isPinned: false`, `opacity: loadGlobalOpacity()`
- `setupWindowEvents()`: registers collapse, pin, and opacity button listeners after existing maximize listener; also patches dblclick guard
- `setupDrag()` mouse + touch: `winData?.isMaximized || winData?.isPinned` guard
- `startResize()`: `winData?.isMaximized || winData?.isPinned` guard
- `restoreWindow()`: calls `applyWindowOpacity(win, win.opacity)` after `display: flex` (re-applies opacity lost during `display: none`)
- `RoadmapSettings.astro`: two new setting rows — "Windows: Pin All / Unpin All" and "Transparency: [slider] [value]"; script wires up CustomEvent dispatch and initialises global slider from localStorage

### localStorage keys
- `eee-open-windows-{trackSlug}` — existing key, now also stores `isCollapsed`, `isPinned`, `opacity` per window
- `eee-concept-window-global-opacity` — new; stores global transparency default (0.3–1.0)

---

## [0.22.9] - 2026-02-25

**Verification: remove inline status summary; add 0/3 badge + show/hide toggle**

### Removed
- **Compact status summary line** (`"Verified: Content · Missing: Resources, Pedagogy"`) no longer injected into topic cards — the badge tooltip already conveys this information on hover, so the line was redundant and wasted card space
- Associated `.verification-status-summary` CSS and the `body.verifier-panels-expanded` hide rule that suppressed it for verifiers

### Added
- **Red `0/3` badge** — topics with no verified aspects now receive a red `0/3` badge on their title (same tooltip showing all three aspects as `✗ not yet verified`); badge is hidden when the show/hide toggle is off
  - New CSS class `.verification-badge--none` (light: `#991b1b`/`#fee2e2`, dark: `#fca5a5`/translucent red)
- **Show/hide badges toggle** — a "◎ Hide badges / ◉ Show badges" button is injected next to the track-level verification summary (only when at least one topic is verified); preference persisted in `localStorage` under `verification-badges-hidden`; defaults to visible (no behaviour change for existing users)
  - When hidden: all `.verification-badge` and `.section-verification-count` elements are set to `display: none` via `body.verification-badges-hidden`
  - The verifier panel toggle (verifier/admin only) continues to appear below this toggle, unaffected

---

## [0.22.8] - 2026-02-25

**Custom tracks: official concept picker + Phase 5 mixed concept format**

### Added
- **Concept picker modal** in the custom track editor — "Browse Library" button opens a searchable modal next to each topic's concept input, with two tabs:
  - 📚 *Library* — search by name or filter by domain (12 domains, 392 concepts); click any result to add as an official library ref; results capped at 50 for performance
  - ✏️ *Custom* — type a free-form name to add a fully inline custom concept (existing text-input behaviour preserved)
- `public/data/concept-library.json` — concept library now served as a static asset at `/data/concept-library.json` (440 KB) for client-side fetching by the picker and ref resolver
- `scripts/build-concept-index.mjs` — also writes to `public/data/` on every `build:data` run, keeping the static asset in sync automatically with the source YAML
- New types in `src/types/custom-content.ts`:
  - `OfficialConceptRef` — `{ type: 'official', ref: string, name: string, notes?: string }` for library-backed concepts
  - `CustomConceptInline` — `{ type: 'custom', name: string, notes?: string }` for new-style inline concepts
  - `LegacyConceptEntry` — `{ name, notes?, notesHtml?, isCustom? }` union arm for existing Supabase data (no migration required)
  - `ConceptEntry` — union of all three, used in custom track topics

### Changed
- `src/pages/roadmaps/custom/index.astro`:
  - Editor concept pills for official library concepts now show a green `L` badge and a distinct green border, clearly distinguishing them from inline custom concepts
  - `buildConceptData()` is now async; loads and caches the library map on first call, resolves `type: 'official'` refs at view-time (user override notes take priority over library notes)
  - Concept input placeholder updated from `+ Add concept` to `Type name + Enter` to reflect that the library picker is now the primary path for official content

### Backward Compatible
- All existing custom tracks in Supabase (inline `{ name, notesHtml? }` format) continue to work without any data migration — legacy concepts fall through the `concept.name` branch in the resolver unchanged

---

## [0.22.7] - 2026-02-24

**Verification: compact read-only status summary visible to all users**

### Added
- `src/components/VerificationBadges.astro` — compact `.verification-status-summary` div injected into `.node-content` for any topic with at least one verified aspect
  - Format: `Verified: Content, Resources · Missing: Pedagogy`
  - Visible to all users (non-verifiers always see it; verifiers see it in collapsed panel mode)
  - Hidden when verifier panels are expanded (`body.verifier-panels-expanded .verification-status-summary { display: none }`) to avoid duplication with the full panel
  - Styled with `.verification-status-summary`: dashed top border, mono font, muted colour — matches existing verification UI palette

---

## [0.22.6] - 2026-02-24

**Verification: show all three aspects with ✓/✗ status in badge tooltip**

### Changed
- `src/components/VerificationBadges.astro` — badge tooltip now iterates all three aspects in order (`content`, `resources`, `pedagogy`) using `VERIFICATION_ASPECTS` constant
  - Verified aspect: `✓ <aspect>: <verifier_name> (<date>)`
  - Unverified aspect: `✗ <aspect>: not yet verified`
  - Previously only verified aspects were listed; now unverified aspects are visible so anyone hovering can see what's still missing

---

## [0.22.5] - 2026-02-24

**Verification: collapsible verifier panel with per-page toggle**

### Added
- `src/utils/verifierPanel.ts` — per-page expand/collapse toggle for the verifier panel
  - `VERIFIER_PANEL_EXPANDED_KEY` (`'verification-panel-expanded'`) stores preference in localStorage
  - On init, reads saved state and toggles `body.verifier-panels-expanded` class accordingly
  - Injects a `<button class="verification-panels-toggle">` immediately after `#track-verification-summary` in the track header
  - Button text: "↓ Show panels" (collapsed) / "↑ Collapse panels" (expanded); updates on click
- `src/components/VerificationBadges.astro` — CSS rules for panel state
  - `.verification-panels-toggle` — mono font, border button matching existing verification UI palette
  - `body:not(.verifier-panels-expanded) .verifier-panel { display: none }` — hides all panels by default
  - `body.verifier-panels-expanded .verification-status-summary { display: none }` — hides compact summary when panels are expanded (prep for v0.22.7)

---

## [0.22.3] - 2026-02-24

**Search: fix "undefined → undefined" for library concepts**

### Fixed
- `src/components/SearchBar.astro` — concept entries from the concept library (no `path`, `track`, or `topic` fields) were rendering "undefined → undefined" as their breadcrumb and producing broken `href="undefined"` links. Library concepts are silently skipped during result rendering (they are already covered by per-track entries that carry full navigation context). Added a belt-and-suspenders guard on the breadcrumb template to prevent undefined interpolation for any future pathless entries.

---

## [0.22.X] - 2026-02-23

**Content Verification System**

### Added
- `supabase/schema-verification.sql` — SQL schema for verification system (run in Supabase dashboard)
  - `public.user_roles` table: `admin` and `verifier` role assignments with `granted_by` audit trail
  - `public.verifications` table: per-aspect verification rows with soft-delete (`revoked_at`)
  - Partial unique index (`verifications_active_unique`): enforces one active verification per `(topic_key, aspect)` at a time
  - `public.has_role()` SECURITY DEFINER function used by RLS policies
  - RLS: `user_roles` readable/writable by admins only; `verifications` publicly readable (for badges), writable by verifiers/admins, revocable by admins only
- `src/types/verification.ts` — TypeScript types: `VerificationAspect` (`content | resources | pedagogy`), `UserRole`, `VerificationRow`, `UserRoleRow`, `TopicVerificationStatus`, `SectionVerificationSummary`, `TrackVerificationSummary`
- `src/utils/verification.ts` — Supabase helpers and pure computation functions
  - `currentUserHasRole(role)` — role check for the current session user
  - `fetchTrackVerifications(trackSlug)` — fetches all active verifications for a track (LIKE prefix query)
  - `buildTopicStatus(topicKey, rows)` — derives per-topic verification status from fetched rows (pure)
  - `buildSectionSummaries(trackSlug, sections, rows)` — section-level rollup counts (pure)
  - `buildTrackSummary(trackSlug, sections, rows)` — track-level rollup with `percent` and `is_fully_verified` (pure)
  - `verifyAspect(topicKey, aspect, verifierName)` — insert a verification row
  - `revokeVerification(verificationId)` — soft-delete via `revoked_at`
  - `listAllRoles()`, `grantRole(userId, role)`, `revokeRole(roleRowId)` — admin role management
- `src/components/VerificationBadges.astro` — client-side badge injection component
  - Fetches verifications on page load; injects `.verification-badge` into `.node-title` (green ✓ or amber partial)
  - `title` attribute tooltip: verifier name + date per aspect
  - Section-level `.section-verification-count` pills on `.section-title`
  - Track-level `#track-verification-summary` paragraph in track header
  - `<style is:global>` for all verification UI: badges, section pills, verifier panel, toast notifications
- `src/utils/verifierPanel.ts` — verifier panel DOM injection
  - Appended to `.node-content` for users with verifier/admin role (checked on page load)
  - Three aspect rows: checkbox + label + (if verified) verifier name/date metadata
  - Confirm dialog before recording a verification; optimistic UI with revert on failure
  - Admin-only ✕ revoke button per verified aspect
  - `showToast()` helper for success/error feedback
- `src/pages/admin.astro` — admin panel (client-side auth guard, same pattern as `profile.astro`)
  - Role management: table of all role assignments with Revoke button; grant form (UUID + role select)
  - Verification dashboard: parallel fetch of all tracks, table with coverage bar and percentage

### Changed
- `src/pages/roadmaps/[slug].astro` — added `<VerificationBadges>` component, `#track-verification-summary` paragraph, extracted `sections` variable to avoid duplicate `getRoadmap()` call
- `src/utils/roadmapInteractions.ts` — added async `initVerifierPanels()` call after `initCustomConcepts()`; lazily imports `verification.ts` and `verifierPanel.ts` so role checks only happen when Supabase is configured
- `src/pages/roadmaps/index.astro` — added client-side `initVerificationBadges()` that updates `.box-card__label` on track cards: `⚠ UNVERIFIED` → `X% VERIFIED` (amber) or `✓ VERIFIED` (green); added `.box-card__label--verified-partial` CSS class

---

## [0.21.X] - 2025-02-01

**Test Coverage & Code Quality**

### Added
- ESLint configuration with TypeScript and Astro support
  - `eslint.config.js` with flat config format
  - TypeScript-ESLint for type-aware linting
  - Astro plugin for `.astro` file support
  - Node.js globals configured for scripts
  - Vitest globals configured for test files
- Stylelint configuration for CSS linting (`.css` files + `<style>` blocks in `.astro` components)
  - `.stylelintrc.json` extending `stylelint-config-standard` and `stylelint-config-html`
  - Tailwind-aware: ignores `@tailwind`, `@apply`, `@layer`, `@screen`, `@config` at-rules and `theme()` function
  - Astro-aware: ignores `:global` pseudo-class, parses `<style>` blocks via `postcss-html`
  - BEM class pattern support (`--modifier`, `__element`)
  - Disabled rules: `no-descending-specificity`, `no-duplicate-selectors`, `declaration-block-single-line-max-declarations` (false positives with project patterns)
- New npm scripts: `lint`, `lint:fix`, `lint:css`, `lint:css:fix`
- Lint check added to pre-commit hook
- Lint step added to CI pipeline (GitHub Actions, runs after `build:data`, before tests)
- knip for detecting unused files, exports, and dependencies
- madge for circular dependency detection and dependency graph visualization
- Print mode for PDF export (`/roadmaps/print/[slug]/`)
  - Checkbox tree: select individual concepts, topics, sections, or entire track
  - Cascading selection (parent checks all children, indeterminate states)
  - Live preview of selected content with full details (descriptions, prerequisites, outcomes, concept notes with LaTeX, resources)
  - `@media print` styles: A4 layout, forced light mode, hidden controls, page break management
  - Minimal `PrintLayout.astro` without interactive elements (cursor, canvas)
  - Print button added to track pages
- Print mode for custom tracks (`/roadmaps/custom/print/?track=slug`)
  - Client-side rendering (custom tracks are dynamic, can't use static paths)
  - Loads track from Supabase, parses concept notes with `marked` + KaTeX client-side
  - Same checkbox tree, cascading selection, and live preview as official tracks
  - Same A4 print styles, forced light mode, and page break management
  - Print button added to custom track view header
- Field-level toggles in print sidebar (both official and custom tracks)
  - Checkboxes to show/hide: Description, Prerequisites, Outcomes, Concept Notes, Resources
  - `data-print-field` attributes on all togglable content elements
  - Applies globally to all selected items in preview and print output
- 2-column layout toggle in print mode (both official and custom tracks)
  - Optional multi-column layout for denser output
  - `column-fill: auto` in print media (fills first column before overflowing to second)
- Unit tests for sync/auth functionality (`src/lib/sync.test.ts`)
  - 63 tests covering all 12 exported functions in `sync.ts`
  - Mocked Supabase client with chainable query builder
  - Tests for: auth session handling, cloud progress CRUD, localStorage helpers, merge logic, login sync, pull-and-merge, page-load sync, debounced queueSync, custom content load/save
  - 100% code coverage on `sync.ts` (statements, branches, functions, lines)
  - Vitest coverage config updated to include `src/lib/**/*.ts`
- Automated accessibility (a11y) tests using `@axe-core/playwright`
  - 11 tests scanning 7 pages + 4 interactive states for WCAG 2.1 AA compliance
  - Reusable `checkA11y()` helper with tag filtering, exclude selectors, and rule disabling
  - Tests: homepage, roadmaps index, fundamentals, core, glossary, about, custom tracks
  - Interactive state tests: expanded node, dark mode, search modal, settings panel
- Unit tests for 4 previously untested utility files (85 new tests, 100% coverage)
  - `trackColors.test.ts` — 11 tests: palette colors, HSL overflow, hue wrapping, color map
  - `parseNotesClient.test.ts` — 25 tests: markdown, images, PDFs, LaTeX, client-side differences
  - `renderRoadmap.test.ts` — 24 tests: sections, topics, prerequisites, outcomes, concepts, resources
  - `wrapGlossaryTerms.test.ts` — 25 tests: text wrapping, HTML skip tags, deduplication, term lookup
- Inline concept notes editor in track editor
  - Click a concept pill to open an inline markdown textarea for `concept.notes`
  - Distinct from the personal conceptNotes overlay (edits the track structure directly)
  - Visual indicator: copper border and dot marker on concepts with notes
  - Toggle open/close; one editor per topic at a time
  - Notes saved as part of the track JSON (persists with track to Supabase)
- Shared print utilities
  - `src/styles/print.css` — shared print CSS for both official and custom print modes
  - `src/utils/printUtils.ts` — shared JS: `initPrintCheckboxes()`, `initFieldToggles()`, `initHighContrastToggle()`, `initSectionBreaksToggle()`, `initLayoutMode()`, `initProgressFilters()`, `initPdfQrCodes()`, `initResourceQrCodes()`, `initQrDisplayOptions()`
  - Eliminates ~500 lines of duplicated CSS/JS between `PrintRoadmap.astro` and `custom/print.astro`
- High contrast mode in print (both official and custom tracks)
  - Checkbox toggle: "High contrast (no gray)" in print sidebar
  - Overrides `--color-text-muted`, `--color-border`, `--color-bg-grid` to solid black/dark values
  - Works in both screen preview and `@media print` output
  - Useful for printers that render gray text as blurry
- A5 booklet printing mode (both official and custom tracks)
  - Layout radio group: Normal (A4), 2-column (A4), Booklet A5 (double-sided), Booklet A5 (single-sided)
  - Two-step workflow: (1) save content as A5 PDF via browser print dialog, (2) upload PDF for booklet imposition
  - Client-side PDF conversion using pdf-lib: embeds A5 pages 2-up on A4 landscape with correct booklet page ordering
  - Booklet imposition algorithm: pads to multiple of 4, reorders pages so folding produces sequential reading order
  - Double-sided mode: interleaved front/back sheet order for duplex printing
  - Single-sided mode: all fronts first, then all backs reversed (print, flip stack, print again)
  - Dynamic `@page { size: A5 }` injection when booklet mode is active
  - Step-by-step UI with numbered badges and status messages
  - Automatic download of converted booklet PDF
- Section page breaks toggle in print mode (both official and custom tracks)
  - Checkbox: "New page per section" in print sidebar Options
  - Normal/booklet layout: `break-before: page` between sections
  - 2-column layout: `break-before: column` between sections (forces new column instead of new page)
  - Toggles `.print-section-breaks` class on `#print-content`
- Progress-based quick-select filters in print mode (both official and custom tracks)
  - "Quick select" section in print sidebar with three checkboxes: Completed (✓), Highlighted (★), Incomplete
  - Union logic: concept selected if it matches ANY active filter (e.g. checking both Completed and Highlighted selects all concepts that are either)
  - Unchecking all filters resets to clean slate (all concepts unchecked)
  - Reads progress from `createProgressStore('eee-progress-v2')` — same localStorage data used by the main roadmap
  - Cascades selection up through topic → section → select-all checkboxes via shared `updateParentStates()`
  - `initPrintCheckboxes()` now returns `{ updateParentStates, updatePreview }` for external callers
- QR codes for PDF embeds in print mode (both official and custom tracks)
  - PDF embeds (previously hidden with `display: none` in print) now show a QR code linking to the original source URL
  - QR code generated client-side using `qrcode` package (`QRCode.toDataURL()`)
  - Displays original PDF URL as text below QR code
  - Shows hosted site URL (`eee-roadmap.muhammadhazimiyusri.uk/pdfs/...`) as fallback text when available
  - `data-pdf-url` attribute added to `.notes-pdf-embed` divs in both `parseNotes.ts` (build-time) and `parseNotesClient.ts` (client-side)
  - Custom track print page configures `marked` image renderer with `data-pdf-url` for PDF embeds
  - QR visible in both screen preview and print output; iframe and resizer hidden in print context
- QR codes for resource links in print mode (both official and custom tracks)
  - Each resource `<li>` with `data-resource-url` gets a QR code generated client-side via `qrcode` package
  - Fallback URL points to the topic page on the hosted site (official: `/roadmaps/{slug}/#topicId`, custom: `/roadmaps/custom/?track={slug}#topicId`)
  - `data-resource-url` and `data-topic-id` attributes added to resource list items in both `PrintRoadmap.astro` and `custom/print.astro`
  - Custom track print page sets `data-track-slug` and `data-track-type="custom"` on `.print-page` for correct fallback URL generation
- QR/URL display options in print mode (both official and custom tracks)
  - Two dropdown selects in print sidebar Options section: "PDF links" and "Resource links"
  - Four modes per dropdown: QR + URL (default for PDFs), QR only, URL only, Hidden
  - Resource links default to "URL only" (QR generated but hidden until mode changed)
  - CSS data-attribute selectors (`[data-pdf-qr-mode]`, `[data-resource-qr-mode]`) control visibility of QR images, URL text, and full QR containers
  - "Show fallback URL" checkbox toggles `.hide-fallback-url` class to hide/show hosted-site fallback URLs on both PDF and resource QR codes
  - QR-only mode for resources: compact flex-wrap layout with centered labels and inline QR codes
  - QR-only mode for PDFs: inline-flex layout for side-by-side QR display within concept notes
  - `initQrDisplayOptions()` in `printUtils.ts` wires up dropdowns and checkbox, sets data attributes on `.print-page`
  - `initResourceQrCodes()` in `printUtils.ts` generates QR codes for all resource links
- Table styling in print concept notes
  - `border-collapse`, tight padding, header row background
  - Eliminates excessive whitespace before tables in printed output
- Delete custom tracks
  - Delete button on custom track cards (appears on hover, top-right corner)
  - Delete button on custom track view page header (red outline styling)
  - Confirmation modal with track name and permanent deletion warning
  - Cleans up all associated data: track, custom concepts, and concept notes
  - Dismiss via Cancel button, backdrop click, or Escape key
- Lighthouse performance optimisation
  - Conditional `needsKatex` prop on `Layout.astro` — KaTeX CDN CSS only loaded on pages that use math (homepage, track pages, glossary, custom tracks); all other pages skip it entirely
  - Non-render-blocking KaTeX CSS using `media="print" onload="this.media='all'"` pattern with `<noscript>` fallback
  - Non-render-blocking Google Fonts using preload + media swap pattern (both `Layout.astro` and `PrintLayout.astro`)
  - `<meta name="theme-color">` for light (`#f5f5f0`) and dark (`#1a1a18`) modes (both layouts)
  - `<link rel="canonical">` on all pages using `Astro.url.pathname` + `Astro.site`
  - Dynamic Open Graph meta tags: `og:title`, `og:description`, `og:url` now use per-page `title`/`description` props instead of hardcoded homepage values
  - `<meta name="robots" content="noindex, nofollow">` on `PrintLayout.astro` (print pages shouldn't be indexed)
  - `public/robots.txt` with sitemap reference
  - `@astrojs/sitemap` integration — generates `sitemap-index.xml` at build time
  - `compressHTML: true` in Astro config — strips whitespace/comments from HTML output
  - `prefetch: { defaultStrategy: 'viewport' }` in Astro config — prefetches links as they enter the viewport
  - Skip-to-content accessibility link (`<a href="#main-content" class="skip-link">`) as first child of `<body>` in `Layout.astro`
  - `id="main-content"` added to `<main>` element on all 13 pages
  - `.skip-link` CSS in `global.css`: visually hidden by default, visible on focus (keyboard navigation)
  - Explicit `width="600" height="400"` on concept note images in `parseNotes.ts`, `parseNotesClient.ts`, and `custom/print.astro` to prevent CLS (Cumulative Layout Shift)
  - `.notes-image` CSS rule in `global.css`: `max-width: 100%; height: auto; object-fit: contain`
  - Print-specific image CSS override (`width: auto; height: auto` in `print.css`) to prevent empty spaces from broken images reserving 600x400 space
- Lighthouse results (local Lighthouse CLI, Astro preview server):
  - Homepage: Performance 35 → 69 (+34), FCP 13.2s → 4.8s, LCP 19.5s → 5.1s, TBT 870ms → 20ms, SEO 90 → 92
  - Fundamentals: Performance 55 → 56, FCP 27.1s → 10.5s, LCP 36.4s → 10.5s, SEO 90 → 92

### Fixed
- 9 broken Wikimedia Commons image URLs in `advanced-power-system-analysis.yaml`
  - Filenames were non-existent on Commons (AI-generated guesses)
  - Replaced with verified filenames: `Threephaseshortcircuit.svg`, `Short_Circuit_Current.svg`, `Symmetrical_components_three_phase.svg`, `Delta-Wye_Transformer.png`, `Welding-electric-arc.svg`, `Warnzeichen_Störlichtbogen_-_Fehlerlichtbogen.svg`, `Stator_and_rotor_by_Zureks.JPG`, `Motor_internals.JPG`
  - Reused `Electrical_Substation.JPG` where no direct replacement found
- Deprecated `word-break: break-word` in profile.astro replaced with `overflow-wrap: break-word`
- Duplicate `mask-image` property in RoadmapGraph.astro (created by Stylelint auto-fix removing `-webkit-` prefix)
- Custom track concept notes lost on page reload
  - `buildConceptData()` only read from track structure, never merged `conceptNotes` from Supabase
  - Now merges user-edited conceptNotes over track structure notes; caches `window.conceptNotes` early
- Concept window showing raw markdown instead of rendered HTML on custom tracks
  - `buildConceptData()` stored `concept.notes` without parsing through `parseNotesClient`
  - Now parses all notes (track structure and conceptNotes) through `marked` + KaTeX before display
- Print mode not showing user-edited concept notes on custom tracks
  - `conceptNotesMap` only read from track structure; now also merges `content.conceptNotes` from Supabase
- Missing `</section>` closing tag in profile.astro (parsing error)
- Unused imports converted to type-only imports
- `let` → `const` for never-reassigned variables
- Empty catch blocks now allowed (common pattern)
- Flaky Playwright tests in CI (race condition)
  - Added `data-js-ready` attribute to signal JS initialization
  - Tests now wait for JS ready instead of `networkidle`
  - Persistence tests handle already-expanded nodes after reload
- Print layout: page 1 entirely wasted (title header alone, content pushed to page 2)
  - Removed `break-inside: avoid-column` from `.print-two-col .print-section`
  - Large sections no longer pushed entirely to next page; individual topics retain their own break rules
- Print layout: 2-column mode forces balanced columns on last page
  - Added `column-fill: auto` in `@media print` so content fills first column fully before overflowing
- Accessibility: unlabeled `<select>` elements in settings panel and demo component
  - Changed `<span>` to `<label for="...">` on 4 select elements (`interaction-mode`, `prereq-link-behavior`, `demo-interaction-mode`, `demo-prereq-behavior`)
- Accessibility: invalid `aria-expanded` on glossary tooltip spans
  - Tippy.js adds `aria-expanded` to trigger elements; `<span>` without a role makes this invalid
  - Added `role="button" tabindex="0"` to glossary-link spans (also makes them keyboard-navigable)
- Accessibility: insufficient color contrast on primary buttons in dark mode
  - White text on `#5fa830` green gave 2.94:1 contrast (needs 4.5:1 for WCAG AA)
  - Darkened to `#3a7a1a` in dark mode (5.26:1 contrast)

### Dependencies
- Added `pdf-lib` for client-side PDF manipulation (booklet imposition)
- Added `qrcode` (+ `@types/qrcode`) for client-side QR code generation in print mode
- Added `@astrojs/sitemap` v3.2.1 for automatic sitemap generation at build time

### Changed
- `npm run lint` now runs both ESLint and Stylelint sequentially
- CSS modernized across all components via Stylelint auto-fix (~130 violations)
  - `rgba()` → `rgb()` with modern color-function notation
  - Alpha values: decimal → percentage (`0.5` → `50%`)
  - Hex colors shortened where possible (`#ffffff` → `#fff`)
  - Media queries: `(max-width: ...)` → context range notation
  - Redundant shorthand values removed (`0 0 1.5rem 0` → `0 0 1.5rem`)
  - Longhand properties collapsed to shorthands where applicable (`inset`)
  - `-webkit-mask-image` vendor prefix removed (unprefixed `mask-image` sufficient)
- CSS design token system introduced in `global.css` `:root`
  - `--font-mono`: single source of truth for the IBM Plex Mono font stack (was hardcoded 115 times across 17 files)
  - `--font-body`: system sans-serif font stack for body text
  - `--overlay-light` / `--overlay-dark`: semi-transparent surface backgrounds (replaces duplicate `rgba()` values)
- All 115 `font-family: "IBM Plex Mono", monospace` declarations replaced with `var(--font-mono)` across 17 files
  - `global.css` (12), `print.css` (10), and 15 Astro component/page files (93)
  - Both double-quoted (`"IBM Plex Mono"`) and single-quoted (`'IBM Plex Mono'`) variants normalised
- Duplicate overlay backgrounds consolidated with design tokens
  - `.track` and `.node-content` light/dark backgrounds now use `var(--overlay-light)` / `var(--overlay-dark)`
- Label styling pattern deduplicated via grouped selectors
  - `global.css`: `.section-num`, `.resources-label`, `.prereqs-label`, `.outcomes-label` share mono/small/muted base
  - `print.css`: `.print-back-link`, `.print-meta` share mono/small/muted base
- Pill/tag base styles extracted into shared `.concept-pill, .prereq-tag` grouped selector
  - `font-family`, `font-size`, `padding` defined once; unique styles remain on individual selectors
- `.collapse-toggle` and `.collapse-icon` identical `transition: transform 0.15s ease` consolidated into grouped selector
- Print mode: field-level toggles and 2-column layout now available for official tracks (previously custom-only)
  - `PrintRoadmap.astro` updated with sidebar controls, `data-print-field` attributes, `#print-content` wrapper
- Print layout spacing tightened and normalised across both print modes
  - Reduced margins on sections, topics, header, fields, concept notes
  - Topics now break across pages (`break-inside: auto`) — headers stay with content (`break-after: avoid`)
  - Both official and custom print now share identical CSS from `src/styles/print.css`
- Track editor concept hint changed from "add notes via concept window after saving" to "click concept to edit notes"
- `PrintRoadmap.astro` changed from scoped `<style>` to `<style is:global>` with shared CSS import
- Print sidebar layout toggle: single 2-column checkbox replaced with radio group (Normal A4, 2-column A4, Booklet A5 double-sided, Booklet A5 single-sided)
- `initColumnToggle()` deprecated (no-op stub); replaced by `initLayoutMode()` which handles all layout modes including booklet
- `initPrintCheckboxes()` return type changed from `void` to `{ updateParentStates, updatePreview }` so progress filters can trigger parent state cascading and preview updates
- PDF embeds in print: changed from `display: none` (hidden entirely) to showing QR code with source URL; iframe and resizer hidden separately
- Print sidebar Options: added two dropdown selects (PDF links, Resource links) and a "Show fallback URL" checkbox alongside existing toggles
- Print sidebar Options now uses `.print-select-item` class for dropdown styling (flex-row, mono font, bordered select)
- `Layout.astro` now accepts `needsKatex` prop (default `false`); KaTeX CDN CSS only included when `true`
- `Layout.astro` KaTeX CSS changed from render-blocking `<link rel="stylesheet">` to non-render-blocking `media="print" onload` pattern
- `Layout.astro` Google Fonts changed from render-blocking to non-render-blocking (preload + `media="print" onload` with `<noscript>` fallback)
- `Layout.astro` OG meta tags now use per-page `title` and `description` props (were hardcoded to homepage values)
- `PrintLayout.astro` Google Fonts changed from render-blocking to non-render-blocking
- `PrintLayout.astro` KaTeX CSS kept render-blocking (print pages are `noindex`, correct rendering matters more than load speed)
- Concept note images now include `width="600" height="400"` HTML attributes for CLS prevention
- Print mode images override `width`/`height` with `auto` via CSS to prevent empty spaces from broken external images

### Removed
- Unused `EXCLUDE_FILES` variable in build-glossary.mjs
- Duplicated print CSS from `PrintRoadmap.astro` and `custom/print.astro` (replaced by shared `src/styles/print.css`)
- Duplicated checkbox cascading JS from both print components (replaced by `src/utils/printUtils.ts`)
- Duplicate `.swipe-trail-canvas` styles from `global.css` (already defined in `Layout.astro`)
- Empty no-op `.concept-pill {}` rule with stale `/* Extends .pill from global.css */` comment
- Redundant individual `font-family`, `font-size`, `color` declarations from `.resources-label`, `.prereqs-label`, `.outcomes-label`, `.print-meta` (now in grouped selectors)
- Redundant `font-family`, `font-size`, `padding` from `.prereq-tag` (now in shared pill/tag base)
- Global render-blocking KaTeX CDN `<link>` from `Layout.astro` (was loaded on every page; now conditional via `needsKatex` prop)

### Technical Notes
- 140 `any` type warnings remain (to be addressed incrementally)
- ESLint configured to allow underscore-prefixed unused variables
- Type definition files (`.d.ts`) excluded from unused-vars rule


## [0.20.X] - 2025-01-22

**Custom Tracks & Editor (WIP)**

### Added
- Custom content storage in Supabase
  - `custom_content` JSONB column in `user_progress` table
  - 500KB per-user storage limit enforced via database constraint
- Custom concept notes on existing tracks
  - Users can add personal notes to any topic (requires sign-in)
  - Distinct styling: dashed border with pencil icon prefix
  - Full ConceptWindow support (markdown, LaTeX, images)
- Custom tracks display on `/roadmaps/` page
  - "My Custom Tracks" section at bottom (only visible when signed in)
  - Dashed border card style with "CUSTOM" badge
  - "Create New Track" card for quick access to editor
- Custom track detail page (`/roadmaps/custom/?track=slug`)
  - Client-side rendering from Supabase data
  - Full roadmap interactivity (expand/collapse, progress tracking, tools mode)
- Custom track editor (`/roadmaps/custom/?track=slug&edit=true` or `?new=true`)
  - Edit/Preview toggle with live preview
  - Meta fields: title, description, icon, category, order
  - Sections: add, remove, edit title (ID auto-generated from title)
  - Topics: add, remove, edit title and description (ID auto-generated from title)
  - Concepts: add (Enter key), remove (names only, notes edited separately)
  - Resources: add (label + URL), remove, clickable links
  - Prerequisites: cascading dropdown picker (track → section → topic)
  - Validation: required fields, duplicate track detection
  - Save to Supabase with redirect to view mode
- Prerequisite picker modal
  - Select from official tracks and custom tracks
  - Cascading dropdowns: track → section → topic
  - Optional custom display label
  - Live preview of prerequisite string
- TypeScript types for custom content (`src/types/custom-content.ts`)
- Custom content utilities (`src/utils/customContent.ts`)
  - `injectCustomConcepts()` - adds custom notes to existing tracks
  - `injectCustomTracks()` - renders custom tracks on browse page
- Concept Notes Editor inside ConceptWindow
  - Edit button (pencil icon) in window titlebar
  - Markdown editor with Cancel/Save buttons
  - Full markdown support: bold, italic, LaTeX equations, images, PDFs
  - Two editing modes:
    - Official concepts: User notes appear above original content with "YOUR NOTES" label
    - Custom concepts: Full content editing (replaces entire content)
  - Notes stored as markdown in `conceptNotes`, parsed on display
  - Dynamic tooltips: "Add notes" vs "Edit notes" based on state
  - Helpful placeholder for empty custom concepts with edit hint
- Add custom concepts to official tracks
  - "+" button at end of concept lists (visible when signed in)
  - Modal dialog for entering concept name
  - Duplicate name validation
  - Custom concepts styled with dashed border and pencil icon
- Client-side markdown parser (`src/utils/parseNotesClient.ts`)
  - Separate from build-time parser (no Node.js dependencies)
  - Supports KaTeX for LaTeX equations
  - Supports images and PDF embeds
- UX improvements for concept editing
  - Helpful placeholder for empty custom concepts with edit hint
  - Hint in track editor: "add notes via concept window after saving"
- Export custom track as JSON
  - "↑ Export" button on custom track view page
  - Downloads `{slug}.json` with meta, sections, and conceptNotes
- Import custom track from JSON
  - "↓ Import" button on Create New Track card
  - Validates file structure before importing
  - Opens editor in Import mode with data pre-filled
  - Supports conceptNotes from exported tracks
- Drag-and-drop reordering in track editor
  - SortableJS integration for smooth drag experience
  - Drag handle icon (⠿) for sections and topics
  - Auto-scroll while dragging near edges
  - Touch/mobile support
- Collapsible sections and topics in track editor
  - Toggle arrows to collapse/expand content
  - Collapse state preserved during edits
  - Makes reordering easier with many items
- Client-side markdown parser (`src/utils/parseNotesClient.ts`)
  - Separate from build-time parser (no Node.js dependencies)
  - Supports KaTeX for LaTeX equations
  - Supports images and PDF embeds

### Changed
- New sections/topics start with empty title and auto-focus for immediate editing
- Track editor concepts field includes hint: "add notes via concept window after saving" (later changed to "click concept to edit notes" in v0.21)
- Create New Track card now shows "New" and "Import" buttons

### Fixed
- Add Section button not working when sections list is empty
  - Caused by early return before binding event handlers
- Add Section button creating duplicate sections (event listener stacking)
- Mobile: Edit button in ConceptWindow not responding to touch (drag handler intercepting)
- Prereq picker failing when custom tracks contain null items
- Custom tracks with null items in sections not loading

### Technical Notes
- Custom concepts parsed to HTML at save time (not runtime) for performance
- Reuses existing ConceptWindows and progress tracking infrastructure
- Client-side injection after auth state resolves
- Custom tracks skip glossary term wrapping (simpler, user knows their own terms)
- Editor state is mutable object passed through functions, re-renders on structural changes
- Official tracks data passed to client via Astro `define:vars` for prerequisite picker


## [0.19.X] - 2025-01-17

**Roadmap Graph View**

### Added
- Interactive graph visualization on homepage showing topic connections
  - Cytoscape.js with dagre hierarchical layout
  - Topics as nodes, prerequisites as edges
  - Tracks as colored compound parent nodes
  - Click topic to navigate to roadmap
  - Pan and zoom enabled
  - Fullscreen modal for mobile (tap to explore)
  - Fullscreen button for desktop
  - Dark mode support with adaptive colors
  - Text labels with background for readability
- Graph data build script (`scripts/build-graph-data.mjs`)
  - Extracts nodes from all tracks
  - Parses prerequisite links as edges
  - Generates `src/data/graph-data.json`
- Dynamic track colors utility (`src/utils/trackColors.ts`)
  - Curated 8-color palette for first 8 tracks
  - HSL rotation for overflow tracks
  - Consistent colors across graph and track cards
- Progress status visualization on graph nodes
  - Completed topics: hollow ring style (white/dark center with colored border)
  - Important topics: yellow glow effect (underlay)
  - Combined state supported
  - Legend below graph explaining node states
- Per-track mini graph on each roadmap page
  - Shows current track topics with cross-track prerequisites
  - Current track nodes prominent, other tracks dimmed
  - Click topic to scroll (same track) or navigate (cross-track)
  - Fullscreen modal support
  - Dynamic legend with track-specific colors
  - Conic gradient for "Other tracks" legend icon
- Track filter pills on homepage graph
  - Toggle visibility per track
  - "All" button to show all tracks
  - Horizontal scroll for many tracks
  - Filter state persisted to localStorage
  - Animated layout transition when filtering

### Changed
- Track cards now use dynamic colors via CSS custom property `--track-color`
- Removed hardcoded `data-level` color system from Tracks.astro and global.css
- Build chain: `build:data` now includes graph data generation
- Graph node styling: larger nodes (22px), text backgrounds, track titles positioned above boxes

### Technical Notes
- Cytoscape.js + cytoscape-dagre for graph layout
- Custom type declaration for cytoscape-dagre (`src/types/cytoscape-dagre.d.ts`)
- Graph data excluded from roadmap loader, search index, and glossary scripts


## [0.18.X] - 2025-01-17

**Profile & Progress Visualization**

### Added
- Profile page (`/profile/`) with progress visualization
  - Works for guests (localStorage) and signed-in users (cloud sync)
  - Overall progress with copper-styled progress bar
  - Per-track progress cards linking to each track
  - User info section (avatar, name, email when signed in)
  - Sign-in prompt for guests
- Import/export progress as JSON
  - Export downloads `eee-progress.json` with version and timestamp
  - Import shows dialog with Merge (add to existing) or Replace (overwrite) options
  - Syncs to cloud automatically after import if signed in
- Privacy Policy page (`/privacy/`)
- Auth dropdown for guests (split button: Sign in + View Profile)
- "View Profile" link in signed-in user dropdown

### Changed
- Auth button now shows "Sign in" with dropdown toggle for guests
- Footer includes Privacy link

### Fixed
- Mobile: sign-in button text now visible (was hidden)
- Mobile: auth button positioned at top-right of header
- Mobile: search bar expands to fill width
- Sync on page refresh (pulls cloud changes without logout/login)
- Tools mode: drawing constrained to interactive areas only (normal scroll works outside)


## [0.17.X] - 2025-01-12

**Cross-Device Sync**

### Added
- Google OAuth authentication via Supabase
- Cross-device progress synchronization
  - Progress stored in PostgreSQL database
  - Real-time sync on every change (debounced)
  - Union merge on login (combines local + cloud, nothing lost)
- Login/logout button in header with dropdown menu
  - Loading spinner during auth
  - Avatar with user initial when logged in
  - Email display in dropdown
  - Responsive design (icon-only on mobile)
- Supabase client library (`src/lib/supabase.ts`)
- Sync utilities (`src/lib/sync.ts`)
- Environment variables for Supabase configuration
- Duplicate topic ID validation in build script

### Changed
- `npm run validate` now checks for duplicate topic IDs across tracks
- Renamed `power-quality` to `dg-power-quality` in distributed-generation track

### Fixed
- Supabase client gracefully handles missing env vars (no blocking requests)
- Auth button hidden when Supabase not configured
- Playwright tests no longer timeout due to Supabase background requests

### Technical Notes
- Auth uses Supabase's built-in Google OAuth provider
- Progress stored as JSONB in `user_progress` table
- Row Level Security ensures users only access own data
- Sync debounced to 1 second to reduce API calls
- Requires `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` env vars
- Auth button uses `data-state` attribute for CSS-based state management


## [0.16.X] - 2025-01-11

**ConceptWindows Persistence**

### Added
- Open windows now persist across page refreshes
  - Saves window IDs, minimized/maximized state to localStorage
  - Restores windows automatically on page load
  - Per-track storage (each track remembers its own windows)
- Taskbar enhancements
  - Now visible when any window is open (not just minimized)
  - "Minimize all" button to quickly minimize all open windows
  - "Close all" button to close all windows at once
  - Labels auto-hide when taskbar is compact (3+ minimized windows)
  - Pulsing glow on first appearance to draw attention
  - Preferences panel shifts up when taskbar is visible
- Settings panel UX improvements
  - Mobile: panel defaults to closed with pulsing glow on button
  - Desktop: panel defaults to open with pulsing glow to indicate it can be closed
  - Glow disabled for returning users who have interacted before

### Technical Notes
- Window state saved on open, close, minimize, restore, and maximize
- Storage key includes track slug: `eee-open-windows-{trackSlug}`
- Position/size persistence was already implemented in v0.11; this adds session continuity
- Body class `has-taskbar` used to shift Preferences panel position


## [0.15.X] - 2025-01-10

**Glossary & Acronyms**

### Added
- Glossary data source (`content/_glossary.yaml`)
- 100+ EEE terms and acronyms with definitions
- `/glossary/` page with:
  - A-Z alphabet navigation (disabled letters grayed out)
  - Real-time search/filter with count
  - 2-column responsive layout
  - Category tags per term
  - "See also" cross-references (clickable links)
  - "Appears in" reverse index (expandable, "Show all" button)
  - Hash navigation with highlight animation
- Build script (`scripts/build-glossary.mjs`):
  - Parses YAML to JSON with slugified IDs
  - Scans all roadmap JSON for term occurrences
  - Generates reverse index (`appears_in`) automatically
- Glossary integrated into global search:
  - New "Glossary Terms" group (appears first in results)
  - Searches term names, acronyms, and definitions
  - Links to `/glossary/#term-id`
- Auto-linking glossary terms in roadmap content:
  - Build-time term wrapping (`wrapGlossaryTerms.ts`)
  - Descriptions, outcomes, and concept notes
  - Dotted underline styling (`.glossary-link`)
  - Tippy.js tooltips on hover with:
    - Term name and acronyms
    - Definition preview (truncated)
    - Client-side KaTeX rendering for LaTeX
    - "View in glossary" link (opens new tab)
  - ConceptWindows dispatch `concept-window-opened` event for re-init
- Glossary link added to Footer
- LaTeX/KaTeX support in definitions (glossary page + tooltips)

### Changed
- `build:data` now chains: YAML → JSON → Glossary → Search Index
- `build-data.mjs` excludes `_glossary` from roadmap processing
- `validate.mjs` excludes `_glossary` from validation
- `src/data/index.ts` excludes `_glossary.json` from track loader
- Search index includes glossary entries
- Fuse.js config updated with `acronyms` and `definition` keys

### Technical Notes
- Build-time term wrapping via `src/utils/wrapGlossaryTerms.ts`
- `parseNotes.ts` imports `wrapTermsInHtml` for concept notes
- Tippy.js + KaTeX loaded as ES modules in `GlossaryTooltips.astro`
- Client-side LaTeX rendering in tooltips (not build-time)
- Astro's `define:vars` passes terms to inline script, module script imports libs


## [0.14.X] - 2025-01-09

**Personal Progress Filters**

### Added
- Progress filter component (`ProgressFilter.astro`)
- `/roadmaps/` page: filter tracks by has-incomplete/has-highlighted
- Build-time concept key injection for instant runtime filtering
- Combined category + progress filtering
- Roadmap page: Expand All / Collapse All buttons
- Roadmap page: Focus buttons (incomplete/highlighted) with glow effect
- Auto-scroll to first matching topic on focus
- Smart settings panel persistence (remembers state, auto-opens after 24h)
- "Keep this panel closed" option to override auto-open
- Per-topic expand/collapse state persistence (per-track localStorage)

## [0.13.X] - 2025-01-08

**Search & Discovery**

### Added
- `/roadmaps/` index page with browse all tracks
- Box card design with lid opening animation on hover
- "UNVERIFIED" label badge on track cards
- PCB-themed modal for track preview
  - Green solder mask background with copper traces
  - 45° angle trace routing (corners, edges, vias)
  - Mounting holes and decorative elements
- Section headers styled as IC chips with pins
- Topics as SMD components with solder pads
- RGB LED animation on title chip hover
- Electric flow sweep effect on chip hover
- Section LED lights up on hover (color varies by index)
- Clickable sections/topics linking directly to anchors
- Mobile: double-tap to open with hint popup
- Notebook-themed track cards on homepage
  - Subtle paper lines effect
  - Color-coded left border (copper/pcb-green/dark)
  - Border thickens on hover
- Global search modal (`Ctrl+K` or click)
  - Fuse.js fuzzy matching
  - Results grouped by type: tracks → topics → concepts
  - Breadcrumb context showing track/topic hierarchy
  - Responsive trigger (full hint desktop, short mobile)
- Search index build script (`npm run build:search`)
- Dynamic Hero stats (concepts, topics, tracks from data)
- Full-text search in concept notes (Phase 2)
- Highlighted snippets showing match context in search results
- "In notes" badge for matches found in concept content
- Exact match boosting (name matches rank higher than note matches)
- Version bump script (`npm run version:bump`)
- Pre-commit hooks via Husky (build:data, validate, check-links, test:all)
- JSON schema updated with `order` property for track meta
- Track filtering by category on `/roadmaps/` page
- Filter buttons derived dynamically from track metadata
- Deep links to concepts from search (auto-opens concept window)
- URL format: `/roadmaps/track/?concept=Name#topic-id`
- Boxed/Unboxed view toggle on `/roadmaps/` page
- Unboxed view shows inline PCB layout with all sections and topics
- View hint text updates based on current mode
- Shipping label styled category filters with stamp checkmark

### Changed
- Hero section stats computed at build time from YAML
- Header: removed "(WORK IN PROGRESS)" text
- `npm run build:data` chains search index generation
- Data loader excludes `search-index.json` from roadmap glob

### Fixed
- Section title color visibility in PCB modal
- Added `id` to roadmap sections for anchor links
- Use `is:global` for dynamically generated modal content


## [0.12.X] - 2025-01-06

**Custom Roadmaps & Self-Hosting**

### Added
- YAML-based roadmap content (`content/*.yaml`)
- Automatic YAML → JSON build pipeline
- JSON Schema for roadmap validation (`roadmap.schema.json`)
- `content/sample.yaml` — human-readable template for contributors
- `src/data/sample.json` — example JSON output for reference
- `npm run validate` — CLI schema validator for YAML files
- New track: `distributed-generation` (domestic microgeneration & grid integration)
- Track metadata system (`meta:` block in YAML)
  - `title`, `description`, `icon`, `featured`, `category`, `order`
  - Defaults applied automatically if not specified
- Lucide icons for track display (`@lucide/astro`)
- Fully dynamic track discovery — no manual route config needed

### Changed
- Migrated roadmap data from TypeScript to YAML
- YAML structure now uses `meta:` + `sections:` format
- `[slug].astro` generates routes dynamically from data
- `Tracks.astro` reads from data instead of hardcoded array
- Updated schema, types, and data loader for new structure
- README.md: consolidated YAML docs, links to CONTRIBUTING.md
- CONTRIBUTING.md: updated format examples, marked as authoritative

### Removed
- `src/data/fundamentals.ts`, `core.ts`, `advanced.ts` (replaced by YAML)
- Hardcoded track definitions in components

### Developer Experience
- Contributors edit human-readable YAML instead of TypeScript
- New tracks auto-discovered without code changes
- Build script runs automatically on `npm run dev`
- Single source of truth for YAML documentation


## [0.11.X] - 2025-12-28

**Notes & Deep-dives**

### Added
- Concept Windows system for displaying notes and PDFs
  - Draggable windows (titlebar drag)
  - Resizable via corner and edge handles (mouse + touch)
  - Minimize to taskbar at bottom
  - Maximize/restore with icon toggle
  - Window positions persisted to localStorage
  - Mobile responsive initial positioning
  - Viewport resize/orientation revalidation
  - z-index management (click to bring front)
  - Taskbar z-index (10000) above windows
  - Settings panel z-index (10001) topmost
  - PDF.js v5.4.449 integration for cross-browser PDF rendering
  - PDFs now display on Android browsers (Samsung Internet, Chrome) that lack native support
- Demo page ConceptWindows integration
  - Interactive demo pills open real ConceptWindows
  - Showcases LaTeX, images, PDF viewer with resizer
  - Build-time markdown parsing for full feature parity
- Updated Features section to highlight Rich Notes
  

### Fixed
- CSS scoping issue with dynamically cloned template elements
  - Changed `<style>` to `<style is:global>` in ConceptWindows.astro

### Technical Notes
- Astro's scoped CSS doesn't work with runtime-cloned DOM; use `is:global` for components that create elements dynamically

## [0.10.X] - 2025-12-20

**Testing Infrastructure**

### Added
- Playwright integration tests (navigation, hash anchors, prereq links, dark mode)
- Playwright E2E tests (interactions, persistence, demo component, cross-track nav)
- Test job in CI/CD pipeline (runs before build)
- Vitest coverage reporting with v8 provider
- Coverage report uploaded as CI artifact on failure

### Changed
- BEM class name consistency: `concept--important` → `concept-pill--important`

### Deferred
- Visual regression tests (not useful during active solo development; revisit when UI stabilizes or contributors join)


## [0.9.X] - 2025-12-19

**Code Quality & Testing**

### Added
- Vitest testing infrastructure (43+ tests)
- Shared utilities: `progress.ts`, `url.ts`, `trail.ts`, `tools.ts`
- JSDoc comments for all utility functions
- CONTRIBUTING.md with contributor guidelines
- Stricter TypeScript compiler options

### Changed
- Consolidated duplicate CSS to `src/styles/global.css`
- Unified class names across components
- DemoRoadmap uses sessionStorage (clears on tab close)
- Progress tracking uses factory store pattern

### Fixed
- Page reload on prereq navigation (trailing slash mismatch)
- Dropdown desync on page refresh

### Removed
- Duplicate code and unused components

---

## [0.8.X] - 2025-12-17

**Progress Tracking & Tools Mode**

### Added
- Progress tracking with localStorage persistence
- Two-dimension concept state (complete + important)
- Simple mode: click (notes), dblclick (complete), shift+click (important)
- Tools mode: swipe gestures with pen/highlighter/eraser
- Custom cursor matching active tool
- Swipe trail visual effect
- Interactive demo on homepage
- Touch support for mobile/tablet
- Static prerequisites can be manually toggled

### Fixed
- Prereq links show completion status correctly

---

## [0.7.X] - 2025-12-11

**Navigation & Linking**

### Added
- Topic deep-links with hash anchors
- Auto-expand nodes on hash navigation
- Clickable prerequisites with cross-track linking
- Visual distinction: linkable vs static prerequisites
- Prereq link behavior preference (smart/same-tab/new-tab)

### Fixed
- Re-clicking same prereq re-expands collapsed node
- Same-page prereq links no longer reload page

---

## [0.6.X] - 2025-12-09

**Content & Polish**

### Added
- Core and Advanced tracks with full content
- Prerequisites, outcomes, and descriptions for all topics
- Dark mode toggle with localStorage persistence

### Changed
- Renamed "topics" to "concepts" in data structure
- Improved dark mode text readability

---

## [0.5.X] - 2025-12-08

**Content Population**

### Added
- Fundamentals track with full content
- Broken link checker in CI/CD pipeline

---

## [0.4.X] - 2025-12-07

**Interactive Roadmap**

### Added
- Roadmap component with expand/collapse nodes
- Resource links on topic nodes
- Placeholder pages (About, Guides, Projects, Resources, Contribute)

---

## [0.3.X] - 2025-12-02

**Initial Release**

### Added
- Landing page with Lab Notebook + PCB aesthetic
- Track cards (Fundamentals, Core, Advanced)
- GitHub Actions deployment to GitHub Pages
- Tailwind CSS and TypeScript integration