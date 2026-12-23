/* Stage planning dry-fire - dynamic pistol, dot or irons.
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
  trains: "Turn a stage into a few parts you can remember.",
  symptom: "Your plan evaporates at the buzzer, or you rebuild it mid-stage.",
  share: {
    title: "Stage-planning dry-fire",
    tagline: "A stage plan you can hold on to",
    description: "Dry-fire drills for turning a stage into a few parts you remember under pressure.",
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
      lede: "You walk the stage, it makes sense, and at the buzzer half of it is gone. A walk-through is 2-5 minutes shared with 5-12 others. A plan lasts better as <strong>a few named parts</strong>, each tied to something you can see.",
      readout: { num: "10.00", label: "par &middot; seconds per chunk" }
    },
    diagnosis: {
      lane: "CASE",
      title: "The diagnosis behind the program",
      intro: "A stage remembered as one picture falls apart at the first mistake. Split by position, one part can fail without taking the rest with it. The walk-through is too short to learn how. Read <a href=\"?plan=1\" data-plan-open>Plan a stage</a>, then practise.",
      chain: [
        { root: true, tag: "Root",      title: "Splitting the stage", body: "The stage was never split. Each position needs a way in, targets, a reload spot and a way out." },
        {              tag: "Symptom",   title: "Remembering it", body: "You forget the order, miss the reload, or meet a target that 'wasn't there in the walk-through'." },
        {              tag: "Secondary", title: "Changing it", body: "The stage looks different from the line and you redo the whole plan. With parts, you change one." }
      ],
      notes: {
        can:  { title: "&#10003; What dry fire gives",   body: "Splitting a stage, walking it with your eyes, running it in your head, and changing it late. A written stage briefing or a sketch will do." },
        cant: { title: "&#10007; What it doesn't",        body: "Seeing the real stage. When the splitting goes by itself, the walk-through is free for <em>looking</em>." }
      }
    },
    program: {
      lane: "5 SESSIONS",
      title: "The week",
      sessions: [
        { n: "Session 01", primary: true,  focus: "Plan + eyes",     items: ["Chunk-and-anchor", "Eye walk-through"] },
        { n: "Session 02", primary: true,  focus: "Plan + memory", items: ["Chunk-and-anchor", "Position-snapshot recall"] },
        { n: "Session 03", primary: true,  focus: "Plan + rehearsal",    items: ["Chunk-and-anchor", "PETTLEP rehearsal"] },
        { n: "Session 04", primary: false, focus: "Planning only",    items: ["Eye walk-through", "PETTLEP rehearsal"] },
        { n: "Session 05", primary: false, focus: "As at a match",                 items: ["Chunk-and-anchor", "Re-plan under change", "The minute before"] }
      ],
      note: "10-15 min/session. A part you can't say out loud cleanly doesn't count; run it again. <b>Spend ~70% of the time on Chunk-and-anchor</b>. Keep printed briefings from past matches and <em>change stage each rep</em>: on a stage you know, you remember it instead of planning it."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Each card sets up the timer. The par times are <em>starting values</em> for an intermediate shooter; adjust them and log your own.",
      items: [
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "The plan" }],
          title: "Chunk-and-anchor",
          why: "A chunk is one position with everything you do there. The anchor is something you will see on the stage that brings it back.",
          steps: [
            "Take a stage: a printed stage briefing, one you have on video, or a sketch from memory. Decide the order of the positions before the beep.",
            "On the beep, say <em>one</em> position in four parts. ENTRY: what you see as you arrive. ENGAGEMENT: the targets in order, each with its anchor ('T1 head-box, T2 right of T1').",
            "Then RELOAD: where, or 'no reload here'. EXIT: what you see as you leave. Pick things on the stage (port edge, wall corner), never parts of your body.",
            "All four parts in one go, every target with its anchor: the rep counts. You hesitated or skipped one: it doesn't.",
            "Go slowly with every word first, then use fewer words in the same four parts. Change position and stage during the circuit."
          ],
          read: {
            gate: {
              sign: "The same position comes out differently each rep: other anchors, or a part left out, often RELOAD.",
              cause: "You remember the position as one picture, so you have to work out the parts again every time.",
              fix: "Slow down and take one part at a time: ENTRY, then ENGAGEMENT, RELOAD and EXIT. Put them together when each comes out the same twice."
            },
            biases: [
              {
                sign: "The anchors are vague or change between reps: 'that partial', 'the one on the right'.",
                cause: "You never decided on a name, so your eyes have to find the target again each time.",
                fix: "Before the beep, choose one thing you can see at each target, such as the edge of the head box. Use the same name every rep."
              },
              {
                sign: "You can say the plan, but it falls apart at the first shot: order, reload or exit goes.",
                cause: "You are still working the plan out as you go. The start signal leaves no time for that.",
                fix: "Say the same position five times without the beep. Bring the beep back when all five came out the same."
              },
              {
                sign: "RELOAD is vague ('somewhere after T2') or missing.",
                cause: "You count rounds as you go, so the reload has no fixed place in the plan.",
                fix: "Decide before the beep and say it: 'reload after T2 on the way out', or 'no reload here'. Until you can say it, the position is not planned."
              }
            ]
          },
          timer: { mode: "circuit", par: "10", dmin: "2", dmax: "4", reps: "8", rest: "5" },
          label: "Chunk-and-anchor"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Eyes" }],
          title: "Eye walk-through",
          why: "At a busy match you spend half the walk-through outside the bay. Your eyes can still go through the stage, one target at a time.",
          steps: [
            "Stand at the start position, or outside the bay where you can see the targets. Have the plan for one position ready.",
            "On the beep, <em>look at what marks your entry</em>: a port edge, a foot mark, a wall corner. Then the first aim point.",
            "Rest your eyes about one second on each aim point, in the order you will shoot. Where you reload, look at the magwell before the next target.",
            "Finish on what marks your exit. Your eyes stopped at every point: the rep counts. They slid past one: it doesn't. Next rep, next position."
          ],
          read: {
            gate: {
              sign: "Your eyes slide over the stage and don't stop on each point in order.",
              cause: "The plan is not ready, so your eyes go to whatever stands out most.",
              fix: "Go back to <strong>Chunk-and-anchor</strong> and say the position in full first. The eyes can only follow a plan that is already there.",
              regressTo: "Chunk-and-anchor"
            },
            biases: [
              {
                sign: "Your eyes stop on every target but skip the entry and the exit.",
                cause: "You never gave the entry and exit a mark to look at.",
                fix: "Say both aloud before the rep: 'port edge', 'wall corner left'. The rep counts only when your eyes finish on the exit mark."
              },
              {
                sign: "You glance at each aim point without staying a full second.",
                cause: "You are in a hurry. Under time pressure the look before a shot gets shorter, and results tend to suffer.",
                fix: "Count 'one' at each aim point, and move on when you have said it. If the par is too short for that, divide the position in two.",
                ref: "Vickers (1996) - Visual control when aiming at a far target"
              }
            ]
          },
          timer: { mode: "circuit", par: "6", dmin: "1.5", dmax: "3.5", reps: "8", rest: "4" },
          label: "Eye walk-through"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "In your head" }],
          title: "PETTLEP rehearsal",
          why: "PETTLEP is rehearsing in your head as close to the real thing as you can. It adds a small-to-moderate gain to physical practice.",
          steps: [
            "Stand as you will when you enter the position, gun in hand or holstered as the stage has it. <em>Look at what marks your entry</em>.",
            "On the beep, close your eyes and go through the position at match speed. <em>See</em> the sights stop on each target, <em>hear</em> the shots, <em>feel</em> your foot leave.",
            "End as you see your exit mark. Every target in order, at match speed: the rep counts. One was skipped, the order was lost, or it went slowly: it doesn't.",
            "Change position and stage during the circuit. Later, run several positions in a row."
          ],
          read: {
            gate: {
              sign: "The pictures are unclear, run too fast or too slow, or lose the order.",
              cause: "You don't know the position well enough yet, so you are still working it out.",
              fix: "Go back to <strong>Chunk-and-anchor</strong> and say the position in full. Rehearse it in your head when it comes out the same every time.",
              regressTo: "Chunk-and-anchor"
            },
            biases: [
              {
                sign: "The rehearsal stops at one target or one move, and the rest runs well.",
                cause: "That part of the plan was vague or missing.",
                fix: "In <strong>Chunk-and-anchor</strong>, say that part slowly three times ('reload after T2, then left'). Then rehearse the whole position again."
              },
              {
                sign: "You only see the stage. You don't hear the shots or feel your feet move.",
                cause: "A rehearsal with pictures alone is further from the real thing, and seems to help less.",
                fix: "Gun in hand, in your start stance, move your feet and hear each shot at match speed. If a part is silent or still, the rep doesn't count.",
                ref: "Mental practice - meta-analysis"
              },
              {
                sign: "The rehearsal is clear, but on the beep you do something else.",
                cause: "One time through is not enough to make the plan stick when the clock starts.",
                fix: "Rehearse the position five times before you add the beep. If the plan still changes, say it in <strong>Chunk-and-anchor</strong>: more rehearsal won't help."
              }
            ]
          },
          timer: { mode: "circuit", par: "8", dmin: "1.5", dmax: "3.5", reps: "8", rest: "4" },
          label: "PETTLEP rehearsal"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Memory" }],
          title: "Position-snapshot recall",
          why: "You glimpse a position past two squad-mates and have to plan it from memory. This trains making a part of the plan from a 5-second look.",
          steps: [
            "Look at one position on a stage diagram for 5&nbsp;seconds, then turn it face down. Say nothing yet.",
            "On the beep, say the four parts: entry, the targets in order with one anchor each, where you reload (or <em>'no reload'</em>), and exit.",
            "Turn the diagram up and check. Everything there, with no hesitation: the rep counts. Something missing: it doesn't.",
            "Take a new position, from another stage if you can, for every rep."
          ],
          read: {
            gate: {
              sign: "After five seconds you can't say it all: anchors or RELOAD are missing, or you start over.",
              cause: "You looked at the whole position at once and not part by part.",
              fix: "Go back to <strong>Chunk-and-anchor</strong> with no time limit until all four parts come by themselves. Then try five seconds again.",
              regressTo: "Chunk-and-anchor"
            },
            biases: [
              {
                sign: "The order of the targets is right, but the anchors are vague or missing.",
                cause: "Your eyes wandered and never stopped at each target.",
                fix: "During the five seconds, stop at each target in order and name one thing you see there before you move on."
              },
              {
                sign: "The first rep goes well, and it gets worse when you change position and stage.",
                cause: "Changing every rep is harder today and seems to help memory later. In sport the gain may be modest.",
                fix: "Continue to change, and expect some reps to fail. The same stage again feels better but trains less.",
                ref: "Contextual interference - meta-analysis"
              },
              {
                sign: "You name the reload when its place is obvious, and leave it out when it isn't.",
                cause: "You are still counting rounds while you look.",
                fix: "Decide the reload first, before the order of the targets. If five seconds are too short, say 'no reload' and choose the safer plan."
              }
            ]
          },
          timer: { mode: "par", par: "8", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0" },
          label: "Position-snapshot recall"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "A change of plan" }],
          title: "Re-plan under change",
          why: "What you took for hard cover turns out to be a no-shoot. The plan has to take the change <em>without losing the rest</em>.",
          steps: [
            "Have a finished plan in your head, from a stage you worked on earlier in the session.",
            "Say one change aloud, or read it from a note: <em>'T3 is now a hard no-shoot,'</em> <em>'Engage T4 from P3, not P2,'</em> <em>'Reload after T2 instead of on the transition.'</em>",
            "On the beep, <em>look at the place that changed</em>, or picture it. Then say the positions it affects, with the change in.",
            "Then say the rest of the plan. It came out as before, same order, anchors and exits: the rep counts. Something else moved: it doesn't."
          ],
          read: {
            gate: {
              sign: "After the change, a part that should be the same has a new order or a missing anchor.",
              cause: "You remember the plan as one long chain, so a change in one place moves the rest.",
              fix: "In <strong>Chunk-and-anchor</strong>, say the positions out of order: P3, P1, P2. Give new anchors to any that change, then return here.",
              regressTo: "Chunk-and-anchor"
            },
            biases: [
              {
                sign: "The change is right, but it takes longer than the par.",
                cause: "You build the whole position again when only one part is new.",
                fix: "Say the changed position three times before the rep. Then the beep tests whether you remember it."
              },
              {
                sign: "The change works once, and then the old plan comes back.",
                cause: "You have said the old plan many more times than the new one.",
                fix: "After every change, run <strong>PETTLEP rehearsal</strong> on that position. Move on when the new version comes by itself."
              },
              {
                sign: "A change in one position disturbs the next: P2 changes, and P1's exit or P3's entry goes wrong.",
                cause: "The entry and exit are described by the next position, so they change with it.",
                fix: "In <strong>Chunk-and-anchor</strong>, name them by what you see: 'port edge', 'wall corner left'. Then say the positions out of order and check that they hold."
              }
            ]
          },
          timer: { mode: "circuit", par: "10", dmin: "2", dmax: "4", reps: "8", rest: "5" },
          label: "Re-plan under change"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Before the start" }],
          title: "The minute before",
          why: "While you wait to start, it is easy to think about the last stage. Four things in the same order keep your mind on this one.",
          steps: [
            "Put a mark, your first target, at eye height in your safe direction. Stand ready to start, gun holstered, with a plan you can say. The beep comes after about 45&nbsp;seconds.",
            "Press Start. Close your eyes and go through the plan <em>once</em>, at match speed, from the first target to the last.",
            "Take two breaths. Let each one out slowly, longer than you breathed in.",
            "Say one word to yourself for the first thing you will see: 'sights', 'port edge'. Then rest your eyes on the first target and wait.",
            "On the beep, draw and put the sights on that target. You were waiting when it came and knew what to do: the rep counts. You were still planning: it doesn't.",
            "Keep your finger straight along the frame. Before the next rep, holster slowly with your eyes on the holster."
          ],
          read: {
            gate: {
              sign: "The beep comes while you are still going through the plan.",
              cause: "You stop to work out parts of it, so the plan is not ready yet.",
              fix: "Go back to <strong>PETTLEP rehearsal</strong> until you get through the whole plan without stopping. Then try again here.",
              regressTo: "PETTLEP rehearsal"
            },
            biases: [
              {
                sign: "The order changes from rep to rep, or you leave something out.",
                cause: "You decide what to do as you go, and that takes attention from the stage.",
                fix: "Write the four things on a note and follow it for a week. Then change what doesn't suit you, and keep the new order."
              },
              {
                sign: "When the beep comes you are thinking about your grip or your trigger finger.",
                cause: "Your word was about how you move. Under pressure, that often makes a skill you already know worse.",
                fix: "Choose a word for something you will see: the sights, a port edge, the first target.",
                ref: "Masters (1992) - Knowledge, knerves and know-how"
              },
              {
                sign: "At a match, 'Are you ready?' comes before you are done. At home it works.",
                cause: "At home the whole minute is yours. At a match the range officer sets the pace.",
                fix: "Go through the plan while you wait for your turn. When the gun is loaded and holstered, only the breaths, the word and the first target are left."
              }
            ]
          },
          timer: { mode: "circuit", par: "3", dmin: "40", dmax: "50", reps: "4", rest: "10" },
          label: "The minute before"
        }
      ]
    },
    evidence: {
      lane: "WHY IT WORKS",
      title: "The science, mapped to the drills",
      intro: "To plan a stage you see, remember and move. Hardly any of it has been studied in practical shooting, so the research below comes from nearby fields.",
      items: [
        { map: "Chunk-and-anchor &middot; Position-snapshot recall", h: "Experts remember in chunks", body: "Chess masters remember groups of pieces as one. Do the same with a stage: split it into four to six positions." },
        { map: "Eye walk-through",   h: "Look first, then act",     body: "The best aimers look longer at the target before they act (the 'quiet eye'). It seems to help them plan the movement." },
        { map: "PETTLEP rehearsal",       h: "Practice in your head counts",     body: "Many studies together show a small to medium gain. PETTLEP says to make it like the real thing: place, position, speed and feeling." },
        { map: "Chunk-and-anchor &middot; a new stage each rep", h: "Change makes it stick",  body: "Ten reps of one stage teach you that stage. With a new stage each time you do worse today, but learn how to plan." },
        { map: "On match day", h: "Plan before, trust it after the beep", body: "People who start to think about how they move, in a skill they already know, often get worse under pressure." },
        { map: "The minute before", h: "The same steps every time", body: "A fixed routine before the start helps under pressure, short or long. Most studies are on things like golf shots and serves." },
        { map: "The minute before", h: "Say what to do", body: "People do better when they talk to themselves, and a word about what to do helps more than a cheer." }
      ],
      caveat: "<b>Honest limit.</b> The research comes from chess, other aiming sports, golf and the lab. Hardly anyone has studied how shooters plan a stage, and we found no test of this minute. Your match results decide."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group", grade: "World champ / GM", body: "Stage planning comes back in their classes and in Stoeger's books, such as <em>Practical Pistol</em> and <em>Skills &amp; Drills</em>. Much of it costs money; the free videos are a good start.", links: [{ label: "practicalshootingtraininggroup.com", url: "https://www.practicalshootingtraininggroup.com" }] },
            { src: "Steve Anderson",                     grade: "USPSA GM",         body: "<em>Refinement and Repetition</em> is a book of dry-fire drills with par times, the format used here. The podcast <em>That Shooting Show</em> often comes back to stage planning and practice in your head.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com/product-page/refinement-and-repetition" }] },
            { src: "Hwansik Kim",                        grade: "Top GM",           body: "Takes stage planning apart: one position at a time, what to look at, and how you enter and leave. Free videos; the deeper material is in PSTG classes.", links: [] },
            { src: "Joel Park",                          grade: "Top GM",           body: "<em>Practical Shooting Made Easy</em> gives a lot of room to planning IPSC and USPSA stages and going through them in your head. A book, no link.", links: [] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "Brian Enos - forum + Practical Shooting", grade: "Community + book", body: "<em>Practical Shooting: Beyond Fundamentals</em> is a classic on seeing the stage in your head and staying in the moment. The forum has decades of talk about planning when time is short.", links: [{ label: "brianenos.com", url: "https://www.brianenos.com/" }] },
            { src: "Lanny Bassham - With Winning in Mind",      grade: "Olympic champion",  body: "By an Olympic champion in rifle shooting. The background to a common piece of advice: go through the plan in your head, then trust it. A book, no link.", links: [] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Chase &amp; Simon (1973) - Perception in chess",                 grade: "Foundational paper", body: "The original study: chess masters remember whole groups of pieces as one thing, and so far more than others can. The reason for Chunk-and-anchor.", links: [{ label: "doi.org", url: "https://doi.org/10.1016/0010-0285(73)90004-2" }] },
            { src: "Vickers (1996) - Visual control when aiming at a far target", grade: "Foundational paper", body: "The best performers look longer at the target before they move (the 'quiet eye'). It seems to help them plan the movement and repeat it. The reason for the Eye walk-through.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/8934848/" }] },
            { src: "Mental practice - meta-analysis",                              grade: "Meta-analysis",      body: "Practising in your head gives a small to medium gain (0.4 standard deviations). PETTLEP (Holmes &amp; Collins 2001) adds that it should be like the real thing in position, speed and feeling.", links: [{ label: "ncbi.nlm.nih.gov/pmc", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4714441/" }] },
            { src: "Masters (1992) - Knowledge, knerves and know-how",             grade: "Foundational paper", body: "People who start to think about how they move, in a skill they already know, get worse under pressure. The reason to plan before the beep and trust the plan after it.", links: [{ label: "doi.org", url: "https://doi.org/10.1111/j.2044-8295.1992.tb02446.x" }] },
            { src: "ESSA (2026) - Performance under pressure in sport",            grade: "Review",             body: "Australian advice to sports scientists. A routine before the start helped under pressure, with one part or several. Mostly tested where the athlete chooses when to begin; on a stage, the beep does.", links: [{ label: "doi.org", url: "https://doi.org/10.1007/s40279-026-02472-x" }] },
            { src: "Self-talk in sport - meta-analysis (2026)",                    grade: "Meta-analysis",      body: "33 studies: talking to yourself helps by about half a standard deviation, and words about what to do help more than a cheer. The authors warn that small studies may make it look better.", links: [{ label: "doi.org", url: "https://doi.org/10.1186/s40359-026-05674-0" }] },
            { src: "Ibrahim et al. (2024) - Tactical breathing and marksmanship",  grade: "Experiment",         body: "German student officers in a shooting simulator hit better with the first shot after slow breathing. They breathed for 160 seconds and held each breath. Two breaths, as here, were not tested.", links: [{ label: "doi.org", url: "https://doi.org/10.1080/08995605.2023.2258737" }] },
            { src: "R&ouml;ttger et al. (2021) - Tactical breathing or a long breath out", grade: "Experiment", body: "30 people did an attention test with noise and little time. They did better with long breaths out than with held breaths. Not a shooting test. The reason for the slow breath out.", links: [{ label: "doi.org", url: "https://doi.org/10.1007/s10484-020-09485-w" }] },
            { src: "Contextual interference - meta-analysis",                      grade: "Meta-analysis",      body: "Changing the task between reps gives better memory and better results on new tasks than repeating the same one. Clearer in the lab than in real sport. The reason to change stage every rep.", links: [{ label: "frontiersin.org (2024)", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1377122/full" }] },
            { src: "Schmidt &amp; Lee - Motor Learning and Performance",            grade: "Textbook",           body: "The standard textbook on how practice should be planned, what carries over, how you learn from results, and practice in your head. A book, no link.", links: [] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; par times are starting values &middot; works offline."
  }
});
