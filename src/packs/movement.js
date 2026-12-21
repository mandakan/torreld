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
  symptom: "You stop at a position and only then start to aim.",
  share: {
    title: "Movement",
    tagline: "Leave on the shot, arrive aimed",
    description: "A par-time dry-fire week on leaving a shooting position at the click and arriving at the next one with the sights already on the mark.",
  },
  data: {
    brand: { pre: "TORR", post: "ELD" },
    hero: {
      eyebrow: "Dry-fire fundamentals &middot; dynamic pistol shooting",
      title: ["Arrive", "ready."],
      lede: "A move loses time at both ends: standing still after the last shot, and aiming after the feet stop. This week works on both ends in one to three steps, so the <strong>sights are on the next mark as the last foot lands</strong>. Any pistol, dot or iron sights.",
      readout: { num: "2.00", label: "par &middot; seconds" }
    },
    diagnosis: {
      lane: "SKILL",
      title: "Where movement loses time",
      intro: "The coaches cited below work on the ends of a move: leaving the last position sooner, and arriving at the next one already aimed. A move has three parts: the exit, the travel and the entry. A living room has room for the first and the last, and those are the parts this week trains. <em>The eyes reach the next mark first and the gun stays up with them, so the press can come as the sights settle.</em>",
      chain: [
        { root: true, tag: "Base", title: "Arriving aimed",       body: "The sights are on the next mark when the last foot lands. No search for them after the stop." },
        {              tag: "Next", title: "Pressing on arrival", body: "The press follows the sights settling, with no pause to check that they are there." },
        {              tag: "Then", title: "Leaving at the click", body: "The weight is already shifting as you press, and the feet go the moment the shot is gone." }
      ],
      notes: {
        can:  { title: "&#10003; What dry fire gives",   body: "The eyes leading to the next mark, the gun staying up through the steps, the foot that lands without a bounce and the press on arrival. You can see the sights the whole way, which recoil and a timer on the range hide." },
        cant: { title: "&#10007; What it doesn't",        body: "Long runs, shooting while the feet are still moving, and recoil as you leave. Your finger is out of the trigger guard whenever your feet move in this pack, so shooting on the move belongs on the range." }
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
      note: "10-15 min/session. Quality over volume - a rep where the sights arrived late or moved at the click doesn't count. <b>Spend ~70% of the time on Enter and press</b>: the entry is where most of the time goes, and the exit drills only work once you arrive aimed."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Put two or three small marks on your safe wall at eye height, about a metre apart, and a piece of tape on the floor in front of each one, three to five metres back. Every move in this pack goes <strong>sideways along that wall</strong>, facing it: the muzzle stays on the wall the whole time, the finger comes out of the trigger guard before a foot lifts, and you never turn away from it. Clear the floor between the tapes, and walk the steps once with your eyes down before the first rep. The par times are <em>starting values</em>; the timer tightens them as your sets go clean. Rack between reps for a real click.",
      items: [
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Entry" }],
          title: "Arrive on the mark",
          why: "The entry is the part of a move you can see most clearly, and the slowest part for most shooters. With no press to think about, the only job is to have the sights on the mark as the last foot lands.",
          steps: [
            "Stand one or two steps to the side of a floor tape, facing the wall. Gun up and pointed at the wall in front of you, finger straight along the frame.",
            "<em>Look at the small mark in front of the tape</em> before the beep and keep your eyes on it.",
            "On the beep, step sideways onto the tape. The gun stays up, the sights follow your eyes to the mark, and the last step lands softly.",
            "No press. Freeze when the last foot is down.",
            "The sights were on the mark as the foot landed and stayed there: the rep counts. They arrived after the stop, or bounced when the foot landed: it doesn't."
          ],
          read: {
            gate: {
              sign: "The sights land somewhere new on every arrival: high one rep, off to the side the next.",
              cause: "The steps are not the same twice yet, so the gun has no repeatable place to arrive.",
              fix: "Halve the speed and ignore the par. Walk onto the tape in the same number of steps until the sights land on the mark ten times in a row, then bring the par back."
            },
            biases: [
              {
                sign: "The sights jump down and back up as the last foot lands.",
                cause: "The last foot is stamped down, and the jolt runs up into the gun.",
                fix: "Slow down on the last step and set the foot down softly. Check that the sights stay on the mark as the foot touches.",
                ref: "Ken Verderame - Outer Limits, part 2"
              },
              {
                sign: "The gun sinks below the mark during the steps and has to come back up.",
                cause: "The eyes dropped to the floor to find the tape, and the gun followed them down.",
                fix: "Walk the same number of steps every rep until your feet know where the tape is, with your eyes on the mark. Run five reps where the sights never leave your view of it.",
                ref: "Ken Verderame - Outer Limits, part 2"
              },
              {
                sign: "You land on the tape and then shuffle a short extra step to settle.",
                cause: "You arrive with too much speed and have to brake after the stop.",
                fix: "Start slowing a step before the tape, so the final step is the one you shoot from. Count the steps: the same number every rep.",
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
          why: "A gun that arrives aimed is only half the entry; the shot has to follow at once. Pressing as the sights settle, with no pause to confirm them, is where an entry saves its time.",
          steps: [
            "Stand one or two steps to the side of a floor tape, facing the wall, gun up and pointed at the wall, finger straight along the frame. Start each rep from the other side of the tape than the last one.",
            "<em>Eyes on the small mark in front of the tape</em> before the beep.",
            "On the beep, step onto the tape with the gun up and the sights following your eyes to the mark.",
            "As the last foot lands, put your finger on the trigger and press as the sights settle on the mark, before the second beep.",
            "Finger out of the guard before a foot lifted, and the sights still on the mark at the click: the rep counts. A pause before the press, or the sights moving at the click: it doesn't."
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
                fix: "Have the finger ready to go onto the trigger as the last foot lands, and press as soon as the sights stop. Check that the click comes inside the par.",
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
                fix: "Keep both hands set and the gun still in your view through the move. If the grip has to be rebuilt on every arrival, run Move-and-regrip in <a href=\"?pack=grip-first\">Grip-first</a> until a press after a move is as clean as one standing still."
              }
            ]
          },
          timer: { mode: "circuit", par: "2.0", dmin: "1.5", dmax: "3.5", reps: "10", rest: "4", floor: "1.3" },
          label: "Enter and press"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Exit" }],
          title: "Exit on the click",
          why: "Standing still after the last shot of a position is time nobody notices losing. Shifting the weight toward the next spot during the press means the feet can go the instant the shot is gone.",
          steps: [
            "Stand on a tape, aimed at its mark, finger on the trigger. The next tape is one or two steps to the side.",
            "<em>Eyes on the sights against the mark.</em>",
            "On the beep, lean your weight toward the next tape as you press. The feet stay planted until the click.",
            "At the click, finger out of the guard, eyes to the next mark, and the first foot leaves. Stop after that first step.",
            "Sights still on the mark at the click, and the first foot moving before the second beep: the rep counts. The sights moved at the click, or a foot lifted before your finger was out: it doesn't."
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
          why: "A position on a stage is both ends at once: you arrive, shoot and leave. Joining the exit and the entry shows whether the gun stays up and the eyes stay ahead across the whole move.",
          steps: [
            "Stand on one tape, aimed at its mark, finger on the trigger. Start with the next tape one step to the side; later, use the far tape. Each rep goes back the other way.",
            "<em>Eyes on the sights against the mark.</em>",
            "On the beep, press, finger out at the click, eyes to the next mark, and step across with the gun up.",
            "As the last foot lands, finger on the trigger, press as the sights settle. That press is on a dead trigger; press it the same way.",
            "Both presses with the sights on the mark, the finger out of the guard while the feet moved, and done before the second beep: the rep counts. Any of those missing: it doesn't."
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
            "Three tapes along the wall, each with its mark. Each rep, move to a different tape than last time, so the moves change between near and far and between directions. Rack during the rest. Count your clean reps out of nine.",
            "<em>Eyes on the sights against the mark</em> of the tape you stand on.",
            "On the beep, press, finger out at the click, eyes to the next mark, step across with the gun up, and press on arrival.",
            "Both presses with the sights on the mark and the finger out while the feet moved: the rep counts. Either press off the mark, or the finger in the guard while a foot moved: it doesn't."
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
        { map: "Every drill &middot; eyes to the next mark",    h: "The eyes settle before the hand moves", body: "In aiming tasks, skilled performers fix their gaze on the target earlier and hold it longer before they act. Each drill sends the eyes to the next mark before the feet and the gun arrive there." },
        { map: "Step wording &middot; sights, mark, tape",       h: "Attend to the effect, not the limb",   body: "People learn a movement faster when they attend to what it does in the world than to their own joints. The steps name the sights, the mark and the tape first." },
        { map: "Mixed moves &middot; random delay",              h: "Varied practice carries over better",  body: "Changing the task from rep to rep lowers performance on the day and improves retention and transfer. The move length and direction change each rep, and the beep comes at a random moment." },
        { map: "Dry fire &middot; what it can show",             h: "You learn what is present",            body: "Skills are specific to the conditions they are practised in. The exit, the entry and the press are all present in a living room. A long run and shooting on the move are not, so they stay for the range." }
      ],
      caveat: "<b>Honest limit.</b> No study has measured position exits and entries in pistol shooting. The reads on stamping the foot, dropping the gun and braking late come from coaching articles by competitors and a military team, not from research. The entry reads borrow what Epifania writes about the gun arriving on a target and apply it to arriving in a position; that step is this pack's own. The motor-learning findings come from other sports and laboratory tasks. Your own timer and your stage times are the final word."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group", grade: "World champ / GM", body: "Ben Stoeger, Hwansik Kim and Joel Park. Stoeger's Easy Exit drill teaches leaving a position while the last shot is still being fired, and starting with a weight shift toward the next one, since that disturbs the sights less than lifting a foot. Exit on the click is the dry version, with the feet waiting for the click.", links: [{ label: "practicalshootingtraininggroup.com", url: "https://www.practicalshootingtraininggroup.com" }, { label: "Stoeger - Easy Exit drill", url: "https://www.benstoeger.com/livefire-drill-easy-exit" }] },
            { src: "Steve Anderson",                    grade: "USPSA GM",         body: "<em>Refinement and Repetition</em> is the par-time dry-fire format this framework mirrors.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com" }] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "Rob Epifania - understanding the fundamentals of transitions", grade: "Coaching article", body: "Places movement third in a ranking of stage skills by how often they come up, and describes the exit and the entry of the gun: eyes lead to a small spot and the gun arrives there precisely enough to shoot at once. Grounds the eyes-first steps and the entry reads.", links: [{ label: "ssusa.org (2025)", url: "https://www.ssusa.org/content/understanding-the-fundamentals-of-transitions" }] },
            { src: "USAMU Pro Tips - movement",                                  grade: "Military team",    body: "The US Army Marksmanship Unit on exiting, moving and entering: a hard and an easy exit chosen by target difficulty, the gun kept up while moving, and momentum slowed before the position with the knees bent. Grounds the reads on braking late and extra steps.", links: [{ label: "shootingusa.com archive", url: "https://archive.shootingusa.com/PRO_TIPS/USAMU4-1/usamu4-1.html" }] },
            { src: "Ken Verderame - Outer Limits, part 2",                       grade: "Coaching article", body: "On moving between boxes in Steel Challenge: never lower the gun while moving, do not stamp the lead foot on entry because the sights bounce, and do not look at the ground because the gun follows the eyes down. Grounds the bounce and dropped-gun reads.", links: [{ label: "ssusa.org (2025)", url: "https://www.ssusa.org/content/steel-challenge-shooting-strategies-outer-limits-part-2/" }] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Vickers (1996) - visual control when aiming at a far target", grade: "Foundational paper", body: "The first description of the quiet eye: a longer, earlier final fixation on the target in skilled performers. Grounds the eyes going to the next mark before the gun.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/8934848/" }] },
            { src: "Wulf (2013) - attentional focus and motor learning", grade: "Review", body: "Fifteen years of studies showing that attending to the effect of a movement beats attending to the body. Grounds the wording of the steps.", links: [{ label: "doi.org", url: "https://doi.org/10.1080/1750984X.2012.723728" }] },
            { src: "Contextual interference - meta-analysis", grade: "Meta-analysis", body: "Random and varied practice improves retention and transfer versus blocked repetition; the effect is clearer in the lab than in complex applied tasks. Grounds Mixed moves.", links: [{ label: "frontiersin.org (2024)", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1377122/full" }] },
            { src: "Specificity &amp; variability of practice", grade: "Review", body: "Motor skills are largely specific to the task practised. Grounds the split between what a living room shows and what needs the range.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/2094928/" }] },
            { src: "Schmidt &amp; Lee - Motor Learning and Performance", grade: "Textbook", body: "The standard reference for the practice-schedule and feedback principles above. Book, no single link.", links: [] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; data-driven training template &middot; drop a new pack file in <code>src/packs/</code> to build a new program &middot; par times are starting values &middot; standalone HTML, works offline."
  }
});
