/* Renderer - builds the page from a PROGRAM data object.
 *
 * Author-trusted content rendered via innerHTML so copy can contain <em>,
 * - etc. NEVER pass untrusted/user-supplied strings to render().
 */
(function(){
  var T = window.TORRELD;

  function head(lane, title){
    return '<div class="section-head"><span class="lane">' + lane + '</span><h2>' + title + '</h2></div>';
  }

  /* In-page anchor ids. Drill cards get "drill-<slug(label)>", references
     entries "ref-<slug(src)>", so read blocks can link to both with plain
     anchors (regressTo jumps, per-read source pointers). One slug function
     for both sides so the ids always agree. */
  function slug(s){
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function renderTopbar(P){
    /* Inside a pack the brandmark returns to the landing picker. It is a real
       control (anchor + back-chevron + aria-label), not a bare clickable logo -
       switcher.js intercepts the click. The chevron marks it as tappable so it
       does not lean on the weak logo-as-home convention alone. */
    document.getElementById("brand").innerHTML =
      '<a class="brand-home" href="' + (T.share.served ? "/" : "./") + '" aria-label="TORRELD, all programs">' +
        '<span class="brand-chevron" aria-hidden="true">&#8249;</span>' +
        '<span class="brand-word"><b>' + P.brand.pre + '</b>' + P.brand.post + '</span>' +
      '</a>';

    var navHTML = NAV.map(function(n){
      return '<a href="#' + n.id + '">' + n.label + '</a>';
    }).join("");
    document.getElementById("topnav").setAttribute("aria-label", "Section");
    document.getElementById("topnav").innerHTML = navHTML;
  }

  /* Section tabs. The framework owns them (a pack's own `nav` is ignored) so
     every pack reads the same way on a phone: the plan and the drills first,
     the reasoning and the sources after. */
  var NAV = [
    { id: "program",    label: "Plan" },
    { id: "drills",     label: "Drills" },
    { id: "diagnosis",  label: "Why" },
    { id: "references", label: "Sources" }
  ];
  /* Which tab a section belongs to (evidence sits under Why). */
  var TAB_OF = { program: "program", drills: "drills", diagnosis: "diagnosis",
                 evidence: "diagnosis", references: "references" };
  var navObserver = null;
  function watchSections(){
    if(navObserver){ navObserver.disconnect(); navObserver = null; }
    if(!("IntersectionObserver" in window)) return;
    var links = document.querySelectorAll("#topnav a");
    function mark(tab){
      Array.prototype.forEach.call(links, function(a){
        if(a.getAttribute("href") === "#" + tab) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }
    navObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting) mark(TAB_OF[e.target.id]);
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(TAB_OF).forEach(function(id){
      var el = document.getElementById(id);
      if(el) navObserver.observe(el);
    });
  }

  /* The dry-fire safety routine. Framework copy, the same in every pack that
     uses a gun, so it is never one pack author's job to remember it. */
  function renderSafety(){
    return '<div class="safety" role="group" aria-labelledby="safety-h">' +
      '<h3 id="safety-h">Before every session</h3>' +
      '<ol>' +
        '<li>Unload the gun. Look into the chamber and feel it with a finger.</li>' +
        '<li>Take all live ammunition out of the room. Use empty magazines or dummy rounds.</li>' +
        '<li>Pick one direction that would stop a bullet. Aim nowhere else.</li>' +
        '<li>When you stop, say "session over" and put the gun away before you touch live ammunition.</li>' +
      '</ol></div>';
  }

  function nameOf(id){
    var p = T.packs.find(function(x){ return x.id === id; });
    return p ? p.name : "";
  }

  function renderHero(P){
    document.getElementById("hero").innerHTML =
      '<div class="wrap"><p class="eyebrow">' + P.hero.eyebrow + '</p>' +
      '<h1>' + P.hero.title[0] + '<br><span class="dim">' + P.hero.title[1] + '</span></h1>' +
      '<p class="lede">' + P.hero.lede + '</p>' +
      '<div class="hero-readout"><span class="num">' + P.hero.readout.num +
      '</span><span class="lab">' + P.hero.readout.label + '</span></div>' +
      '<div class="hero-share">' + T.share.button(T.activeId, nameOf(T.activeId)) + '</div></div>';
  }

  function renderDiagnosis(d){
    var chain = "";
    d.chain.forEach(function(node, i){
      chain += '<div class="node' + (node.root ? " root" : "") + '">' +
        '<div class="tag">' + node.tag + '</div>' +
        '<h3>' + node.title + '</h3>' +
        '<p>' + node.body + '</p></div>';
      if(i < d.chain.length - 1) chain += '<div class="arrow">&rarr;</div>';
    });
    return '<section id="diagnosis">' + head(d.lane, d.title) +
      '<p class="intro">' + d.intro + '</p>' +
      '<div class="chain">' + chain + '</div>' +
      '<div class="note">' +
        '<div class="can"><h4 class="can">' + d.notes.can.title + '</h4><p>' + d.notes.can.body + '</p></div>' +
        '<div class="cant"><h4 class="cant">' + d.notes.cant.title + '</h4><p>' + d.notes.cant.body + '</p></div>' +
      '</div></section>';
  }

  /* Session items name drills by title. Where a title matches a drill card
     the item links to it and the session can be run: Run queues the
     session's drills on the timer (see runSession). An item with one drill
     for each sight, { dot, irons }, gives the session two Run buttons. */
  var SIGHTS = [["dot", "Dot"], ["irons", "Irons"]];
  function forSight(it, sight){ return typeof it === "string" ? it : it[sight || "dot"]; }
  function renderProgram(pr, dr){
    var labelOf = {};
    dr.items.forEach(function(c){ labelOf[c.title] = c.label; });
    var days = pr.sessions.map(function(s, i){
      var runnable = 0;
      function item(it, lead){
        if(!labelOf[it]) return '<li>' + lead + it + '</li>';
        runnable++;
        return '<li><a href="#drill-' + slug(labelOf[it]) + '">' + lead + it + '</a></li>';
      }
      var split = false;
      var items = s.items.map(function(it){
        if(typeof it === "string") return item(it, "");
        split = true;
        return SIGHTS.map(function(x){ return item(it[x[0]], x[1] + ": "); }).join("");
      }).join("");
      function button(x){
        return '<button type="button" class="day-run" data-session="' + i + '"' + (x ? ' data-sight="' + x[0] + '"' : "") +
          ' aria-label="Run' + (x ? ", " + x[1].toLowerCase() + ", " : " ") + s.n + ': ' + s.focus + '">Run' + (x ? ", " + x[1].toLowerCase() : "") + '</button>';
      }
      var run = !runnable ? "" : split ? '<div class="day-runs">' + SIGHTS.map(button).join("") + '</div>' : button();
      return '<div class="day' + (s.primary ? " primary" : "") + '" data-session="' + i + '">' +
        '<div class="n">' + s.n + '<span class="day-state"></span></div>' +
        '<div class="focus">' + s.focus + '</div>' +
        '<ul>' + items + '</ul>' + run + '</div>';
    }).join("");
    return '<section id="program">' + head(pr.lane, pr.title) +
      '<div class="week">' + days + '</div>' +
      '<p class="weekprog" id="weekProg"></p>' +
      '<p class="weeknote">' + pr.note + '</p></section>';
  }

  /* Optional per-drill corrective block: a collapsed <details> the shooter
     opens between sessions when a result keeps coming out wrong. Structure is
     gate-then-biases - read repeatability first (scatter -> regress), then the
     directional reads that only mean something once the base repeats. Author-
     trusted HTML, same as the rest of the pack copy. */
  function readRow(r, isGate){
    /* regressTo (gate only) renders as a real jump to the target card; the
       fix prose still names the drill so the row reads standalone. ref points
       at the References entry that grounds the row - the external URL lives
       there, never inline in the card. */
    var tail = "";
    if(isGate && r.regressTo){
      tail += '<a class="read-jump" href="#drill-' + slug(r.regressTo) + '">' +
        'Go to ' + r.regressTo + ' &rarr;</a>';
    }
    if(r.ref){
      tail += '<a class="read-src" href="#ref-' + slug(r.ref) + '">Source: ' + r.ref + '</a>';
    }
    return '<div class="read-row' + (isGate ? " gate" : "") + '">' +
      '<div class="sign">' + r.sign + '</div>' +
      '<div class="cause">' + r.cause + '</div>' +
      '<div class="fix">' + r.fix + '</div>' + tail + '</div>';
  }
  function renderRead(read){
    if(!read) return "";
    var rows = "";
    if(read.gate) rows += readRow(read.gate, true);
    (read.biases || []).forEach(function(b){ rows += readRow(b, false); });
    if(!rows) return "";
    return '<details class="read"><summary>Reading the result</summary>' +
      '<div class="read-body">' + rows + '</div></details>';
  }

  function renderDrills(dr, noGun){
    var cards = dr.items.map(function(c){
      var chips = c.chips.map(function(ch){
        return '<span class="chip' + (ch.cls ? " " + ch.cls : "") + '">' + ch.label + '</span>';
      }).join("");
      var steps = c.steps.map(function(s){ return '<li>' + s + '</li>'; }).join("");
      var t = c.timer;
      var spec = '<span><b>Timer</b> <span class="v">' +
        (t.mode === "circuit" ? "Circuit" : "Par") +
        '</span></span><span><b>Par</b> <span class="v">' + t.par + ' s</span>' +
        '<span class="now" data-label="' + c.label + '" data-default="' + t.par + '" hidden></span></span>';
      if(t.mode === "circuit"){
        spec += '<span><b>Rest</b> <span class="v">' + t.rest + ' s</span></span>' +
                '<span><b>Reps</b> <span class="v">' + t.reps + '</span></span>';
      }
      var btn = '<button type="button"' +
        ' data-mode="' + t.mode + '"' +
        ' data-par="' + t.par + '"' +
        ' data-dmin="' + t.dmin + '"' +
        ' data-dmax="' + t.dmax + '"' +
        ' data-reps="' + t.reps + '"' +
        ' data-rest="' + t.rest + '"' +
        ' data-floor="' + (t.floor != null ? t.floor : "") + '"' +
        ' data-label="' + c.label + '"' +
        ' aria-label="Arm timer: ' + c.label + '">Arm timer</button>';
      return '<div class="card' + (c.primary ? " primary" : "") + (c.span ? " span" : "") +
        '" id="drill-' + slug(c.label) + '">' +
        '<div class="card-top">' + chips + '</div>' +
        '<h3>' + c.title + '</h3>' +
        '<p class="why">' + c.why + '</p>' +
        '<details class="read how"><summary>How to run it</summary>' +
          '<div class="read-body"><ol>' + steps + '</ol></div></details>' +
        renderRead(c.read) +
        '<div class="spec">' + spec + '</div>' +
        '<div class="card-acts"><div class="arm">' + btn + '</div>' +
          T.share.button(T.activeId + "/" + slug(c.label), c.title) + '</div></div>';
    }).join("");
    return '<section id="drills">' + head(dr.lane, dr.title) +
      '<p class="intro">' + dr.intro + '</p>' +
      (noGun ? "" : renderSafety()) +
      '<div class="drills">' + cards + '</div></section>';
  }

  function renderEvidence(ev){
    var items = ev.items.map(function(e){
      return '<div class="eitem">' +
        '<div class="map">' + e.map + '</div>' +
        '<h3>' + e.h + '</h3>' +
        '<p>' + e.body + '</p></div>';
    }).join("");
    return '<section id="evidence">' + head(ev.lane, ev.title) +
      '<p class="intro">' + ev.intro + '</p>' +
      '<div class="evidence-grid">' + items + '</div>' +
      '<div class="caveat">' + ev.caveat + '</div></section>';
  }

  function renderReferences(rf, footer){
    var tiers = rf.tiers.map(function(tr){
      var items = tr.items.map(function(r){
        var links = r.links.map(function(l){
          return '<a href="' + l.url + '" target="_blank" rel="noopener noreferrer">' + l.label + '</a>';
        }).join("");
        return '<div class="ref" id="ref-' + slug(r.src) + '">' +
          '<div class="rhead"><span class="src">' + r.src + '</span><span class="grade">' + r.grade + '</span></div>' +
          '<p>' + r.body + '</p>' + links + '</div>';
      }).join("");
      return '<div class="tier"><div class="tierhead">' + tr.tier + '</div><div class="refs">' + items + '</div></div>';
    }).join("");
    return '<section id="references">' + head(rf.lane, rf.title) +
      tiers + '<p class="footer">' + footer + '</p></section>';
  }

  /* Arm the timer from a drill card's button. The armed card is marked and
     its steps open, and the page moves so the card starts under the top
     bar: the drill the timer is set up for is there to read, with Start in
     the bar below it. */
  function armCard(b){
    var card = b.closest(".card");
    Array.prototype.forEach.call(document.querySelectorAll(".card"), function(c){
      c.classList.remove("armed");
    });
    if(card){
      card.classList.add("armed");
      var how = card.querySelector("details.how");
      if(how) how.open = true;
    }
    var d = b.dataset;
    T.timer.arm({
      mode: d.mode,
      par: d.par,
      dmin: d.dmin,
      dmax: d.dmax,
      reps: d.reps,
      rest: d.rest,
      floor: d.floor,
      label: d.label
    });
    return card;
  }
  /* Bring the armed card to the top of the page's window. The scroll is the
     page's own (smooth, or at once with reduced motion). `focus` moves the
     focus to the card's title, for when the control that armed it is gone
     from view (Run on a session card, Next drill in the sheet). */
  function showCard(card, focus){
    if(!card) return;
    if(focus){
      var h = card.querySelector("h3");
      if(h){
        h.setAttribute("tabindex", "-1");
        try { h.focus({ preventScroll: true }); } catch(e){ h.focus(); }
      }
    }
    scrollWhenSettled(card, "start");
  }
  /* A sheet that is closing steps back in history, and that step can cut a
     scroll short: start the scroll once it has landed. */
  function scrollWhenSettled(el, block){
    function go(){
      /* A frame later: the card's steps have just opened, and the page has
         to take that in before it is told where to go. */
      requestAnimationFrame(function(){
        if(el.scrollIntoView && document.contains(el)) el.scrollIntoView({ block: block });
      });
    }
    if(T.timer.afterSheet) T.timer.afterSheet(go); else go();
  }
  function armButton(label){
    var found = null;
    Array.prototype.forEach.call(document.querySelectorAll(".arm button"), function(b){
      if(!found && b.dataset.label === label) found = b;
    });
    return found;
  }

  /* ----- Running a session -----
     Run on a session card queues that session's drills. The timer shows
     which drill of how many, and its Next button arms the following one.
     Arming any card by hand ends the session. */
  var session = null;   /* { index, name, labels, at } */
  function paintSession(){
    Array.prototype.forEach.call(document.querySelectorAll(".day"), function(d){
      var on = !!session && d.getAttribute("data-session") === String(session.index);
      d.classList.toggle("running", on);
    });
    if(!session){ T.timer.setSession(null); return; }
    var last = session.at === session.labels.length - 1;
    T.timer.setSession({
      text: session.name + " &middot; drill " + (session.at + 1) + " of " + session.labels.length,
      short: (session.at + 1) + "/" + session.labels.length,
      next: last ? "End session" : "Next drill",
      onNext: function(){
        if(last){ finishSession(); return; }
        session.at++;
        armSessionDrill();
      }
    });
  }
  function armSessionDrill(){
    var b = armButton(session.labels[session.at]);
    if(!b){ endSession(); return; }
    showCard(armCard(b), true);
    paintSession();
  }
  function endSession(){
    session = null;
    paintSession();
  }
  /* The last drill's End session button: the session counts as run. Arming
     a card by hand or leaving the pack ends a session without counting it. */
  function finishSession(){
    var s = session;
    endSession();
    if(!s || !T.log || !T.activeId) return;
    T.log.record(T.activeId, s.index);
    paintProgress(s.name + " done. ");
    var el = document.getElementById("weekProg");
    if(!el) return;
    if(T.timer.sessionEnded) T.timer.sessionEnded(el.textContent);
    /* The result is under the plan, far from the last drill: bring it into
       view with the sessions above it, and put the focus on it. */
    scrollWhenSettled(el, "center");
    el.setAttribute("tabindex", "-1");
    try { el.focus({ preventScroll: true }); } catch(e){ el.focus(); }
  }

  /* ----- Progress -----
     Which sessions of this pack have been run, and where that leaves the
     week. Marks are text as well as colour. `lead` is spoken first when a
     session has just ended; the timer's live region speaks the line. */
  function fundamentalAfter(pack){
    if(packKind(pack) !== "fundamental") return null;
    var list = T.packs.filter(function(p){ return packKind(p) === "fundamental"; }).sort(byOrder);
    var i = list.indexOf(pack);
    return (i >= 0 && i < list.length - 1) ? list[i + 1] : null;
  }
  /* "This week: 2 of 3 sessions", then the streak once there is one. Past
     the target the count stands alone: "This week: 4 sessions". */
  function weekText(now){
    var c = T.log.weekCount(now), t = T.log.weekTarget, st = T.log.streak(now);
    return "This week: <b>" + (c < t ? c + " of " + t : c) + "</b> session" + (c === 1 && c >= t ? "" : "s") +
      (st ? " &middot; <b>" + st + "</b> week" + (st === 1 ? "" : "s") + " in a row" : "");
  }
  function paintProgress(lead){
    var el = document.getElementById("weekProg");
    if(!el || !T.log) return;
    var pack = T.packs.find(function(p){ return p.id === T.activeId; });
    if(!pack) return;
    var seen = T.log.sessionsDone(pack.id);
    var n = 0, total = 0;
    Array.prototype.forEach.call(document.querySelectorAll(".day"), function(d){
      total++;
      var on = !!seen[d.getAttribute("data-session")];
      if(on) n++;
      d.classList.toggle("done", on);
      var st = d.querySelector(".day-state");
      if(st) st.textContent = on ? " \u00B7 done" : "";
    });
    if(!n){ el.textContent = ""; el.hidden = true; return; }
    var now = Date.now();
    var html = (lead || "") + n + " of " + total + " sessions done. " + weekText(now) + ".";
    var next = (n === total) ? fundamentalAfter(pack) : null;
    if(next) html += ' Next: <a href="?pack=' + next.id + '">' + next.name + '</a>.';
    el.innerHTML = html;
    el.hidden = false;
  }

  function runSession(index, pr, dr, sight){
    var labelOf = {};
    dr.items.forEach(function(c){ labelOf[c.title] = c.label; });
    var s = pr.sessions[index];
    var labels = s.items.map(function(it){ return labelOf[forSight(it, sight)]; })
                        .filter(function(l){ return !!l; });
    if(!labels.length) return;
    session = { index: index, name: s.n, labels: labels, at: 0 };
    armSessionDrill();
  }

  function wireDrills(P){
    Array.prototype.forEach.call(
      document.querySelectorAll(".arm button"),
      function(b){
        b.addEventListener("click", function(){
          if(session) endSession();
          showCard(armCard(b), false);
        });
      }
    );
    Array.prototype.forEach.call(
      document.querySelectorAll(".day-run"),
      function(b){
        b.addEventListener("click", function(){
          runSession(parseInt(b.getAttribute("data-session"), 10), P.program, P.drills, b.getAttribute("data-sight"));
        });
      }
    );
  }

  /* Printing shows the whole program: open every collapsed block first. */
  window.addEventListener("beforeprint", function(){
    Array.prototype.forEach.call(document.querySelectorAll("details"), function(d){ d.open = true; });
  });

  function nowKey(packId, label){ return packId + "::" + label; }
  function r2(x){ return Math.round(x * 100) / 100; }

  function paintNow(span, packId){
    var label = span.getAttribute("data-label");
    var def = parseFloat(span.getAttribute("data-default"));
    var cur = (T.progress) ? T.progress.getPar(nowKey(packId, label), def) : def;
    if(r2(cur) !== r2(def)){
      span.textContent = "now " + cur.toFixed(2) + "s";
      span.hidden = false;
    } else {
      span.textContent = "";
      span.hidden = true;
    }
  }
  function refreshAllCardNow(){
    var pid = T.activeId;
    Array.prototype.forEach.call(
      document.querySelectorAll(".now"),
      function(s){ paintNow(s, pid); }
    );
  }
  function updateCardNow(label, cur, def){
    var span = document.querySelector('.now[data-label="' + label + '"]');
    if(!span) return;
    if(r2(cur) !== r2(def)){
      span.textContent = "now " + parseFloat(cur).toFixed(2) + "s";
      span.hidden = false;
    } else {
      span.textContent = "";
      span.hidden = true;
    }
  }

  /* ----- The top level: Train, Programs, Match -----
     Three views with no pack active, one tab each (TABS). On a phone the tabs
     are a bar at the bottom (#tabs); on a wide screen they sit in the top bar
     (#topnav). switcher.js owns the addresses (?tab=) and the history.

     Train answers "what do I do now": the next session of the program under
     way, or Start here on a first visit, then the last test or guess, the
     safety steps, and Sync and Install. Programs lists every program by the
     line that says when to run it. Match holds what is read at a match and
     the programs that train for one. Content is author-trusted, as in render(). */
  var TABS = [
    { id: "train",    label: "Train",    title: "TORRELD - dry-fire training",
      icon: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>' },
    { id: "programs", label: "Programs", title: "Programs - TORRELD",
      icon: '<path d="M5 6h14M5 12h14M5 18h14"/>' },
    { id: "match",    label: "Match",    title: "At a match - TORRELD",
      icon: '<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>' }
  ];
  var KIND_GROUPS = [
    { kind: "fundamental", head: "Fundamentals",   hint: "the base skills - start here" },
    { kind: "protocol",    head: "Fault programs", hint: "built around one diagnosed fault" },
    { kind: "overlay",     head: "Overlays",       hint: "short blocks that ride on your base program" },
    { kind: "supplement",  head: "Supplements",    hint: "no gun needed - runs alongside a program" }
  ];
  /* What Match lists beside the lessons: a drill and two programs, by id. */
  var MATCH_DRILL = { pack: "stage-planning", title: "The minute before" };
  var MATCH_PACKS = ["stage-planning", "non-standard-starts"];

  /* Within a group: by the pack's optional `order` (lower first), then by
     registration order. Array.prototype.sort is stable. */
  function byOrder(a, b){
    return (a.order != null ? a.order : 50) - (b.order != null ? b.order : 50);
  }

  function packKind(p){
    var known = KIND_GROUPS.some(function(g){ return g.kind === p.kind; });
    return known ? p.kind : "protocol";
  }
  function packOf(id){ return T.packs.find(function(p){ return p.id === id; }); }
  function sessionsOf(p){ return (p && p.data && p.data.program && p.data.program.sessions) || []; }

  /* How far into a pack the shooter is: "", "2 of 5" or "Done". */
  function packState(p){
    if(!T.log) return "";
    var total = sessionsOf(p).length;
    var n = Math.min(Object.keys(T.log.sessionsDone(p.id)).length, total);
    return !n || !total ? "" : n === total ? "Done" : n + " of " + total;
  }
  /* A program as a row: its name, what it trains, the fault it is for, and how
     far the shooter is. The fault is labelled: alone under the name it reads
     as what the program leads to. The whole row is <a href="?pack=id">, so it works
     without JS and opens in a new tab; switcher.js takes the click. */
  function packRow(p){
    var st = packState(p);
    return '<a class="pcard" href="?pack=' + p.id + '" data-pack="' + p.id + '">' +
      '<span class="pcard-name">' + p.name + '</span>' +
      (p.trains ? '<span class="pcard-line">' + p.trains + '</span>' : "") +
      (p.symptom ? '<span class="pcard-if"><b>Run this if:</b> ' + p.symptom + '</span>' : "") +
      (st ? '<span class="pcard-prog">' + st + '<span class="sr-only"> sessions</span></span>'
          : '<span class="pcard-arrow" aria-hidden="true">&rsaquo;</span>') +
    '</a>';
  }
  function linkRow(attr, href, name, line){
    return '<a class="pcard" href="' + href + '" ' + attr + '>' +
      '<span class="pcard-name">' + name + '</span><span class="pcard-line">' + line + '</span>' +
      '<span class="pcard-arrow" aria-hidden="true">&rsaquo;</span></a>';
  }
  function group(head, hint, rows){
    return !rows ? "" : '<div class="pgroup"><h2 class="pgroup-head">' + head +
      (hint ? '<span class="pgroup-hint">' + hint + '</span>' : "") + '</h2>' +
      '<div class="pcards">' + rows + '</div></div>';
  }

  /* ----- Train ----- */
  /* The session to run next: in the program run last, its first session not
     yet run; when that program is done, the first session of the fundamental
     after it. Null when nothing has been run or nothing follows. */
  function nextUp(){
    var last = T.log && T.log.last ? T.log.last() : null;
    var pack = last && packOf(last.pack);
    if(!pack) return null;
    var seen = T.log.sessionsDone(pack.id), list = sessionsOf(pack), i;
    for(i = 0; i < list.length; i++) if(!seen[i]) return { pack: pack, index: i, lead: "Continue" };
    var next = fundamentalAfter(pack);
    if(!next || !sessionsOf(next).length) return null;
    seen = T.log.sessionsDone(next.id); list = sessionsOf(next);
    for(i = 0; i < list.length; i++) if(!seen[i]) return { pack: next, index: i, lead: "Next" };
    return null;
  }
  /* A session can be run from here when its drills are on the timer; one with
     a drill for each sight gets a button for each, as on its own card. */
  function runButtons(pack, index){
    var s = sessionsOf(pack)[index], known = {}, runnable = false, split = false;
    pack.data.drills.items.forEach(function(c){ known[c.title] = true; });
    s.items.forEach(function(it){
      if(typeof it !== "string") split = true;
      if(known[forSight(it, "dot")]) runnable = true;
    });
    var at = ' data-run-pack="' + pack.id + '" data-run-session="' + index + '"';
    if(!runnable) return '<a class="btn-go top-go" href="?pack=' + pack.id + '" data-pack="' + pack.id + '">Open</a>';
    if(!split) return '<button type="button" class="btn-go top-go"' + at + '>Run session ' + (index + 1) + '</button>';
    return '<div class="top-runs">' + SIGHTS.map(function(x){
      return '<button type="button" class="btn-go top-go"' + at + ' data-sight="' + x[0] + '">Run, ' + x[1].toLowerCase() + '</button>';
    }).join("") + '</div>';
  }
  function nextCard(up){
    var list = sessionsOf(up.pack), seen = T.log.sessionsDone(up.pack.id);
    var marks = list.map(function(x, i){
      return '<i class="' + (seen[i] ? "done" : i === up.index ? "next" : "") + '"></i>';
    }).join("");
    return '<div class="top-card" role="group" aria-labelledby="top-next-h">' +
      '<p class="top-eye">' + up.lead + ' &middot; ' + up.pack.name + '</p>' +
      '<h2 class="top-t" id="top-next-h">Session ' + (up.index + 1) + ' of ' + list.length + '</h2>' +
      '<p class="top-s">' + list[up.index].focus + '</p>' +
      '<div class="top-marks" aria-hidden="true">' + marks + '</div>' +
      runButtons(up.pack, up.index) + '</div>';
  }
  function startCard(){
    var p = packOf("start-here");
    if(!p) return "";
    return '<div class="top-card" role="group" aria-labelledby="top-next-h">' +
      '<p class="top-eye">New to dry fire</p>' +
      '<h2 class="top-t" id="top-next-h">' + p.name + '</h2>' +
      '<p class="top-s">' + ((p.share && p.share.description) || "") + '</p>' +
      '<a class="btn-go top-go" href="?pack=' + p.id + '" data-pack="' + p.id + '">Open</a></div>';
  }
  function trainHtml(){
    var ran = !!(T.log && T.log.total());
    var up = ran ? nextUp() : null;
    var find = T.assess ? T.assess.heroHtml() : "";
    var known = find.indexOf('class="hero-leak"') > -1;      /* a test or a guess has named a program */
    var first = up ? nextCard(up)
      : ran ? '<p class="top-pick"><a class="btn-go top-go" href="?tab=programs" data-tab="programs">Pick a program</a></p>'
      : known ? "" : startCard();
    /* The list is also a tab; this is the way to it where the eye already is. */
    var all = ran && !up ? "" : '<p class="top-all"><a href="?tab=programs" data-tab="programs">All programs' +
      '<span aria-hidden="true"> &rsaquo;</span></a></p>';
    return { hero: ran ? '<h1 class="sr-only">Train</h1><p class="hero-week">' + weekText(Date.now()) + '</p>'
                       : '<h1>Dry fire, with a shot timer</h1>',
      app: '<section class="landing">' + first + all + find + renderSafety() +
        '<div class="hero-device">' + (T.sync ? T.sync.buttonHtml() : "") +
          (T.pwa ? T.pwa.slotHtml() : "") + '</div></section>' };
  }

  /* ----- Programs ----- */
  function programsHtml(){
    var groups = KIND_GROUPS.map(function(g){
      var packs = T.packs.filter(function(p){ return packKind(p) === g.kind; }).sort(byOrder);
      return group(g.head, g.hint, packs.map(packRow).join(""));
    }).join("");
    return { hero: '<h1>Programs</h1>', app: '<section class="landing">' + groups + '</section>' };
  }

  /* ----- Match ----- */
  function matchHtml(){
    var read = (T.plan ? linkRow("data-plan-open", "?plan=1", "Plan a stage", "Where to shoot from, where to reload, how to remember it.") : "") +
      (T.stage ? linkRow("data-calc-open", "?calc=1", "Stage math", "Make up a shot, or go on? Counted in seconds.") : "") +
      (T.calc ? linkRow("data-numbers-open", "?numbers=1", "Deep dive", "A stage of your own, and what a choice does to the hit factor.") : "");
    var p = packOf(MATCH_DRILL.pack), card = p && p.data.drills.items.filter(function(c){ return c.title === MATCH_DRILL.title; })[0];
    var before = !card ? "" : linkRow('data-pack="' + p.id + '" data-at="drill-' + slug(card.label) + '"',
      "?pack=" + p.id + "#drill-" + slug(card.label), card.title, "Four things to do while you wait to start. A drill.");
    var train = MATCH_PACKS.map(packOf).filter(function(x){ return !!x; }).map(packRow).join("");
    return { hero: '<h1>At a match</h1>', app: '<section class="landing">' +
      group("In the walk-through", "", read) + group("Before the beep", "", before) + group("Train for it", "", train) + '</section>' };
  }

  function tabLinks(withIcons){
    return TABS.map(function(t){
      return '<a href="' + (t.id === "train" ? (T.share.served ? "/" : "./") : "?tab=" + t.id) + '" data-tab="' + t.id + '"' +
        (t.id === T.tab ? ' aria-current="page"' : "") + '>' +
        (withIcons ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + t.icon + '</svg>' : "") +
        '<span>' + t.label + '</span></a>';
    }).join("");
  }

  function renderLanding(tab){
    var t = TABS.filter(function(x){ return x.id === (tab || T.tab); })[0] || TABS[0];
    T.activeId = null;
    T.tab = t.id;
    document.body.classList.add("is-landing");
    document.body.classList.remove("is-test");
    document.title = t.title;

    document.getElementById("brand").innerHTML = "<b>TORR</b>ELD";
    /* Tabs already there are marked, not redrawn, so a tab pressed keeps
       the focus. A program puts its sections in the top bar instead. */
    var top = document.getElementById("topnav"), bar = document.getElementById("tabs");
    top.setAttribute("aria-label", "Main");
    if(!top.querySelector("[data-tab]")) top.innerHTML = tabLinks(false);
    if(!bar.firstChild) bar.innerHTML = tabLinks(true);
    Array.prototype.forEach.call(document.querySelectorAll("#topnav a, #tabs a"), function(a){
      if(a.getAttribute("data-tab") === t.id) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    var view = t.id === "programs" ? programsHtml() : t.id === "match" ? matchHtml() : trainHtml();
    document.getElementById("hero").innerHTML = '<div class="wrap top-hero">' + view.hero + '</div>';
    document.getElementById("app").innerHTML = view.app;
    if(navObserver){ navObserver.disconnect(); navObserver = null; }
    session = null;
  }

  /* Run on Train: open the program and press that session's own Run button,
     so the session starts the way it does from its card. */
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("[data-run-pack]");
    if(!b || !T.openPack) return;
    var sight = b.getAttribute("data-sight");
    T.openPack(b.getAttribute("data-run-pack"));
    var run = document.querySelector('.day-run[data-session="' + b.getAttribute("data-run-session") + '"]' +
      (sight ? '[data-sight="' + sight + '"]' : ""));
    if(run) run.click();
  });

  function render(packId){
    var pack = T.packs.find(function(p){ return p.id === packId; });
    if(!pack) return;
    T.activeId = packId;
    document.body.classList.remove("is-landing");

    var P = pack.data;

    if(pack.documentTitle) document.title = pack.documentTitle;
    else document.title = (pack.name || "TORRELD") + " - TORRELD";

    renderTopbar(P);
    renderHero(P);

    var app = document.getElementById("app");
    /* Train first, read second: the plan and the drills lead, the case for
       them follows. */
    app.innerHTML =
      renderProgram(P.program, P.drills) +
      renderDrills(P.drills, !!pack.noGun) +
      renderDiagnosis(P.diagnosis) +
      renderEvidence(P.evidence) +
      renderReferences(P.references, P.footer);

    session = null;
    if(T.timer.setSession) T.timer.setSession(null);
    wireDrills(P);
    watchSections();
    refreshAllCardNow();
    paintProgress();
  }

  T.render = render;
  T.renderLanding = renderLanding;
  T.tab = "train";
  T.safetyHtml = renderSafety;
  T.updateCardNow = updateCardNow;
  T.refreshAllCardNow = refreshAllCardNow;
})();
