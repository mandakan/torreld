/* One hand - a fundamental pack: shooting with the firing hand only, with
 * the support hand only, and moving the gun from one to the other.
 * Pack contract: see start-here.js. Content is author-trusted and rendered
 * via innerHTML; never feed runtime user input into it.
 */
registerPack({
  id: "one-hand",
  name: "One hand",
  documentTitle: "TORRELD - One hand dry-fire",
  kind: "fundamental",
  order: 60,
  matchOnly: true,
  trains: "Press with either hand alone, and switch hands.",
  symptom: "A stage says firing hand only or support hand only, and your sights fall apart.",
  share: {
    title: "One hand",
    tagline: "Firing hand, support hand, and the switch",
    description: "A par-time dry-fire week: one-hand presses with either hand, and switching hands.",
  },
  data: {
    brand: { pre: "TORR", post: "ELD" },
    hero: {
      eyebrow: "Dry-fire fundamentals &middot; dynamic pistol shooting",
      title: ["One", "hand."],
      lede: "Some stages take away a hand: firing hand only, support hand only, or a switch halfway. Then <strong>one hand holds the gun and presses the trigger</strong>. You press, present and switch hands on the beep and read the sights at the click.",
      readout: { num: "2.00", label: "par &middot; seconds" }
    },
    diagnosis: {
      lane: "SKILL",
      title: "What one hand has to do",
      intro: "Two hands share the work of holding the gun still. With one, the hand that presses also holds the gun against the press. The test is unchanged: <em>present to a small mark and watch the sights at the click</em>.",
      chain: [
        { root: true, tag: "Base", title: "A one-hand hold that survives the press", body: "One hand holds the gun so the press does not shift it. Every drill tests that." },
        {              tag: "Next", title: "The other hand",                         body: "Same test for the support hand. It has had far fewer reps, and the sights may sit away from your aiming eye." },
        {              tag: "Then", title: "The switch",                             body: "A holster start puts the gun in the firing hand. Moving it safely into a single support-hand grip is its own skill." }
      ],
      notes: {
        can:  { title: "&#10003; What dry fire gives",   body: "The press and presentation with either hand, the whole switch, and the sights at the click. Learn the switch with an empty gun before you do it loaded." },
        cant: { title: "&#10007; What it doesn't",        body: "Recoil, which one hand controls far less well, and getting the sights back for the next shot. Confirm on paper, close first, then further out." }
      }
    },
    program: {
      lane: "5 SESSIONS",
      title: "The week",
      sessions: [
        { n: "Session 01", primary: true,  focus: "Firing hand",          items: ["One-hand press", "Firing hand only"] },
        { n: "Session 02", primary: true,  focus: "Both hands",           items: ["One-hand press", "Firing hand only", "Support hand only"] },
        { n: "Session 03", primary: true,  focus: "Firing hand + switch", items: ["Firing hand only", "Hand transfer"] },
        { n: "Session 04", primary: false, focus: "Support side",         items: ["Support hand only", "Hand transfer"] },
        { n: "Session 05", primary: false, focus: "Mixed",                items: ["Firing hand only", "Hand to hand"] }
      ],
      note: "10-15 min/session. A rep where the sights moved at the click doesn't count. <b>Spend ~70% of the time on Firing hand only</b> in the first three sessions: most stages ask for it, and the support hand and the switch build on it."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Each card sets up the timer. Use a small mark, 2-3 cm across, 3-5 m away. Par times are <em>starting values</em> the timer tightens. Rack between reps for a real click. Your free hand stays behind the muzzle at all times. Coaches differ on where it goes and on tilting the gun.",
      items: [
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Press &middot; one hand" }],
          title: "One-hand press",
          why: "Already aimed, only the press can move the sights. It shows whether one hand can hold the gun and fire it at once.",
          steps: [
            "Aim at the small mark with the firing hand only. Take the slack out of the trigger. Put the free hand where it will stay the same every rep.",
            "<em>Eyes on the sights against the mark</em>. Wait for the beep.",
            "On the beep, press straight through to the click, before the second beep.",
            "Once a set of ten is clean, run a set the same way with the support hand.",
            "The sights stayed on the mark at the click: the rep counts. They dipped or slid off it: it doesn't."
          ],
          read: {
            gate: {
              sign: "The sights move a different way on every rep.",
              cause: "The hold changes from rep to rep, so no single change can be judged yet.",
              fix: "Ignore the second beep and build the same grip before each rep, until ten presses in a row leave the sights on the mark. Then bring the par back."
            },
            biases: [
              {
                sign: "The sights dip at the click, the same way each time.",
                cause: "The finger pulls the sights down as it presses, and with no second hand on the gun nothing stops it.",
                fix: "Set the firmest grip you can keep for the whole set before the beep. Hold it unchanged through the click. Check with five reps: the sights stay on the mark.",
                ref: "Jeff Gonzales - one-handed shooting"
              },
              {
                sign: "The sights slide sideways at the click, the same way each time.",
                cause: "One coach reads a sideways miss with one hand as a sign of where the trigger sits on the finger.",
                fix: "Between sets, move the trigger a little deeper or shallower on the finger. Keep the place where five presses leave the sights on the mark.",
                ref: "Jeff Gonzales - one-handed shooting"
              },
              {
                sign: "The wobble grows the longer you hold before the beep.",
                cause: "One arm tires fast, and a loose free arm can let the whole body sway.",
                fix: "Try the free hand as a fist on the centre of your chest, then hanging at your side, five reps each. Keep whichever wobbles less at the click.",
                ref: "Chris Christian - one-hand shooting in action pistol"
              }
            ]
          },
          timer: { mode: "par", par: "1.5", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "0.6" },
          label: "One-hand press"
        },
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Firing hand only" }],
          title: "Firing hand only",
          why: "Most one-hand stages ask for the firing hand from a start. The gun must arrive held so the press leaves the sights on the mark.",
          steps: [
            "Gun in the firing hand at the ready, muzzle down toward the foot of the safe wall, finger off the trigger. Free hand in the place you chose.",
            "<em>Lock your eyes on the mark</em> before the beep and keep them there.",
            "On the beep, bring the gun into the line between your eye and the mark and press as the sights settle. In the rest, rack with both hands and return to ready.",
            "The sights arrived on the mark and stayed there at the click: the rep counts. You had to look for them, or they moved at the click: it doesn't."
          ],
          read: {
            gate: {
              sign: "Some reps arrive clean and others move at the click, with no pattern.",
              cause: "The press with one hand is not settled yet, so the presentation adds a second thing to go wrong.",
              fix: "Go back to <strong>One-hand press</strong> until a set of ten is clean, then return here.",
              regressTo: "One-hand press"
            },
            biases: [
              {
                sign: "The sights arrive and keep drifting before you can press.",
                cause: "The gun is still moving as it reaches the eye, and one hand takes longer to settle it.",
                fix: "Drive the gun to the mark and stop it once, firmly. Then press as soon as the sights are on. Check with five reps: no drift before the click."
              },
              {
                sign: "The sights arrive and the press makes them dip.",
                cause: "The grip changes during the press, as One-hand press shows on its own.",
                fix: "Run a set of <strong>One-hand press</strong>, then five here with the grip set before the beep and held the same through the click."
              }
            ]
          },
          timer: { mode: "circuit", par: "2.0", dmin: "1.5", dmax: "3.5", reps: "10", rest: "5", floor: "1.3" },
          label: "Firing hand only"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Support hand only" }],
          title: "Support hand only",
          why: "The support hand has rarely held the gun alone. Starting in that hand keeps the switch out, so the rep tests the hold and sight picture.",
          steps: [
            "Gun in the support hand at the ready, muzzle down toward the foot of the safe wall, finger off the trigger. Free hand in the place you chose.",
            "<em>Lock your eyes on the mark</em> before the beep.",
            "On the beep, bring the gun up to the mark and press as the sights settle, before the second beep.",
            "Sights on the mark at the click, with no hunting: the rep counts. You moved your head to find them, or they moved at the click: it doesn't."
          ],
          read: {
            gate: {
              sign: "The sights move at the click on most reps.",
              cause: "The support hand cannot yet hold through a press, even without the presentation.",
              fix: "Go back to <strong>One-hand press</strong> and run it with the support hand until ten in a row are clean.",
              regressTo: "One-hand press"
            },
            biases: [
              {
                sign: "The gun stops with the sights beside your aiming eye, or hard to line up.",
                cause: "Your aiming eye is often on the other side from this hand, so the gun arrives away from it.",
                fix: "Five reps each: gun in toward your face's centre, head turned so the eye is behind the sights, the gun's top tilted toward the eye. Keep what arrives lined up.",
                ref: "Chris Christian - one-hand shooting in action pistol"
              },
              {
                sign: "Steady on arrival, a dip at the click that the firing hand does not show.",
                cause: "The support hand has not held a press alone before, and squeezes with the trigger finger.",
                fix: "Set the grip before the beep and keep it the same through the click. Check with five reps: the sights stay on the mark.",
                ref: "Jeff Gonzales - one-handed shooting"
              }
            ]
          },
          timer: { mode: "par", par: "2.5", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "1.5" },
          label: "Support hand only"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Switch hands" }],
          title: "Hand transfer",
          why: "A support-hand-only part means changing hands on the clock. Ending the switch in a full grip saves the shuffle that costs most of the time.",
          steps: [
            "Rack first so any click during the switch is heard. Two-handed grip at the ready, finger straight along the frame. Gun in front of your chest, muzzle on the safe wall, throughout.",
            "<em>Eyes on the mark</em> before the beep.",
            "On the beep, open both thumbs so the fingers hold the gun. Wrap the support thumb around the back of the grip; the firing hand slides away as the support fingers close. The support finger lies straight along the frame until the sights are on the mark.",
            "Present with the support hand and press as the sights settle, before the second beep.",
            "One grip, muzzle always on the safe wall, sights on the mark at the click: the rep counts. You regripped after the switch, or the trigger clicked during it: it doesn't."
          ],
          read: {
            gate: {
              sign: "The trigger clicks during the switch, or the gun nearly drops.",
              cause: "The hands rush the exchange, so the finger finds the trigger or neither hand has the gun for a moment.",
              fix: "Stop the timer. Do ten switches at walking pace, finger on the frame. Then run a set of <strong>Support hand only</strong> before trying the par again.",
              regressTo: "Support hand only",
              ref: "Chris Christian - one-hand shooting in action pistol"
            },
            biases: [
              {
                sign: "The gun is in the support hand, and you adjust the grip before you can present.",
                cause: "The firing hand let go before the support thumb was around the back, leaving the grip where it fell.",
                fix: "Hold the gun with both sets of fingers until the support thumb is around the back. Check with five reps: the sights come up with no second adjustment.",
                ref: "Chris Christian - one-hand shooting in action pistol"
              },
              {
                sign: "The switch is clean and the sights arrive off to one side.",
                cause: "Where the support hand puts the gun in front of the aiming eye is not settled yet.",
                fix: "Run a set of <strong>Support hand only</strong> and settle where the gun goes in front of your eye, then come back."
              }
            ]
          },
          timer: { mode: "par", par: "4.0", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "2.0" },
          label: "Hand transfer"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Mixed hands" }],
          title: "Hand to hand",
          why: "A stage can ask for one hand, then the other. Changing hands every rep keeps either hand from settling into a groove the other lacks.",
          steps: [
            "Start with the gun in the firing hand at the ready, muzzle down toward the foot of the safe wall.",
            "<em>Lock your eyes on the mark</em> before the beep.",
            "On the beep, present and press with the hand holding the gun.",
            "After the click, finger straight along the frame. Bring the gun in front of your chest, rack, and switch hands as in <strong>Hand transfer</strong> at walking pace, muzzle on the safe wall.",
            "Sights on the mark at the click: the rep counts. They moved, or you hunted for them: it doesn't. Count clean reps out of ten, and the misses with the support hand."
          ],
          read: {
            gate: {
              sign: "Fewer than seven clean out of ten.",
              cause: "One of the hands, or the switch between reps, is not ready to be mixed in.",
              fix: "If the switch fails, go back to <strong>Hand transfer</strong>. If one hand fails, run a set of its drill: <strong>Firing hand only</strong> or <strong>Support hand only</strong>.",
              regressTo: "Hand transfer"
            },
            biases: [
              {
                sign: "Nearly all the misses are with the support hand.",
                cause: "The support hand has had fewer reps all week, so it falls behind when mixed.",
                fix: "Give the next session's first set to <strong>Support hand only</strong>, then come back and count again."
              }
            ]
          },
          timer: { mode: "circuit", par: "2.5", dmin: "1.5", dmax: "3.5", reps: "10", rest: "10", floor: "1.5" },
          label: "Hand to hand"
        }
      ]
    },
    evidence: {
      lane: "WHY IT WORKS",
      title: "The science, mapped to the drills",
      intro: "Stance, the free hand and the switch come from competition writers and instructors, who do not all agree. The way the week is built comes from motor-learning research.",
      items: [
        { map: "Every drill &middot; watch the sights",    h: "Attend to the effect, not the hand", body: "Learners improve faster when they attend to what a movement does than to the body part doing it." },
        { map: "Every step in italics &middot; the mark",   h: "The eyes settle before the hand moves", body: "In aiming tasks, skilled performers fix their gaze on the target earlier and hold it longer before they act." },
        { map: "Hand to hand &middot; random delay",        h: "Varied practice carries over better", body: "Changing the task from rep to rep lowers performance on the day and improves retention and transfer." },
        { map: "Dry fire &middot; what it can show",         h: "You learn what is present",            body: "Skills are specific to the conditions they are practised in. Recoil is not present dry, and with one hand it is the larger problem." }
      ],
      caveat: "<b>Honest limit.</b> No study covers one-hand shooting in practical pistol. Stance, free-hand and tilt advice comes from a few writers; others teach differently. The dip and slide reads adapt one instructor's live-fire diagnosis to dry fire."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group", grade: "World champ / GM", body: "Ben Stoeger, Hwansik Kim and Joel Park. Their dry-fire books and classes are built on short par-time drills, the format this week uses. Much is paywalled; the free class videos are the value.", links: [{ label: "practicalshootingtraininggroup.com", url: "https://www.practicalshootingtraininggroup.com" }] },
            { src: "Steve Anderson",                    grade: "USPSA GM",         body: "<em>Refinement and Repetition</em> is a book of par-time dry-fire drills. The start beep, the par beep and a par you lower over time are the format used here.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com" }] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "Chris Christian - one-hand shooting in action pistol", grade: "Competition writer", body: "Shooting Sports USA articles on one-hand stages: forward stance, free hand fisted on the chest, three ways to get the aiming eye behind the sights, and an empty-gun switch, thumbs open, receiving thumb around the back.", links: [{ label: "ssusa.org: become an ambidextrous shooter", url: "https://ssusa.org/content/become-an-ambidextrous-shooter-to-boost-your-scores" }, { label: "ssusa.org: master weak-hand only shooting", url: "https://www.ssusa.org/content/master-weak-hand-only-shooting/" }] },
            { src: "Jeff Gonzales - one-handed shooting", grade: "Instructor", body: "Shooting Illustrated, on strong-hand-only shooting: learn slowly, keep the same grip pressure through the string, and read a sideways or vertical one-hand miss as a trigger-finger fault. Written for self-defence; grip and diagnosis carry over.", links: [{ label: "shootingillustrated.com", url: "https://shootingillustrated.com/content/handbook-one-handed-shooting" }] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Wulf (2013) - attentional focus and motor learning", grade: "Review", body: "Fifteen years of studies showing that attending to the effect of a movement beats attending to the body. Grounds judging each rep, and each option, by the sights.", links: [{ label: "doi.org", url: "https://doi.org/10.1080/1750984X.2012.723728" }] },
            { src: "Vickers (1996) - visual control when aiming at a far target", grade: "Foundational paper", body: "The first description of the quiet eye: a longer, earlier final fixation on the target in skilled performers. Grounds the look-first step in every drill.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/8934848/" }] },
            { src: "Contextual interference - meta-analysis", grade: "Meta-analysis", body: "Random and varied practice improves retention and transfer versus blocked repetition; the effect is clearer in the lab than in complex applied tasks. Grounds Hand to hand.", links: [{ label: "frontiersin.org (2024)", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1377122/full" }] },
            { src: "Specificity &amp; variability of practice", grade: "Review", body: "Motor skills are largely specific to the task practised. Grounds the split between what dry fire shows and what needs live fire.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/2094928/" }] },
            { src: "Schmidt &amp; Lee - Motor Learning and Performance", grade: "Textbook", body: "The standard reference for the practice-schedule and feedback principles above. Book, no single link.", links: [] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; par times are starting values &middot; works offline."
  }
});
