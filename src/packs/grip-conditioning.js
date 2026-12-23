/* Grip conditioning - off-range companion to grip-first.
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
  id: "grip-conditioning",
  name: "Grip conditioning",
  documentTitle: "TORRELD - Off-range grip conditioning",
  kind: "supplement",
  noGun: true,
  trains: "Train your hands and forearms for a grip that lasts the whole stage.",
  symptom: "Grip is right on the first array and gone by the last.",
  share: {
    title: "Off-range grip conditioning",
    tagline: "Grip work with no gun to hand",
    description: "Hand and forearm work for a grip that lasts the whole stage.",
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
      eyebrow: "Conditioning supplement &middot; companion to grip-first",
      title: ["No gun", "needed."],
      lede: "The first targets go well. By the last ones your forearm is tired and the gun moves more in your hands. These sessions train <strong>how long the hands can hold on</strong>, for days when you can't dry-fire.",
      readout: { num: "12", label: "hold &middot; seconds" }
    },
    diagnosis: {
      lane: "SCOPE",
      title: "What this pack can and can't move",
      intro: "A grip is where the hands sit, how hard the support hand squeezes, and a wrist that does not give. Where the hands sit takes a gun to train. The squeeze and the wrist can be trained without one.",
      chain: [
        { root: true, tag: "Root",      title: "A support hand that tires", body: "The support hand does most of the work of holding the gun still in recoil. When it tires, the grip goes." },
        {              tag: "Capacity",   title: "Wrist lock",                   body: "The forearm muscles hold the wrist still. That is separate from squeezing hard (Kim), and trained on its own here." },
        {              tag: "Needs the gun", title: "Where the hands sit",         body: "Finding the same grip each time takes a gun in the hands. <a href=\"?pack=grip-first\">Grip-first</a> trains that." }
      ],
      notes: {
        can:  { title: "&#10003; What conditioning gives",  body: "A support hand that can squeeze for longer, a wrist that stays put, and the finger-opening muscles that balance both." },
        cant: { title: "&#10007; What it doesn't",           body: "Where the hands sit, and recoil. Stronger hands help only a grip that is already right: <a href=\"?pack=grip-first\">Grip-first</a> comes before this." }
      }
    },
    program: {
      lane: "3 SESSIONS",
      title: "The week",
      sessions: [
        { n: "Session 01", primary: true,  focus: "Squeeze + wrist",   items: ["Support-hand crush endurance", "Wrist-lock + forearm set"] },
        { n: "Session 02", primary: false, focus: "Wrist + fingers", items: ["Wrist-lock + forearm set"] },
        { n: "Session 03", primary: true,  focus: "Squeeze + wrist",   items: ["Support-hand crush endurance", "Wrist-lock + forearm set"] }
      ],
      note: "5-8 min/session, <b>alongside</b> Grip-first, never in place of range or dry-fire time. Leave a rest day between the two hard squeezing sessions; the wrist and finger work is fine most days. When it gets easy, hold longer or add resistance."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Each card sets up the timer. Hold times are <em>starting values</em>; adjust them and log your own. The par beep marks the <em>end of the hold</em>, not a shot.",
      items: [
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Grip &middot; endurance" }],
          title: "Support-hand crush endurance",
          why: "Late in a stage the forearm is tired and the support hand lets go first. Longer holds move that moment further away.",
          steps: [
            "Take a rolled towel in the support hand. Wringing it, holding a gripper closed or hanging from a bar works too.",
            "On the beep, squeeze almost as hard as you can, short of pain or shaking. Hold until the second beep.",
            "Rest, then repeat with the same hand. The other hand and the arm don't help.",
            "Stop the set when the squeeze goes limp, even if the hand is still closed.",
            "You can't hold the first rep to the beep when fresh? On other days, do one small set of near-maximum gripper closes or towel squeezes first."
          ],
          read: {
            gate: {
              sign: "You can't hold until the second beep, even on a fresh first rep.",
              cause: "The hold is longer than your hand can manage yet.",
              fix: "Shorten the hold until the first rep lasts to the beep, then add seconds over the coming sessions. Still too long? Do the last step first."
            },
            biases: [
              {
                sign: "Partway through the set the hand is still closed but hardly squeezes.",
                cause: "The forearm is used up, so only the shape of the grip is left.",
                fix: "End the set here. More reps only practise the weak squeeze you want to avoid late in a stage."
              },
              {
                sign: "The other hand or the arm starts helping.",
                cause: "The support hand can't manage the hold alone, so the rest of the body joins in.",
                fix: "End the set when the support hand can't hold on its own. With help, you can't tell how strong it is."
              }
            ]
          },
          timer: { mode: "circuit", par: "12", dmin: "1.5", dmax: "3.0", reps: "6", rest: "30", floor: "12" },
          label: "Support-hand crush endurance"
        },
        {
          primary: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "par", label: "Par" }, { cls: "", label: "Wrist &middot; forearm" }],
          title: "Wrist-lock + forearm set",
          why: "Kim's point: the forearm locks the wrist and keeps the gun steady in recoil, apart from how hard you squeeze. The finger-opening muscles balance the lock.",
          steps: [
            "No gun. Hold your arms out as if you were aiming.",
            "Keep the wrist straight against a load that doesn't move: knuckles pressed into a wall, or a full water bottle, a resistance band or a light dumbbell held out in front.",
            "Hold until the second beep. Feel the forearm keep the wrist straight, while the hand squeezes no harder than it must.",
            "Between holds, put a rubber band around your fingers and open them against it, slowly, a few times."
          ],
          read: {
            gate: {
              sign: "Only the hand gets tight. You feel nothing in the forearm, and the wrist gives.",
              cause: "The hand squeezes, but nothing holds the wrist still.",
              fix: "Take the load away and hold the wrist straight until you feel the forearm working. Then add the load again.",
              ref: "Hwansik Kim"
            },
            biases: [
              {
                sign: "The wrist bends during the hold.",
                cause: "The load is heavier than the forearm can hold right now.",
                fix: "Use a lighter load, one that lets the wrist stay straight until the second beep. Add more when three holds in a row are straight."
              },
              {
                sign: "You feel the hold in the shoulder or the elbow.",
                cause: "The load is too heavy for the forearm, so the rest of the arm takes over.",
                fix: "Use a lighter load until you feel the work in the wrist and forearm only, all the way to the second beep."
              }
            ]
          },
          timer: { mode: "par", par: "15", dmin: "1.5", dmax: "3.0", reps: "1", rest: "0", floor: "15" },
          label: "Wrist-lock + forearm set"
        }
      ]
    },
    evidence: {
      lane: "WHY IT WORKS",
      title: "The science, mapped to the drills",
      intro: "This program rests on what good shooters agree on about the grip, and on a few studies of strength and learning. They leave much open.",
      items: [
        { map: "Support-hand crush endurance", h: "The support hand does the squeezing", body: "Most top shooters agree: the firing hand stays light and works the trigger, the support hand squeezes hard. Park and Jedlinski both teach it." },
        { map: "Wrist-lock + forearm set",              h: "Joints before squeeze",             body: "Hwansik Kim controls recoil mostly by locking wrists, elbows and shoulders, and trains that rather than a stronger squeeze." },
        { map: "Both drills",  h: "The gain is small", body: "Hand training adds about 4&nbsp;kg of grip strength. Little of what you gain on a gripper carries over to another hold." },
        { map: "Why there is no light-squeeze drill",         h: "A light squeeze is hard to repeat", body: "People are bad at finding the same light pressure twice, and better when they squeeze hard." },
        { map: "Why Grip-first uses the gun",           h: "You learn what you practise",           body: "These drills make the hand stronger. Where it sits on the gun is a skill, and takes a gun to practise." }
      ],
      caveat: "<b>Honest limit.</b> The studies are not on top shooters, and many are not on shooters at all. Chris Sajnog, a tactical instructor, teaches a hard squeeze with <em>both</em> hands. Your log decides.",
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group - Joel Park", grade: "GM coach", body: "Articles on grip pressure in Ben Stoeger's shop blog: the firing hand stays light while the support hand squeezes. The clearest description we found of the grip this program trains for.", links: [{ label: "grip pressure, part 1", url: "https://benstoegerproshop.com/blog/grip-pressure-and-fitting-your-gun-to-your-hands-part-1/" }, { label: "part 2", url: "https://benstoegerproshop.com/blog/grip-pressure-and-fitting-your-gun-to-your-hands-part-2/" }] },
            { src: "Hwansik Kim",                        grade: "Top GM",                body: "Controls recoil mostly by locking wrists, elbows and shoulders, and trains that rather than a stronger squeeze. The source for the wrist drill.", links: [{ label: "hkimshooting.com - blog", url: "https://www.hkimshooting.com/blog-1" }] },
            { src: "Modern Samurai Project",             grade: "Red-dot specialist",    body: "Scott Jedlinski teaches that the support hand does nearly all the work of holding the gun still. Course reports by others say the same.", links: [{ label: "modernsamuraiproject.com", url: "https://www.modernsamuraiproject.com" }, { label: "AAR (offgridweb.com)", url: "https://www.offgridweb.com/preparation/red-dot-pistol-fundamentals-with-modern-samurai-project/" }] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "SSUSA - Grip technique for action pistol", grade: "Explainer", body: "Says that grip strength comes second to technique and should not be where you start. The reason this program runs beside the others and never replaces them.", links: [{ label: "ssusa.org - grip technique", url: "https://www.ssusa.org/content/grip-technique-for-action-pistol/" }] },
            { src: "Chris Sajnog - documented dissent",     grade: "Tactical instructor", body: "Teaches a full squeeze with both hands. A former SEAL instructor, not an IPSC competitor. Listed because he disagrees with the view this program follows.", links: [{ label: "chrissajnog.com - grip strength", url: "https://chrissajnog.com/blog/improve-your-grip-strength/dry-weapons-training/" }] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Hand-strength training - meta-analysis", grade: "Meta-analysis", body: "Training makes the hand stronger by a medium amount, around 4&nbsp;kg. The reason the program promises no more than that.", links: [{ label: "pmc.ncbi.nlm.nih.gov", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12524766/" }] },
            { src: "Grip-strengthener transfer - review",   grade: "Review",         body: "Training with a gripper mostly makes you better at the gripper. The reason it is only a first step here, and the long holds are the main work.", links: [{ label: "marathonhandbook.com", url: "https://marathonhandbook.com/do-grip-strengtheners-work/" }] },
            { src: "Grip-force is configuration-specific",   grade: "Study",           body: "How hard you can squeeze depends on exactly how you hold. Strength from a towel is not automatically strength on the gun.", links: [{ label: "ncbi.nlm.nih.gov/pmc", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10563762/" }] },
            { src: "Force reproduction and proprioception",  grade: "Study",           body: "A light squeeze is hard to repeat, a hard one easier. The reason this program trains a hard squeeze and has no drill for a light one.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/38170961/" }] },
            { src: "Specificity of practice",                grade: "Review",          body: "Skill in a movement mostly stays with that movement. The reason Grip-first, with a gun, trains where the hands sit.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/2094928/" }] },
            { src: "Police grip strength vs qualification",  grade: "Study",           body: "Police officers with a stronger grip had better shooting scores. The study can't say that the grip was the reason, and many in it had a weak grip.", links: [{ label: "forcescience.com (2021)", url: "https://www.forcescience.com/2021/09/new-study-grip-strength-and-shooting-performance/" }] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; par times are starting values &middot; works offline."
  }
});
