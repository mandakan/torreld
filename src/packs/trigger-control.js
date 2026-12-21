/* Trigger control - a fundamental pack: pressing at speed without moving
 * the sights. Pack contract: see start-here.js. Content is author-trusted
 * and rendered via innerHTML; never feed runtime user input into it.
 */
registerPack({
  id: "trigger-control",
  name: "Trigger control",
  documentTitle: "TORRELD - Trigger control dry-fire",
  kind: "fundamental",
  order: 10,
  symptom: "Slow shots land where you aim and fast ones don't.",
  share: {
    title: "Trigger control",
    tagline: "Press hard, sights still",
    description: "A par-time dry-fire week on pressing the trigger at match speed while the sights stay on a small mark.",
  },
  data: {
    brand: { pre: "TORR", post: "ELD" },
    hero: {
      eyebrow: "Dry-fire fundamentals &middot; dynamic pistol shooting",
      title: ["Press", "at speed."],
      lede: "A careful press is easy. A match asks for a fast one, and the sights have to <strong>stay on the mark while the trigger is hit hard</strong>. This week you press on the beep, and the sights tell you what the hold did.",
      readout: { num: "0.60", label: "par &middot; seconds" }
    },
    diagnosis: {
      lane: "SKILL",
      title: "What moves the sights",
      intro: "When a fast press pulls the sights off, the trigger finger is rarely the whole story. The rest of the hand moves with it, and the gun goes where the hold is weakest. So the test is simple: <em>press as hard and fast as a match needs, and watch the sights at the click</em>. If they stay, the hold is doing its job. If they move, the direction says what to change.",
      chain: [
        { root: true, tag: "Base", title: "A hold that survives the press", body: "The gun is held so that a hard press cannot shift it. This is what the drills test, rep after rep." },
        {              tag: "Next", title: "Any start, same result",       body: "Slack taken up, finger resting on the trigger, finger off the trigger. The sights stay put from all three." },
        {              tag: "Then", title: "The second press",             body: "Pressing again at once, with the same result, is what a pair on one target needs." }
      ],
      notes: {
        can:  { title: "&#10003; What dry fire gives",   body: "A clear view of the sights at the instant the trigger breaks. On the range recoil hides it; at home nothing does. A press that holds the sights still dry is the press you carry to the range." },
        cant: { title: "&#10007; What it doesn't",        body: "Recoil, and the flinch that anticipates it. A press that is clean at home can still dip on the range if you push into the shot. Confirm on paper at speed." }
      }
    },
    program: {
      lane: "5 SESSIONS",
      title: "The week",
      sessions: [
        { n: "Session 01", primary: true,  focus: "Hold + press", items: ["Prepped press", "Full press"] },
        { n: "Session 02", primary: true,  focus: "Hold + press", items: ["Prepped press", "Off the trigger"] },
        { n: "Session 03", primary: true,  focus: "Hold + press", items: ["Prepped press", "Two presses"] },
        { n: "Session 04", primary: false, focus: "Longer press", items: ["Full press", "Off the trigger"] },
        { n: "Session 05", primary: false, focus: "Mixed",        items: ["Two presses", "Mixed starts"] }
      ],
      note: "10-15 min/session. Quality over volume - a rep where the sights left the mark doesn't count. <b>Spend ~70% of the time on Prepped press</b>: it is the plainest test of the hold, and the other drills only add distance for the finger to travel."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Each card sets up the timer at the bottom. Use a small mark, two or three centimetres across, about five metres away. The par times are <em>starting values</em>; the timer tightens them as your sets go clean. Rack between reps for a real click. Where a drill asks for a second press, press the dead trigger the same way. Wall press in Start here asks for a smooth press; here the trigger is hit on purpose, to test the hold.",
      items: [
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Hold &middot; press" }],
          title: "Prepped press",
          why: "With the slack already out, the finger has almost no distance to travel, so anything the sights do at the click comes from the hold. It is the cleanest read of whether the gun is held well enough to be hit hard.",
          steps: [
            "Aim at the small mark with your normal two-handed grip. Take the slack out of the trigger.",
            "<em>Eyes on the sights against the mark</em>. Wait for the beep.",
            "On the beep, press through at once, as hard as you would in a match. No easing into it.",
            "The sights stayed on the mark at the click: the rep counts. They moved off it: it doesn't.",
            "Between sets, change one thing in how you hold the gun and watch whether the sights move less."
          ],
          read: {
            gate: {
              sign: "The sights jump a different way on every rep.",
              cause: "The hold itself changes from rep to rep, so no single change can be judged.",
              fix: "Slow down between reps. Build the same grip each time before the slack comes out, and ignore the par until ten presses move the sights the same way or not at all."
            },
            biases: [
              {
                sign: "The sights move toward your support side at the click.",
                cause: "The firing hand pushes the gun sideways and nothing on the other side stops it.",
                fix: "Add support-hand pressure, a little each set, until a hard press leaves the sights on the mark.",
                ref: "Outdoor Life - trigger control at speed"
              },
              {
                sign: "The sights dip at the click.",
                cause: "The lower fingers of the firing hand tighten together with the trigger finger.",
                fix: "Have those fingers already firm before the beep, so there is nothing left for them to add when the trigger is hit.",
                ref: "Outdoor Life - trigger control at speed"
              }
            ]
          },
          timer: { mode: "circuit", par: "0.6", dmin: "1.5", dmax: "3.5", reps: "10", rest: "4", floor: "0.35" },
          label: "Prepped press"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Press" }],
          title: "Full press",
          why: "In a match there is no time to take the slack out first. The finger travels the whole trigger in one move, and a longer move gives the hand more chance to join in.",
          steps: [
            "Aim at the small mark. Finger resting on the trigger, slack still in.",
            "<em>Eyes on the sights against the mark</em>.",
            "On the beep, press through the whole trigger in one move, before the second beep.",
            "Sights on the mark at the click: the rep counts."
          ],
          read: {
            gate: {
              sign: "Clean on some reps and off on others, with no pattern.",
              cause: "The hold is not yet settled enough for the longer press.",
              fix: "Go back to <strong>Prepped press</strong> until a full set is clean, then return.",
              regressTo: "Prepped press"
            },
            biases: [
              {
                sign: "Clean with the slack out, a dip without it.",
                cause: "A longer finger movement brings the whole firing hand along with it.",
                fix: "Have the lower fingers of the firing hand firm before the beep, and let the support hand do the rest of the holding. Check with a set of ten.",
                ref: "Outdoor Life - trigger control at speed"
              }
            ]
          },
          timer: { mode: "par", par: "0.7", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "0.4" },
          label: "Full press"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Press &middot; hard case" }],
          title: "Off the trigger",
          why: "The hardest case on purpose: the finger starts clear of the trigger and hits it. If the sights hold through this, they will hold through anything a stage asks.",
          steps: [
            "Aim at the small mark. Finger off the trigger, just clear of it.",
            "<em>Eyes on the sights against the mark</em>.",
            "On the beep, hit the trigger and go straight through it.",
            "Sights on the mark at the click: the rep counts. This one is harder than a match; a small wobble that stays on the mark still counts."
          ],
          read: {
            gate: {
              sign: "The sights leave the mark on most reps.",
              cause: "The hold passes the shorter presses and not this one yet.",
              fix: "Go back to <strong>Full press</strong> for a clean set, then try five here.",
              regressTo: "Full press"
            },
            biases: [
              {
                sign: "The sights bounce and return to the mark.",
                cause: "The gun is knocked and recovers, which a firmer hold would prevent.",
                fix: "Add support-hand pressure and run five more. Keep the change if the bounce shrinks."
              }
            ]
          },
          timer: { mode: "par", par: "0.8", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "0.45" },
          label: "Off the trigger"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Pairs" }],
          title: "Two presses",
          why: "Most paper targets take two shots. The second press comes while the hands are still settling from the first, and it has to leave the sights where they are too.",
          steps: [
            "Aim at the small mark, finger resting on the trigger.",
            "<em>Eyes on the sights against the mark</em>, and keep them there through both presses.",
            "On the beep, press, let the trigger out, and press again at once. The second press is on a dead trigger; press it the same way.",
            "Sights on the mark at both presses, before the second beep: the rep counts."
          ],
          read: {
            gate: {
              sign: "Either press can be the one that moves the sights.",
              cause: "The single press is not settled yet, and two in a row doubles the chances.",
              fix: "Go back to <strong>Full press</strong> for a clean set.",
              regressTo: "Full press"
            },
            biases: [
              {
                sign: "First press clean, second one moves the sights.",
                cause: "The hold loosens when the finger lets the trigger out.",
                fix: "Keep the hold exactly as it is while the finger moves out and back. Run the pair slowly five times, then on the par."
              }
            ]
          },
          timer: { mode: "par", par: "1.0", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "0.6" },
          label: "Two presses"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Mixed" }],
          title: "Mixed starts",
          why: "A stage never tells you which press is coming. Changing the start every rep keeps you from settling into one of them.",
          steps: [
            "Aim at the small mark. Each rep, pick the next start in turn: slack out, finger resting, finger off the trigger.",
            "<em>Eyes on the sights against the mark</em>.",
            "On the beep, press through at once.",
            "Sights on the mark at the click: the rep counts. Count your clean reps out of nine."
          ],
          read: {
            gate: {
              sign: "Fewer than six clean out of nine.",
              cause: "One of the three starts is not ready to be mixed in.",
              fix: "Find which start fails most and go back to its drill. For the finger off the trigger, that is <strong>Off the trigger</strong>.",
              regressTo: "Off the trigger"
            },
            biases: []
          },
          timer: { mode: "circuit", par: "0.8", dmin: "1.5", dmax: "3.5", reps: "9", rest: "4", floor: "0.45" },
          label: "Mixed starts"
        }
      ]
    },
    evidence: {
      lane: "WHY IT WORKS",
      title: "The science, mapped to the drills",
      intro: "The idea that a firm enough hold makes the style of press unimportant comes from competition shooters and their classes. The way the week is built around it comes from motor-learning research.",
      items: [
        { map: "Every drill &middot; watch the sights",       h: "Attend to the effect, not the finger", body: "Learners improve faster when they attend to what a movement does than to the body part doing it. Each rep is judged by the sights on the mark." },
        { map: "Mixed starts &middot; random delay",           h: "Varied practice carries over better",  body: "Changing the task from rep to rep lowers performance on the day and improves retention and transfer. The start changes each rep and the beep comes at a random moment." },
        { map: "Dry fire &middot; what it can show",            h: "You learn what is present",            body: "Skills are specific to the conditions they are practised in. The press and the hold are fully present dry; recoil is absent, so nothing here trains its control." },
        { map: "Par beep &middot; counts or doesn't",           h: "A deadline and a plain test",          body: "A par puts the press at the speed a match needs, and a yes or no result after each rep is enough feedback to learn from without picking every rep apart." }
      ],
      caveat: "<b>Honest limit.</b> No study has tested whether a hard press on a firmly held pistol shoots as well as a careful one. It is what two USPSA Master class instructors teach in the class cited below. The sources disagree on the firing hand: that class sets its lower fingers firm before the press, and Joel Park keeps the firing hand light and lets the support hand do the gripping. Try both and keep the one that leaves your sights on the mark. The directions in the reading blocks (toward the support side, a dip) come from one class report and are the common case for a two-handed grip; your own sights are the final word."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group", grade: "World champ / GM", body: "Ben Stoeger, Hwansik Kim and Joel Park. Park's article on grip pressure sets out a light firing hand and a support hand that grips as hard as it can.", links: [{ label: "practicalshootingtraininggroup.com", url: "https://www.practicalshootingtraininggroup.com" }, { label: "Park - grip pressure, part 1", url: "https://benstoegerproshop.com/blog/grip-pressure-and-fitting-your-gun-to-your-hands-part-1/" }] },
            { src: "Steve Anderson",                    grade: "USPSA GM",         body: "<em>Refinement and Repetition</em> is the par-time dry-fire format this framework mirrors.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com" }] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "Outdoor Life - trigger control at speed", grade: "Class report", body: "A report from a class by Brennan Brennecke and Chris Urrutia, both USPSA Master class. They teach the drill as a check of the grip: hit the trigger on a random beep and watch the sights, first with the slack out, then without, then from off the trigger. The two directional reads in this pack come from it.", links: [{ label: "outdoorlife.com", url: "https://www.outdoorlife.com/guns/the-simple-drill-that-made-me-a-better-pistol-shot/" }] },
            { src: "George Harris - the wall drill",          grade: "Instructor",   body: "The slower relative of these drills: a press against a blank wall with nothing to watch but the sights. It is the Wall press drill in Start here.", links: [{ label: "pistol-training.com", url: "https://pistol-training.com/drills/wall-drill" }] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Wulf (2013) - attentional focus and motor learning", grade: "Review", body: "Fifteen years of studies showing that attending to the effect of a movement beats attending to the body. Grounds judging each rep by the sights.", links: [{ label: "doi.org", url: "https://doi.org/10.1080/1750984X.2012.723728" }] },
            { src: "Contextual interference - meta-analysis", grade: "Meta-analysis", body: "Random and varied practice improves retention and transfer versus blocked repetition; the effect is clearer in the lab than in complex applied tasks. Grounds Mixed starts.", links: [{ label: "frontiersin.org (2024)", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1377122/full" }] },
            { src: "Specificity &amp; variability of practice", grade: "Review", body: "Motor skills are largely specific to the task practised. Grounds the split between what dry fire shows and what needs live fire.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/2094928/" }] },
            { src: "Schmidt &amp; Lee - Motor Learning and Performance", grade: "Textbook", body: "The standard reference for the practice-schedule and feedback principles above. Book, no single link.", links: [] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; data-driven training template &middot; drop a new pack file in <code>src/packs/</code> to build a new program &middot; par times are starting values &middot; standalone HTML, works offline."
  }
});
