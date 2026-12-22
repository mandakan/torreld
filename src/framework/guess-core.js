/* The guess: questions in place of the test, and what the answers say.
 *
 * Pure, no DOM, no storage. Exposed as TORRELD.guessCore. Design:
 * docs/superpowers/specs/2026-12-22-guess-design.md.
 *
 * The statements are the programs' own "Run this if" lines (a pack's
 * `symptom`), so a pack says once what it is for. The shooter says how often
 * each one happens. The answer is up to three programs, most likely first.
 * Nothing is measured: the page calls it a guess, and a test result goes
 * before it.
 *
 * An answered set is one entry, and only the latest is kept:
 *   { at, v:1, fresh, matches, answers:{ <pack id>: 1|2 } }
 * `fresh` is new to dry fire, `matches` is shoots matches, and an answer is
 * 1 for sometimes and 2 for often. Rarely is not stored.
 */
(function(){
  var T = window.TORRELD;

  var START_PACK = "start-here";   /* first for a shooter new to dry fire */
  var TOP = 3;
  var KIND_RANK = { fundamental: 0, protocol: 1, overlay: 2, supplement: 3 };

  function kindRank(p){ return KIND_RANK[p.kind] != null ? KIND_RANK[p.kind] : KIND_RANK.protocol; }
  function has(packs, id){
    return (packs || []).some(function(p){ return p.id === id; });
  }

  /* The statements to show, the more basic skill first: [{ pack, says }].
     A pack marked `matchOnly` is asked about only when the shooter shoots
     matches. The starter pack is not a statement: `fresh` stands for it. */
  function statements(packs, matches){
    return (packs || []).map(function(p, i){ return { p: p, i: i }; })
      .filter(function(x){
        var p = x.p;
        return !!p.symptom && p.id !== START_PACK && (matches || !p.matchOnly);
      })
      .sort(function(a, b){
        return kindRank(a.p) - kindRank(b.p) ||
          (a.p.order != null ? a.p.order : 50) - (b.p.order != null ? b.p.order : 50) ||
          a.i - b.i;
      })
      .map(function(x){ return { pack: x.p.id, says: x.p.symptom }; });
  }

  /* Up to three programs, most likely first: [{ pack, n, says, start }].
     Often goes before sometimes; a tie goes to the more basic skill. New to
     dry fire puts the starter pack first. */
  function ranked(packs, entry){
    if(!entry) return [];
    var answers = entry.answers || {};
    var marked = statements(packs, !!entry.matches).map(function(s, i){
      return { pack: s.pack, n: answers[s.pack] === 2 ? 2 : answers[s.pack] === 1 ? 1 : 0, says: s.says, i: i };
    }).filter(function(s){ return s.n > 0; });
    marked.sort(function(a, b){ return b.n - a.n || a.i - b.i; });
    var out = [];
    if(entry.fresh && has(packs, START_PACK)) out.push({ pack: START_PACK, n: 0, says: "", start: true });
    marked.forEach(function(s){
      if(out.length < TOP) out.push({ pack: s.pack, n: s.n, says: s.says, start: false });
    });
    return out;
  }

  /* A well formed entry, or null. */
  function clean(e){
    if(!e || typeof e !== "object" || Array.isArray(e)) return null;
    if(typeof e.at !== "number" || !isFinite(e.at)) return null;
    var answers = {}, src = (e.answers && typeof e.answers === "object" && !Array.isArray(e.answers)) ? e.answers : {};
    Object.keys(src).sort().forEach(function(k){
      if(src[k] === 1 || src[k] === 2) answers[k] = src[k];
    });
    return { at: e.at, v: 1, fresh: !!e.fresh, matches: !!e.matches, answers: answers };
  }

  /* Of two entries the one answered last. A tie goes to the one that sorts
     first as text, so two devices agree whichever joins. */
  function later(a, b){
    a = clean(a); b = clean(b);
    if(!a || !b) return a || b;
    if(a.at !== b.at) return a.at > b.at ? a : b;
    return JSON.stringify(a) <= JSON.stringify(b) ? a : b;
  }

  T.guessCore = {
    START_PACK: START_PACK, TOP: TOP,
    statements: statements, ranked: ranked, clean: clean, later: later
  };
})();
