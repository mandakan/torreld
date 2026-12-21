/* Draw - a fundamental pack: from the holster to a first shot on a called
 * aim point. Pack contract: see start-here.js. Content is author-trusted
 * and rendered via innerHTML; never feed runtime user input into it.
 */
registerPack({
  id: "draw",
  name: "Draw",
  documentTitle: "TORRELD - Draw dry-fire",
  kind: "fundamental",
  order: 20,
  symptom: "Your first shot is late, or you fix your grip after the gun is out.",
  share: {
    title: "Draw",
    tagline: "Grip in the holster, sights on the mark",
    description: "A par-time dry-fire week on the draw: a shooting grip taken while the gun is still holstered, a path that brings the sights onto a small mark, and a press as they settle.",
  },
  data: {
    brand: { pre: "TORR", post: "ELD" },
    hero: {
      eyebrow: "Dry-fire fundamentals &middot; dynamic pistol shooting",
      title: ["Draw", "to the mark."],
      lede: "Most stages start from the holster, and the first shot is often the worst one on them. This week builds the draw from the moment the hand meets the gun: <strong>the grip you shoot with is taken in the holster</strong>, the gun travels one line to the mark, and the press goes as the sights settle. Any pistol, dot or iron sights.",
      readout: { num: "1.80", label: "par &middot; seconds" }
    },
    diagnosis: {
      lane: "SKILL",
      title: "Where a draw loses time",
      intro: "A slow draw is rarely slow hands. Time goes when the grip has to be fixed after the gun is out, when the sights arrive somewhere other than the mark and have to be found, or when the press waits for a second look. All three start in the first fraction of a second. So the week starts there too: <em>land the shooting grip on the holstered gun, keep the eyes on the mark, and let the sights come to them</em>.",
      chain: [
        { root: true, tag: "Base", title: "The grip in the holster", body: "The firing hand takes the grip it will shoot with before the gun moves. Nothing later should need adjusting." },
        {              tag: "Next", title: "One line to the mark",    body: "The gun travels the same path every time and stops with the sights already on the aim point." },
        {              tag: "Then", title: "The press on arrival",    body: "The shot goes as the sights settle, at the speed the size and distance of the mark allow." }
      ],
      notes: {
        can:  { title: "&#10003; What dry fire gives",   body: "The whole draw: the hand meeting the gun, the path out, the sights arriving and the click. You can repeat it many more times at home than on a range, and see the sights at the click without recoil hiding them." },
        cant: { title: "&#10007; What it doesn't",        body: "Recoil, and whether the first shot lands where you called it. On the range, compare a few shots from the holster with a few from the ready position on the same target; the two groups should look alike." }
      }
    },
    program: {
      lane: "5 SESSIONS",
      title: "The week",
      sessions: [
        { n: "Session 01", primary: true,  focus: "Grip + draw",       items: ["Hands to gun", "Draw to the mark"] },
        { n: "Session 02", primary: true,  focus: "Draw + press",      items: ["Draw to the mark", "Draw and press"] },
        { n: "Session 03", primary: true,  focus: "Draw + small mark", items: ["Draw to the mark", "Small mark draw"] },
        { n: "Session 04", primary: false, focus: "Start positions",   items: ["Hands to gun", "Start positions"] },
        { n: "Session 05", primary: false, focus: "Mixed",             items: ["Draw and press", "Start positions", "Small mark draw"] }
      ],
      note: "10-15 min/session. Quality over volume - a rep where the grip had to be fixed after the gun left the holster doesn't count. <b>Spend ~70% of the time on Draw to the mark</b>: it is the whole draw without the press, so the sights at the end tell you what the grip and the path did."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "Each card sets up the timer at the bottom. Use a small mark at eye height, three to five metres away in your safe direction. The par times are <em>starting values</em>; the timer tightens them as your sets go clean. Every start faces the mark: turning draws are left out, because a turn would sweep the room. Put the gun back slowly, finger straight, eyes on the holster. No holster? Run <a href=\"?pack=start-here\">Ready-up in Start here</a>, or start each rep with the gun on a table in front of you.",
      items: [
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Draw" }],
          title: "Draw to the mark",
          why: "The draw without the press shows where the gun arrives and nothing else. If the sights stop on the mark without being looked for, the grip and the path are both right.",
          steps: [
            "Gun holstered, hands relaxed at your sides, facing the small mark.",
            "<em>Lock your eyes on the mark</em> before the beep and keep them there until the gun stops.",
            "On the beep, draw and send the gun along the line between your eye and the mark. The sights rise into your view of it. Finger stays off the trigger.",
            "The sights stopped on the mark before the second beep and you never had to look for them: the rep counts. They arrived somewhere else, or the grip had to be fixed on the way: it doesn't."
          ],
          read: {
            gate: {
              sign: "The sights show up in a different place on each rep.",
              cause: "The hand takes a different grip on the gun each time, so the gun leaves the holster pointing a new way and there is no single error to correct.",
              fix: "Go back to <strong>Hands to gun</strong> until ten grips in a row line up the sights with no change, then return here at half speed before arming the par.",
              regressTo: "Hands to gun",
              ref: "Dick Jones - Improving draw stroke"
            },
            biases: [
              {
                sign: "With a dot: the window is empty when the gun stops, and the dot comes in from above.",
                cause: "The muzzle arrives pointing high, so the dot sits above the top of the window.",
                fix: "Send the gun out as if the front of the slide leads the way to the mark. Check that the dot is in the window as the gun stops, ten reps out of ten.",
                ref: "Modern Samurai Project"
              },
              {
                sign: "With iron sights: the front sight arrives high or low in the notch.",
                cause: "The eyes dropped to the gun on the way out and lost the mark.",
                fix: "Keep the mark sharp the whole way and let the sights rise into it. Check that the mark never blurred, ten reps in a row."
              },
              {
                sign: "The gun comes up past the mark and drops back onto it.",
                cause: "The muzzle swings above the line on the way out and has to come down again.",
                fix: "Push the gun out level along the line to the mark, so it arrives once and stops. Check that the sights never pass above the mark in a set.",
                ref: "Dick Jones - Improving draw stroke"
              }
            ]
          },
          timer: { mode: "circuit", par: "1.8", dmin: "1.5", dmax: "3.5", reps: "10", rest: "4", floor: "0.9" },
          label: "Draw to the mark"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Grip" }],
          title: "Hands to gun",
          why: "The draw is decided when the firing hand lands on the gun. If that is the grip you shoot with, nothing has to be fixed later and the first shot is not held up.",
          steps: [
            "Gun holstered, hands relaxed at your sides, facing the mark. Without a holster, the gun lies on a table in front of you, muzzle toward your safe direction.",
            "<em>Eyes on the mark</em>. They stay there; the hands find the gun without them.",
            "On the beep, land a full shooting grip on the gun with the firing hand, finger straight along the frame, and bring the support hand to the spot in front of you where the hands will meet. The gun stays where it is.",
            "Freeze before the second beep. Then draw slowly to the mark without letting the firing hand move on the gun.",
            "The sights lined up on the mark with no change to the grip: the rep counts. The hand had to shift or slide into place: it doesn't."
          ],
          read: {
            gate: {
              sign: "The grip lands in a different place on the gun each time.",
              cause: "The hand is reaching at a speed it cannot repeat yet, so it never lands the same way twice.",
              fix: "Halve the speed and ignore the par until ten grips in a row line up the sights with no change. Then arm it again."
            },
            biases: [
              {
                sign: "The hand lands low and has to slide up the grip once the gun is out.",
                cause: "The hand reaches the gun from below and closes before it is all the way up under the slide.",
                fix: "Reach for the very top of the grip and let the fingers close only once the hand is as high as it goes. Check that there is no slide-up in ten reps."
              }
            ]
          },
          timer: { mode: "par", par: "1.2", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "0.6" },
          label: "Hands to gun"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Draw &middot; press" }],
          title: "Draw and press",
          why: "A fast draw is wasted if the press waits after the sights arrive. Adding the click makes the trigger part of the draw, so the shot goes as the sights settle.",
          steps: [
            "Rack the gun, then holster it, so the press has a real click. Hands at your sides, facing the small mark.",
            "<em>Eyes on the mark</em> before the beep.",
            "On the beep, draw to the mark. The finger goes into the trigger guard only once the muzzle points down the line to the mark.",
            "Press as the sights settle on the mark, before the second beep.",
            "The sights were on the mark and stayed there at the click: the rep counts. You pressed before they arrived, or they moved at the click: it doesn't."
          ],
          read: {
            gate: {
              sign: "Sights on the mark at the click on some reps and off it on others.",
              cause: "The draw is not repeating yet, so the press lands on a gun that is still finding its place.",
              fix: "Go back to <strong>Draw to the mark</strong> for a clean set, then return.",
              regressTo: "Draw to the mark"
            },
            biases: [
              {
                sign: "The sights arrive on the mark and then dip or jump at the click.",
                cause: "That is a press fault showing up at draw speed, not a draw fault.",
                fix: "Run a set of Prepped press in <a href=\"?pack=trigger-control\">Trigger control</a>, then come back. Check that the sights stay put at the click in five reps here."
              },
              {
                sign: "The sights sit on the mark for a moment before the click.",
                cause: "The slack is still in the trigger when the gun arrives, so the press only starts then.",
                fix: "Once the muzzle is on the line to the mark, take up the slack in the last part of the travel, so only the break is left when the sights settle. Check that the click comes as the sights stop, five reps out of five."
              }
            ]
          },
          timer: { mode: "par", par: "2.0", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "1.0" },
          label: "Draw and press"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Starts" }],
          title: "Start positions",
          why: "Stages start with the hands in more than one place, and the hands travel a different path to the gun from each. Changing the start every rep keeps the grip from depending on one path.",
          steps: [
            "Rack the gun and holster it before each rep. Facing the small mark, change the start every rep: hands relaxed at your sides, then wrists above your shoulders.",
            "<em>Eyes on the mark</em> from before the beep until the click.",
            "On the beep, draw and press as the sights settle on the mark.",
            "Sights on the mark at the click, before the second beep, with no grip fix on the way: the rep counts. Otherwise it doesn't."
          ],
          read: {
            gate: {
              sign: "One start is clean and the other is not.",
              cause: "The hand lands the grip from one path and not yet from the other.",
              fix: "Run <strong>Hands to gun</strong> from the start that fails until ten grips in a row need no fixing, then mix the starts again.",
              regressTo: "Hands to gun"
            },
            biases: []
          },
          timer: { mode: "par", par: "2.2", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "1.1" },
          label: "Start positions"
        },
        {
          chips: [{ cls: "par", label: "Par" }, { cls: "", label: "Small mark" }],
          title: "Small mark draw",
          why: "A draw grooved on a big, close mark runs at the speed that mark allows. A small or distant mark needs the sights to settle finer, and the draw has to give it that time without being slower anywhere else.",
          steps: [
            "Put a mark two or three centimetres across at eye height, at the far end of your three to five metres. Rack before each rep.",
            "<em>Look at the centre of the small mark</em>, the smallest spot you can see on it, before the beep.",
            "Run three reps from the ready position, gun in both hands with the muzzle at the foot of the safe wall, then three from the holster. On each beep, bring the sights to the mark and press as they settle.",
            "Sights inside the small mark at the click, before the second beep: the rep counts. They were still moving, or outside it: it doesn't."
          ],
          read: {
            gate: {
              sign: "The holster reps miss the small mark more often than the ready reps.",
              cause: "The draw is running at the speed of a bigger mark, so the sights are still settling at the click.",
              fix: "Go back to <strong>Draw and press</strong> on the small mark with a longer par, and cut it once the holster reps count as often as the ready reps.",
              regressTo: "Draw and press",
              ref: "Chris Christian - Make your first shot count"
            },
            biases: [
              {
                sign: "From the holster, the sights reach the mark and the click comes before they stop.",
                cause: "The timing of the press was learned on bigger marks, where a moving picture is good enough.",
                fix: "Let the sights stop inside the small mark before the click; the par leaves room for it. Check for five clean reps in a row, then let the timer tighten."
              }
            ]
          },
          timer: { mode: "par", par: "2.4", dmin: "1.5", dmax: "3.5", reps: "1", rest: "0", floor: "1.3" },
          label: "Small mark draw"
        }
      ]
    },
    evidence: {
      lane: "WHY IT WORKS",
      title: "The science, mapped to the drills",
      intro: "Taking the grip in the holster and bringing the gun out along one line are what competition coaches teach. How the week is built around them comes from research on aiming and motor learning.",
      items: [
        { map: "Every drill &middot; eyes on the mark first",       h: "The eyes settle before the hand moves",    body: "Skilled performers in aiming tasks fix their gaze on the target earlier and hold it longer before they act. Each drill puts the eyes on the mark before the beep and keeps them there while the hands find the gun." },
        { map: "Step wording &middot; sights, mark, line",           h: "Attend to the effect, not the limb",       body: "People learn a movement faster when they attend to what it does than to their own joints and muscles. Each rep is judged by where the sights arrive." },
        { map: "Small mark draw &middot; size and distance",         h: "Smaller and farther targets cost time",    body: "The time an aimed movement takes grows as the target gets smaller or farther away. A draw that is right for a big, close mark is too fast for a small one; this drill makes you match the two." },
        { map: "Start positions &middot; random delay",              h: "Varied practice carries over better",      body: "Changing the task from rep to rep lowers performance on the day and improves retention and transfer. The start changes every rep and the beep comes at a random moment." }
      ],
      caveat: "<b>Honest limit.</b> The aiming and learning findings come from laboratory tasks and other sports, not from drawing a pistol. The grip and path advice is practitioner teaching; the directional reads come from coaching articles and are the common case, so let your own sights be the final word. Timing the press to the size of the mark applies an aiming-time law measured on simple pointing tasks; that step is this pack's own. Whether your first shot from the holster hits as well as one from the ready position is settled only on the range."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Elite practitioners",
          items: [
            { src: "Practical Shooting Training Group", grade: "World champ / GM", body: "Ben Stoeger, Hwansik Kim and Joel Park. Their dry-fire books and classes are built on short par-time drills, the format this week uses.", links: [{ label: "practicalshootingtraininggroup.com", url: "https://www.practicalshootingtraininggroup.com" }] },
            { src: "Steve Anderson",                    grade: "USPSA GM",         body: "<em>Refinement and Repetition</em> is the par-time dry-fire format this framework mirrors: a start beep, a par beep, and a par you lower over time.", links: [{ label: "andersonshooting.com", url: "https://www.andersonshooting.com" }] },
            { src: "Modern Samurai Project",            grade: "Red-dot specialist", body: "Scott Jedlinski on presenting a pistol with a dot: the gun comes out along the line between eye and target, so the dot is in the window when it arrives. Grounds the dot reading in Draw to the mark.", links: [{ label: "modernsamuraiproject.com", url: "https://www.modernsamuraiproject.com" }] }
          ]
        },
        {
          tier: "Coaching reference",
          items: [
            { src: "Dick Jones - Improving draw stroke", grade: "Instructor", body: "A Shooting Sports USA article on dry-fire draw practice: the shooting grip is set at first contact with the holstered gun so nothing needs adjusting later, the gun travels the same path every time, and the muzzle stays level instead of rising late. Hands to gun and the path reads in Draw to the mark come from it; the cue for a hand that lands low is this pack's own.", links: [{ label: "ssusa.org", url: "https://www.ssusa.org/articles/2021/4/21/improving-draw-stroke" }] },
            { src: "Chris Christian - Make your first shot count", grade: "Field editor", body: "A Shooting Sports USA article: the first shot from the holster is often the worst of a stage, the grip is taken while the gun is still holstered, and a draw should shoot as small a group as the same shot from the ready position. Small mark draw uses that comparison.", links: [{ label: "ssusa.org", url: "https://www.ssusa.org/content/make-your-first-shot-count" }] },
            { src: "Rob Epifania - understanding the fundamentals of transitions", grade: "Coach", body: "A Shooting Sports USA article that treats the draw as the first presentation of a stage and puts a draw to a hit at seven yards in about one second as a first goal for a new competitor. The starting pars here sit above that, for dry fire with room to tighten.", links: [{ label: "ssusa.org", url: "https://www.ssusa.org/content/understanding-the-fundamentals-of-transitions" }] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Vickers (1996) - visual control when aiming at a far target", grade: "Foundational paper", body: "The first description of the quiet eye: a longer, earlier final fixation on the target in skilled performers. Grounds the eyes-on-the-mark step in every drill.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/8934848/" }] },
            { src: "Wulf (2013) - attentional focus and motor learning", grade: "Review", body: "Fifteen years of studies showing that attending to the effect of a movement beats attending to the body. Grounds judging each rep by the sights.", links: [{ label: "doi.org", url: "https://doi.org/10.1080/1750984X.2012.723728" }] },
            { src: "Fitts (1954) - The information capacity of the human motor system", grade: "Foundational paper", body: "The aiming-time law: movement time grows with distance and shrinks with target width. Grounds matching the draw to the size and distance of the mark.", links: [{ label: "pubmed.ncbi.nlm.nih.gov", url: "https://pubmed.ncbi.nlm.nih.gov/13174710/" }] },
            { src: "Contextual interference - meta-analysis", grade: "Meta-analysis", body: "Random and varied practice improves retention and transfer versus blocked repetition; the effect is clearer in the lab than in complex applied tasks. Grounds Start positions.", links: [{ label: "frontiersin.org (2024)", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1377122/full" }] },
            { src: "Schmidt &amp; Lee - Motor Learning and Performance", grade: "Textbook", body: "The standard reference for the practice-schedule and feedback principles above. Book, no single link.", links: [] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; data-driven training template &middot; drop a new pack file in <code>src/packs/</code> to build a new program &middot; par times are starting values &middot; standalone HTML, works offline."
  }
});
