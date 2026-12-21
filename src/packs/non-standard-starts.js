/* Non-standard starts dry-fire - IPSC Production Optics / dynamic pistol.
 *
 * Trains the firing grip through starts that deny a clean loaded-and-holstered
 * draw - a rack folded into the draw, a table pick-up-and-load, an occupied
 * support hand - plus the steel platform that has to hold when the support
 * hand is disrupted. Built as a taper against the HFO Masters 2026 stages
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
  symptom: "Unloaded starts, table pick-ups, or an occupied support hand wrecks your first shots.",
  share: {
    title: "Non-standard starts dry-fire",
    tagline: "Grip the start, hold the steel",
    description: "A dry-fire taper for starts that deny a clean draw, worked against HFO Masters 2026 stages.",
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
      lede: "Three starts deny the normal loaded-and-holstered draw: a rack folded into the draw, a table pick-up-and-load, a support hand tied to a string. In each, <strong>the firing grip must survive the start</strong>, then hold steel. A par-time dry-fire taper for HFO Masters 2026.",
      readout: { num: "2.50", label: "par &middot; seconds" }
    },
    diagnosis: {
      lane: "CASE",
      title: "The diagnosis behind the pack",
      intro: "Built for one Production Optics shooter's leak: a support hand that degrades under disruption, and steel missed or chased instead of called. Three HFO Masters 2026 stages punish it hardest, one drill each. The base grip build is <a href=\"?pack=grip-first\">grip-first</a>.",
      chain: [
        { root: true, tag: "Root",      title: "Grip through a non-standard start", body: "The support hand doesn't reach its reference when the start denies a clean draw. Everything below rests on this." },
        {              tag: "Symptom",   title: "Fumbled start / weak platform",     body: "Time bled on the load, or a strong-hand-dominant grip that can't hold a steel array. ~80% a consequence of the start." },
        {              tag: "Secondary", title: "Missed / chased steel",             body: "The downstream cost. Improves once the platform is solid; partly trained alongside the root." }
      ],
      notes: {
        can:  { title: "&#10003; What dry fire gives",   body: "The three start sequences, the grip reference under each and the eyes-first steel plan." },
        cant: { title: "&#10007; What it doesn't",        body: "Real chambering and feed, recoil on steel, calling hits on live poppers, and the seated base under match nerves. Save live fire and the walkthrough for those." }
      }
    },
    program: {
      lane: "3 SESSIONS",
      title: "The match block",
      sessions: [
        { n: "Session 01", primary: true,  focus: "Steel + start", items: ["One-handed steel", "Empty-chamber draw"] },
        { n: "Session 02", primary: true,  focus: "Steel + start", items: ["One-handed steel", "Table start"] },
        { n: "Session 03", primary: true,  focus: "Steel + starts", items: ["One-handed steel", "Empty-chamber draw", "Table start"] }
      ],
      note: "10-15 min/session. A rep you can't call clean doesn't count. Run these two or three sessions a week; keep the rest on <b>Grip-first</b> and <b>Reloads</b>, which this leans on. <b>Spend ~70% of the time on One-handed steel</b>. Match: HFO Masters, 30 Jul - 2 Aug 2026."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Each card sets up the timer. Use dummy or empty mags; never live rounds in dry fire. Par times are <em>starting values</em> for an intermediate Production Optics shooter; adjust them and log your own. Stage facts are from the published HFO Masters 2026 briefings.",
      items: [
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Steel &middot; Stage 3" }],
          title: "One-handed steel",
          why: "Stage 3 (A200): six steel from a horse-prop, feet off the ground, support hand can be tied to a hatch string. Without it the dot swims.",
          steps: [
            "Perch on a stool or the edge of a chair, feet off the floor if you can - match the unstable seated base.",
            "Occupy the support hand: hold a cord or strap out in front as if you are holding the hatch string open.",
            "Lock your eyes on one exact point on the first steel <em>before</em> the gun moves.",
            "Build the cleanest one-handed platform you can, break the shot, then drive the gun to the next steel point - eyes lead, the gun follows.",
            "Call every hit. If the dot swam off the point or you chased it, the rep doesn't count."
          ],
          read: {
            gate: {
              sign: "Each rep the dot lands on a new part of the first plate; hits scatter instead of clustering.",
              cause: "No repeatable one-handed base: stance and grip change each rep, so there's nothing for the dot to arrive into.",
              fix: "No drill sits below this one. Halve the speed and rebuild one clean platform at a time until the dot lands on the same point rep after rep."
            },
            biases: [
              {
                sign: "The dot settles low on the plate every rep; you dip your head or eyes to find it.",
                cause: "The gun stops short of the eye line, so the dot shows low. A trajectory error, not a grip tell.",
                fix: "Drive the gun up until the dot drops into view on the point. Eyes stay on the plate; bring the dot to them."
              },
              {
                sign: "The gun arrives and the eyes hunt the dot in the glass before the shot breaks.",
                cause: "Vision isn't leading - the eyes search the optic instead of holding the target.",
                fix: "Lock the eye on one exact point on the plate <em>before</em> the gun moves; hold it through the shot. A flick into the glass: the rep doesn't count."
              },
              {
                sign: "The eyes leave for the next plate before this shot breaks; steel gets chased, not called.",
                cause: "Vision runs ahead of the platform, so the gun is still settling when you break.",
                fix: "Hold the eye on the point until the hit is called, then send the eye to the next point and let the gun follow it."
              }
            ]
          },
          timer: { mode: "circuit", par: "2.5", dmin: "1.5", dmax: "3.0", reps: "8", rest: "4", floor: "1.8" },
          label: "One-handed steel (Stage 3)"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Draw &middot; Stage 1" }],
          title: "Empty-chamber draw",
          why: "Stage 1 (B50): chamber empty, mag in, one foot on the mark, rare in the division. A rack folded into the draw makes that free time.",
          steps: [
            "Start with one foot on the mark, hands relaxed.",
            "Lock your eyes on the first target <em>before</em> the gun moves.",
            "On the beep, draw and rack in one motion - overhand support-hand rack, then send the gun to the eye line.",
            "The firing grip is set as the gun arrives - nothing to re-grip. Break on the par beep.",
            "Dry fire can't chamber a round; rehearse the motion and the grip, not the feed. If the grip shifted during the rack, the rep doesn't count."
          ],
          read: {
            gate: {
              sign: "The draw-and-rack differs every rep: a new hand path, a new rack timing, the dot somewhere new.",
              cause: "No repeatable firing grip for the draw to deliver into, so each rep improvises.",
              fix: "Regress to <strong>One-handed steel</strong> to groove the strong-hand platform the draw has to arrive into, then rebuild the draw onto it.",
              regressTo: "One-handed steel (Stage 3)"
            },
            biases: [
              {
                sign: "Rep after rep you move just before the beep; the foot leaves the mark early.",
                cause: "You're reacting to the expected buzzer, not the buzzer.",
                fix: "Hold on the mark, eyes on the first target, until the beep. Let the sound start the draw."
              },
              {
                sign: "The firing grip shifts during the overhand rack and gets fixed on the way up, every rep.",
                cause: "The firing grip isn't set before the rack, so the support-hand rack disrupts it.",
                fix: "Set the firing grip first, then rack and send the gun to the eye line as one motion. Cue the gun's path to the target."
              },
              {
                sign: "The dot arrives low after the rack, the same amount every rep.",
                cause: "The gun stops short of the eye line coming out of the rack.",
                fix: "Drive the gun up until the dot drops into view on the target. Eyes stay on the target; bring the dot to them."
              }
            ]
          },
          timer: { mode: "par", par: "1.7", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "1.2" },
          label: "Empty-chamber draw (Stage 1)"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Load &middot; Stage 9" }],
          title: "Table start",
          why: "Stage 9 (B4): gun unloaded on a table, grip inside the table edges. The pick-up-load-grip is the fumble: set the firing grip <em>during</em> the load.",
          steps: [
            "Gun unloaded on the table, mags on the table, standing, hands relaxed.",
            "Lock your eyes on the first target <em>before</em> your hands move.",
            "On the beep, acquire the gun, seat a mag and chamber, building the firing grip in one flow.",
            "Present and engage the statics; mind the no-shoot and take only the visible scoring zone past it.",
            "The popper-activated mover settles visible at rest: take it early, or track it and break on the move; a swinger never settles again. Re-gripped after the load? The rep doesn't count."
          ],
          read: {
            gate: {
              sign: "The pick-up-load-grip flow differs every rep: grip built in a new order, the dot somewhere new.",
              cause: "The flow isn't grooved onto a repeatable firing grip, so each rep re-solves the load.",
              fix: "Regress to <strong>One-handed steel</strong> to build a firing grip you can recreate blind, then layer the load onto it.",
              regressTo: "One-handed steel (Stage 3)"
            },
            biases: [
              {
                sign: "The eyes ride the gun up from the table instead of already being on the target.",
                cause: "Vision follows the hands through the load and never gets back downrange first.",
                fix: "Lock the eyes on the first target before the hands move; back on it the instant the grip is set. Followed the gun off the table? The rep doesn't count."
              },
              {
                sign: "The grip comes off the table loose and gets re-gripped on presentation, rep after rep.",
                cause: "The firing grip is built only well enough to lift the gun, not to its reference.",
                fix: "Build the grip to the same contact <em>during</em> the load, reference set before the gun leaves the table."
              },
              {
                sign: "The dot arrives low or off the point on presentation, consistently.",
                cause: "The gun is driven up out of the load without settling to the eye line.",
                fix: "Present until the dot drops into view on the target. Drive the dot to the eye; don't lift and hope."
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
            { src: "Steve Anderson",                     grade: "USPSA GM",              body: "<em>Refinement and Repetition</em> is the par-time dry-fire format this page mirrors; unusual starts and grip-build cycles run through it. <em>That Shooting Show</em> returns to start positions and steel discipline across episodes.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com/product-page/refinement-and-repetition" }] },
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
