/* Grip-first dry-fire - IPSC Production Optics / dynamic pistol.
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
  id: "grip-first",
  name: "Grip-first",
  documentTitle: "TORRELD - Grip-first dry-fire",
  kind: "protocol",
  symptom: "The dot isn't where you expect after you move.",
  share: {
    title: "Grip-first dry-fire",
    tagline: "A grip that survives the move",
    description: "A dry-fire program for a support hand that slips out of place when you move.",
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
      title: ["Grip", "first."],
      lede: "You draw and the dot is there. You run three steps, bring the gun up, and have to look for it. Often the <strong>support hand has shifted</strong>. This program trains taking the same grip again while you move.",
      readout: { num: "1.20", label: "par &middot; seconds" }
    },
    diagnosis: {
      lane: "CASE",
      title: "The diagnosis behind the program",
      intro: "The support hand should squeeze hard and land in the same place each time; the firing hand stays light and runs the trigger. In one competitor this held from the holster and failed after a move. That fault is common.",
      chain: [
        { root: true, tag: "Root",      title: "Grip",                  body: "After a move the support hand lands in a new place, or squeezes less than it did." },
        {              tag: "Symptom",   title: "The dot is missing",                 body: "The gun comes up a little off, and you search for the dot. Fix the grip before you look for other causes." },
        {              tag: "Secondary", title: "Movement + follow-up",  body: "Moving and quick second shots get easier when the grip holds. You train parts of both along the way." }
      ],
      notes: {
        can:  { title: "&#10003; What dry fire gives",   body: "The same grip every time, the dot in view as the gun comes up, and, most of the problem, taking the grip again <em>during</em> a move." },
        cant: { title: "&#10007; What it doesn't",        body: "How the grip holds in recoil, and how fast you can fire again. Spend your live sessions on those." }
      }
    },
    program: {
      lane: "5 SESSIONS",
      title: "The week",
      sessions: [
        { n: "Session 01", primary: true,  focus: "Grip + index",   items: ["Move-and-regrip", "Eyes-closed index"] },
        { n: "Session 02", primary: true,  focus: "Grip + index",   items: ["Move-and-regrip", "Grip reference"] },
        { n: "Session 03", primary: true,  focus: "Grip + index",   items: ["Move-and-regrip", "Eyes-closed index"] },
        { n: "Session 04", primary: false, focus: "Presentation",   items: ["Target-focused presentation"] },
        { n: "Session 05", primary: false, focus: "Movement",       items: ["Move-and-regrip", "Grip under load"] }
      ],
      note: "10-15 min/session. A rep where the support hand landed wrong doesn't count. <b>Spend ~70% of the time on Move-and-regrip</b>: that is where the grip fails. With no gun to hand, run <a href=\"?pack=grip-conditioning\">Grip conditioning</a>."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Each card sets up the timer. The par times are <em>starting values</em>; adjust them and log your own.",
      items: [
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Grip &middot; movement" }],
          title: "Move-and-regrip",
          why: "Taking the grip from the holster is the easy part. It goes wrong when the feet are moving, so that is where you practise it.",
          steps: [
            "Take your full grip at one spot, muzzle in your safe direction, finger straight along the frame. The next spot is a couple of steps away.",
            "On the beep, move, and <em>look at the next aim point</em> as you go. Put the support hand back on the gun first, so the grip is finished before the dot settles.",
            "Freeze when you arrive and check the grip as in <strong>Grip reference</strong>. Thumb in its place and the support hand in full contact: the rep counts. Anything off: it doesn't.",
            "Go slowly until the reps count, then faster."
          ],
          read: {
            gate: {
              sign: "The dot lands somewhere different on every arrival.",
              cause: "The support hand finds the gun by the feel of the moment, with no fixed reference to return to.",
              fix: "Regress to <strong>Grip reference</strong> until the support hand hits the same tactile point 9 reps out of 10, then add the movement back.",
              regressTo: "Grip reference"
            },
            biases: [
              {
                sign: "Support hand keeps landing low: index finger off the trigger-guard underside, a gap under the palm.",
                cause: "Movement interrupts the approach; the hand contacts low and settles instead of driving up to the reference.",
                fix: "Drive the support hand to the trigger-guard underside first: feel the index finger reach it before the fingers wrap."
              },
              {
                sign: "Thumb on its mark early in the circuit, drifted forward or down by rep four or five.",
                cause: "Once the reference is found, the hand re-uses the last landing instead of rebuilding the grip from scratch.",
                fix: "Full reset between reps: release the grip and re-find the reference from zero. Count the rep only once the thumb lands on its exact mark."
              }
            ]
          },
          timer: { mode: "circuit", par: "2.0", dmin: "1.5", dmax: "3.0", reps: "8", rest: "4", floor: "1.2" },
          label: "Move-and-regrip"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Index" }],
          title: "Eyes-closed index",
          why: "With your eyes closed you cannot correct the gun on the way up. Open them, and the dot shows where the grip alone put it.",
          steps: [
            "<em>Look at an exact point</em> on the target, then close your eyes.",
            "On the beep, bring the gun up to where you were looking. Stop, and open your eyes.",
            "The dot sits on the point: the rep counts. It sits elsewhere: note which way it missed, and see if the next reps miss the same way."
          ],
          read: {
            gate: {
              sign: "The dot lands in a different spot every rep, with no cluster.",
              cause: "The grip is seating differently each rep, so the gun goes wherever the hand lands.",
              fix: "Regress to <strong>Grip reference</strong> until the grip sets the same blind 9 reps out of 10, then return to this drill.",
              regressTo: "Grip reference"
            },
            biases: [
              {
                sign: "Dot consistently low, below the point you fixed on.",
                cause: "The gun stops short of the eye-target line; the muzzle never rises to where you were looking.",
                fix: "Send the gun to the point you fixed your eyes on, and don't stop until the dot arrives there.",
                ref: "Griffith Shooting Solutions"
              },
              {
                sign: "Dot consistently off to the support side (left for a right-handed shooter).",
                cause: "Uneven drive, often the support hand pressing in from the side instead of wrapping from the front.",
                fix: "Send the gun straight to the point you fixed on; the dot belongs on that spot.",
                ref: "Griffith Shooting Solutions"
              },
              {
                sign: "Dot consistently high, above the point.",
                cause: "The gun overshoots the line, or the head drops to the gun instead of the gun rising to the eye.",
                fix: "Keep the head still and let the dot rise into your gaze and stop there: the gun comes to the eye."
              }
            ]
          },
          timer: { mode: "par", par: "1.5", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "1.0" },
          label: "Eyes-closed index"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Index &middot; presentation" }],
          title: "Target-focused presentation",
          why: "Keep your eyes on the target and bring the gun up to them, and the dot appears where you look. Searching the glass makes you late.",
          steps: [
            "<em>Look at a small, exact aim point</em> before the gun comes up.",
            "On the beep, bring the gun up into the line between your eye and the point. Your eyes stay on the point; the dot comes to them.",
            "Press on the second beep.",
            "The dot was on the aim point at that beep: the rep counts. It was not: it doesn't."
          ],
          read: {
            gate: {
              sign: "The dot appears somewhere different in the glass every rep.",
              cause: "The eye anchor or the grip varies rep to rep, so the dot has no fixed spot to arrive at.",
              fix: "Slow down and isolate the index with <strong>Eyes-closed index</strong> until it repeats 9 reps out of 10, then rebuild the speed.",
              regressTo: "Eyes-closed index"
            },
            biases: [
              {
                sign: "You scan the glass for the dot after the gun arrives; the shot is late or not taken.",
                cause: "The eyes followed the gun up instead of staying on the aim point, so they hunt for the dot.",
                fix: "Lock the eye on one exact spot before the gun moves and hold it there. The dot comes into your gaze; you don't go looking for it."
              },
              {
                sign: "Dot arrives low, below the locked aim point at full extension.",
                cause: "The drive stops short of the eye-target line.",
                fix: "Don't stop the drive until the dot is on the point the eye is holding.",
                ref: "Griffith Shooting Solutions"
              },
              {
                sign: "Dot arrives off to the support side.",
                cause: "The gun isn't tracking straight to the line.",
                fix: "Drive straight at the point your eye is holding until the dot sits on it.",
                ref: "Griffith Shooting Solutions"
              }
            ]
          },
          timer: { mode: "par", par: "1.2", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "0.9" },
          label: "Target-focused presentation"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Grip" }],
          title: "Grip reference",
          why: "You find the same grip without looking when you know what each hand touches: the magwell, the underside of the trigger guard, the thumb rest.",
          steps: [
            "<em>Look at an aim point far away</em> and keep your eyes there. Your hands build the grip by feel.",
            "On the beep, build the grip. The support hand finds the same place on the gun every time.",
            "Feel for two things: the thumb in its usual place, and the support hand touching the gun all the way across.",
            "Squeeze as the hand lands. The support hand does the hard squeezing; the firing hand stays light, so its finger can work the trigger.",
            "Repeat until your hands find the same grip every time without your eyes."
          ],
          read: {
            gate: {
              sign: "Thumb or palm lands differently each rep; felt-tip marks on grip and hand don't line up.",
              cause: "The grip is built on 'feels right', with no fixed anchor, so the hand settles wherever it touches first.",
              fix: "No drill below this one. Halve the speed. Seat the palm heel to the panel, then fingers, then thumb on its mark. Count the rep only with all three touching."
            },
            biases: [
              {
                sign: "A gap between palm heel and grip panel every rep: fingers on, heel riding high and forward.",
                cause: "The build starts from the fingers before the palm commits, so the heel never seats.",
                fix: "Reverse the order: palm heel flush to the panel first, then the fingers, then the thumb. Driving the support pinky down and in pulls the heel into full contact.",
                ref: "Charlie Delta Academy"
              },
              {
                sign: "The thumb lands the same place every time, but on flat, featureless panel with nothing to find.",
                cause: "The reference has no tactile edge, so you're matching a position instead of confirming an anchor.",
                fix: "Pick a reference you can feel blind (a texture edge, the slide-stop base, a thumb-rest shelf) and cue 'find the edge' every time you build the grip.",
                ref: "Charlie Delta Academy"
              }
            ]
          },
          timer: { mode: "par", par: "1.5", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "1.0" },
          label: "Grip reference"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Grip &middot; endurance" }],
          title: "Grip under load",
          why: "Late in a stage the forearm is tired, the heart rate up, and the support hand lets go first. Here you meet that at home.",
          steps: [
            "Before the circuit, get your heart rate up: 20 burpees, a sprint up the stairs, or 30&nbsp;s of squeezing a towel hard, until the support forearm burns.",
            "<em>Look at an aim point far away</em>. Run a <strong>Move-and-regrip</strong> rep with the forearm shaking. The support hand goes to the same place as when you are fresh.",
            "Freeze when you arrive and check the grip as in <strong>Grip reference</strong>: same thumb place, same contact, same squeeze.",
            "All three the same: the rep counts. The hand slipped or the thumb wandered: it doesn't, and the circuit ends there."
          ],
          read: {
            gate: {
              sign: "The dot scatters on the first or second fatigued rep, from the start of the set.",
              cause: "The fresh grip isn't reliable enough to survive any fatigue yet; it falls apart the moment the forearm loads.",
              fix: "Stop the circuit and regress to <strong>Grip reference</strong> fresh. This drill tests a reliable grip; it can't build one under fatigue. Come back when Move-and-regrip passes 9 of 10 fresh.",
              regressTo: "Grip reference"
            },
            biases: [
              {
                sign: "Index finger off the trigger-guard underside, or thumb below its mark, by rep three or four.",
                cause: "Forearm burn pushes the support hand toward a lower, lower-effort hold: the pre-drill default.",
                fix: "On every fatigued rep, find the trigger-guard underside before you grip. A burning forearm is fine while you still reach it; stop the moment you can't."
              },
              {
                sign: "Thumb on its mark, finger on the guard, but the grip feels springy: almost no support-hand force.",
                cause: "The forearm is spent: the motor program (which reference to find) survives but the force is gone.",
                fix: "End the circuit here. Build the force with <a href=\"?pack=grip-conditioning\">off-range grip conditioning</a>; more reps now only train 'right place, no force', the failure to avoid late in a stage."
              }
            ]
          },
          timer: { mode: "circuit", par: "2.2", dmin: "1.5", dmax: "3.5", reps: "10", rest: "5", floor: "1.4" },
          label: "Grip under load"
        }
      ]
    },
    evidence: {
      lane: "WHY IT WORKS",
      title: "The science, mapped to the drills",
      intro: "Most shooting advice is practitioner consensus. These are the places the program leans on motor-learning research.",
      items: [
        { map: "Move-and-regrip &middot; random delay", h: "Variable practice transfers better", body: "Varied reps tend to lower performance on the day and improve retention and transfer, compared with blocked repetition: the contextual-interference effect." },
        { map: "Dry vs live split",                     h: "You train what's present",          body: "Motor skill is largely task- and effector-specific. Dry fire trains what is present; recoil and follow-up need a shot." },
        { map: "Eyes-closed index &middot; visualisation", h: "Mental rehearsal counts",         body: "Mental practice produces a small-to-moderate measurable gain in meta-analysis (SMD around 0.4). Rehearsing the index and the plan in your head is real practice." },
        { map: "Target-focused presentation &middot; vision-first", h: "Vision leads the hand",  body: "Elite aimers fixate the target longer before acting ('quiet eye'), and cueing on the <em>effect</em> (target, dot) beats body-part cues for learning and performance." },
        { map: "Par timer &middot; log",                h: "Measure to learn",                   body: "Feedback on the result drives motor learning. A par time measures each rep; a log turns a hunch about progress into data." },
        { map: "Reading the result &middot; consistency before bias", h: "Read repeatability, then direction", body: "Read only a repeatable rep: fix scatter first, then a consistent miss points at one cause. Read between sessions, not rep by rep." }
      ],
      caveat: "<b>Honest limit.</b> The variable-practice advantage holds in the lab but is less consistent in complex, real-world tasks, and almost none of it is measured in dynamic pistol shooting. Your own timer and targets settle it."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group", grade: "World champ / GM",      body: "Stoeger's <em>Dryfire Reloaded</em> codifies the par-time grip-and-presentation cycle used here; class videos return to the 'no-friction' grip. Joel Park's grip-pressure articles: firing hand light, support hand crushing. Much is paywalled; the free clips are the value.", links: [{ label: "practicalshootingtraininggroup.com", url: "https://www.practicalshootingtraininggroup.com" }, { label: "Park - grip pressure, part 1", url: "https://benstoegerproshop.com/blog/grip-pressure-and-fitting-your-gun-to-your-hands-part-1/" }, { label: "part 2", url: "https://benstoegerproshop.com/blog/grip-pressure-and-fitting-your-gun-to-your-hands-part-2/" }] },
            { src: "Modern Samurai Project",             grade: "Red-dot specialist",    body: "Scott Jedlinski's system for presentation: the draw delivers the dot to the eye rather than leaving you to hunt for it in the glass.", links: [{ label: "modernsamuraiproject.com", url: "https://www.modernsamuraiproject.com" }] },
            { src: "Steve Anderson",                     grade: "USPSA GM",              body: "<em>Refinement and Repetition</em> is a book of par-time dry-fire drills, the format used here. <em>That Shooting Show</em> returns to grip mechanics and dot-find on presentation across episodes.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com/product-page/refinement-and-repetition" }] },
            { src: "Hwansik Kim",                        grade: "Top GM",                body: "Analytical recoil management broken into grip, joints and stance: why locking the wrists, elbows and shoulders often matters more than raw crush.", links: [{ label: "No-friction grip (YouTube)", url: "https://www.youtube.com/watch?v=qYxjwAx2MD4" }, { label: "hkimshooting.com - blog", url: "https://www.hkimshooting.com/blog-1" }] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "Charlie Delta Academy",                   grade: "Explainer",          body: "The grip &rarr; index link, and why tactile reference points make a grip repeatable. Grounds the palm-gap and featureless-reference reads.", links: [{ label: "charliedeltaacademy.com - Grip", url: "https://charliedeltaacademy.com/blogs/tips-techniques/fundamentals-part-ii-grip" }] },
            { src: "Griffith Shooting Solutions",             grade: "Explainer",          body: "A red-dot diagnostic: where the dot sits on presentation separates a trajectory error (dot low, gun not driven up to the eye line) from a support-side error (dot off to that side). Grounds the dot reads.", links: [{ label: "griffithshootingsolutions.com - RDS diagnostics", url: "https://www.griffithshootingsolutions.com/post/red-dot-pistol-diagnostics" }] },
            { src: "Lanny Bassham - With Winning in Mind", grade: "Olympic champion", body: "By an Olympic gold medallist: the mental-management lineage behind the match-mode mindset, and the visualization basis of the eyes-closed index drill. A book, no link.", links: [] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Contextual interference - meta-analysis", grade: "Meta-analysis", body: "Random or varied practice improves retention and transfer versus blocked repetition; the effect is clearer in the lab than in complex applied tasks.", links: [{ label: "frontiersin.org (2024)", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1377122/full" }, { label: "nature.com (2024)", url: "https://www.nature.com/articles/s41598-024-65753-3" }] },
            { src: "Specificity &amp; variability of practice",   grade: "Review",         body: "Motor skills are largely task-specific; transfer to untrained variations is real but suboptimal. Grounds the dry-vs-live split.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/2094928/" }] },
            { src: "Vickers (1996) - Visual control when aiming at a far target", grade: "Foundational paper", body: "Elite performers show a longer final fixation on the target before initiating movement (the 'quiet eye'), which appears to organise the motor plan and reduce variability. Grounds the vision-first steps.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/8934848/" }] },
            { src: "Wulf (2013) - Attentional focus and motor learning", grade: "15-year review", body: "External focus of attention (cueing on the movement effect: target, dot trajectory) consistently produces faster learning and better performance than internal focus (cueing on body parts). Replicated across hundreds of studies.", links: [{ label: "doi.org", url: "https://doi.org/10.1080/1750984X.2012.723728" }] },
            { src: "Mental practice - meta-analysis",       grade: "Meta-analysis",  body: "Mental rehearsal yields a measurable post-acquisition gain (SMD around 0.4).", links: [{ label: "ncbi.nlm.nih.gov/pmc", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4714441/" }] },
            { src: "Schmidt &amp; Lee - Motor Learning and Performance", grade: "Textbook", body: "The standard reference for the principles above: practice schedule, specificity, feedback. A book, no link.", links: [] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; par times are starting values &middot; works offline."
  }
});
