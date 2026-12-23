/* What the lessons share (stage.js, plan.js): a page of prose with choices,
 * tables, inline SVG and rules of thumb. The writing rule for a lesson is in
 * CLAUDE.md, "Copy". Exposed as TORRELD.lesson; it draws nothing by itself.
 */
(function(){
  var T = window.TORRELD;
  var V = T.levelCore;

  function chrome(title){
    document.body.classList.add("is-landing", "is-calc");
    document.title = title + " - TORRELD";
    document.getElementById("brand").innerHTML =
      '<a class="brand-home" href="./" aria-label="TORRELD, all programs">' +
        '<span class="brand-chevron" aria-hidden="true">&#8249;</span>' +
        '<span class="brand-word"><b>TORR</b>ELD</span></a>';
    document.getElementById("topnav").innerHTML = "";
    document.getElementById("hero").innerHTML = "";
  }
  function pts(n){ n = Math.round(n * 10) / 10; return n + (n === 1 ? "&nbsp;point" : "&nbsp;points"); }
  function p(t){ return '<p class="calc-p">' + t + '</p>'; }
  function h(t, id){ return '<h2 class="as-h"' + (id ? ' id="' + id + '"' : "") + '>' + t + '</h2>'; }
  function rule(what, act, when, cls){
    return '<li class="st-rule ' + cls + '"><span class="st-rule-w">' + what + '</span>' +
      '<span class="st-rule-a">' + act + '</span><span class="st-rule-d">' + when + '</span></li>';
  }
  /* `words`: the cells are text, not numbers. */
  function table(caption, heads, rows, words){
    return '<table class="st-table' + (words ? " words" : "") + '"><caption>' + caption + '</caption><thead><tr>' +
      heads.map(function(x){ return '<th scope="col">' + x + '</th>'; }).join("") + '</tr></thead><tbody>' +
      rows.map(function(r){
        return '<tr><th scope="row">' + r[0] + '</th>' + r.slice(1).map(function(c){ return '<td>' + c + '</td>'; }).join("") + '</tr>';
      }).join("") + '</tbody></table>';
  }

  /* ----- SVG ----- */
  function n1(n){ return Math.round(n * 10) / 10; }
  function line(x1, y1, x2, y2, cls){
    return '<line class="' + cls + '" x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '"/>';
  }
  function text(x, y, t, cls, anchor){
    return '<text class="' + cls + '" x="' + n1(x) + '" y="' + n1(y) + '" text-anchor="' + (anchor || "start") + '">' + t + '</text>';
  }
  function svg(label, w, ht, inner){
    return '<svg class="chart" viewBox="0 0 ' + w + ' ' + ht + '" role="img" aria-label="' + label + '">' + inner + '</svg>';
  }

  /* A choice, and what it gave. The answer stays hidden until a button is
     pressed: `yes` and `no` are what that choice did, `then` is for both.
     `picked` holds the choices made on this page, by scene id. */
  function scene(picked, o){
    var was = picked[o.id];
    function b(v, label){
      return '<button type="button" data-st-pick="' + o.id + ':' + v + '" aria-pressed="' + (was === v) + '">' + label + '</button>';
    }
    return '<div class="st-scene">' + o.ask +
      '<div class="st-pick" role="group" aria-label="Your choice">' + b("yes", o.yesLabel) + b("no", o.noLabel) + '</div>' +
      '<div aria-live="polite"><div class="st-answer" data-st-answer="' + o.id + '"' + (was ? "" : " hidden") + '>' +
        '<div data-st-if="yes"' + (was === "yes" ? "" : " hidden") + '>' + o.yes + '</div>' +
        '<div data-st-if="no"' + (was === "no" ? "" : " hidden") + '>' + o.no + '</div>' +
        o.then + '</div></div></div>';
  }
  /* A choice made: show what it gave, in place. The page does not move. */
  function pick(picked, b){
    var v = b.getAttribute("data-st-pick").split(":");
    picked[v[0]] = v[1];
    var box = document.querySelector('[data-st-answer="' + v[0] + '"]');
    Array.prototype.forEach.call(box.querySelectorAll("[data-st-if]"), function(el){
      el.hidden = el.getAttribute("data-st-if") !== v[1];
    });
    box.hidden = false;
    Array.prototype.forEach.call(b.parentNode.querySelectorAll("button"), function(x){
      x.setAttribute("aria-pressed", x === b ? "true" : "false");
    });
  }

  /* ----- The group and the level the numbers are for, shared by the lessons ----- */
  function share(){
    var l = V.now;
    return l.share + " of the best hit factor in your division, as a mean over a big match." +
      (l.few ? " We found too few shooters at this level in " + V.group(l.group).name + ", so we worked these numbers out from the level beside it." : "");
  }
  function levels(){
    return '<div class="as-opts"><div class="as-opt"><span class="as-opt-l" id="lvGroup">You shoot</span>' +
      '<div class="st-places" role="group" aria-labelledby="lvGroup">' + V.GROUPS.map(function(g){
        return '<button type="button" data-group="' + g.id + '" aria-pressed="' + (g.id === V.now.group) + '">' + g.name + '</button>';
      }).join("") + '</div></div>' +
      '<div class="as-opt"><span class="as-opt-l" id="lvName">Your level</span>' +
      '<div class="st-places" role="group" aria-labelledby="lvName">' + V.levels(V.now.group).map(function(l){
        return '<button type="button" data-level="' + l.id + '" aria-pressed="' + (l === V.now) + '">' + l.name + '</button>';
      }).join("") + '</div>' +
      '<p class="as-note" id="lvShare" aria-live="polite">' + share() + '</p></div></div>';
  }
  /* A level or a group picked. The lesson then draws its own numbers again. */
  function pickLevel(b){
    V.now = V.level(b.getAttribute("data-level") || V.now.id, b.getAttribute("data-group") || V.now.group);
    Array.prototype.forEach.call(b.parentNode.querySelectorAll("button"), function(x){
      x.setAttribute("aria-pressed", x === b ? "true" : "false");
    });
    document.getElementById("lvShare").textContent = share();
    return V.now;
  }
  function link(url, t){ return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + t + '</a>'; }
  var TABLE_URL = "https://blog.joehuffman.org/2009/08/27/by-the-numbers-the-draw-splits-and-reloads/";
  var MATCHES = "402 shooters in Production, Production Optics and Optics, 125 in Open major and 59 in Standard major, at eight level III matches in Sweden, Norway and Denmark in 2025 and 2026.";
  var MAJOR = "Major is set against minor on the same stage, between shooters at the same level. Open took 2 to 8% less time, Standard 6 to 7% more. The seconds in the table are the same for all three, because we found no one who has timed them by division.";
  var STRENGTH = "The best at one match can be 30% behind the best at another. Shooters who were at both tell us how much, and we count everyone against the strongest match.";

  var METHOD = "23 shooters in minor were over 75%, 16 in Open major and none in Standard major. How it was counted, with the figures and the scripts, is " + link("https://github.com/mandakan/torreld/tree/main/docs/levels", "in the source code") + ".";

  T.lesson = { METHOD: METHOD, levels: levels, pickLevel: pickLevel, link: link, TABLE_URL: TABLE_URL, MATCHES: MATCHES, STRENGTH: STRENGTH, MAJOR: MAJOR, pts: pts, chrome: chrome, p: p, h: h, rule: rule, table: table, n1: n1, line: line, text: text, svg: svg, scene: scene, pick: pick };
})();
