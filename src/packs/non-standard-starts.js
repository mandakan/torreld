/* Non-standard starts dry-fire - IPSC Production Optics / dynamic pistol.
 *
 * Trains the firing grip through starts that deny a clean loaded-and-holstered
 * draw - a rack folded into the draw, a table pick-up-and-load, an occupied
 * support hand - plus the steel platform that has to hold when the support
 * hand is disrupted. Built before the match around the HFO Masters 2026 stages
 * (Hacksjobanan, Level III, 30 Jul - 2 Aug 2026) that punish these leaks
 * hardest; the match is the worked example, the skill is the point. Stage
 * facts are from the published HFO Masters 2026 briefings (Shoot'n Score It).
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
  id: "non-standard-starts",
  name: "Non-standard starts",
  documentTitle: "TORRELD - Non-standard starts dry-fire",
  kind: "overlay",
  matchOnly: true,
  symptom: "An empty chamber, a table start or a busy support hand spoils your first shots.",
  share: {
    title: "Non-standard starts dry-fire",
    tagline: "When the start is not a draw",
    description: "Dry fire for empty-chamber, table and one-handed starts, with stages from HFO Masters 2026 as examples.",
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
      eyebrow: "Dry-fire overlay &middot; dynamic pistol shooting",
      title: ["Grip", "the start."],
      lede: "The chamber is empty, or the gun lies on a table, or one hand holds a string. Your practised draw is no use, and the first shots go while you still look for a grip. Here you practise <strong>getting the grip anyway</strong>.",
      readout: { num: "2.50", label: "par &middot; seconds" }
    },
    diagnosis: {
      lane: "CASE",
      title: "The diagnosis behind the pack",
      intro: "A normal draw gives the support hand its place. Without one, the hand lands wherever it can and the first steel is missed. The examples are three stages from HFO Masters 2026. <a href=\"?pack=grip-first\">Grip-first</a> trains the grip itself.",
      chain: [
        { root: true, tag: "Root",      title: "The grip after an unusual start", body: "The support hand does not find its usual place, or is not free at all." },
        {              tag: "Symptom",   title: "A slow start, a loose hold",     body: "Time goes to loading and to fixing the grip, and the gun moves more than you are used to." },
        {              tag: "Secondary", title: "Missed steel",             body: "You shoot at steel before the gun is still, then chase it. It gets better when the hold does." }
      ],
      notes: {
        can:  { title: "&#10003; What dry fire gives",   body: "The three starts in order, the grip you end up with in each, and moving from steel to steel with the eyes first." },
        cant: { title: "&#10007; What it doesn't",        body: "A real round going into the chamber, recoil, steel that falls, and nerves. Save live fire and the walk-through for those." }
      }
    },
    program: {
      lane: "3 SESSIONS",
      title: "The week",
      sessions: [
        { n: "Session 01", primary: true,  focus: "Steel + start", items: ["One-handed steel", "Empty-chamber draw"] },
        { n: "Session 02", primary: true,  focus: "Steel + start", items: ["One-handed steel", "Table start"] },
        { n: "Session 03", primary: true,  focus: "Steel + starts", items: ["One-handed steel", "Empty-chamber draw", "Table start"] }
      ],
      note: "10-15 min/session. A rep where you can't say where the shot went doesn't count. Run two or three sessions a week and keep the rest on <b>Grip-first</b> and <b>Reloads</b>, which this builds on. <b>Spend ~70% of the time on One-handed steel</b>."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Each card sets up the timer. Use dummy or empty mags; never live rounds in dry fire. Par times are <em>starting values</em> for an intermediate Production Optics shooter; adjust them and log your own. Stage numbers are from the public HFO Masters 2026 briefings.",
      items: [
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Steel" }],
          title: "One-handed steel",
          why: "At HFO stage 3 you shot six steel from a horse-prop, feet up, the support hand on a hatch string. One hand has to do.",
          steps: [
            "Sit on a stool or the edge of a chair, feet off the floor if you can, so the seat is as unsteady as on the stage.",
            "Give the support hand a job: hold a cord or strap out in front of you, as if it kept a hatch open.",
            "<em>Look at one exact point on the first steel</em> before the gun moves.",
            "On the beep, bring the gun up with one hand and press when the dot is steady on the point. Then eyes to the next steel, and the gun follows.",
            "Say where each shot would have hit. The dot was on the point at every press: the rep counts. It slid off, or you chased it: it doesn't."
          ],
          read: {
            gate: {
              sign: "The dot lands on a new part of the first steel each rep.",
              cause: "You sit and hold the gun a little differently each time, so the gun has no fixed place to arrive.",
              fix: "Halve the speed. Sit the same way and take the same grip, until the dot lands on the same point five reps in a row."
            },
            biases: [
              {
                sign: "The dot stops low every rep, and you lower your head to find it.",
                cause: "The gun stops before it is all the way up in line with your eye. The grip is fine.",
                fix: "Bring the gun up until the dot is on the point. Your head and eyes stay where they are."
              },
              {
                sign: "The gun is up, and you search the window for the dot before you press.",
                cause: "Your eyes went to the sight and left the steel.",
                fix: "Look at one exact point on the steel <em>before</em> the gun moves, and until you have pressed. A glance at the sight: the rep doesn't count."
              },
              {
                sign: "Your eyes go to the next steel before you have pressed on this one.",
                cause: "The eyes are ahead of the gun, so you press while it is still moving.",
                fix: "Stay with your eyes on the point until you can say where the shot went. Then look at the next steel and let the gun follow."
              }
            ]
          },
          timer: { mode: "circuit", par: "2.5", dmin: "1.5", dmax: "3.0", reps: "8", rest: "4", floor: "1.8" },
          label: "One-handed steel (Stage 3)"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Draw" }],
          title: "Empty-chamber draw",
          why: "At HFO stage 1 the magazine was in and the chamber empty. Rack while the gun comes up, and the start costs little extra.",
          steps: [
            "One foot on the mark, hands relaxed at your sides.",
            "<em>Look at the first target</em> before the gun moves.",
            "On the beep, take the firing grip and draw. Rack with the support hand over the slide as the gun comes up, all in one motion.",
            "The firing hand is already right when the gun arrives. Press on the second beep.",
            "The firing hand stayed put through the rack: the rep counts. It shifted: it doesn't. No round goes in; you practise the motion and the grip."
          ],
          read: {
            gate: {
              sign: "Every draw is different: the path of the hand, the moment you rack, where the dot lands.",
              cause: "The firing grip changes each rep, so nothing after it can repeat.",
              fix: "Go back to <strong>One-handed steel</strong> until the dot lands on the same point with one hand. Then add the draw and the rack.",
              regressTo: "One-handed steel (Stage 3)"
            },
            biases: [
              {
                sign: "You move just before the beep, and the foot leaves the mark early.",
                cause: "You guess when the beep will come and start on the guess.",
                fix: "Stand still with your eyes on the first target until you hear the beep. Five starts in a row after the sound, then speed again."
              },
              {
                sign: "The firing hand shifts when you rack, and you fix the grip on the way up.",
                cause: "The firing grip was not finished before the support hand took the slide.",
                fix: "Take the full firing grip first. Then rack and bring the gun up in one motion. Check: no change to the grip in five reps."
              },
              {
                sign: "The dot stops low after the rack, about as much every rep.",
                cause: "The gun stops before it is all the way up in line with your eye.",
                fix: "Continue up after the rack until the dot is on the target. Your eyes stay on the target the whole way."
              }
            ]
          },
          timer: { mode: "par", par: "1.7", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "1.2" },
          label: "Empty-chamber draw (Stage 1)"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Load" }],
          title: "Table start",
          why: "At HFO stage 9 the gun lay unloaded on a table. Take the shooting grip <em>while</em> you load, so there is nothing to fix after.",
          steps: [
            "Gun unloaded on the table, empty or dummy magazines beside it. Stand with your hands relaxed.",
            "<em>Look at the first target</em> before your hands move.",
            "On the beep, pick up the gun, put a magazine in and rack. Take your firing grip while you do it.",
            "Bring the gun up and press on the targets that stand still. Where a no-shoot covers part of one, aim at the part you can see.",
            "Then the moving target a popper starts. It stops in view: take it early, or follow it and press as it moves. A swinger never stops.",
            "The grip was right from the table on: the rep counts. You changed it after loading: it doesn't."
          ],
          read: {
            gate: {
              sign: "Every start is different: the order you pick up, load and grip, and where the dot lands.",
              cause: "The firing grip changes each rep, so you have to solve the loading again every time.",
              fix: "Go back to <strong>One-handed steel</strong> until your hand finds the same firing grip without looking. Then add the table and the loading.",
              regressTo: "One-handed steel (Stage 3)"
            },
            biases: [
              {
                sign: "Your eyes follow the gun up from the table.",
                cause: "The eyes went down to the hands and stayed with them.",
                fix: "Look at the first target before your hands move, and again as soon as the grip is right. Eyes that follow the gun up: the rep doesn't count."
              },
              {
                sign: "The grip is loose when the gun leaves the table, and you change it on the way up.",
                cause: "You took hold only well enough to lift the gun.",
                fix: "Take the full firing grip <em>while</em> you load. It should be finished before the gun leaves the table."
              },
              {
                sign: "The dot stops low, or beside the point, every time.",
                cause: "The gun goes up in a hurry after loading and stops before it is in line with your eye.",
                fix: "Bring the gun up until the dot is on the target. Your head stays still, and the gun comes to your eye."
              }
            ]
          },
          timer: { mode: "par", par: "3.0", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "2.2" },
          label: "Table start (Stage 9)"
        }
      ]
    },
    evidence: {
      lane: "WHY IT WORKS",
      title: "The science, mapped to the drills",
      intro: "Most of this is practitioner consensus. The motor-learning research it leans on is mapped below.",
      items: [
        { map: "Every drill &middot; the exact start", h: "You train what's present",           body: "Motor skill is largely task-specific; transfer to untrained variations is real but suboptimal. Rehearsing the actual start transfers better than a generic draw." },
        { map: "One-handed steel &middot; eyes on the point", h: "Vision leads the hand",         body: "Elite performers fix the eye on an exact target point before moving (the 'quiet eye'); cueing on the effect beats cueing on body parts." },
        { map: "Random delay &middot; interleaved starts", h: "Variable practice transfers better", body: "Varied practice tends to lower practice-day performance but improve retention and transfer to the unpredictable match, versus blocked repetition (contextual interference)." },
        { map: "Par timer &middot; log",                h: "Measure to learn",                   body: "Feedback on the result drives motor learning. A par time measures the rep, and a log turns a hunch about progress into data." }
      ],
      caveat: "<b>Honest limit.</b> The science mostly comes from labs and other sports; your timer settles it. Stage 3's briefing leaves open whether the string must be <em>held</em>; One-handed steel assumes it must. Confirm at the walkthrough."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group", grade: "World champ / GM",      body: "Stoeger, Hwansik Kim and Joel Park. Their classes treat the non-standard start and strong-hand platform as vision-and-index problems: eye to the point, the gun follows. Much is paywalled; the free class videos are the value.", links: [{ label: "practicalshootingtraininggroup.com", url: "https://www.practicalshootingtraininggroup.com" }] },
            { src: "Modern Samurai Project",             grade: "Red-dot specialist",    body: "Scott Jedlinski's system for presentation under a dot: the draw delivers the dot to the eye, so you never hunt for it in the glass. A compromised or one-handed start demands the same.", links: [{ label: "modernsamuraiproject.com", url: "https://www.modernsamuraiproject.com" }] },
            { src: "Steve Anderson",                     grade: "USPSA GM",              body: "<em>Refinement and Repetition</em> is a book of par-time dry-fire drills, the format used here. <em>That Shooting Show</em> returns to start positions and steel discipline across episodes.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com/product-page/refinement-and-repetition" }] },
            { src: "Hwansik Kim",                        grade: "Top GM",                body: "Analytical grip and recoil mechanics broken into grip, joints and stance - why a locked platform holds a steel array better than raw crush, and how much less the support hand does than shooters assume.", links: [{ label: "No-friction grip (YouTube)", url: "https://www.youtube.com/watch?v=qYxjwAx2MD4" }] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "Brian Enos - forum + Practical Shooting", grade: "Community + book", body: "Decades of practitioner discussion on start positions, steel discipline and platform under different divisions, plus the foundational book Practical Shooting: Beyond Fundamentals.", links: [{ label: "brianenos.com", url: "https://www.brianenos.com/" }] },
            { src: "Charlie Delta Academy",                   grade: "Explainer",          body: "Plain-language coverage of the grip and support-hand reference points that drive a repeatable platform, and why it degrades when the start denies a clean build.", links: [{ label: "charliedeltaacademy.com - Grip", url: "https://charliedeltaacademy.com/blogs/tips-techniques/fundamentals-part-ii-grip" }] },
            { src: "Lanny Bassham - With Winning in Mind", grade: "Olympic champion", body: "<em>With Winning in Mind</em> from an Olympic gold-medal shooter - the mental-management lineage behind rehearsing the stage plan (the load sequence, the no-shoot, the swinger) before you walk it. Book, no single link.", links: [] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Specificity &amp; variability of practice",   grade: "Review",         body: "Motor skills are largely task-specific; transfer to untrained variations is real but suboptimal. Grounds training the exact match start rather than a generic draw.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/2094928/" }] },
            { src: "Vickers (1996) - Visual control when aiming at a far target", grade: "Foundational paper", body: "Elite performers show a longer final fixation on the target before initiating movement (the 'quiet eye'), which appears to organise the motor plan and reduce variability. Direct grounding for the eyes-on-the-point steps.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/8934848/" }] },
            { src: "Wulf (2013) - Attentional focus and motor learning", grade: "15-year review", body: "External focus of attention (cueing on the movement effect - the steel, the dot's path) consistently produces faster learning and better performance than internal focus (cueing on body parts). Replicated across hundreds of studies.", links: [{ label: "doi.org", url: "https://doi.org/10.1080/1750984X.2012.723728" }] },
            { src: "Contextual interference - meta-analysis", grade: "Meta-analysis", body: "Random / varied practice improves retention and transfer versus blocked repetition; effect is clearer in the lab than in complex applied tasks.", links: [{ label: "frontiersin.org (2024)", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1377122/full" }] },
            { src: "Schmidt &amp; Lee - Motor Learning and Performance", grade: "Textbook", body: "The standard reference for the principles above (practice schedule, specificity, feedback). Book, no single link.", links: [] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; par times are starting values &middot; works offline."
  }
});
