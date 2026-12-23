/* Start and stop - leg training with no gun, a companion to movement.
 * Pack contract: see start-here.js. Content is author-trusted and rendered
 * via innerHTML; never feed runtime user input into it.
 *
 * Doses (reps, rests, sessions a week) are TORRELD's own cautious starting
 * values. No cited study tested this week.
 *
 * Par times of Go and stop and Out and back: speed and braking measured over
 * 5 m (doi 10.5114/jhk/189659) carried over to 3 m, slower for amateurs, plus
 * about 0.6 s to react and to stand still. Go and stop comes to 2.1 s for the
 * athletes, 2.4 to 2.7 s for amateurs, and up to 3.2 s at half speed.
 */
registerPack({
  id: "start-and-stop",
  name: "Start and stop",
  documentTitle: "TORRELD - Start and stop: leg training with no gun",
  kind: "supplement",
  order: 60,
  noGun: true,
  matchOnly: true,
  trains: "Train your legs for quicker first steps and a stop that holds.",
  symptom: "You are slow off the spot and need extra steps to stop.",
  share: {
    title: "Start and stop",
    tagline: "Leg training with no gun to hand",
    description: "Two short sessions a week for quicker first steps and a stop that holds.",
  },
  data: {
    brand: { pre: "TORR", post: "ELD" },
    hero: {
      eyebrow: "Conditioning supplement &middot; companion to Movement",
      title: ["Go.", "Stand still."],
      lede: "The next position is four steps away. You run, arrive too fast, and take two small steps more before you can aim. These sessions train your legs to <strong>start quickly and stop in one place</strong>, with no gun.",
      readout: { num: "2", label: "sessions &middot; a week" }
    },
    diagnosis: {
      lane: "SCOPE",
      title: "What the legs do in a short move",
      intro: "Over a few steps you never reach full speed. The time goes to the first steps and to the stop, and the shot has to wait for the stop.",
      chain: [
        { root: true, tag: "Base", title: "Strength in one leg", body: "Every start and every stop is taken on one leg at a time. A leg that gives way needs another step." },
        {              tag: "Next", title: "Stopping",           body: "Braking hits the legs harder than starting does. Train it at half speed first, then faster." },
        {              tag: "Then", title: "Starting",           body: "The first two or three steps push you away from the spot. In a short move they are most of the run." }
      ],
      notes: {
        can:  { title: "&#10003; What leg training gives", body: "Quicker first steps, quicker turns, and a stop that takes fewer steps." },
        cant: { title: "&#10007; What it doesn't",         body: "Sights on the target as you arrive. If you stop well and then start to aim, run <a href=\"?pack=movement\">Movement</a> first." }
      }
    },
    program: {
      lane: "2 SESSIONS",
      title: "The week",
      sessions: [
        { n: "Session 01", primary: true, focus: "Stop + jump",  items: ["Go and stop", "Side jumps", "Split squat"] },
        { n: "Session 02", primary: true, focus: "Stop + turn",  items: ["Go and stop", "Out and back", "Start against a pull"] }
      ],
      note: "15-20 min/session with the warm-up. Leave at least two days between them, and skip the days before a match. <b>Run the first two weeks at half speed</b>. Start against a pull is optional: it takes a partner."
    },
    drills: {
      lane: "ARM",
      title: "The drills",
      intro: "<strong>No gun, in hand or holster.</strong> Flat, dry ground, shoes that grip, and nothing to hit within three metres past your stop. Warm up for five minutes: walk, jog, then a few easy starts. Stop at sharp pain. With an injury or a heart condition, ask a doctor or physiotherapist first.",
      items: [
        {
          primary: true, span: true,
          chips: [{ cls: "prim", label: "Primary" }, { cls: "cyc", label: "Circuit" }, { cls: "", label: "Start &middot; stop" }],
          title: "Go and stop",
          why: "A move on a stage ends standing still. Here every run does too, so the stop gets as much practice as the start.",
          steps: [
            "Put down two markers about three metres apart. Stand at one, feet as you would stand to shoot.",
            "<em>Look at a spot on the wall or a tree</em> beyond the other marker, at eye height, and keep your eyes there.",
            "On the beep, go: two to four quick steps. Start to slow down before the marker, not at it.",
            "Stop beside the marker with bent knees and stand still until the second beep.",
            "Both feet still before the second beep: the rep counts. An extra step, or a sway that moves a foot: it doesn't. Walk back in the rest."
          ],
          read: {
            gate: {
              sign: "You stop in a new place every time, or take an extra step on most reps.",
              cause: "You arrive faster than your legs can brake.",
              fix: "Run at half speed until six reps in a row end with still feet. If half speed is still too fast, do <strong>Split squat</strong> for two weeks first.",
              regressTo: "Split squat"
            },
            biases: [
              {
                sign: "You run past the marker and stop beyond it.",
                cause: "The braking starts at the marker, so the stop comes after it.",
                fix: "Put a third marker one step before the stop and slow down from there. The last step should end beside the marker, five times running."
              }
            ]
          },
          timer: { mode: "circuit", par: "3.5", dmin: "1.5", dmax: "3.5", reps: "6", rest: "20", floor: "2.2" },
          label: "Go and stop"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Turn" }],
          title: "Out and back",
          why: "Some stages send you back the way you came. You brake, turn and start again, all on the same leg.",
          steps: [
            "Use the same two markers, three metres apart. Stand at one.",
            "<em>Look at the far marker</em> before the beep.",
            "On the beep, run to it and put one foot down beside it. As the foot lands, eyes to the marker you came from.",
            "Push off that foot, run back, stop and stand still. Turn on the other foot next rep.",
            "One foot down at the turn, both feet still before the second beep: the rep counts. Extra steps at either end: it doesn't."
          ],
          read: {
            gate: {
              sign: "The turn takes one step on some reps and three on others.",
              cause: "You reach the marker too fast to stop on one foot.",
              fix: "Go back to <strong>Go and stop</strong> until six reps in a row end with still feet, then turn at half speed.",
              regressTo: "Go and stop"
            },
            biases: [
              {
                sign: "The turn is clean on one foot and takes extra steps on the other.",
                cause: "One leg brakes better than the other.",
                fix: "Slow both sides down to the speed the weaker leg manages, until three turns on each foot are clean."
              }
            ]
          },
          timer: { mode: "circuit", par: "5.5", dmin: "1.5", dmax: "3.5", reps: "6", rest: "25", floor: "3.6" },
          label: "Out and back"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Push &middot; landing" }],
          title: "Side jumps",
          why: "You push off sideways and land on one leg, as when you step out past a wall. Holding the landing trains the stop.",
          steps: [
            "Stand on your left leg, knee a little bent. Mark a landing spot a short step to the right.",
            "<em>Look at a spot straight ahead</em> at eye height and keep your eyes there.",
            "On the beep, jump sideways and land on your right leg, softly, with the knee pointing the same way as the toes.",
            "Stay on that leg until the second beep. Jump back on the next rep.",
            "The foot stayed where it landed: the rep counts. It hopped, or the other foot came down: it doesn't. Ten clean: jump a little further next time."
          ],
          read: {
            gate: {
              sign: "Most landings end with a hop or the other foot down.",
              cause: "The jump is longer than the leg can stop.",
              fix: "Halve the distance. If ten short jumps in a row still won't hold, build the leg with <strong>Split squat</strong> first.",
              regressTo: "Split squat"
            },
            biases: []
          },
          timer: { mode: "circuit", par: "2.5", dmin: "1.5", dmax: "3.5", reps: "10", rest: "4", floor: "2.5" },
          label: "Side jumps"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Strength" }],
          title: "Split squat",
          why: "One leg does nearly all the work, as in a start or a stop. The other foot rests behind you. No weights to begin with.",
          steps: [
            "Stand a long step in front of a steady chair or bench that can't slide. Put the top of one foot on it, behind you. Hold on to something if you sway.",
            "<em>Look straight ahead.</em> On the beep, lower yourself slowly until the front thigh is close to level, or as far as is comfortable.",
            "Push up through the whole front foot. Continue at a steady pace until the second beep, about eight times.",
            "Change legs in the rest: two sets on each leg.",
            "The front heel stayed down and you could have done two more: the set counts. If not, go less deep next set."
          ],
          read: {
            gate: {
              sign: "Every repetition looks different: a new depth, a wobble, the front heel lifting.",
              cause: "The movement is new, or too deep for now.",
              fix: "Keep both feet on the floor, one in front of the other, and halve the depth. Use the chair again when eight in a row look the same."
            },
            biases: [
              {
                sign: "Eight repetitions feel easy and you could have done many more.",
                cause: "Your own weight is no longer enough to make the leg stronger.",
                fix: "Hold something heavy in each hand, such as a full water bottle or a bag. Add weight again when you could do more than two extra."
              }
            ]
          },
          timer: { mode: "circuit", par: "30", dmin: "2", dmax: "4", reps: "4", rest: "60", floor: "30" },
          label: "Split squat"
        },
        {
          chips: [{ cls: "cyc", label: "Circuit" }, { cls: "", label: "Optional &middot; partner" }],
          title: "Start against a pull",
          why: "With someone holding you back, every step has to push harder. It adds a little to ordinary starts, so skip it if you train alone.",
          steps: [
            "Put a wide belt or a folded towel around your hips with a rope through it. Your partner stands behind you and holds both ends.",
            "<em>Look at a spot</em> five metres ahead, at eye height.",
            "On the beep, drive forward for five steps. Your partner walks after you and holds back just enough to slow you down.",
            "Slow down together. The partner never lets go or jerks while you push.",
            "You leaned into the first step and every step pushed you forward: the rep counts. You stood still or slipped: it doesn't, and the pull was too hard."
          ],
          timer: { mode: "circuit", par: "4.0", dmin: "1.5", dmax: "3.5", reps: "4", rest: "45", floor: "4.0" },
          label: "Start against a pull"
        }
      ]
    },
    evidence: {
      lane: "WHY IT WORKS",
      title: "The science, mapped to the drills",
      intro: "The studies are on players in other sports, many of them teenagers. They measured sprints, turns and jumps. We found none that measured a stage time.",
      items: [
        { map: "Go and stop &middot; Out and back", h: "Stopping can be trained", body: "In two small studies, young handball and tennis players did braking drills for six to eight weeks. Their turns improved more than the others'." },
        { map: "Half speed first",                  h: "Braking is the hard part", body: "A review puts the peak forces of hard braking at up to 2.7 times those of the first steps of a sprint." },
        { map: "Side jumps",                        h: "Jump training makes short sprints faster", body: "Reviews of adult women athletes and of teenage team players both found medium gains over about ten metres, and faster turns." },
        { map: "Split squat",                       h: "One leg or two works", body: "A review found both make athletes faster, with neither ahead. One leg is chosen here because it needs no barbell." },
        { map: "Start against a pull",              h: "A small extra", body: "Across 66 studies, pulling a load gave a small gain in acceleration, only a little more than ordinary sprints. So it is optional." }
      ],
      caveat: "<b>Honest limit.</b> We found no study that links leg training to practical shooting scores. Coaches recommend it from experience. Par times, reps, rests and sessions a week are our own estimates."
    },
    references: {
      lane: "SOURCES",
      title: "Research",
      tiers: [
        {
          tier: "Coaching reference",
          items: [
            { src: "Corey Howard - strength for competitive shooters", grade: "Strength coach, USPSA shooter", body: "Argues for leg and trunk strength, footwork and intervals beside dry fire, and for slowing down with short steps before a position. He says himself that he is biased. Experience, not a study.", links: [{ label: "ssusa.org (2025)", url: "https://www.ssusa.org/content/why-is-strength-and-fitness-necessary-for-competitive-shooters/" }] },
            { src: "Damien Orsinger - conditioning for action shooting", grade: "Trainer", body: "Eight exercises for action shooters, side lunges and banded side steps among them, most done while aiming a training gun. This pack keeps the gun out of it.", links: [{ label: "ssusa.org (2023)", url: "https://www.ssusa.org/content/precision-conditioning-for-improved-agility-in-action-shooting" }] }
          ]
        },
        {
          tier: "Science (peer-reviewed)",
          items: [
            { src: "Horizontal deceleration - review",              grade: "Review",        body: "What braking asks of the legs: high forces early in each step, up to 2.7 times those of the first steps of a sprint. Legs that can't take them brake worse and risk injury.", links: [{ label: "doi.org (2022)", url: "https://doi.org/10.1007/s40279-022-01693-0" }] },
            { src: "Five metres, then stop",                       grade: "Test study",    body: "18 male college athletes sprinted five metres and stopped. They reached 5.3&nbsp;m/s and stopped in three metres and one second. Two par times here start from that, with slower legs.", links: [{ label: "doi.org (2025)", url: "https://doi.org/10.5114/jhk/189659" }] },
            { src: "Braking drills in youth handball",             grade: "Controlled trial", body: "39 boys, eight weeks. Those who added braking drills to handball training improved more in turning speed, jumping and repeated sprints.", links: [{ label: "doi.org (2024)", url: "https://doi.org/10.1080/02640414.2024.2356440" }] },
            { src: "Braking drills in youth tennis",               grade: "Small trial",   body: "23 players aged about 13, six weeks. Braking drills in place of some tennis training gave larger gains in sprint and turning speed.", links: [{ label: "doi.org (2026)", url: "https://doi.org/10.5114/biolsport.2026.159558" }] },
            { src: "Jump training in adult women athletes",         grade: "Meta-analysis", body: "Medium gains in sprints over 10, 20 and 30&nbsp;m and a large gain in turning speed.", links: [{ label: "doi.org (2025)", url: "https://doi.org/10.3389/fphys.2025.1633089" }] },
            { src: "Jump training in teenage team players",         grade: "Meta-analysis", body: "31 studies, 1,033 athletes. Faster over 10&nbsp;m or less, and in changes of direction.", links: [{ label: "doi.org (2026)", url: "https://doi.org/10.3389/fphys.2026.1760239" }] },
            { src: "One-leg and two-leg strength training",         grade: "Meta-analysis", body: "Both improved sprinting and similar movement. One-leg training was no better than two-leg.", links: [{ label: "doi.org (2021)", url: "https://doi.org/10.1007/s40279-020-01367-9" }] },
            { src: "Sprinting against resistance",                  grade: "Meta-analysis", body: "66 studies, 1,945 participants. A small gain in acceleration, slightly more than from sprints without a load, and uncertain for new groups.", links: [{ label: "doi.org (2026)", url: "https://doi.org/10.1111/sms.70375" }] }
          ]
        }
      ]
    },
    footer: "TORRELD &middot; par times are starting values &middot; works offline."
  }
});
