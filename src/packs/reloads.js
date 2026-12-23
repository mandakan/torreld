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
  trains: "Find the magazine the same way each time and watch it into the gun.",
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
        { n: "Session 01", primary: true,  focus: "Hand + eyes", items: ["Index-and-insert", "Eyes-on-the-mag"] },
        { n: "Session 02", primary: true,  focus: "Hand + eyes", items: ["Index-and-insert", "Reload + 1"] },
        { n: "Session 03", primary: true,  focus: "Hand + eyes", items: ["Index-and-insert", "Eyes-on-the-mag"] },
        { n: "Session 04", primary: false, focus: "As on a stage",   items: ["Position-to-position reload"] },
        { n: "Session 05", primary: false, focus: "Against the clock",        items: ["Reload + 1", "Reload on a tightening clock"] }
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
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Hand &middot; eyes" }],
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
              sign: "The magazine goes in differently each rep, and your times jump up and down.",
              cause: "The hand does not take the magazine the same way yet, so there is nothing steady to speed up.",
              fix: "Go back to <strong>Eyes-on-the-mag</strong> until the look-in holds. Then return here and add the index.",
              regressTo: "Eyes-on-the-mag"
            },
            biases: [
              {
                sign: "You fumble the magazine, or it misses the magwell.",
                cause: "The hand holds the bottom of the magazine and pushes, with no finger along the front to steer it.",
                fix: "Index finger flat along the front of the magazine, thumb on its side. Check: you feel its top meet the back wall of the magwell.",
                ref: "Charlie Delta Academy"
              },
              {
                sign: "The magazine hits the front or the side of the magwell.",
                cause: "It gets there at an angle, before your eyes do.",
                fix: "Look into the magwell first, then send the top of the magazine to the back wall. Five in a row without touching the edge."
              }
            ]
          },
          timer: { mode: "circuit", par: "2.0", dmin: "1.5", dmax: "3.0", reps: "8", rest: "4" },
          label: "Index-and-insert"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Eyes" }],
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
              sign: "On some reps you see the magazine go in, on others you don't.",
              cause: "The hands go faster than your eyes can settle on the magwell.",
              fix: "Halve the speed. Go faster again after ten reps in a row where you felt the magazine lock in while you were still looking at the magwell."
            },
            biases: [
              {
                sign: "Your eyes go back to the target before the magazine is in.",
                cause: "The eyes leave early, so the hand has to finish without them.",
                fix: "Look up only when you have felt the magazine lock in. Check: five reps in a row where you saw it go all the way in."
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
              sign: "Magazine, way back up and press follow each other on some reps and collide on others.",
              cause: "The parts work one by one, but not yet together with a shot at the end.",
              fix: "Go back to <strong>Index-and-insert</strong> until ten reps in a row count. Then add the shot again.",
              regressTo: "Index-and-insert"
            },
            biases: [
              {
                sign: "Your eyes go to the target before the magazine is in.",
                cause: "You are in a hurry to shoot, and the eyes leave the magwell first.",
                fix: "Look up only when you have felt the magazine lock in. The gun follows your eyes to the mark."
              }
            ]
          },
          timer: { mode: "par", par: "2.0", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0" },
          label: "Reload + 1"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Movement" }],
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
              sign: "Sometimes the magazine is in before your foot lands, sometimes after.",
              cause: "The reload is not steady enough yet to do while the feet move.",
              fix: "Go back to <strong>Reload + 1</strong> and stand still until ten reps in a row count. Then add the steps again.",
              regressTo: "Reload + 1"
            },
            biases: [
              {
                sign: "Your eyes go to the next spot before the magazine is in.",
                cause: "The feet are on their way, and the eyes follow them.",
                fix: "Keep your eyes on the magwell until you feel the magazine lock in. Then look at the next mark."
              },
              {
                sign: "The magazine goes in after your foot has landed, every time.",
                cause: "The hand starts too late: you had left before it went for the magazine.",
                fix: "Reach for the magazine as you leave. It should be in before your foot lands, five reps in a row."
              }
            ]
          },
          timer: { mode: "par", par: "3.5", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0" },
          label: "Position-to-position reload"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Against the clock" }],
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
              sign: "As the par gets shorter, the look-in holds on some reps and fails on others, at random.",
              cause: "The look-in and the index are not steady enough yet for this speed.",
              fix: "Go back to <strong>Reload + 1</strong> until ten reps in a row count, then start the clock again from par 2.0.",
              regressTo: "Reload + 1"
            },
            biases: [
              {
                sign: "When the clock gets tight, your eyes leave the magwell early.",
                cause: "The hurry pulls your eyes to the target before the magazine is in.",
                fix: "Keep your eyes on the magwell until you feel the magazine lock in. If you can't, make the par 0.1&nbsp;s longer."
              },
              {
                sign: "As you go faster, the magazine hits the front or the side of the magwell.",
                cause: "The hand takes the magazine less carefully, so it arrives at an angle.",
                fix: "Take the magazine with the index finger along the front, not by the bottom. Send its top to the back wall of the magwell.",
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
      intro: "Most advice on reloads is what good shooters agree on. These are the places where the program also rests on research about how people learn movements.",
      items: [
        { map: "Index-and-insert", h: "Small targets take time", body: "Small things far away take longer to hit (Fitts' law). The magwell is small. The same hold on the magazine every time helps." },
        { map: "Eyes-on-the-mag",       h: "The eyes get there first",            body: "When skilled people reach for or catch something, they look at the place before the hand arrives, and the hand follows the eyes." },
        { map: "Index-and-insert &middot; random delay",      h: "Change makes it stick", body: "Reps that change tend to go worse on the day, but you remember more later and cope better with something new." },
        { map: "Par timer &middot; log",                       h: "Measure to learn",                  body: "You learn from seeing the result. The par time gives one for every rep, and the log shows whether you improve." }
      ],
      caveat: "<b>Honest limit.</b> Both findings about aiming hold in simple tasks. Nobody has measured them in reloads at match speed. Your own timer and targets decide."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group", grade: "World champ / GM",      body: "Stoeger teaches the reload as eyes to the magwell and the same hold on the magazine. Park's technique comes back in the classes. Much of it costs money; the free videos are a good start.", links: [{ label: "practicalshootingtraininggroup.com", url: "https://www.practicalshootingtraininggroup.com" }] },
            { src: "Steve Anderson",                     grade: "USPSA GM",              body: "<em>Refinement and Repetition</em> is a book of dry-fire drills with par times, the format used here. Its first drills put a reload between two strings. The podcast <em>That Shooting Show</em> often comes back to reloads.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com/product-page/refinement-and-repetition" }] },
            { src: "Modern Samurai Project",             grade: "Red-dot specialist",    body: "Scott Jedlinski on the eyes: in the reload, as in the draw, you look first and the hand goes where you look.", links: [{ label: "modernsamuraiproject.com", url: "https://www.modernsamuraiproject.com" }] },
            { src: "Hwansik Kim",                        grade: "Top GM",                body: "Takes the reload apart: how the hand takes the magazine, when the eyes go to the magwell, and the firm push at the end. Free videos; the deeper material is in PSTG classes.", links: [] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "Charlie Delta Academy",                   grade: "Explainer",          body: "Explains in plain words how the grip and the support hand find the same place, which is what gets the magazine in cleanly at speed.", links: [{ label: "charliedeltaacademy.com", url: "https://charliedeltaacademy.com/blogs/tips-techniques/fundamentals-part-ii-grip" }] },
            { src: "Brian Enos - forum + Practical Shooting", grade: "Community + book", body: "A forum with decades of talk about reloads in all divisions, and the book <em>Practical Shooting: Beyond Fundamentals</em>.", links: [{ label: "brianenos.com", url: "https://www.brianenos.com/" }] },
            { src: "Lanny Bassham - With Winning in Mind", grade: "Olympic champion", body: "By an Olympic champion in rifle shooting. The background to the look-in as one moment of full attention, and not a question of fast hands. A book, no link.", links: [] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Fitts (1954) - The information capacity of the human motor system", grade: "Foundational paper", body: "The original study: the time to hit a target grows with the distance and shrinks with its size. The magwell is a small target, so the hand needs a good start.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/13174710/" }] },
            { src: "Contextual interference - meta-analysis", grade: "Meta-analysis", body: "Changing the task between reps gives better memory and better results on new tasks than repeating the same one. The effect is clearer in the lab than in real sport.", links: [{ label: "frontiersin.org (2024)", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1377122/full" }] },
            { src: "Specificity &amp; variability of practice",   grade: "Review",         body: "Skill in a movement mostly stays with that movement. Some of it carries over to variants you have not practised, but not all. The reason live fire still has a job here.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/2094928/" }] },
            { src: "Schmidt &amp; Lee - Motor Learning and Performance", grade: "Textbook", body: "The standard textbook on how practice should be planned, what carries over, how you learn from results, and how eye and hand work together. A book, no link.", links: [] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; par times are starting values &middot; works offline."
  }
});
