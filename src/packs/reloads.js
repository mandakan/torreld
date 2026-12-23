/* Reloads dry-fire - a fundamental pack for dynamic pistol shooting.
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
  id: "reloads",
  name: "Reloads",
  documentTitle: "TORRELD - Reloads dry-fire",
  kind: "fundamental",
  order: 40,
  symptom: "Reloads feel like a pause: you look up early and fumble the magazine into the gun.",
  share: {
    title: "Reloads dry-fire",
    tagline: "The mag goes where you look",
    description: "A dry-fire week on finding the magazine the same way and watching it into the gun.",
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
      eyebrow: "Dry-fire fundamentals &middot; dynamic pistol shooting",
      title: ["Reloads", "on the eye."],
      lede: "The magwell is a small hole, and most fumbled reloads miss it because the eyes have already gone back to the target. This week you <strong>watch the magazine all the way in</strong>, until it seats without a thought.",
      readout: { num: "2.00", label: "par &middot; seconds" }
    },
    diagnosis: {
      lane: "CASE",
      title: "The diagnosis behind the program",
      intro: "A reload is slow when something has to be done twice: the hand feels for the magazine, or the magazine hits the edge of the well. Both start before the magazine reaches the gun.",
      chain: [
        { root: true, tag: "Root",      title: "The eyes and the first grip", body: "You look up before the magazine is in, or the hand grips it differently each time. That first grip is the index." },
        {              tag: "Symptom",   title: "The fumble",                   body: "The magazine catches on the edge, or you are not sure it locked. Look at the eyes and the index first." },
        {              tag: "Secondary", title: "Back to the target", body: "The gun stays low after the click and the dot wanders. It gets better when you trust that the magazine is in." }
      ],
      notes: {
        can:  { title: "&#10003; What dry fire gives",   body: "The whole reload: pressing the release, finding the new magazine, watching it in, seating it hard and bringing the gun back to the next aim point." },
        cant: { title: "&#10007; What it doesn't",        body: "A reload between live shots, the slide closing on a real round, and reloads late in a hard stage. Try those in live fire." }
      }
    },
    program: {
      lane: "5 SESSIONS",
      title: "The week",
      sessions: [
        { n: "Session 01", primary: true,  focus: "Index + look-in", items: ["Index-and-insert", "Eyes-on-the-mag"] },
        { n: "Session 02", primary: true,  focus: "Index + look-in", items: ["Index-and-insert", "Reload + 1"] },
        { n: "Session 03", primary: true,  focus: "Index + look-in", items: ["Index-and-insert", "Eyes-on-the-mag"] },
        { n: "Session 04", primary: false, focus: "Stage context",   items: ["Position-to-position reload"] },
        { n: "Session 05", primary: false, focus: "Pressure",        items: ["Reload + 1", "Reload on a tightening clock"] }
      ],
      note: "10-15 min/session. A fumbled rep doesn't count; reset and run it again. <b>Spend ~70% of the time on Index-and-insert</b>: taking the magazine and watching it in is where reloads are lost."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Each card sets up the timer. Use dummy or empty mags; never live rounds in dry fire. The par times are <em>starting values</em>; the timer tightens them as your sets go clean.",
      items: [
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Index &middot; vision" }],
          title: "Index-and-insert",
          why: "Both faults in one short piece: the hand takes the magazine the same way, and the eyes stay on the magwell until it is in.",
          steps: [
            "Gun up, aimed at a small mark. On the beep, drop the magazine with the firing-hand thumb as the gun tilts toward your magazine pouch.",
            "Support hand to the pouch: index finger flat along the <em>front</em> of the magazine, thumb on its side. This hold is the index, the same every time.",
            "<em>Look at the magwell</em>, the opening in the grip. Bring the magazine to it and push it home firmly; a tap is not enough.",
            "Bring the gun back up to the mark and freeze. Same hold, eyes on the magwell until the magazine was in: the rep counts. Either one missing: it doesn't.",
            "Go slowly until the reps count, then faster."
          ],
          read: {
            gate: {
              sign: "Seats land differently rep to rep and the times bounce.",
              cause: "The carrier index isn't repeatable yet, so there's no base to speed up.",
              fix: "Regress to <strong>Eyes-on-the-mag</strong> to rebuild the look-in, then re-add the index.",
              regressTo: "Eyes-on-the-mag"
            },
            biases: [
              {
                sign: "Mag fumbles or misses the seat.",
                cause: "Gripping the base pad and pushing, instead of indexing off the front of the mag.",
                fix: "Index finger flat on the front edge of the mag, thumb on its body, until you feel the toe land square against the back wall.",
                ref: "Charlie Delta Academy"
              },
              {
                sign: "Mag hits the front strap or the side of the well.",
                cause: "Arriving off-angle: the mag reaches the well before the eye does.",
                fix: "Look into the well first; send the mag toe to the back wall."
              }
            ]
          },
          timer: { mode: "circuit", par: "2.0", dmin: "1.5", dmax: "3.0", reps: "8", rest: "4" },
          label: "Index-and-insert"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Vision" }],
          title: "Eyes-on-the-mag",
          why: "The eyes want to go back to the target before the magazine is in. Here they stay on the magwell until it is.",
          steps: [
            "Gun up, aimed at a small mark.",
            "On the beep, reload. <em>Look at the magwell</em> and keep looking until you feel the magazine lock in. This is the look-in.",
            "Only then, eyes back to the mark, and the gun follows.",
            "Your eyes stayed until you felt it lock: the rep counts. They left early: it doesn't."
          ],
          read: {
            gate: {
              sign: "The look-in is hit or miss: some reps you catch the well, some you don't.",
              cause: "You're running faster than the eye can settle on the magwell.",
              fix: "No drill sits below this one. Halve the speed, and add pace back only after 10 straight reps where you feel the seat with the eye still on the well."
            },
            biases: [
              {
                sign: "Eyes snap to the target before the mag is committed.",
                cause: "Vision releases the well early, so the hand finishes without a target.",
                fix: "Release the eye to the aim point only after you feel the seat."
              }
            ]
          },
          timer: { mode: "par", par: "1.2", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0" },
          label: "Eyes-on-the-mag"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Reload &middot; first shot" }],
          title: "Reload + 1",
          why: "The whole reload with a shot at the end, against the clock. It shows whether the pieces hold together when nobody stops between them.",
          steps: [
            "Gun up, aimed at a small mark, with the trigger already pressed, as if the gun had run empty.",
            "On the beep, reload, <em>eyes on the magwell</em> until the magazine is in. Then eyes and gun back to the mark, and one press.",
            "Aim to press right on the second beep. If you are late, note which part took the time: the magazine, the way back up or the press."
          ],
          read: {
            gate: {
              sign: "Seat, press-out and shot land in a different order each time.",
              cause: "The isolated index and look-in haven't fused; under the shot they come apart.",
              fix: "Regress to <strong>Index-and-insert</strong> to groove the eye and the index before adding the shot.",
              regressTo: "Index-and-insert"
            },
            biases: [
              {
                sign: "Eyes jump to the target ahead of the seat.",
                cause: "First-shot urgency pulls vision off the well early.",
                fix: "Let the dot move to the target only after you feel the seat."
              }
            ]
          },
          timer: { mode: "par", par: "2.0", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0" },
          label: "Reload + 1"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Movement &middot; stage" }],
          title: "Position-to-position reload",
          why: "In a match you reload <em>while</em> you move. Done on the way out and in, the reload costs no time of its own.",
          steps: [
            "Stand at one spot, aimed at a mark. On the beep, press once, then finger straight along the frame and leave.",
            "Reload <em>while you move</em>, muzzle in your safe direction. The magazine is in before your foot lands at the next spot.",
            "Settle, bring the gun up to the mark there and press.",
            "Magazine in before the foot landed: the rep counts. After it: it doesn't, because you stood still to finish the reload."
          ],
          read: {
            gate: {
              sign: "Sometimes the seat lands before the foot, sometimes after.",
              cause: "The reload isn't repeatable enough to overlap the movement; it breaks when the body moves.",
              fix: "Regress to <strong>Reload + 1</strong> to rebuild the static seat before adding movement.",
              regressTo: "Reload + 1"
            },
            biases: [
              {
                sign: "Eyes go to the next position before the mag is seated.",
                cause: "Vision leads the feet instead of finishing the well.",
                fix: "Release the eye to the next aim point only after you feel the seat."
              },
              {
                sign: "The seat lands after the foot; the reload is paid for twice.",
                cause: "The insert started late: the mag didn't move as you left the position.",
                fix: "Start the mag toward the well as you leave; seat it before the foot arrives."
              }
            ]
          },
          timer: { mode: "par", par: "3.5", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0" },
          label: "Position-to-position reload"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Pressure &middot; coordination" }],
          title: "Reload on a tightening clock",
          why: "Late in a stage the eyes leave the magwell a little earlier each time. This finds the fastest par at which they still stay.",
          steps: [
            "Start at par 2.0. On the beep, reload with your <em>eyes on the magwell</em> until you feel the magazine lock in, then back to the aim point.",
            "The look-in held: lower the par by 0.1&nbsp;s and go again. Continue until a rep fails, because your eyes left early or the hand took the magazine wrong.",
            "Raise the par by 0.2&nbsp;s and finish the circuit there. Every rep still needs the eyes on the magwell until the magazine is in.",
            "Between reps, look away from the gun and pick a new aim point before you start again."
          ],
          read: {
            gate: {
              sign: "As the par tightens, the look-in passes and fails at random; no stable ceiling.",
              cause: "The look-in and the index aren't grooved enough to hold under speed.",
              fix: "Regress to <strong>Reload + 1</strong> to re-groove the sequence, then bring the clock back.",
              regressTo: "Reload + 1"
            },
            biases: [
              {
                sign: "The eye releases the well early under the clock.",
                cause: "Speed pressure pulls vision off the magwell before contact.",
                fix: "Keep the eye on the well to the seat; if it can't hold, back the par off one step."
              },
              {
                sign: "The mag drifts into the front or side of the well as pace climbs.",
                cause: "The index loosens under speed and the mag arrives off-angle.",
                fix: "Index the front edge of the mag, not the base pad, and send the toe to the back wall.",
                ref: "Charlie Delta Academy"
              }
            ]
          },
          timer: { mode: "circuit", par: "2.0", dmin: "1.5", dmax: "3.5", reps: "8", rest: "5" },
          label: "Reload on a tightening clock"
        }
      ]
    },
    evidence: {
      lane: "WHY IT WORKS",
      title: "The science, mapped to the drills",
      intro: "Most reload advice is practitioner consensus. These are the places the program leans on motor-learning research.",
      items: [
        { map: "Index-and-insert &middot; magwell as target", h: "Fitts' law: small targets cost time", body: "Aiming time grows with distance and falls with target width. The magwell is small; a repeatable <em>index</em> cuts the effective distance to it." },
        { map: "Eyes-on-the-mag &middot; vision leads",       h: "Eyes precede the hands",            body: "In skilled aiming and interception, the gaze fixes on the target before the hand arrives, and the hand is guided into the fixation." },
        { map: "Index-and-insert &middot; random delay",      h: "Variable practice transfers better", body: "Varied reps tend to lower performance on the day and improve retention and transfer, compared with blocked repetition: the contextual-interference effect." },
        { map: "Par timer &middot; log",                       h: "Measure to learn",                  body: "Feedback on the result drives motor learning. A par time measures each rep; a log turns a hunch about progress into data." }
      ],
      caveat: "<b>Honest limit.</b> Fitts' law and the eye-leads-hand finding hold up across simple aiming tasks; neither has been measured in pistol reloads at IPSC speeds. Your own timer and targets settle it."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group", grade: "World champ / GM",      body: "Stoeger, Kim and Park. Stoeger teaches the reload as eye to the magwell and a carrier index off the support hand; Park's mechanics recur in class. Much is paywalled; the free videos are the value.", links: [{ label: "practicalshootingtraininggroup.com", url: "https://www.practicalshootingtraininggroup.com" }] },
            { src: "Steve Anderson",                     grade: "USPSA GM",              body: "<em>Refinement and Repetition</em> is a book of par-time dry-fire drills, the format used here; its first drills put a reload between two strings of shots. <em>That Shooting Show</em> returns to slide-lock vs in-battery reloads across episodes.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com/product-page/refinement-and-repetition" }] },
            { src: "Modern Samurai Project",             grade: "Red-dot specialist",    body: "Scott Jedlinski on vision: the reload, like the draw, finds the mag with the eye first; the hand is sent to where the eye already is.", links: [{ label: "modernsamuraiproject.com", url: "https://www.modernsamuraiproject.com" }] },
            { src: "Hwansik Kim",                        grade: "Top GM",                body: "Analytical reload mechanics: the carrier index, the look-in, and the firm commit. Channel videos free; the deep work is in PSTG classes.", links: [] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "Charlie Delta Academy",                   grade: "Explainer",          body: "Plain-language coverage of the grip and support-hand reference points that drive a clean magwell insertion under speed.", links: [{ label: "charliedeltaacademy.com", url: "https://charliedeltaacademy.com/blogs/tips-techniques/fundamentals-part-ii-grip" }] },
            { src: "Brian Enos - forum + Practical Shooting", grade: "Community + book", body: "Decades of practitioner discussion on reloads across divisions and platforms, and the foundational book Practical Shooting: Beyond Fundamentals.", links: [{ label: "brianenos.com", url: "https://www.brianenos.com/" }] },
            { src: "Lanny Bassham - With Winning in Mind", grade: "Olympic champion", body: "By an Olympic gold medallist. Its rehearsal-as-practice lineage underwrites the look-in as one moment of deliberate attention rather than a hand-speed exercise. A book, no link.", links: [] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Fitts (1954) - The information capacity of the human motor system", grade: "Foundational paper", body: "The original aiming-time law: movement time scales with log<sub>2</sub>(2A/W). The magwell is small (W); a poor carrier index inflates effective distance (A).", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/13174710/" }] },
            { src: "Contextual interference - meta-analysis", grade: "Meta-analysis", body: "Random or varied practice improves retention and transfer versus blocked repetition; the effect is clearer in the lab than in complex applied tasks.", links: [{ label: "frontiersin.org (2024)", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1377122/full" }] },
            { src: "Specificity &amp; variability of practice",   grade: "Review",         body: "Motor skills are largely task-specific; transfer to untrained variations is real but suboptimal. Grounds the dry-vs-live split for the reload.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/2094928/" }] },
            { src: "Schmidt &amp; Lee - Motor Learning and Performance", grade: "Textbook", body: "The standard reference for the principles above: practice schedule, specificity, feedback, eye-hand coordination. A book, no link.", links: [] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; par times are starting values &middot; works offline."
  }
});
