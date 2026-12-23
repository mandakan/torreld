/* Movement - a fundamental pack: leaving a position and arriving at the
 * next one ready to shoot, in the space a living room allows. Pack
 * contract: see start-here.js. Content is author-trusted and rendered via
 * innerHTML; never feed runtime user input into it.
 */
registerPack({
  id: "movement",
  name: "Movement",
  documentTitle: "TORRELD - Movement dry-fire: exits and entries",
  kind: "fundamental",
  order: 50,
  matchOnly: true,
  trains: "Leave one position on the shot and arrive at the next one aimed.",
  symptom: "You stop at a position and only then start to aim.",
  share: {
    title: "Movement",
    tagline: "Leave on the shot, arrive aimed",
    description: "A dry-fire week: leave a position at the click, arrive at the next one aimed.",
  },
  data: {
    brand: { pre: "TORR", post: "ELD" },
    hero: {
      eyebrow: "Dry-fire fundamentals &middot; dynamic pistol shooting",
      title: ["Arrive", "ready."],
      lede: "A move loses time standing still after the last shot and aiming after the feet stop. This week trains both in one to three steps, so the <strong>sights are on the next mark as the last foot lands</strong>. Any pistol, dot or irons.",
      readout: { num: "2.00", label: "par &middot; seconds" }
    },
    diagnosis: {
      lane: "SKILL",
      title: "Where movement loses time",
      intro: "Of a move's exit, travel and entry, a living room fits the first and last. <em>The eyes reach the next mark first and the gun stays up with them, so the press comes as the sights settle.</em>",
      chain: [
        { root: true, tag: "Base", title: "Arriving aimed",       body: "The sights are on the next mark when the last foot lands. No search for them after the stop." },
        {              tag: "Next", title: "Pressing on arrival", body: "The press follows the sights settling, with no pause to check that they are there." },
        {              tag: "Then", title: "Leaving at the click", body: "The weight is already shifting as you press, and the feet go the moment the shot is gone." }
      ],
      notes: {
        can:  { title: "&#10003; What dry fire gives",   body: "Eyes leading to the next mark, the gun up through the steps, a soft landing and the press on arrival, with the sights in view the whole way." },
        cant: { title: "&#10007; What it doesn't",        body: "Long runs, recoil as you leave, and shooting on the move: in this pack your finger is out of the trigger guard whenever your feet move." }
      }
    },
    program: {
      lane: "5 SESSIONS",
      title: "The week",
      sessions: [
        { n: "Session 01", primary: true,  focus: "Arrive + press",   items: ["Arrive on the mark", "Enter and press"] },
        { n: "Session 02", primary: true,  focus: "Enter + exit",     items: ["Enter and press", "Exit on the click"] },
        { n: "Session 03", primary: true,  focus: "Enter + both ends", items: ["Enter and press", "Spot to spot"] },
        { n: "Session 04", primary: false, focus: "Position work",    items: ["Exit on the click", "Spot to spot"] },
        { n: "Session 05", primary: false, focus: "Mixed moves",      items: ["Spot to spot", "Mixed moves"] }
      ],
      note: "10-15 min/session. A rep where the sights arrived late or moved at the click doesn't count. <b>Spend ~70% of the time on Enter and press</b>: the entry is where most of the time goes, and the exit drills need you to arrive aimed."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Put two or three small marks on a safe wall at eye height, a metre apart, and a floor tape 3-5&nbsp;m back from each. Move only <strong>sideways along the wall</strong>, always facing it, muzzle on the wall, finger out of the trigger guard before a foot lifts. Clear the floor and walk the steps once, eyes down, first. Rack between reps.",
      items: [
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Entry" }],
          title: "Arrive on the mark",
          why: "The entry is most shooters' slowest part of a move, and the easiest to see. With no press, watch only where the sights arrive.",
          steps: [
            "Stand one or two steps to the side of a floor tape, facing the wall. Gun up and pointed at the wall, finger straight along the frame.",
            "<em>Look at the small mark in front of the tape</em> before the beep and keep your eyes on it.",
            "On the beep, step sideways onto the tape. The gun stays up, the sights follow your eyes to the mark, and the last step lands softly.",
            "No press. Freeze when the last foot is down.",
            "Sights on the mark as the foot lands, and staying there: the rep counts. Arriving after the stop, or bouncing on landing: it doesn't."
          ],
          read: {
            gate: {
              sign: "The sights land somewhere new on every arrival: high one rep, off to the side the next.",
              cause: "The steps are not the same twice yet, so the gun has no repeatable place to arrive.",
              fix: "Halve the speed, no par. Take the same number of steps onto the tape until the sights land on the mark ten times running, then restore the par."
            },
            biases: [
              {
                sign: "The sights jump down and back up as the last foot lands.",
                cause: "The last foot is stamped down, and the jolt runs up into the gun.",
                fix: "Slow down on the last step and set the foot down softly. Check the sights stay on the mark as it touches.",
                ref: "Ken Verderame - Outer Limits, part 2"
              },
              {
                sign: "The gun sinks below the mark during the steps and has to come back up.",
                cause: "The eyes dropped to the floor to find the tape, and the gun followed them down.",
                fix: "Eyes on the mark, take the same number of steps every rep until your feet find the tape. Then run five reps with the sights never out of view.",
                ref: "Ken Verderame - Outer Limits, part 2"
              },
              {
                sign: "You land on the tape and then shuffle a short extra step to settle.",
                cause: "You arrive with too much speed and have to brake after the stop.",
                fix: "Start slowing a step before the tape, so you shoot from the final step. Take the same number every rep. Still shuffling? Add <a href=\"?pack=start-and-stop\">Start and stop</a>.",
                ref: "USAMU Pro Tips - movement"
              }
            ]
          },
          timer: { mode: "par", par: "2.0", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "1.0" },
          label: "Arrive on the mark"
        },
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Entry &middot; press" }],
          title: "Enter and press",
          why: "Arriving aimed is half the entry. The other half is pressing as the sights settle, with no pause to confirm them.",
          steps: [
            "Stand one or two steps to the side of a floor tape, facing the wall, gun up and pointed at it, finger straight along the frame. Switch sides each rep.",
            "<em>Eyes on the small mark in front of the tape</em> before the beep.",
            "On the beep, step onto the tape with the gun up and the sights following your eyes to the mark.",
            "As the last foot lands, put your finger on the trigger and press as the sights settle on the mark, before the second beep.",
            "Finger out of the guard before a foot lifted, and sights on the mark at the click: the rep counts. Pausing before the press, or sights moving at the click: it doesn't."
          ],
          read: {
            gate: {
              sign: "Some reps press early with the sights still moving, others pause, with no pattern.",
              cause: "The arrival itself still varies, so the press has nothing steady to follow.",
              fix: "Go back to <strong>Arrive on the mark</strong> until ten arrivals in a row are clean, then add the press again.",
              regressTo: "Arrive on the mark"
            },
            biases: [
              {
                sign: "The sights arrive on the mark and sit there before the press.",
                cause: "You wait to confirm a sight picture that was already there when the foot landed.",
                fix: "Have the finger ready as the last foot lands and press as soon as the sights stop. Check the click comes inside the par.",
                ref: "Rob Epifania - understanding the fundamentals of transitions"
              },
              {
                sign: "The press comes while the sights are still drifting onto the mark.",
                cause: "The press is timed to the foot landing, before the sights have stopped.",
                fix: "Look at a smaller spot inside the mark and press when the sights stop on it, even if that is a moment after the foot lands.",
                ref: "Rob Epifania - understanding the fundamentals of transitions"
              },
              {
                sign: "A press after a move pulls the sights off, while the same press standing still does not.",
                cause: "The hands shifted on the gun during the steps, so you arrive with a looser grip than you started with.",
                fix: "Keep both hands set through the move. If the grip needs rebuilding on each arrival, run Move-and-regrip in <a href=\"?pack=grip-first\">Grip-first</a> until a press after a move matches one standing still."
              }
            ]
          },
          timer: { mode: "circuit", par: "2.0", dmin: "1.5", dmax: "3.5", reps: "10", rest: "4", floor: "1.3" },
          label: "Enter and press"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Exit" }],
          title: "Exit on the click",
          why: "Standing still after a position's last shot is time nobody notices losing. A weight shift during the press lets the feet go at the click.",
          steps: [
            "Stand on a tape, aimed at its mark, finger on the trigger. The next tape is one or two steps to the side.",
            "<em>Eyes on the sights against the mark.</em>",
            "On the beep, lean your weight toward the next tape as you press. The feet stay planted until the click.",
            "At the click, finger out of the guard, eyes to the next mark, and the first foot leaves. Stop after that first step.",
            "Sights on the mark at the click, foot moving before the second beep: the rep counts. Sights moving, or a foot lifting with the finger in the guard: it doesn't."
          ],
          read: {
            gate: {
              sign: "The sights move at the click on some reps and not others.",
              cause: "The press is not yet steady while the weight is moving, so the lean and the press disturb each other.",
              fix: "Go back to <strong>Enter and press</strong> for a clean set, then try five exits with only a small lean.",
              regressTo: "Enter and press"
            },
            biases: [
              {
                sign: "The sights move toward the next tape at the click.",
                cause: "The sights shift when the weight does.",
                fix: "Let the lean move your body and leave the gun where it is. Check that the sights stay put through the click in five reps.",
                ref: "Practical Shooting Training Group"
              },
              {
                sign: "There is a pause between the click and the first step.",
                cause: "The eyes stay on the mark after the shot, and the feet wait for them.",
                fix: "Send your eyes to the next mark at the click. The foot goes with them. Check the step starts inside the par."
              }
            ]
          },
          timer: { mode: "par", par: "1.5", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "0.8" },
          label: "Exit on the click"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Position to position" }],
          title: "Spot to spot",
          why: "On a stage you arrive, shoot and leave. Joining exit and entry shows whether the gun stays up and the eyes stay ahead through the move.",
          steps: [
            "Stand on one tape, aimed at its mark, finger on the trigger. Move to the next tape one step away; later, to the far tape. Reverse direction each rep.",
            "<em>Eyes on the sights against the mark.</em>",
            "On the beep, press, finger out at the click, eyes to the next mark, and step across with the gun up.",
            "As the last foot lands, finger on the trigger, press as the sights settle. That press is on a dead trigger; press it the same way.",
            "Both presses with the sights on the mark, finger out of the guard while the feet moved, done before the second beep: the rep counts. Any of those missing: it doesn't."
          ],
          read: {
            gate: {
              sign: "A different end of the move breaks each rep: the exit one time, the entry the next.",
              cause: "Neither end is steady enough yet to be joined to the other.",
              fix: "Go back to <strong>Exit on the click</strong> for a clean set, then try five here with the shorter move.",
              regressTo: "Exit on the click"
            },
            biases: [
              {
                sign: "Clean with one step, late sights with three.",
                cause: "On the longer move you speed up and then have to brake at the end.",
                fix: "Start slowing a step before the tape on the long move too. Check that the last foot lands once, with no shuffle.",
                ref: "USAMU Pro Tips - movement"
              },
              {
                sign: "Clean going one way, late going the other.",
                cause: "One direction has had fewer clean reps than the other.",
                fix: "Run five reps in the weaker direction only, then go back to alternating."
              }
            ]
          },
          timer: { mode: "par", par: "3.5", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "2.0" },
          label: "Spot to spot"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Mixed" }],
          title: "Mixed moves",
          why: "A stage never gives you the same move twice. Changing the length and direction every rep keeps you from settling into one pattern of steps.",
          steps: [
            "Three tapes, each with its mark. Each rep, move to a different tape than last time, so length and direction change. Rack during the rest. Count clean reps out of nine.",
            "<em>Eyes on the sights against the mark</em> of the tape you stand on.",
            "On the beep, press, finger out at the click, eyes to the next mark, step across with the gun up, and press on arrival.",
            "Both presses on the mark, finger out while the feet moved: the rep counts. Either press off the mark, or the finger in the guard while a foot moved: it doesn't."
          ],
          read: {
            gate: {
              sign: "Fewer than six clean out of nine.",
              cause: "One length or one direction of move is not ready to be mixed in.",
              fix: "Find the move that fails most and run it on its own in <strong>Spot to spot</strong> until a set is clean.",
              regressTo: "Spot to spot"
            },
            biases: []
          },
          timer: { mode: "circuit", par: "3.5", dmin: "1.5", dmax: "3.5", reps: "9", rest: "5", floor: "2.0" },
          label: "Mixed moves"
        }
      ]
    },
    evidence: {
      lane: "WHY IT WORKS",
      title: "The science, mapped to the drills",
      intro: "What to do at each end of a move comes from competition shooters and their coaching. How the week is built around it comes from motor-learning research.",
      items: [
        { map: "Every drill &middot; eyes to the next mark",    h: "The eyes settle before the hand moves", body: "In aiming tasks, skilled performers fix their gaze on the target earlier and hold it longer before they act." },
        { map: "Step wording &middot; sights, mark, tape",       h: "Attend to the effect, not the limb",   body: "People learn a movement faster when they attend to what it does in the world than to their own joints." },
        { map: "Mixed moves &middot; random delay",              h: "Varied practice carries over better",  body: "Changing the task from rep to rep lowers performance on the day and improves retention and transfer." },
        { map: "Dry fire &middot; what it can show",             h: "You learn what is present",            body: "Skills are specific to the conditions they are practised in." }
      ],
      caveat: "<b>Honest limit.</b> No study has measured pistol exits and entries; the reads come from coaching, and applying Epifania's target entry to positions is this pack's own step. Motor-learning findings come from other sports and lab tasks."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group", grade: "World champ / GM", body: "Stoeger's Easy Exit drill teaches leaving during the last shot, starting with a weight shift toward the next position, which disturbs the sights less than lifting a foot. Exit on the click is the dry version.", links: [{ label: "practicalshootingtraininggroup.com", url: "https://www.practicalshootingtraininggroup.com" }, { label: "Stoeger - Easy Exit drill", url: "https://www.benstoeger.com/livefire-drill-easy-exit" }] },
            { src: "Steve Anderson",                    grade: "USPSA GM",         body: "<em>Refinement and Repetition</em> is a book of par-time dry-fire drills. The start beep, the par beep and a par you lower over time are the format used here.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com" }] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "Rob Epifania - understanding the fundamentals of transitions", grade: "Coaching article", body: "Ranks movement third among stage skills by frequency. On the gun's exit and entry: eyes lead to a small spot and the gun arrives there precisely enough to shoot at once. Grounds the entry reads.", links: [{ label: "ssusa.org (2025)", url: "https://www.ssusa.org/content/understanding-the-fundamentals-of-transitions" }] },
            { src: "USAMU Pro Tips - movement",                                  grade: "Military team",    body: "On exiting, moving and entering: a hard or easy exit chosen by target difficulty, the gun up while moving, momentum slowed before the position with the knees bent. Grounds the braking and extra-step reads.", links: [{ label: "shootingusa.com archive", url: "https://archive.shootingusa.com/PRO_TIPS/USAMU4-1/usamu4-1.html" }] },
            { src: "Ken Verderame - Outer Limits, part 2",                       grade: "Coaching article", body: "On moving between Steel Challenge boxes: keep the gun up, don't stamp the lead foot on entry (the sights bounce), don't look at the ground (the gun follows the eyes). Grounds the bounce and dropped-gun reads.", links: [{ label: "ssusa.org (2025)", url: "https://www.ssusa.org/content/steel-challenge-shooting-strategies-outer-limits-part-2/" }] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Vickers (1996) - visual control when aiming at a far target", grade: "Foundational paper", body: "The first description of the quiet eye: a longer, earlier final fixation on the target in skilled performers. Grounds the eyes going to the next mark before the gun.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/8934848/" }] },
            { src: "Wulf (2013) - attentional focus and motor learning", grade: "Review", body: "Fifteen years of studies showing that attending to the effect of a movement beats attending to the body. Grounds the wording of the steps.", links: [{ label: "doi.org", url: "https://doi.org/10.1080/1750984X.2012.723728" }] },
            { src: "Contextual interference - meta-analysis", grade: "Meta-analysis", body: "Random and varied practice improves retention and transfer versus blocked repetition; the effect is clearer in the lab than in complex applied tasks. Grounds Mixed moves.", links: [{ label: "frontiersin.org (2024)", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1377122/full" }] },
            { src: "Specificity &amp; variability of practice", grade: "Review", body: "Motor skills are largely specific to the task practised. Grounds the split between what a living room shows and what needs the range.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/2094928/" }] },
            { src: "Schmidt &amp; Lee - Motor Learning and Performance", grade: "Textbook", body: "The standard reference for the practice-schedule and feedback principles above. A book, no link.", links: [] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; par times are starting values &middot; works offline."
  }
});
