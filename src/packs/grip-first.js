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
              sign: "The dot lands somewhere different every time you arrive.",
              cause: "The support hand has no fixed place to go back to, so it lands somewhere new each time.",
              fix: "Go back to <strong>Grip reference</strong> until the support hand finds the same place nine times out of ten. Then add the steps again.",
              regressTo: "Grip reference"
            },
            biases: [
              {
                sign: "The support hand lands low: index finger not touching the trigger guard, a gap under the palm.",
                cause: "The hand meets the gun low while you move, and stays there.",
                fix: "Bring the support hand to the underside of the trigger guard first. Feel the index finger touch it before the other fingers close."
              },
              {
                sign: "The thumb starts in its place, but has slid forward or down by rep four or five.",
                cause: "The hand stays where it landed last time, so each rep starts from a slightly worse grip.",
                fix: "Let go of the gun with the support hand between reps and build the grip anew. The rep counts only when the thumb is in its exact place."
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
              sign: "The dot is in a different spot every time you open your eyes.",
              cause: "The grip is a little different each rep, and the gun points where the grip sends it.",
              fix: "Go back to <strong>Grip reference</strong> until your hands find the same grip nine times out of ten without looking. Then return here.",
              regressTo: "Grip reference"
            },
            biases: [
              {
                sign: "The dot is below the point every time.",
                cause: "The gun stops before it has come all the way up to where you were looking.",
                fix: "Bring the gun all the way up to the point you looked at. Check: the dot on it when you open your eyes, five reps running.",
                ref: "Griffith Shooting Solutions"
              },
              {
                sign: "The dot is off toward the support hand every time (left for a right-handed shooter).",
                cause: "The gun is pushed out unevenly. Often the support hand presses from the side and not around the front.",
                fix: "Send the gun straight at the point you looked at. Check: the dot on it when you open your eyes, five reps running.",
                ref: "Griffith Shooting Solutions"
              },
              {
                sign: "The dot is above the point every time.",
                cause: "The gun goes up too far, or the head drops down to meet it.",
                fix: "Keep your head still and let the gun come up to your eye. Check: the dot on the point when you open your eyes, five reps running."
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
              sign: "The dot shows up in a different part of the window every rep.",
              cause: "Your eyes or your grip change from rep to rep, so the dot has no fixed place to arrive.",
              fix: "Slow down and run <strong>Eyes-closed index</strong> until the dot is on the point nine times out of ten. Then build the speed up again.",
              regressTo: "Eyes-closed index"
            },
            biases: [
              {
                sign: "The gun has stopped and you search the window for the dot. The press is late or missing.",
                cause: "Your eyes followed the gun up and left the aim point.",
                fix: "Look at one exact spot before the gun moves, and keep looking at it. The dot should come into view there, without you searching for it."
              },
              {
                sign: "The dot stops below the aim point when your arms are out.",
                cause: "The gun stops before it is all the way up in line with your eye.",
                fix: "Continue to bring the gun up until the dot is on the spot you are looking at. Five reps running, then back to speed.",
                ref: "Griffith Shooting Solutions"
              },
              {
                sign: "The dot stops to the side, toward the support hand.",
                cause: "The gun does not travel straight to the aim point.",
                fix: "Send the gun straight at the spot you are looking at, until the dot sits on it. Five reps running, then back to speed.",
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
              sign: "Thumb or palm lands differently each rep. Pen marks on grip and hand don't line up.",
              cause: "You stop when the grip feels right, with nothing fixed to check it against.",
              fix: "Halve the speed. Heel of the palm against the grip first, then the fingers, then the thumb on its mark. The rep counts only when all three touch."
            },
            biases: [
              {
                sign: "There is a gap between the heel of the support palm and the grip every rep.",
                cause: "The fingers close first, so the palm never gets all the way in.",
                fix: "Turn the order around: heel of the palm flat against the grip, then fingers, then thumb. Pulling the little finger down and in brings the heel into contact.",
                ref: "Charlie Delta Academy"
              },
              {
                sign: "The thumb lands in the same place each time, but on a smooth surface with nothing to feel.",
                cause: "Without an edge to feel, you can only guess that the thumb is right.",
                fix: "Choose a place you can feel without looking: an edge in the texture, the slide stop, a thumb rest. Find that edge every time you build the grip.",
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
              sign: "The dot lands all over the place from the first or second tired rep.",
              cause: "The grip is not steady even when you are fresh, so it fails as soon as the forearm tires.",
              fix: "Stop the circuit. Practise <strong>Grip reference</strong> when you are rested, and come back when nine of ten reps count in <strong>Move-and-regrip</strong>.",
              regressTo: "Grip reference"
            },
            biases: [
              {
                sign: "By rep three or four the index finger has left the trigger guard, or the thumb sits low.",
                cause: "The forearm burns, and the hand slips down to a hold that takes less strength.",
                fix: "Find the underside of the trigger guard before you squeeze, every rep. A burning forearm is fine while you still reach it. Stop when you can't."
              },
              {
                sign: "Thumb and finger are in the right place, but the support hand hardly squeezes.",
                cause: "The forearm is used up. The hand still knows where to go, but has no strength left.",
                fix: "End the circuit here: more reps only practise a weak grip. Build the strength with <a href=\"?pack=grip-conditioning\">Grip conditioning</a>."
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
