/* Start here - dry-fire fundamentals for any dynamic pistol shooter.
 *
 * The first fundamental pack: one week across the four base skills (press,
 * presentation, transition, reload). Written for any pistol, dot or iron
 * sights, with or without a holster.
 *
 * Pack contract:
 *   id            - stable identifier used in ?pack=<id> URLs
 *   name          - short label shown on the landing card
 *   documentTitle - full title applied to <title> when this pack is active
 *   kind          - "fundamental" | "protocol" | "overlay" | "supplement";
 *                   groups the pack on the landing picker
 *   order         - optional; lower sorts first within its group
 *   symptom       - one "run this if" sentence shown on the landing card
 *   data          - PROGRAM object (brand, hero, diagnosis, program,
 *                   drills, evidence, references, footer)
 *
 * Strings may contain HTML and entities - content is author-trusted and
 * rendered via innerHTML. Never feed runtime user input into these.
 */
registerPack({
  id: "start-here",
  name: "Start here",
  documentTitle: "TORRELD - Start here: dry-fire fundamentals",
  kind: "fundamental",
  order: 0,
  trains: "Practice the four base skills for a week: press, presentation, transition, reload.",
  symptom: "You are new to structured dry fire, or you don't know your fault yet.",
  share: {
    title: "Start here",
    tagline: "One week on the four base skills",
    description: "A first dry-fire week for any pistol: press, presentation, transition and reload.",
  },
  data: {
    brand: { pre: "TORR", post: "ELD" },
    hero: {
      eyebrow: "Dry-fire fundamentals &middot; dynamic pistol shooting",
      title: ["Start", "here."],
      lede: "One week of short sessions on four skills: a <strong>press that leaves the sights still</strong>, a gun that arrives on the aim point, eyes that lead to the next target, a reload that seats first time. Any pistol, dot or irons, holster or not.",
      readout: { num: "2.00", label: "par &middot; seconds" }
    },
    diagnosis: {
      lane: "SKILLS",
      title: "What the week builds",
      intro: "Later skills are built from these pieces. A draw is a presentation with a holster in front of it. A stage is presentations, transitions and reloads joined by movement. Start at the press and work outward.",
      chain: [
        { root: true, tag: "Base", title: "The press",          body: "Firing without moving the sights off the spot you chose." },
        {              tag: "Next", title: "Presentation",       body: "Bringing the gun to the line between your eye and the aim point, so the sights are there when it stops." },
        {              tag: "Then", title: "Transition + reload", body: "Moving to the next target with the eyes first, and getting a fresh magazine in without a second try." }
      ],
      notes: {
        can:  { title: "&#10003; What dry fire gives",   body: "The press, the presentation, the path between targets and the whole reload. You also see the sights at the click, which recoil hides on the range." },
        cant: { title: "&#10007; What it doesn't",        body: "Recoil, what your grip does under it, and where the shots land. Check those with live fire." }
      }
    },
    program: {
      lane: "5 SESSIONS",
      title: "The week",
      sessions: [
        { n: "Session 01", primary: true,  focus: "Press",            items: ["Wall press", "Ready-up"] },
        { n: "Session 02", primary: true,  focus: "Press + arrival",  items: ["Wall press", "Ready-up", "Two-target transition"] },
        { n: "Session 03", primary: true,  focus: "Press + reload",   items: ["Wall press", "Slow reload"] },
        { n: "Session 04", primary: false, focus: "Eyes lead",        items: ["Ready-up", "Two-target transition"] },
        { n: "Session 05", primary: false, focus: "All four",         items: ["Slow reload", "Put it together"] }
      ],
      note: "10-15 min/session, on five different days. A rep where the sights moved at the click doesn't count; run it again. <b>Three sessions open with Wall press</b>: the other drills need the press. After the week, take one fundamental at a time from the first page."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Each card sets up the timer. The par times are <em>starting values</em>; the timer asks how each set went and tightens them. Most pistols give one real click per rack. For a later press in the same rep, press the dead trigger and read the sights the same way.",
      items: [
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Press" }],
          title: "Wall press",
          why: "With nothing to aim at, all there is to watch is what the sights do when the trigger breaks.",
          steps: [
            "Stand facing a blank, light wall in your safe direction, muzzle a few centimetres from it. Take your normal two-handed grip.",
            "<em>Eyes on the front sight or the dot</em>, sharp, against the blank wall.",
            "On the beep, press the trigger straight back until the click. Finish before the second beep.",
            "The sights stayed exactly where they were: the rep counts. They dipped, jumped or shifted: it doesn't.",
            "Rack and repeat. Slow and still first, then closer to the beep."
          ],
          read: {
            gate: {
              sign: "The sights move a different way on every rep.",
              cause: "The press is being rushed to the beep, so nothing repeats yet.",
              fix: "Ignore the second beep for a set. Take as long as the press needs to leave the sights still, ten times in a row, then bring the par back."
            },
            biases: [
              {
                sign: "The sights dip at the click, the same way each time.",
                cause: "The whole hand tightens with the trigger finger, and the gun moves with it.",
                fix: "Set your grip before the beep and leave it alone. Let the trigger be the only thing that moves.",
                ref: "George Harris - the wall drill"
              },
              {
                sign: "Still on slow presses, a jump on fast ones.",
                cause: "The finger starts off the trigger and hits it.",
                fix: "Start each rep touching the trigger with the slack already taken up, then press from there."
              }
            ]
          },
          timer: { mode: "circuit", par: "2.0", dmin: "1.5", dmax: "3.5", reps: "10", rest: "4", floor: "1.0" },
          label: "Wall press"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Presentation" }],
          title: "Ready-up",
          why: "The gun arrives on the aim point with the sights lined up, so the press can start at once.",
          steps: [
            "Put a small mark on the wall at eye height, 3-5 m away. Start with the gun low at the ready, or holstered if you want the draw in the rep.",
            "<em>Lock your eyes on the mark</em> before the beep and keep them there.",
            "On the beep, bring the gun up into the line between your eye and the mark. Your head stays still; the sights come to the eye.",
            "Press as the sights settle on the mark, before the second beep.",
            "You saw the sights on the mark at the click: the rep counts. You had to look for them, or they moved at the click: it doesn't."
          ],
          read: {
            gate: {
              sign: "The sights show up in a new place each rep: high one time, left the next.",
              cause: "The path up is not the same twice, so there is nothing to correct yet.",
              fix: "Run it at half speed with no timer until the sights land on the mark ten times in a row, then arm the par again."
            },
            biases: [
              {
                sign: "With a dot: the window is empty when the gun stops, and the dot comes in from above.",
                cause: "The muzzle arrives pointing high, so the dot is out of the top of the window.",
                fix: "Bring the gun up as if the front of the slide leads to the mark. The dot will be in the window on arrival.",
                ref: "Modern Samurai Project"
              },
              {
                sign: "With iron sights: the front sight arrives high or low in the notch.",
                cause: "Eyes moved to the gun on the way up and lost the mark.",
                fix: "Keep the mark sharp the whole way and let the sights rise into your view of it."
              },
              {
                sign: "The sights arrive fine and then move at the click.",
                cause: "That is a press fault, showing up under speed.",
                fix: "Go back to <strong>Wall press</strong> for a set."
              }
            ]
          },
          timer: { mode: "par", par: "1.5", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "0.8" },
          label: "Ready-up"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Vision &middot; transition" }],
          title: "Two-target transition",
          why: "The gun goes where the eyes already are. Stop the eyes on a small spot and the gun has somewhere exact to arrive.",
          steps: [
            "Put two small marks on the wall about a metre apart, three to five metres away. Start with the sights on the left mark.",
            "On the beep, <em>snap your eyes to the exact centre of the other mark</em>. The gun follows the eyes.",
            "Press as the sights arrive, before the second beep.",
            "The sights stopped on the mark and stayed there at the click: the rep counts. They swung past and came back, or you pressed while they were still moving: it doesn't.",
            "Start the next rep from the mark you finished on, so you go both ways."
          ],
          read: {
            gate: {
              sign: "Sometimes short of the mark, sometimes past it.",
              cause: "The eyes are travelling with the gun, so nothing tells the gun where to stop.",
              fix: "Run a set with eyes only. On the beep, look from one mark to the other and get it sharp. Then add the gun."
            },
            biases: [
              {
                sign: "The sights swing past the mark and come back.",
                cause: "The gun is being pushed across with the arms and has to be braked.",
                fix: "Look at a smaller spot inside the mark and let the gun stop where the eyes stopped. Slow the move until it ends once.",
                ref: "Vickers (1996) - visual control when aiming at a far target"
              },
              {
                sign: "The sights arrive and sit there before the press.",
                cause: "Waiting for a second look that the first one already gave you.",
                fix: "Take the slack out of the trigger during the move, so the press can finish as the sights settle."
              }
            ]
          },
          timer: { mode: "circuit", par: "1.2", dmin: "1.5", dmax: "3.5", reps: "10", rest: "3", floor: "0.6" },
          label: "Two-target transition"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Reload" }],
          title: "Slow reload",
          why: "A reload fails where the magazine meets the gun. Slow reps with the eyes on that moment build the path a fast reload follows.",
          steps: [
            "Use empty magazines or dummy rounds. One magazine in the gun, one in your pouch or pocket. Sights on a mark.",
            "On the beep, drop the magazine and bring the gun in toward your face, with the opening for the magazine turned to the fresh one.",
            "<em>Look at the opening</em>. Bring the fresh magazine to it and push it home until it locks.",
            "Eyes back to the mark, sights back on it, before the second beep.",
            "The magazine went in on the first try and you watched it go: the rep counts. It caught on the edge, or your eyes left early: it doesn't."
          ],
          read: {
            gate: {
              sign: "The magazine catches on the edge of the opening in a different place each time.",
              cause: "The hand is finding the gun without the eyes.",
              fix: "Stop the timer. Do ten reps where you pause with the magazine just outside the opening, look, then push."
            },
            biases: [
              {
                sign: "The magazine goes in, but you have to tap it again to lock.",
                cause: "The push stops as soon as the magazine enters.",
                fix: "Push until you feel it stop, every time."
              },
              {
                sign: "The reload is clean and the sights come back off the mark.",
                cause: "Eyes went to the gun and never returned to the mark first.",
                fix: "After the magazine locks, eyes go to the mark, then the gun follows them out."
              }
            ]
          },
          timer: { mode: "par", par: "3.5", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "2.0" },
          label: "Slow reload"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "All four" }],
          title: "Put it together",
          why: "The four skills in one rep, in the order a stage asks for them. The one that gives way first is next week's work.",
          steps: [
            "Two marks a metre apart. Gun at the ready or holstered, one spare empty magazine on you.",
            "<em>Eyes on the left mark</em>. On the beep, present and press on it.",
            "Eyes to the right mark, gun follows, press.",
            "Reload, watching the magazine in.",
            "Eyes back to the left mark, present, press, before the second beep.",
            "Every press with the sights still on the mark: the rep counts. Note which part broke when it doesn't."
          ],
          read: {
            gate: {
              sign: "A different part breaks on every rep.",
              cause: "The par is tighter than the skills are yet.",
              fix: "Run it once with no timer and every part correct. Use that pace for the set, and let the timer tighten it over the coming weeks."
            },
            biases: [
              {
                sign: "The same part breaks each time.",
                cause: "That skill is the one holding the rest back.",
                fix: "Spend next week on its own pack from the first page. For the reload, that is <strong>Reloads</strong>."
              }
            ]
          },
          timer: { mode: "par", par: "7.0", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "4.5" },
          label: "Put it together"
        }
      ]
    },
    evidence: {
      lane: "WHY IT WORKS",
      title: "The science, mapped to the drills",
      intro: "There is little research on dynamic pistol shooting itself and a lot on how people learn fast, precise movements. The week is built on the parts that have held up across many skills.",
      items: [
        { map: "The week &middot; five short sessions",       h: "Short and often beats long and rare",   body: "The same practice time spread over several days is retained better than one long sitting. Sleep between sessions is part of why." },
        { map: "Every step in italics &middot; where to look", h: "The eyes settle before the hand moves", body: "In aiming tasks, skilled performers fix their gaze on the target earlier and hold it longer before they act." },
        { map: "Step wording &middot; sights, mark, magazine", h: "Attend to the effect, not the limb",    body: "People learn a movement faster when they attend to what it does in the world than to their own joints and muscles." },
        { map: "Random start delay &middot; mixed sessions",   h: "Varied practice carries over better",   body: "Reps that vary feel worse on the day and hold up better later and under new conditions." },
        { map: "Par beep &middot; counts or doesn't",          h: "Practice at the edge, with a clear test", body: "Skill grows from reps at the limit of what you can do, judged against a plain standard." }
      ],
      caveat: "<b>Honest limit.</b> These findings come from many sports and laboratory tasks, with few studies on pistol shooting. Your own timer and your targets on the range settle whether the week works for you."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group", grade: "World champ / GM", body: "Ben Stoeger, Hwansik Kim and Joel Park train the draw, the transition and the reload as separate par-time drills before joining them, as this week does. Much is paywalled; the free class videos are the value.", links: [{ label: "practicalshootingtraininggroup.com", url: "https://www.practicalshootingtraininggroup.com" }] },
            { src: "Steve Anderson",                    grade: "USPSA GM",         body: "<em>Refinement and Repetition</em> is a book of par-time dry-fire drills. The start beep, the par beep and a par you lower over time are the format used here.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com" }] },
            { src: "Modern Samurai Project",            grade: "Red-dot specialist", body: "Scott Jedlinski on presenting a pistol with a dot: the gun comes to the line between eye and target, so the dot is in the window on arrival. Grounds the dot reading in Ready-up.", links: [{ label: "modernsamuraiproject.com", url: "https://www.modernsamuraiproject.com" }] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "George Harris - the wall drill", grade: "Instructor", body: "Credited to George Harris of the SIG academy: press the trigger with the muzzle close to a blank wall, so only the sights can hold the eye. Wall press is that drill on a par timer.", links: [{ label: "pistol-training.com", url: "https://pistol-training.com/drills/wall-drill" }] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Vickers (1996) - visual control when aiming at a far target", grade: "Foundational paper", body: "The first description of the quiet eye: a longer, earlier final fixation on the target in skilled performers. Grounds the look-first step in every drill.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/8934848/" }] },
            { src: "Wulf (2013) - attentional focus and motor learning", grade: "Review", body: "Fifteen years of studies showing that attending to the effect of a movement beats attending to the body. Grounds the wording of the steps.", links: [{ label: "doi.org", url: "https://doi.org/10.1080/1750984X.2012.723728" }] },
            { src: "Walker et al. (2005) - sleep-dependent motor memory", grade: "Study", body: "Motor memory is consolidated during sleep between sessions. One reason for five short sessions on different days.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/15964485/" }] },
            { src: "Contextual interference - meta-analysis", grade: "Meta-analysis", body: "Random and varied practice improves retention and transfer versus blocked repetition; the effect is clearer in the lab than in complex applied tasks.", links: [{ label: "frontiersin.org (2024)", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1377122/full" }] },
            { src: "Ericsson et al. (1993) - deliberate practice", grade: "Foundational paper", body: "Expert performance comes from practice at the edge of ability with a specific goal and feedback. Grounds the par and the yes or no test.", links: [{ label: "doi.org", url: "https://doi.org/10.1037/0033-295X.100.3.363" }] },
            { src: "Schmidt &amp; Lee - Motor Learning and Performance", grade: "Textbook", body: "The standard reference for the practice-schedule and feedback principles above. A book, no link.", links: [] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; par times are starting values &middot; works offline."
  }
});
