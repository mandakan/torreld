/* Transitions - a fundamental pack: moving the gun from one target to the
 * next with the eyes leading, and pressing as the sights arrive. Pack
 * contract: see start-here.js. Content is author-trusted and rendered via
 * innerHTML; never feed runtime user input into it.
 */
registerPack({
  id: "transitions",
  name: "Transitions",
  documentTitle: "TORRELD - Transitions dry-fire",
  kind: "fundamental",
  order: 30,
  symptom: "The gun swings past the next target, or stops short and creeps in.",
  share: {
    title: "Transitions",
    tagline: "Eyes first, gun follows",
    description: "A par-time dry-fire week on moving between targets: the eyes go to a small spot first, the gun follows, and the press comes as the sights arrive.",
  },
  data: {
    brand: { pre: "TORR", post: "ELD" },
    hero: {
      eyebrow: "Dry-fire fundamentals &middot; dynamic pistol shooting",
      title: ["Eyes go", "first."],
      lede: "After the press itself, moving the gun to the next target is what a stage asks of you most often. This week your <strong>eyes reach a small spot on the next target before the gun does</strong>, the gun follows them there, and the press comes as the sights arrive.",
      readout: { num: "1.20", label: "par &middot; seconds" }
    },
    diagnosis: {
      lane: "SKILL",
      title: "What a transition is",
      intro: "Most transitions go wrong because the eyes travel with the gun. Then nothing tells the gun where to stop, and it swings past the next target or stops short of it. The eyes can reach the next target far faster than the gun can. Once they have stopped on one small spot, the gun has an exact place to stop as well. So the test is: <em>are your eyes already on the next spot when the sights get there</em>?",
      chain: [
        { root: true, tag: "Base", title: "Eyes to a small spot",    body: "On the signal, the eyes jump to one small spot on the next target and stop on it, at full speed, with the gun left behind." },
        {              tag: "Next", title: "The gun follows and stops", body: "The gun travels to where the eyes already are and stops there once. The press comes as the sights arrive." },
        {              tag: "Then", title: "Leave on time, wait to fit", body: "The gun leaves the moment the shot is done, and the wait before the next press grows with a smaller or farther target." }
      ],
      notes: {
        can:  { title: "&#10003; What dry fire gives",   body: "The path of the eyes and the gun, where the sights stop, and whether the click came before or after they stopped. With no recoil to hide it, you see all of it on every rep." },
        cant: { title: "&#10007; What it doesn't",        body: "Leaving the target while the gun is still in recoil, and bringing it back down between two shots before you leave. Where the hits land, too. Check both on the range with a pair on each target." }
      }
    },
    program: {
      lane: "5 SESSIONS",
      title: "The week",
      sessions: [
        { n: "Session 01", primary: true,  focus: "Eyes + gun",    items: ["Eyes only", "Eyes then gun"] },
        { n: "Session 02", primary: true,  focus: "Eyes + gun",    items: ["Eyes then gun", "Leave on the click"] },
        { n: "Session 03", primary: true,  focus: "Eyes + gun",    items: ["Eyes then gun", "Near and far"] },
        { n: "Session 04", primary: false, focus: "Uneven array",  items: ["Near and far", "Leave on the click"] },
        { n: "Session 05", primary: false, focus: "Under par",     items: ["Eyes then gun", "Three across"] }
      ],
      note: "10-15 min/session. Quality over volume - a rep where the sights were still moving at the click doesn't count. <b>Spend ~70% of the time on Eyes then gun</b>: it is the whole skill between two marks, and the other drills add the exit, the uneven gaps and a longer string."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Each card sets up the timer at the bottom. Put every mark on the wall in your safe direction, three to five metres away, at eye height. A mark is about a hand-width across with a pen mark in the middle: that is the spot you look at. The par times are <em>starting values</em>; the timer tightens them as your sets go clean. Most pistols give one real click per rack, so later presses in a rep are on a dead trigger: press it the same way and read the sights the same way.",
      items: [
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Eyes &middot; gun" }],
          title: "Eyes then gun",
          why: "The gun goes where the eyes already are. With the eyes stopped on a small spot first, the gun has an exact place to stop, and the press can come the moment it gets there.",
          steps: [
            "Two marks a metre apart. Aim at the spot on one of them, finger on the trigger.",
            "On the beep, <em>snap your eyes to the spot on the other mark</em>, as fast as they go. The gun follows them.",
            "Press as the sights arrive on the spot, before the second beep. With a dot sight, that is when the dot reaches it; with irons, when the front sight does.",
            "The sights stopped on the spot and were still there at the click: the rep counts. They swung past and came back, stopped on the edge of the mark, or were still moving at the click: it doesn't.",
            "Rack in the rest, and start the next rep from the mark you finished on, so the reps alternate direction."
          ],
          read: {
            gate: {
              sign: "Short of the spot on one rep, past it on the next.",
              cause: "The eyes are moving with the gun, so the gun has no fixed place to stop. Until it stops in the same place each time, no direction can be read.",
              fix: "Go to <strong>Eyes only</strong> for a set. Then run five reps here without the press, moving on when the sights stop on the spot. Add the press back after five that stop clean.",
              regressTo: "Eyes only",
              ref: "Rob Epifania - understanding the fundamentals of transitions"
            },
            biases: [
              {
                sign: "The sights swing past the spot and come back.",
                cause: "The gun is still at full speed when it reaches the mark, so it has to be braked after it has arrived.",
                fix: "Start slowing the gun while it is still a hand-width from the spot, and let it stop where the eyes are. Five reps that stop once, then the par again.",
                ref: "Rob Epifania - understanding the fundamentals of transitions"
              },
              {
                sign: "The sights stop on the near edge of the new mark, the side you came from.",
                cause: "The eyes took in the whole mark, so the gun stopped as soon as it was inside it.",
                fix: "Look at the centre of the pen mark, a spot smaller than the mark itself, and keep it sharp until the click. Check that the sights sit on it.",
                ref: "Rob Epifania - understanding the fundamentals of transitions"
              },
              {
                sign: "The click comes while the sights are still moving.",
                cause: "The press is timed to when you expect the gun to arrive, before you see it arrive.",
                fix: "Press on what you see: the sights on the spot. Run five reps where the press waits for that picture, then bring the speed back.",
                ref: "Rob Epifania - understanding the fundamentals of transitions"
              }
            ]
          },
          timer: { mode: "circuit", par: "1.2", dmin: "1.5", dmax: "3.5", reps: "10", rest: "4", floor: "0.6" },
          label: "Eyes then gun"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Vision" }],
          title: "Eyes only",
          why: "The eyes have to learn to jump to a small spot and stop on it before the gun is allowed to follow. With no gun in your hands, nothing slows them down.",
          steps: [
            "Two marks a metre apart. No gun for this one: hands together at chest height, and they stay there.",
            "<em>Look at the spot on one mark until it is sharp</em>, and picture the sights already sitting on it.",
            "On the beep, turn head and eyes to the spot on the other mark as fast as they will go.",
            "The spot was sharp before the second beep: the rep counts. You had to search for it: it doesn't.",
            "Start the next rep from the mark you finished on, so you go both ways."
          ],
          read: {
            gate: {
              sign: "The eyes land somewhere different on each rep, or have to search for the spot.",
              cause: "The eyes are being sent faster than they can stop, so the landing is a guess.",
              fix: "Ignore the par for a set. Look across at half speed, get the spot sharp, and repeat until it is sharp on arrival ten times in a row. Then arm the par again."
            },
            biases: [
              {
                sign: "The eyes arrive on the mark, and the spot comes into focus a moment later.",
                cause: "The eyes were aimed at the whole mark and only found the spot after they stopped.",
                fix: "Choose the spot before the beep, and make it smaller if you need to. The rep is done when the spot is the first thing you see sharp.",
                ref: "Rob Epifania - understanding the fundamentals of transitions"
              },
              {
                sign: "The eyes slide across instead of jumping.",
                cause: "The eyes are held back to the speed a gun would move at, out of habit.",
                fix: "Let them go at full speed; there is no gun to wait for here. Check that the spot is sharp well before the second beep.",
                ref: "Rob Epifania - understanding the fundamentals of transitions"
              }
            ]
          },
          timer: { mode: "par", par: "0.8", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "0.5" },
          label: "Eyes only"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Exit" }],
          title: "Leave on the click",
          why: "Once the shot is gone, nothing the gun does can move it. Waiting on the first target after the press is time spent for nothing, and leaving before the press is a miss.",
          steps: [
            "Two marks a metre apart. Aim at the spot on one, slack out of the trigger.",
            "<em>Eyes on the spot under the sights</em>. On the beep, press.",
            "At the click, eyes go to the spot on the other mark and the gun follows. Press again as the sights arrive; that trigger is dead, so press it the same way.",
            "The sights were still on the first spot at the click, the eyes left at once, and the sights were on the second spot at the second press, all before the second beep: the rep counts. Any of those missing: it doesn't."
          ],
          read: {
            gate: {
              sign: "The first press is clean on some reps and the second on others, rarely both.",
              cause: "The move between the marks is not settled yet, and the exit gives it one more thing to absorb.",
              fix: "Go back to <strong>Eyes then gun</strong> for a clean set of ten, then return.",
              regressTo: "Eyes then gun"
            },
            biases: [
              {
                sign: "The sights are already moving toward the next mark at the click.",
                cause: "The gun leaves before the shot is finished. Live, that drags the hit in the direction you are moving.",
                fix: "Keep the sights on the first spot until you hear the click, and let the sound send the eyes. Five reps with the sights still at the click.",
                ref: "Rob Epifania - understanding the fundamentals of transitions"
              },
              {
                sign: "The sights sit on the first spot after the click before anything moves.",
                cause: "Waiting to confirm a shot that the click has already confirmed.",
                fix: "Treat the click as the start signal for the eyes. Run five and check that the eyes are on the next spot before you let the trigger out.",
                ref: "Rob Epifania - understanding the fundamentals of transitions"
              }
            ]
          },
          timer: { mode: "par", par: "1.6", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "0.8" },
          label: "Leave on the click"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Uneven array" }],
          title: "Near and far",
          why: "A close, large target can take the press as soon as the sights reach it; a small or distant one needs them to stop first. Matching that wait to the target is what keeps a fast transition from costing points.",
          steps: [
            "Three marks: two hand-width marks about 30 cm apart, and a third, only 3 cm across, a metre and a half beyond them. Aim at the spot on the first large mark.",
            "<em>Before the beep, look at the spot on each mark in turn</em>, then come back to the first.",
            "On the beep, press, move to the second large mark and press, then to the small mark and press. On the large mark, press as the sights reach the spot. On the small one, let the sights stop on it first.",
            "Every press with the sights on the spot, no pause on the large mark, before the second beep: the rep counts. Run the next rep from the small mark back."
          ],
          read: {
            gate: {
              sign: "The miss is on a different mark each rep.",
              cause: "The basic move is not repeatable yet, so the change in difficulty cannot show.",
              fix: "Go back to <strong>Eyes then gun</strong> for a set, then return.",
              regressTo: "Eyes then gun"
            },
            biases: [
              {
                sign: "On the small mark, the click comes while the sights are still moving or on its edge.",
                cause: "The gun is arriving at the speed that works on the large marks, and the longer move gives it more speed to lose.",
                fix: "Start slowing earlier on the long move to the small mark, and press only once the sights are still on it. Five in a row with the sights still at that press.",
                ref: "Rob Epifania - understanding the fundamentals of transitions"
              },
              {
                sign: "On the large mark, the sights sit on the spot before the press.",
                cause: "The easy mark is being asked for the same picture as the hard one.",
                fix: "Press as the sights reach the spot on the large mark. Five reps in a row with no pause there."
              }
            ]
          },
          timer: { mode: "par", par: "2.4", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "1.3" },
          label: "Near and far"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "String" }],
          title: "Three across",
          why: "A stage joins transitions into strings, and the third or fourth move is where an early press or a swing past creeps back in. A longer string under a par shows which move gives way first.",
          steps: [
            "The three marks from Near and far. Aim at the spot on one end mark.",
            "<em>Eyes on that spot</em> before the beep.",
            "On the beep, press, then go across to the other end and back, one press on each mark: five presses, four moves. Only the first press clicks.",
            "Every press with the sights still on the spot, before the second beep: the rep counts. Count clean reps out of eight.",
            "Rack in the rest and start the next rep from the other end."
          ],
          read: {
            gate: {
              sign: "Fewer than six clean out of eight.",
              cause: "One move in the string is not ready to be joined to the others.",
              fix: "Find where the misses happen. Misses on the small mark go back to <strong>Near and far</strong>; sights moving at the first click go back to <strong>Leave on the click</strong>.",
              regressTo: "Near and far"
            },
            biases: [
              {
                sign: "Clean going one way, misses coming back.",
                cause: "One direction has had fewer good reps than the other.",
                fix: "Run the next set of <strong>Eyes then gun</strong> with every rep moving toward the side that fails, then mix again. Check that both directions come out clean.",
                ref: "Travis Pike - target transitions A to B"
              }
            ]
          },
          timer: { mode: "circuit", par: "4.0", dmin: "1.5", dmax: "3.5", reps: "8", rest: "5", floor: "2.2" },
          label: "Three across"
        }
      ]
    },
    evidence: {
      lane: "WHY IT WORKS",
      title: "The science, mapped to the drills",
      intro: "Leading with the eyes, the order of the drills and the reading blocks come from competition coaches. The research below supports the parts of it that general studies of aiming and learning can speak to.",
      items: [
        { map: "Eyes only &middot; Eyes then gun",           h: "The eyes settle before the hand moves",  body: "In aiming tasks, skilled performers fix their gaze on the target earlier and hold it longer before they act. Each drill puts the eyes on the next spot before the gun is allowed to go there." },
        { map: "Near and far &middot; small and distant",    h: "Smaller and farther takes longer",       body: "The time to reach a target grows with its distance and shrinks with its size. A small or distant mark needs more time before the press than a close, large one, and the drill trains you to spend it only there." },
        { map: "Random delay &middot; both directions",      h: "Varied practice carries over better",    body: "Reps that vary feel worse on the day and hold up better later and under new conditions. The beep comes at a random moment, the direction changes every rep and the gaps are uneven." },
        { map: "Dry fire &middot; what it can show",         h: "You learn what is present",              body: "Skills are specific to the conditions they are practised in. The eye path, the gun path and the moment of the press are fully present dry; recoil and the exit during it are absent, so those need the range." }
      ],
      caveat: "<b>Honest limit.</b> No study has measured eyes leading the gun in pistol transitions. The quiet eye work studies single aimed actions, and the distance and size law comes from simple pointing tasks in the lab; using it for the wait before a press is this pack's own step. The order of the drills and the reading blocks come from coaches and are practitioner advice. Treat the science as direction, not proof, and let your timer and targets settle it."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group", grade: "World champ / GM", body: "Ben Stoeger, Hwansik Kim and Joel Park. Rob Epifania credits Kim with a drill that moves the head and eyes first, then adds the arms, then the gun; Eyes only and Eyes then gun borrow its first and last steps.", links: [{ label: "practicalshootingtraininggroup.com", url: "https://www.practicalshootingtraininggroup.com" }] },
            { src: "Steve Anderson",                    grade: "USPSA GM",         body: "<em>Refinement and Repetition</em> is the par-time dry-fire format this framework mirrors.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com" }] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "Rob Epifania - understanding the fundamentals of transitions", grade: "Coaching article", body: "A Shooting Sports USA article on transitions as the most used skill after the press. The main source for this pack: the eyes leaving at full speed for a very small spot, leaving the target as soon as the shot is gone, the gun overshooting when it brakes too late, pressing early by predicting the arrival, hits on the near edge from looking at the whole target, picturing the sights already on the spot, and the head, eyes, arms, gun progression he credits to Hwansik Kim. Most of the reading blocks come from it.", links: [{ label: "ssusa.org", url: "https://www.ssusa.org/content/understanding-the-fundamentals-of-transitions" }] },
            { src: "Travis Pike - target transitions A to B",    grade: "Coaching article", body: "An Inside Safariland article passing on Rick Hogg's habit of locking the eyes on a small part of the next target before the gun moves, with a dry-fire setup of two notes on a wall. It also uses the timer and the target to find a weak direction, which grounds the read in Three across.", links: [{ label: "inside.safariland.com", url: "https://inside.safariland.com/blog/target-transitions-a-to-b/" }] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Vickers (1996) - visual control when aiming at a far target", grade: "Foundational paper", body: "The first description of the quiet eye: a longer, earlier final fixation on the target in skilled performers. Grounds the look-first step in every drill; it studied a single aimed throw, not a move between targets.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/8934848/" }] },
            { src: "Fitts (1954) - The information capacity of the human motor system", grade: "Foundational paper", body: "The original aiming-time law: movement time grows with distance and shrinks with target width. Grounds the longer wait on the small, distant mark in Near and far.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/13174710/" }] },
            { src: "Contextual interference - meta-analysis", grade: "Meta-analysis", body: "Random and varied practice improves retention and transfer versus blocked repetition; the effect is clearer in the lab than in complex applied tasks. Grounds the random delay and the alternating directions.", links: [{ label: "frontiersin.org (2024)", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1377122/full" }] },
            { src: "Specificity &amp; variability of practice", grade: "Review", body: "Motor skills are largely specific to the task practised. Grounds the split between what dry fire shows and what needs live fire.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/2094928/" }] },
            { src: "Schmidt &amp; Lee - Motor Learning and Performance", grade: "Textbook", body: "The standard reference for the practice-schedule and feedback principles above. Book, no single link.", links: [] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; data-driven training template &middot; drop a new pack file in <code>src/packs/</code> to build a new program &middot; par times are starting values &middot; standalone HTML, works offline."
  }
});
