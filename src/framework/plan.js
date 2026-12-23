/* Plan a stage: a lesson, at ?plan=1. One small stage, five choices.
 *
 * The numbers follow the reader's level, picked at the top. One thing changes
 * from scene to scene: a target two positions can see, then
 * a position that can be left out, the reload, how the plan is remembered, and
 * a change just before the start. The rules of thumb come last. The numbers
 * are plan-core.js's; the shared pieces are lesson.js's.
 *
 * switcher.js owns the address and the history entry; it calls show() and
 * leave(). The choices live in memory; nothing is stored.
 */
(function(){
  var T = window.TORRELD;
  var P = T.planCore, L = T.lesson;
  var p = L.p, h = L.h;

  var active = false;
  var picked = {};
  var lv = P.level("club");       /* the level the numbers are for */

  function one(n){ return n.toFixed(1); }
  var WORDS = ["", "", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  function few(n){ n = Math.round(n); return WORDS[n] || n; }
  function pts(n){ return Math.round(n * 10) / 10 + "&nbsp;points"; }
  function sum(t4, t5){
    var a = P.plan(lv, t4, t5);
    return '<p class="st-hits"><span class="st-sum">' + a.points + '&nbsp;points in ' + one(a.time) + '&nbsp;s, hit factor ' + a.hf.toFixed(2) + '</span></p>';
  }

  /* ----- The sketch: the stage from above ----- */
  var POS = { P1: 50, P2: 170, P3: 290 }, PY = 196, WALL = 158;
  var TG = { T1: [22, 62], T2: [54, 56], T3: [86, 62], T4: [132, 30], T5: [208, 30], T6: [254, 62], T7: [286, 56], T8: [318, 62] };
  /* o.t4, o.t5: where they are shot from; missing, both ways in are dashed.
     o.wall: the screen that hides T5 from P3. */
  function sketch(label, o){
    var out = "", stops = { P1: true, P2: !(o.t4 === "P1" && o.t5 === "P3"), P3: true };
    function see(pos, t, cls){ return L.line(POS[pos], PY - 9, TG[t][0], TG[t][1] + 9, cls); }
    ["T1", "T2", "T3"].forEach(function(t){ out += see("P1", t, "sk-see"); });
    ["T6", "T7", "T8"].forEach(function(t){ out += see("P3", t, "sk-see"); });
    out += o.t4 ? see(o.t4, "T4", "sk-shoot") : see("P1", "T4", "sk-may") + see("P2", "T4", "sk-may");
    out += o.t5 ? see(o.t5, "T5", o.t4 ? "sk-shoot" : "sk-see") : see("P2", "T5", "sk-may") + see("P3", "T5", "sk-may");
    [[80, 143], [197, 263], [317, 338]].forEach(function(w){ out += L.line(w[0], WALL, w[1], WALL, "sk-wall"); });
    if(o.wall) out += L.line(214, 66, 238, 66, "sk-wall");
    out += L.line(POS.P1, PY, POS.P3, PY, "sk-run");
    for(var t in TG){
      out += '<rect class="sk-t" x="' + (TG[t][0] - 7) + '" y="' + (TG[t][1] - 8) + '" width="14" height="16" rx="2"/>' +
        L.text(TG[t][0], TG[t][1] - 13, t, "ch-label", "middle");
    }
    for(var k in POS){
      out += '<circle class="' + (stops[k] ? "sk-stop" : "sk-past") + '" cx="' + POS[k] + '" cy="' + PY + '" r="7"/>' +
        L.text(POS[k], PY + 24, k, "ch-label", "middle");
    }
    return '<figure class="st-fig">' + L.svg(label, 340, 226, out) + '</figure>';
  }
  var KEY = '<ul class="st-key"><li><span class="k-see"></span>Shot from here</li><li><span class="k-not"></span>Can be shot from here</li></ul>';

  /* ----- The landing: the way in, under Stage math's ----- */
  function linkHtml(){
    return '<p class="hero-test"><a class="calc-open" href="?plan=1" data-plan-open>Plan a stage</a>' +
      '<span class="hero-test-hint">Where to shoot from, where to reload, and how to remember it.</span></p>';
  }

  /* ----- The scenes ----- */
  function where(){
    return h("One target, two places") +
      L.scene(picked, { id: "t4", yesLabel: "From P1", noLabel: "From P2",
        ask: p("Eight targets, two shots at each. You start in P1 and finish in P3. T5 can only be shot from P2, so you stop there.") +
          p("T4 can be shot from two places. From P1 it is far away and partly covered. From P2 it is close and open. Where do you take it?") +
          sketch("The stage from above. T1 to T3 are shot from P1, T5 from P2 and T6 to T8 from P3. T4 can be shot from P1 or P2.", { t5: "P2", wall: true }) + KEY,
        yes: sum("P1", "P2") + p("You aim longer, " + one(lv.far) + "&nbsp;s more for the two shots, and get an A and a C."),
        no: sum("P2", "P2") + p("Two A at your normal speed. The points that are missing up to " + P.ROUNDS * 5 + " went on the other targets."),
        then: p(lv.points + "&nbsp;points in " + one(lv.time) + "&nbsp;s is " + one(P.rate(lv)) + "&nbsp;points a second, the <a href=\"?calc=1\" data-calc-open>hit factor</a>. " +
            one(lv.far) + "&nbsp;s is worth " + pts(lv.far * P.rate(lv)) + " here and the C loses " + P.FAR + ". From P1, T4 costs " + pts(P.farCost(lv)) + " more.") +
          p("Nothing is won back for them. You stop in P2 for T5 either way.") });
  }
  function past(){
    function row(name, t4, t5){
      var a = P.plan(lv, t4, t5);
      return [name, a.points, one(a.time) + "&nbsp;s", a.hf.toFixed(2)];
    }
    return h("The same stage, one screen less") +
      L.scene(picked, { id: "p2", yesLabel: "Stop in P2", noLabel: "Run past",
        ask: p("The screen beside T5 is gone, and T5 is as easy from P3 as from P2. Do you stop in P2?") +
          sketch("The same stage without the screen beside T5. T4 can be shot from P1 or P2, and T5 from P2 or P3.", {}) + KEY,
        yes: sum("P2", "P2") + sketch("You stop in P2 and shoot T4 and T5 from there.", { t4: "P2", t5: "P2" }),
        no: sum("P1", "P3") + sketch("You run past P2. T4 is shot from P1 and T5 from P3.", { t4: "P1", t5: "P3" }),
        then: p("To slow down, stand still and get going again takes about " + one(lv.stop) + "&nbsp;s. That is " + pts(P.stopCost(lv)) +
            " on this stage. T4 from P1 costs " + pts(P.farCost(lv)) + ", as before.") +
          L.table("Three plans for one stage", ["Plan", "Points", "Time", "Hit factor"],
            [row("Stop in P2", "P2", "P2"), row("Stop, T4 from P1", "P1", "P2"), row("Run past P2", "P1", "P3")]) +
          p(P.gain(lv) > 0
            ? "How sure are you of T4 from P1? A miss there instead of the C costs " + P.MISS + "&nbsp;points more. One miss in " + few(P.missIn(lv)) +
              " takes all of the " + pts(P.gain(lv)) + " you won."
            : "Running past loses " + pts(-P.gain(lv)) + ", and that is with both hits. A miss from P1 instead of the C costs " + P.MISS + "&nbsp;points more.") +
          L.table("The same choice at four levels, in points", ["Level", "The stop costs", "T4 from P1 costs", "Running past gives"],
            P.LEVELS.map(function(l){ return [l.name, one(P.stopCost(l)), one(P.farCost(l)), one(P.gain(l))]; })) +
          p("The C costs " + P.FAR + "&nbsp;points for everyone. A second costs more the more points you make in it.") }) +
      p("In the walk-through, ask of each target: where can I see it from? When every target in a position has another answer, the position can be left out.");
  }
  function reload(){
    return h("One round to spare") +
      L.scene(picked, { id: "reload", yesLabel: "Reload", noLabel: "Don't reload",
        ask: p("Say you run past P2. The plan is " + P.ROUNDS + "&nbsp;shots and your gun holds " + (P.ROUNDS + 1) + ". Do you reload on the run to P3?"),
        yes: p("It costs about " + one(lv.moving) + "&nbsp;s on the way, and you start in P3 with a full magazine."),
        no: p("You save " + one(lv.moving) + "&nbsp;s and have one extra shot for the whole stage."),
        then: p(one(lv.moving) + "&nbsp;s is " + pts(lv.moving * P.rate(lv)) + ". Should you need two extra shots, the gun runs empty in P3. " +
            "A reload standing still takes about " + one(lv.standing) + "&nbsp;s, " + pts(lv.standing * P.rate(lv)) + ".") +
          p("The two cost the same if the gun runs empty on about one stage in " + few(P.dryIn(lv)) + ". How often do you fire two extra shots on " + P.TARGETS + "&nbsp;targets?") }) +
      p("If the gun holds 15 you have to reload somewhere. On the run your feet are busy and your hands are free. Keep your finger outside the trigger guard.");
  }
  function remember(){
    var row = ["T1", "T2", "T3", "T4", "Reload", "T5", "T6", "T7", "T8"];
    return h("One minute left") +
      L.scene(picked, { id: "parts", yesLabel: "Target by target", noLabel: "Place by place",
        ask: p("The plan is made: T4 from P1, reload on the run, T5 from P3. You have a minute before your turn. How do you go through it?"),
        yes: '<ol class="pl-row">' + row.map(function(x){ return '<li>' + x + '</li>'; }).join("") + '</ol>' +
          p("Nine things in a row."),
        no: L.table("Three parts", ["Part", "You see", "You do"],
            [["P1", "Wall on your right", "Four, from the left"], ["The run", "The magazine", "Reload"], ["P3", "The opening", "Four, from the left"]], true) +
          p("Three parts, and each starts with something you can see."),
        then: p("Say T2 needs an extra shot, and you lose your place. In the row, what comes next hangs on what came before, and you have to look for it.") +
          p("In P1 there are four targets from the left, and you go on to the right. When you reach the opening, P3 starts, whatever happened in P1.") });
  }
  function change(){
    return h("Something new, just before your turn") +
      L.scene(picked, { id: "change", yesLabel: "Keep the plan", noLabel: "Stop in P2",
        ask: p("The shooter before you misses T4 from P1. You look again. The sun has moved, and you would miss it every other time. Do you change the plan?"),
        yes: sketch("The plan as it was. T4 is shot from P1, and you run past P2.", { t4: "P1", t5: "P3" }) +
          p("A miss every other time costs " + pts(P.MISS / 2) + " on average."),
        no: sketch("The new plan. You stop in P2 for T4 only. T5 is still shot from P3.", { t4: "P2", t5: "P3" }) +
          p("The stop costs " + pts(P.stopCost(lv)) + " and gives back the " + pts(P.farCost(lv)) + " T4 cost from P1."),
        then: p((P.gain(lv) > 0 ? "Running past P2 was worth " + pts(P.gain(lv)) : "Running past P2 already lost " + pts(-P.gain(lv))) + ". The misses take " + pts(P.MISS / 2) + ".") +
          p("What does the change do to the plan you just learned? P1 ends one target earlier. P2 is a new part: the opening, T4. The reload and P3 are as they were.") +
          p("You have gone through the old plan many times and the new one not once. Spend the time that is left on P1 and P2.") });
  }
  function short(){
    return h("The short version", "st-short") +
      '<ul class="st-rules">' +
        L.rule("Two places", "Take the easy one", "If you have to stop there anyway.", "yes") +
        L.rule("A stop", "Leave it out", "If you see every target there from somewhere else and are sure of the hits. Below hit factor 3 it gives next to nothing.", "yes") +
        L.rule("Reload", "On the run", "Also when the rounds only just last.", "yes") +
        L.rule("Memory", "Place by place", "Start each part with something you see there.", "yes") +
        L.rule("A change", "Change one part", "Go through the new part. Leave the others alone.", "yes") +
      '</ul>';
  }

  function levels(){
    return '<div class="as-opt"><span class="as-opt-l" id="pl-lv">Your level</span>' +
      '<div class="st-places" role="group" aria-labelledby="pl-lv">' + P.LEVELS.map(function(l){
        return '<button type="button" data-pl-level="' + l.id + '" aria-pressed="' + (l === lv) + '">' + l.name + '</button>';
      }).join("") + '</div>' +
      '<p class="as-note" id="plShare" aria-live="polite">' + share() + '</p></div>';
  }
  function share(){ return lv.share + " of the best hit factor in your division, as a mean over a match."; }

  function times(){
    function a(url, t){ return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + t + '</a>'; }
    return h("Where the times come from", "pl-times") +
      L.table("Seconds at four levels", ["Level", "A stop", "T4 from P1", "Reload, running", "Reload, standing"],
        P.LEVELS.map(function(l){ return [l.name, one(l.stop), "+" + one(l.far), "+" + one(l.moving), one(l.standing)]; })) +
      p("<b>Points and time for the stage:</b> 107 Production Optics shooters in two Swedish level III matches in 2026. Only six of them were over 80%.") +
      p("<b>Reload, standing:</b> " + a("https://blog.joehuffman.org/2009/08/27/by-the-numbers-the-draw-splits-and-reloads/", "a table by the instructor Greg Hamilton") +
        " from the 1990s, less the change of target you would have made anyway.") +
      p("<b>A stop:</b> one second of running and the time to get the gun up, from the same table. " +
        "College-aged men and women lost 0.7&nbsp;s " + a("https://doi.org/10.3390/sports7020045", "when they had to turn in a short run") + ". We found no one who has timed a stop on a stage.") +
      p("<b>T4 from P1 and the reload on the run:</b> our own estimates.") +
      p("To measure your stop, run from one mark to another past a third, first straight through and then with a stop at it.");
  }

  function body(){ return where() + past() + reload() + remember() + change() + short(); }

  function render(){
    document.getElementById("app").innerHTML = '<section class="assess calc st">' +
      '<h1 class="as-h" id="pl-h">Plan a stage</h1>' +
      p("You have seen the stage once. Where do you shoot what, and will you remember it at the beep?") +
      '<p class="st-skip"><a href="#st-short">Go to the short version</a></p>' +
      levels() + '<div id="plBody">' + body() + '</div>' +
      h("Your own stage") +
      p("Take a stage from your last match and draw it. Was there a stop you could have left out?") +
      p("The drills in Stage planning train the rest: splitting the plan, going through it in your head and changing it late.") +
      '<div class="as-acts"><a class="btn-go as-go" href="?pack=stage-planning" data-pack="stage-planning">Open Stage planning</a></div>' +
      times() +
      '<p class="as-note st-src">Points are minor, from the IPSC Handgun Competition Rules, January 2026 edition.</p>' +
    '</section>';
  }

  function onClick(e){
    if(!active || !e.target.closest) return;
    var b = e.target.closest("[data-st-pick]");
    if(b){ L.pick(picked, b); return; }
    b = e.target.closest("[data-pl-level]");
    if(!b) return;
    lv = P.level(b.getAttribute("data-pl-level"));
    Array.prototype.forEach.call(b.parentNode.querySelectorAll("button"), function(x){
      x.setAttribute("aria-pressed", x === b ? "true" : "false");
    });
    document.getElementById("plShare").textContent = share();
    document.getElementById("plBody").innerHTML = body();
  }

  /* ----- For switcher.js ----- */
  function show(){
    if(T.timer && T.timer.leave) T.timer.leave();
    active = true;
    T.activeId = null;
    L.chrome("Plan a stage");
    render();
  }
  function leave(){
    active = false;
    document.body.classList.remove("is-calc");
  }

  document.addEventListener("click", onClick);

  T.plan = {
    show: show, leave: leave, linkHtml: linkHtml,
    isActive: function(){ return active; }
  };
})();
