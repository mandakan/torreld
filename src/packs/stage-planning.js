/* Stage planning dry-fire - IPSC Production Optics / dynamic pistol.
 *
 * Pack contract:
 *   id            - stable identifier used in ?pack=<id> URLs
 *   name          - short label shown in the switcher chip
 *   documentTitle - full title applied to <title> when this pack is active
 *   kind          - "protocol" | "overlay" | "supplement"; groups the pack
 *                   on the landing picker (missing defaults to protocol)
 *   symptom       - one "run this if" sentence shown on the landing card;
 *                   describes the user's fault, not the pack
 *   data          - PROGRAM object (brand, nav, hero, diagnosis, program,
 *                   drills, evidence, references, footer)
 *
 * Strings may contain HTML and entities - content is author-trusted and
 * rendered via innerHTML. Never feed runtime user input into these.
 */
registerPack({
  id: "stage-planning",
  name: "Stage planning",
  documentTitle: "TORRELD - Stage planning dry-fire",
  kind: "protocol",
  matchOnly: true,
  symptom: "Your plan evaporates at the buzzer, or you rebuild it mid-stage.",
  share: {
    title: "Stage-planning dry-fire",
    tagline: "Named, anchored chunks that survive the buzzer",
    description: "Dry-fire drills to encode a stage in named chunks you can hold and patch under change.",
  },
  data: {
    brand: { pre: "TORR", post: "ELD" },
    nav: [
      { id: "diagnosis",  label: "Diagnosis" },
      { id: "program",    label: "Program" },
      { id: "drills",     label: "Drills" },
      { id: "evidence",   label: "Evidence" },
      { id: "references", label: "References" }
    ],
    hero: {
      eyebrow: "Dry-fire protocol &middot; dynamic pistol shooting",
      title: ["Stage", "in chunks."],
      lede: "Walk-throughs run 2-5 minutes and 5-12 shooters, L1 club to L3 national, share the bay, so half the time you plan from outside the lane. Plans that survive the buzzer are a few <strong>named, anchored chunks</strong> you encode fast, hold and patch under change.",
      readout: { num: "10.00", label: "par &middot; seconds per chunk" }
    },
    diagnosis: {
      lane: "CASE",
      title: "The diagnosis behind the program",
      intro: "Stages fall apart when the plan was <em>taken in as one impression</em> instead of indexed chunks; impressions collapse first under the buzzer. The walk-through is too short to plan from scratch, so encoding must be automatic <em>before</em> match day.",
      chain: [
        { root: true, tag: "Root",      title: "Encoding",  body: "No chunking scheme: without entry, anchored engagement, reload spot and exit per position, the plan can't be held under pressure." },
        {              tag: "Symptom",   title: "Recall",    body: "Order forgotten at the start, reload spot missed, wrong foot at entry, targets that 'weren't there in walk-through.' ~80% from poor encoding." },
        {              tag: "Secondary", title: "Re-plan",   body: "Can't patch the plan when the stage looks different on the line. Improves once one chunk swaps out without losing the rest." }
      ],
      notes: {
        can:  { title: "&#10003; What dry fire gives",   body: "Encoding a stage: named positions, eyes-only walk-throughs, real-time PETTLEP imagery, re-encoding under change. A printed WSB, a sketch or a remembered stage will do; no bay needed." },
        cant: { title: "&#10007; What it doesn't",        body: "Match-day perception: each match's stage still has to be walked. With the encoding automatic, your walk-through time goes to <em>perceiving</em> the stage instead of building a plan." }
      }
    },
    program: {
      lane: "5 SESSIONS",
      title: "The week",
      sessions: [
        { n: "Session 01", primary: true,  focus: "Encoding + vision",     items: ["Chunk-and-anchor", "Eye walk-through"] },
        { n: "Session 02", primary: true,  focus: "Encoding + throughput", items: ["Chunk-and-anchor", "Position-snapshot recall"] },
        { n: "Session 03", primary: true,  focus: "Encoding + imagery",    items: ["Chunk-and-anchor", "PETTLEP rehearsal"] },
        { n: "Session 04", primary: false, focus: "Planning-only mode",    items: ["Eye walk-through", "PETTLEP rehearsal"] },
        { n: "Session 05", primary: false, focus: "Pressure",              items: ["Chunk-and-anchor", "Re-plan under change"] }
      ],
      note: "10-15 min/session. A chunk you can't say cleanly doesn't count; reset and run it again. <b>Spend ~70% of the time on Chunk-and-anchor:</b> it attacks the root fault. Keep printed diagrams or WSBs from past matches and <em>rotate the stage each rep;</em> identical reps lose the contextual-interference benefit."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Each card sets up the timer. The par times are <em>starting values</em> for an intermediate Production Optics shooter; adjust them and log your own.",
      items: [
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Encoding &middot; vision" }],
          title: "Chunk-and-anchor",
          why: "A plan survives the buzzer only when the stage is already split into named, anchored chunks before you reach the line.",
          steps: [
            "Pick a stage diagram (printed WSB, a stage you have video of, or sketched from memory). Decide position order before the beep.",
            "On the beep, say <em>one</em> position as four slots: ENTRY cue, ENGAGEMENT (target order, one named anchor each: 'T1 head-box, T2 right of T1'), RELOAD (where, or 'no reload here'), EXIT cue.",
            "Speak it as one continuous sentence per position: saying it <em>is</em> the encoding. A hesitation or a skipped anchor means the rep doesn't count.",
            "Cues are stage features (port edge, wall corner, target anchor), never body parts.",
            "Slow and explicit first, then trim the words and keep the structure. Rotate positions and stages across the circuit."
          ],
          read: {
            gate: {
              sign: "Same position, different each rep: anchors shift, a slot (usually RELOAD) drops, or you rebuild it.",
              cause: "The position went in as one impression, not four indexed slots, so each rep re-derives it instead of retrieving it.",
              fix: "No drill sits below this one. Slow down and rehearse in smaller chunks until one position comes out clean without a rebuild."
            },
            biases: [
              {
                sign: "Anchor names are generic or change between reps: 'that partial,' 'the one on the right.'",
                cause: "The anchor was never committed, so the eye re-finds the target each rep instead of retrieving a label.",
                fix: "Before the beep, pick one visible feature per target (head-box edge, A-zone past the no-shoot) and commit that name. A label that changes between reps isn't set yet."
              },
              {
                sign: "Spoken clean, the plan still dissolves at the first shot: order shifts, reload missed, exit cue gone.",
                cause: "You still derive the plan each rep; deriving it on the start signal breaks an autonomous skill (re-investment).",
                fix: "Rehearse the same position 5x without the beep first. Bring the beep back only once the plan comes out identical on all 5 reps."
              },
              {
                sign: "RELOAD slot stays vague ('...somewhere after T2...') or undecided.",
                cause: "Reload placement is a live round-count calculation instead of a named part of the position plan.",
                fix: "Decide and name the reload before the beep: 'reload after T2 on the transition' or 'no reload here.' If you can't name it, the position isn't planned yet."
              }
            ]
          },
          timer: { mode: "circuit", par: "10", dmin: "2", dmax: "4", reps: "8", rest: "5" },
          label: "Chunk-and-anchor"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Vision &middot; crowded walk-through" }],
          title: "Eye walk-through",
          why: "Half the walk-throughs in a busy match keep you out of the bay. Eyes-only is then the most efficient way to plan, a multi-target quiet-eye exercise.",
          steps: [
            "Stand at the start position or anywhere outside the bay with the targets in view. Build the plan in mind first.",
            "On the beep, lock the eye for ~1&nbsp;s on each aim point in engagement order, one position per rep. At a reload, look at the magwell before the next target.",
            "Eye lands on the entry or exit cue (port edge, foot mark, wall corner) <em>before</em> moving to the next array's first aim point.",
            "End on the exit cue of the position. If the gaze slid past any anchor instead of landing, the rep doesn't count."
          ],
          read: {
            gate: {
              sign: "Gaze scans or slides past cues instead of landing on each aim point and cue in order.",
              cause: "The chunk isn't built, so the eye goes to whatever stands out (biggest target, brightest partial), with no index.",
              fix: "Regress to <strong>Chunk-and-anchor</strong>. Build and say the position chunk in full first: the walk-through tests an encoded plan and can't build one.",
              regressTo: "Chunk-and-anchor"
            },
            biases: [
              {
                sign: "The eye lands on each target but skips entry and exit cues, ending on the last target.",
                cause: "Entry and exit cues were never named as chunk elements, so they read as timing, not fixed destinations.",
                fix: "Say the entry and exit cue aloud before the rep ('port edge,' 'wall corner left'). The rep counts only if the eye lands on the exit cue last."
              },
              {
                sign: "Each aim point gets a glance instead of a deliberate one-second land.",
                cause: "Speed is overriding fixation. Pre-action fixation shortens under time pressure and tracks worse outcomes.",
                fix: "Count 'one' at each aim point; if the eye moves before the count ends, the rep doesn't count. If one second per target won't fit the par, split the position.",
                ref: "Vickers (1996) - Visual control when aiming at a far target"
              }
            ]
          },
          timer: { mode: "circuit", par: "6", dmin: "1.5", dmax: "3.5", reps: "8", rest: "4" },
          label: "Eye walk-through"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Imagery &middot; integration" }],
          title: "PETTLEP rehearsal",
          why: "Imagery runs the motor program without rounds: a small-to-moderate gain on top of physical practice, and the only rehearsal once the squad leaves the bay.",
          steps: [
            "Stand as you'd enter the position, gun mounted or holstered as it starts, eyes on the entry cue.",
            "On the beep, run the position in real time, eyes closed: <em>see</em> the dot land on each target in order, <em>hear</em> the splits, <em>feel</em> the foot move on exit.",
            "End on the exit-cue moment. A skipped target, lost order or slow motion means the rep doesn't count: the imagery is real-time, full-sensory, gun in hand.",
            "Rotate position and stage across the circuit; chain positions in real time later."
          ],
          read: {
            gate: {
              sign: "Imagery is vague, runs faster or slower than real time, or loses the order mid-sequence.",
              cause: "The chunk isn't encoded cleanly, so working memory still navigates the plan and there's no script to run.",
              fix: "Regress to <strong>Chunk-and-anchor</strong>. Say the position in full before imaging it: imagery tests the encoding and can't create it.",
              regressTo: "Chunk-and-anchor"
            },
            biases: [
              {
                sign: "Imagery stalls at one target or transition while the rest runs.",
                cause: "That element was encoded vaguely or skipped; real-time imagery exposes it.",
                fix: "Back out to <strong>Chunk-and-anchor</strong> and say the stalling element slowly 3x ('reload after T2, transition left, mag change on the move') before the next full imagery rep."
              },
              {
                sign: "The imagery is a silent movie: no felt footwork, no heard shots.",
                cause: "Visual-only imagery breaks the physical and timing match to real execution and transfers weaker than full-sensory, real-time rehearsal.",
                fix: "Start gun in hand, in the start stance, feet moving, at real stage pace, hearing each shot. If any part plays silent or still, the rep doesn't count.",
                ref: "Mental practice - meta-analysis"
              },
              {
                sign: "The imagery rep is vivid but the plan still changes on the beep.",
                cause: "One imagery rep can't encode the plan; on the beep the conscious mind takes over and it reverts.",
                fix: "Run the position in imagery 5x before adding the beep, then let the rehearsed program run. If the plan still shifts, run more <strong>Chunk-and-anchor</strong>, not more imagery."
              }
            ]
          },
          timer: { mode: "circuit", par: "8", dmin: "1.5", dmax: "3.5", reps: "8", rest: "4" },
          label: "PETTLEP rehearsal"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Encoding throughput" }],
          title: "Position-snapshot recall",
          why: "Most walk-through time is waiting: you glimpse a position past two squad-mates and plan from memory. Trains how fast a 5-second look becomes a chunked plan.",
          steps: [
            "Pre-rep: look at one position on a stage diagram for 5&nbsp;seconds, then turn it face-down. Don't verbalize yet.",
            "On the beep, say the entry cue, the engagement order with one named anchor per target, the reload spot (or <em>'no reload'</em>) and the exit cue.",
            "If you hesitate or miss an anchor, the rep doesn't count; check against the diagram and reset.",
            "Vary the stage and position each rep."
          ],
          read: {
            gate: {
              sign: "After the 5-second look the output is incomplete: anchors missing, RELOAD skipped, or a hesitation and a rebuild.",
              cause: "The look took in the position as a whole instead of slot by slot, so it didn't survive face-down.",
              fix: "Regress to <strong>Chunk-and-anchor</strong>. Encode with no time limit until the four slots are automatic, then return to the 5-second clock.",
              regressTo: "Chunk-and-anchor"
            },
            biases: [
              {
                sign: "Target order is right but anchors are absent or generic.",
                cause: "During the look the gaze wandered instead of fixing on each target in order, so no features got committed.",
                fix: "During the 5-second look, fix the eye on each target in engagement order and name one feature before moving on. Generic anchor names afterward mean the eye wandered."
              },
              {
                sign: "Recall is solid on the first rep and degrades once stage and position change each rep.",
                cause: "Varied reps cost practice-day performance while retention builds; in applied sport that payoff is plausible but modest and unproven.",
                fix: "Keep rotating and expect harder reps. Don't fall back to a familiar stage to dodge the difficulty: that removes the benefit.",
                ref: "Contextual interference - meta-analysis"
              },
              {
                sign: "RELOAD is named when a tactical moment is obvious and left out when round count is ambiguous.",
                cause: "Reload placement is still calculated from round count during the look instead of decided as part of the chunk.",
                fix: "Decide the reload first in the look, before the engagement order, and name it. If you can't decide in 5 seconds, mark 'no reload' and take the conservative plan."
              }
            ]
          },
          timer: { mode: "par", par: "8", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0" },
          label: "Position-snapshot recall"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Pressure &middot; adaptation" }],
          title: "Re-plan under change",
          why: "Walk-throughs show what you missed, like a no-shoot you read as hard cover. The plan has to take a new chunk <em>without losing the rest.</em>",
          steps: [
            "Hold a built plan in memory (use a stage you encoded earlier in the session).",
            "Say (or read from a written prompt) a forced change: <em>'T3 is now a hard no-shoot,'</em> <em>'Engage T4 from P3, not P2,'</em> <em>'Reload after T2 instead of on the transition.'</em>",
            "On the beep, re-anchor the eye on the changed cue and say the affected chunks with the change in.",
            "If the patch breaks any unchanged chunk (order, anchor, exit cue), the rep doesn't count. Reset."
          ],
          read: {
            gate: {
              sign: "After the patch, an unchanged chunk loses an anchor, changes order or comes out different.",
              cause: "The plan was held as one linked sequence, so patching one element forces you to re-derive its neighbours.",
              fix: "Regress to <strong>Chunk-and-anchor</strong>. Recite chunks out of order (P3, P1, P2); rebuild any that changes with independent names before this drill.",
              regressTo: "Chunk-and-anchor"
            },
            biases: [
              {
                sign: "The patch is correct but takes longer than par.",
                cause: "The changed chunk is rebuilt from scratch instead of updated: with no named slots, there's nowhere to install the patch.",
                fix: "Say the changed chunk 3x with the change in before the patch rep, so the rep tests retrieval on the clock instead of building the plan."
              },
              {
                sign: "The patch is clean, then the plan reverts in the next imagery rep or stage.",
                cause: "A patch rep encodes the update less deeply than the original, which tends to come back under real-time load.",
                fix: "After every patch, run a PETTLEP rep on the changed position. Move on only once the imagery runs the patched version clean."
              },
              {
                sign: "Fixing one chunk breaks a neighbour: patching P2 shifts P1's exit or P3's entry.",
                cause: "Entry and exit cues point at neighbouring positions instead of stage features, so one change drags the next.",
                fix: "In <strong>Chunk-and-anchor</strong>, name entry and exit cues as stage features ('port edge,' 'wall corner left'), never as other positions. Then check they hold in any order."
              }
            ]
          },
          timer: { mode: "circuit", par: "10", dmin: "2", dmax: "4", reps: "8", rest: "5" },
          label: "Re-plan under change"
        }
      ]
    },
    evidence: {
      lane: "WHY IT WORKS",
      title: "The science, mapped to the drills",
      intro: "Stage planning sits where perception, memory and motor control meet, and almost none of it has been studied in dynamic pistol. The mapping below draws on the nearest research.",
      items: [
        { map: "Chunk-and-anchor &middot; Position-snapshot recall", h: "Experts encode in named chunks", body: "Working memory holds about seven independent items. Experts bind complex configurations into named <em>chunks</em> (Chase &amp; Simon, chess); a stage as 4-6 named positions fits." },
        { map: "Eye walk-through &middot; vision-first planning",   h: "Pre-action gaze organises the plan",     body: "In aiming tasks, elite performers hold a longer pre-action fixation (the 'quiet eye'), which appears to organise the motor plan and reduce variability." },
        { map: "PETTLEP rehearsal &middot; real-time imagery",       h: "Mental practice counts as practice",     body: "PETTLEP-style imagery (Physical, Environment, Task, Timing, Learning, Emotion, Perspective) gives a measurable post-acquisition gain in meta-analysis (SMD around 0.4)." },
        { map: "Chunk-and-anchor &middot; random delay, varied stages", h: "Variable practice transfers better",  body: "Varied practice lowers practice-day performance and improves retention and transfer (contextual interference). Ten reps of one stage teach that stage; rotating teaches encoding." },
        { map: "Match-day cueing &middot; don't think mechanics on the buzzer", h: "Encode in dry fire, trust on the buzzer", body: "Skilled performers who turn attention to the mechanics of an autonomous skill under pressure break down (re-investment, an explanation for much choking)." }
      ],
      caveat: "<b>Honest limit.</b> Chunking work comes mostly from chess and pattern-recognition, quiet eye and PETTLEP from biathlon, basketball and other aiming sports, re-investment from lab and golf. Stage planning has near-zero direct study. Your match results decide."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group", grade: "World champ / GM", body: "Stoeger, Hwansik Kim and Joel Park. Stage planning is a recurring class topic and runs through Stoeger's published books (Practical Pistol, Skills &amp; Drills). Much is paywalled; the free class videos are the value.", links: [{ label: "practicalshootingtraininggroup.com", url: "https://www.practicalshootingtraininggroup.com" }] },
            { src: "Steve Anderson",                     grade: "USPSA GM",         body: "<em>Refinement and Repetition</em> is a book of par-time dry-fire drills, the format used here. The podcast <em>That Shooting Show</em> returns to stage planning and visualization repeatedly.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com/product-page/refinement-and-repetition" }] },
            { src: "Hwansik Kim",                        grade: "Top GM",           body: "Analytical breakdowns of stage planning: chunking the stage by position, anchoring the eye, programming the entry and exit. Channel videos free; deeper work inside PSTG classes.", links: [] },
            { src: "Joel Park",                          grade: "Top GM",           body: "Practical Shooting Made Easy spends substantial space on planning and visualization frameworks for IPSC/USPSA stages. Book, no single link.", links: [] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "Brian Enos - forum + Practical Shooting", grade: "Community + book", body: "Practical Shooting: Beyond Fundamentals is the foundational text on visualization and being 'in the moment' on stage; the forum carries decades of practitioner discussion on planning under squad and walk-through constraints.", links: [{ label: "brianenos.com", url: "https://www.brianenos.com/" }] },
            { src: "Lanny Bassham - With Winning in Mind",      grade: "Olympic champion",  body: "Mental management from an Olympic gold-medal shooter; the lineage behind the 'visualize the plan, then trust the program' mindset taught across practical-shooting coaching. Book, no single link.", links: [] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Chase &amp; Simon (1973) - Perception in chess",                 grade: "Foundational paper", body: "The original demonstration that expert memory for complex configurations is organised as <em>chunks</em>, recalled by name and far exceeding the working-memory limit on independent items. Grounds Chunk-and-anchor.", links: [{ label: "doi.org", url: "https://doi.org/10.1016/0010-0285(73)90004-2" }] },
            { src: "Vickers (1996) - Visual control when aiming at a far target", grade: "Foundational paper", body: "Elite performers show a longer pre-action fixation on the target (the 'quiet eye'), which appears to organise the motor plan and reduce variability. Grounding for the eye walk-through.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/8934848/" }] },
            { src: "Mental practice - meta-analysis",                              grade: "Meta-analysis",      body: "Mental rehearsal yields a measurable post-acquisition gain (SMD around 0.4). PETTLEP framing (Holmes &amp; Collins 2001) pushes for full-sensory, real-time, in-position imagery, which the PETTLEP rehearsal drill puts into practice.", links: [{ label: "ncbi.nlm.nih.gov/pmc", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4714441/" }] },
            { src: "Masters (1992) - Knowledge, knerves and know-how",             grade: "Foundational paper", body: "Re-direction of attention to the mechanics of an autonomous skill under pressure breaks performance down (re-investment). The argument for building the encoding in dry fire and trusting it on the buzzer.", links: [{ label: "doi.org", url: "https://doi.org/10.1111/j.2044-8295.1992.tb02446.x" }] },
            { src: "Contextual interference - meta-analysis",                      grade: "Meta-analysis",      body: "Random and varied practice improves retention and transfer versus blocked repetition; the effect is clearer in the lab than in complex applied tasks. Grounds the random delay and the rule to rotate stages each rep.", links: [{ label: "frontiersin.org (2024)", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1377122/full" }] },
            { src: "Schmidt &amp; Lee - Motor Learning and Performance",            grade: "Textbook",           body: "Standard reference for the practice-schedule, specificity, feedback and imagery principles above. Book, no single link.", links: [] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; par times are starting values &middot; works offline."
  }
});
