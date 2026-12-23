/* Stage math: a lesson. Is a shot worth its time on this stage?
 *
 * It answers in seconds: how long a make-up may take, against how long it
 * takes. Nobody has to know a hit factor to use it. It starts in situations
 * with a choice, and what the choice gave is shown once it is made. Then the
 * seconds for every level, a target that may be left, and the rules of thumb.
 * Where the seconds come from, the hit factor, is a section of its own after
 * the rules. No choice is called right or wrong. The writing rule for a lesson
 * is in CLAUDE.md, "Copy".
 *
 * The points are in calc-core.js, and what a level scores and how long a shot
 * takes it in level-core.js. Every number that can be computed from them is.
 * A stage of the reader's own, other scenarios and the charts are in calc.js.
 *
 * The pieces it shares with plan.js are in lesson.js.
 *
 * switcher.js owns the address (?calc=1) and the history entry; it calls
 * show() and leave(). The choices live in memory; nothing is stored.
 */
(function(){
  var T = window.TORRELD;
  var C = T.calcCore, V = T.levelCore, L_ = T.lesson;
  var n1 = L_.n1, table = L_.table, p = L_.p, h = L_.h, rule = L_.rule;

  var RULES_URL = "https://www.ipsc.org/";
  var MAX = 120;                  /* what the stage is worth: 24 rounds, the most common middle size */
  var WAIT = 1;                   /* seconds to stand and wait for the target in the last scene */
  var active = false;
  var lv = V.now;                 /* the level the numbers are for */
  var picked = {};

  var MAKEUPS = [["c", "C"], ["d", "D"], ["miss", "Miss"]];
  var PLACES = [["on", "Still there"], ["back", "Target left"], ["run", "Position left"]];

  function gain(id, pf){
    for(var i = 0; i < C.CHOICES.length; i++) if(C.CHOICES[i].id === id) return C.CHOICES[i].gain(pf);
    return 0;
  }
  function one(n){ return n.toFixed(1); }
  function sec(n){ return one(n) + "&nbsp;s"; }
  function usual(l){ return V.paces(l, MAX)[1]; }
  /* Seconds `points` are worth on a usual stage at level `l`, as printed. */
  function worth(points, l){ return n1(C.worthUnder(points, usual(l).hf)); }

  /* ----- The landing: the way in ----- */
  function heroHtml(){
    return '<div class="hero-find hero-calc" role="group" aria-labelledby="hero-calc-h">' +
      '<p class="hero-leak-h" id="hero-calc-h">At a match</p>' +
      '<p class="hero-test"><a class="calc-open" href="?calc=1" data-calc-open>Stage math</a>' +
        '<span class="hero-test-hint">When a make-up or a disappearing target pays.</span></p>' +
      (T.plan ? T.plan.linkHtml() : "") +
    '</div>';
  }

  /* ----- The scenes ----- */
  /* The hits on a target and their sum. `out` is a hit the third replaced. */
  function hits(list, sum){
    return '<p class="st-hits">' + list.map(function(x){
        var z = x.charAt(0), out = x.charAt(1) === "-", third = x.charAt(1) === "+";
        return '<span class="st-hit' + (out ? " out" : third ? " third" : "") + '"><b>' + z + '</b> ' + C.ZONES[lv.pf][z] +
          (out ? '<span class="sr-only"> replaced</span>' : "") + '</span>';
      }).join("") + '<span class="st-sum">' + L_.pts(sum) + '</span></p>';
  }

  function scene(o){
    o.yesLabel = o.yesLabel || "Fire";
    o.noLabel = "Go on";
    return L_.scene(picked, o);
  }

  /* What is left when a choice worth `w` seconds took `took`. */
  function left(what, w, took){
    var a = C.answer(w, took);
    return what + (a === "even" ? " comes out about even." : (a === "yes" ? " wins " : " loses ") + sec(Math.abs(w - took)) + ".");
  }

  function scenes(){
    var pf = lv.pf, c = gain("c", pf), d = gain("d", pf), m = gain("miss", pf);
    var ad = C.paper(["A", "D"], pf), ac = C.paper(["A", "C"], pf), aa = C.paper(["A", "A"], pf);
    return h("An A and a D") +
      scene({ id: "d",
        ask: p("You see your two hits on a target, an A and a D, and you are still on it. Fire a third?") + hits(["A", "D"], ad),
        yes: hits(["A", "D-", "A+"], aa) + p("The third is an A and replaces the D. The shot took " + sec(lv.on) + "."),
        no: p("You keep " + ad + "&nbsp;points and save " + sec(lv.on) + "."),
        then: p("An A in place of the D gives " + d + "&nbsp;points. On a usual stage a shooter at this level needs " + sec(worth(d, lv)) + " to score " + d + "&nbsp;points.") +
          p(left("A third shot in " + sec(lv.on), worth(d, lv), lv.on)) }) +

      h("An A and a C") +
      scene({ id: "c",
        ask: p("The next target. This time you see an A and a C. A third?") + hits(["A", "C"], ac),
        yes: hits(["A", "C-", "A+"], aa) + p("The target goes from " + ac + "&nbsp;points to " + aa + ". The shot took " + sec(lv.on) + "."),
        no: p("You keep " + ac + "&nbsp;points and save " + sec(lv.on) + "."),
        then: p("An A in place of the C gives " + L_.pts(c) + ", which is worth " + sec(worth(c, lv)) + ". " + left("The third shot", worth(c, lv), lv.on)) +
          p("That is with an A. A second C gives nothing.") }) +

      h("A miss, seen too late") +
      scene({ id: "miss", yesLabel: "Go back",
        ask: p("You have left the position when you understand that the last shot there was a miss. Going back for one shot takes " + sec(lv.run) + ". Do you go back?"),
        yes: p("You hit an A. The target goes from " + C.paper(["A", "M"], pf) + "&nbsp;points to " + aa + "."),
        no: p("You keep " + sec(lv.run) + " and take the penalty."),
        then: p("A miss costs " + C.MISS + " and leaves you without an A, so the shot gives " + m + "&nbsp;points. They are worth " + sec(worth(m, lv)) + ". " +
            left("Going back", worth(m, lv), lv.run)) +
          p("Before you left the position, the same shot would have taken " + sec(lv.on) + ".") });
  }

  /* ----- The seconds ----- */
  var SAY = { yes: "Make it up", even: "Even", no: "Go on" };
  function worthTable(){
    return table("A make-up may take, " + V.group(lv.group).name, ["Level", "C to A", "D to A", "Miss to A"],
      V.levels(lv.group).map(function(l){
        return [l.name].concat(MAKEUPS.map(function(m){ return sec(worth(gain(m[0], l.pf), l)); }));
      }));
  }
  function placeTable(){
    return table("What to do, " + lv.name, ["You see"].concat(PLACES.map(function(o){ return o[1] + ", " + sec(lv[o[0]]); })),
      MAKEUPS.map(function(m){
        return [m[1]].concat(PLACES.map(function(o){
          var a = C.answer(worth(gain(m[0], lv.pf), lv), lv[o[0]]);
          return '<span class="st-do ' + a + '">' + SAY[a] + '</span>';
        }));
      }), true);
  }
  function seconds(){
    return h("Count in seconds", "st-sec") +
      p("Every make-up has a time it may take. If it takes less, it pays. If it takes more, go on.") +
      worthTable() +
      p("What it takes depends on where you are: on the target, already swung to the next, or on your way from the position.") +
      placeTable() +
      p("Going on is also the answer for a hit you have not seen. You do not know what the shot would replace.");
  }

  /* ----- A target that may be left ----- */
  function leaveOne(){
    var bonus = gain("bonus", lv.pf), w = worth(bonus, lv), all = lv.pair + WAIT, ac = C.paper(["A", "C"], lv.pf);
    return h("A target you may leave", "st-bonus") +
      scene({ id: "bonus", yesLabel: "Shoot it",
        ask: p("A target swings out and disappears, and there is no penalty for leaving it. " +
          "You would have to stand and wait a second. With the wait and two shots it takes " + sec(all) + ". Do you shoot it?"),
        yes: p("Two A give " + bonus + "&nbsp;points."),
        no: p("You lose no points and keep " + sec(all) + "."),
        then: p("Two A are worth " + sec(w) + ". " + left("Shooting it", w, all)) +
          p("An A and a C are worth " + sec(worth(ac, lv)) + ".") }) +
      p("What if you activate it first and shoot another target while it swings? The wait is gone, and what is left is the swing over and two shots.") +
      table("Seconds for a disappearing target", ["Level", "Two A are worth", "Swing, two shots", "Left for waiting"],
        V.levels(lv.group).map(function(l){
          var x = worth(bonus, l);
          return [l.name, sec(x), sec(l.pair), sec(x - l.pair)];
        })) +
      p("How long the target takes is the same for everyone and can be counted in the walk-through.") +
      p("Activate the target before your last shot even if you leave it. Otherwise the penalties count.");
  }

  function short(){
    return h("The short version", "st-short") +
      '<ul class="st-rules">' +
        rule("Miss", "Make it up", "Before you leave the position. Going back pays for New, is close for Club, and costs more than it gives for Strong and Pro.", "yes") +
        rule("D", "Make it up", "If you are still on the target." + (lv.pf === "major" ? " It wins little in major. If you have swung to the next, go on." : " If you have swung to the next, going back pays only for New."), "yes") +
        rule("C", "Go on", lv.pf === "major" ? "An A gives back one point." : "The shot takes as long as it is worth, or longer.", "no") +
        rule("Disappears", "Shoot it", "If you can shoot another target while it moves. A second of standing still pays for New, is close for Club, and seldom pays for Strong and Pro.", "yes") +
      '</ul>';
  }

  /* ----- Where the seconds come from ----- */
  function why(){
    var st = V.paces(lv, MAX), u = st[1], d = gain("d", lv.pf);
    return h("Why the seconds differ", "st-why") +
      p("A shooter at this level takes " + u.points + " of " + MAX + "&nbsp;points in " + sec(u.time) + " on a usual stage. That is " + one(u.hf) +
        "&nbsp;points a second, the hit factor.") +
      p("The seconds above are the points divided by it. A D made up gives " + d + ": " + d + "&nbsp;/&nbsp;" + one(u.hf) + "&nbsp;=&nbsp;" + sec(worth(d, lv)) +
        ". A better shooter scores faster, so the same points are worth less time.") +
      p("The stage matters in the same way. Long runs lower the hit factor and give a make-up more time. Close targets and little running raise it.") +
      table("A make-up may take, " + lv.name, ["Stage", "Hit factor", "C", "D", "Miss"], st.map(function(x){
        return [x.name, one(x.hf)].concat(MAKEUPS.map(function(m){ return sec(C.worthUnder(gain(m[0], lv.pf), x.hf)); }));
      })) +
      p("About eight stages in ten lie between the slow and the fast one.") +
      p("Before the start nobody knows the hit factor, but it can be guessed. If the pre-match results are out, take the best in the division on the stage " +
        "and the share of the best you usually get. At 7.6 and 50% it is 3.8.") +
      p("Without them, look in old results for a stage like this one, or guess the points and the time in the walk-through and divide.");
  }

  function times(){
    var a = L_.link;
    return h("Where the times come from", "st-times") +
      table("Seconds at four levels", ["Level", "Still there", "Target left", "Position left", "Swing, two shots"],
        V.levels().map(function(l){ return [l.name, one(l.on), one(l.back), one(l.run), one(l.pair)]; })) +
      p("<b>The stages:</b> " + L_.MATCHES) +
      p(L_.STRENGTH) +
      p(L_.MAJOR) +
      p(L_.METHOD) +
      p("<b>Still there, and the swing with two shots:</b> " + a(L_.TABLE_URL, "a table by the instructor Greg Hamilton") +
        " from the 1990s. It times two shots in a row. A third shot has to be decided on, and may take longer.") +
      p("<b>Target left, position left:</b> our own estimates, put together from the same table and the time a turn takes in a short run. We found no one who has timed them.") +
      p("To measure a third shot on the range: fire two at a target, a third when you see the second hit, and read the last split.");
  }

  function body(){ return scenes() + seconds() + leaveOne() + short() + why(); }

  function render(){
    lv = V.now;
    document.getElementById("app").innerHTML = '<section class="assess calc st">' +
      '<h1 class="as-h" id="st-h">Stage math</h1>' +
      p("You see where your shots went. Shoot again, or go on?") +
      '<p class="st-skip"><a href="#st-short">Go to the short version</a></p>' +
      L_.levels() + '<div id="stBody">' + body() + '</div>' +
      h("Deep dive") +
      p("Set the stage, pick a scenario and see what it does to the hit factor.") +
      '<div class="as-acts"><a class="btn-go as-go" href="?numbers=1" data-numbers-open>Open the deep dive</a></div>' +
      times() +
      '<p class="as-note st-src">Not counted: a no-shoot beside the target. A hit on it costs 10. Points from the <a href="' + RULES_URL +
        '" target="_blank" rel="noopener noreferrer">IPSC Handgun Competition Rules</a>, January 2026 edition.</p>' +
    '</section>';
  }

  function onClick(e){
    if(!active || !e.target.closest) return;
    var b = e.target.closest("[data-st-pick], [data-level], [data-group]");
    if(!b) return;
    if(b.hasAttribute("data-st-pick")){ L_.pick(picked, b); return; }
    lv = L_.pickLevel(b);
    document.getElementById("stBody").innerHTML = body();
  }

  /* ----- For switcher.js ----- */
  function show(){
    if(T.timer && T.timer.leave) T.timer.leave();
    active = true;
    T.activeId = null;
    L_.chrome("Stage math");
    render();
  }
  function leave(){
    active = false;
    document.body.classList.remove("is-calc");
  }

  document.addEventListener("click", onClick);

  T.stage = {
    show: show, leave: leave, heroHtml: heroHtml,
    isActive: function(){ return active; }
  };
})();
