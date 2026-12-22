/* Sync blob rules: what one device's save holds and how two are joined.
 *
 * Pure, no DOM, no network. Exposed as TORRELD.syncBlob and handed to the
 * vendored sync engine as its `blob` (encode, read, merge, apply, empty).
 *
 * A blob is { schemaVersion, payload } where payload is base64 of
 *   { savedAt:ISO, log:[ {id, pack, session, at} ], par:{ key:{par?, streak?, at} },
 *     tests:[ {id, at, v, short, results} ],
 *     guess:{at, v, fresh, matches, answers} | null }
 *
 * Schema 2 added `tests`. It reads a schema 1 save (no tests); a page still
 * on schema 1 refuses a schema 2 save and asks for a reload, so it cannot
 * write over tests it does not know. Schema 3 added `guess` the same way:
 * it reads schemas 1 and 2, and a schema 2 page refuses a schema 3 save.
 *
 * Joining two saves loses nothing:
 *   - the session log is the union on id, and so is the list of tests;
 *   - the guess is the one answered last (`at`), with the same tie rule;
 *   - a par time is the entry that changed last (`at`); an entry with no
 *     `at` loses to one with; a reset is an entry with no par and wins the
 *     same way. A tie goes to the entry that sorts first as text, so the
 *     result is the same whichever device joins.
 */
(function(){
  var T = window.TORRELD;

  var SCHEMA_VERSION = 3;
  var LOG_KEY = "torreld.log.v1";
  var PAR_KEY = "torreld.progress.v1";
  var TESTS_KEY = "torreld.tests.v1";
  var GUESS_KEY = "torreld.guess.v1";

  function cleanTests(list){
    return T.assessCore ? T.assessCore.cleanTests(list) : [];
  }

  function cleanGuess(e){
    return T.guessCore ? T.guessCore.clean(e) : null;
  }

  function isObj(v){ return v !== null && typeof v === "object" && !Array.isArray(v); }

  function toBase64(str){
    var bytes = new TextEncoder().encode(str), bin = "";
    for(var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function fromBase64(b64){
    var bin = atob(b64), bytes = new Uint8Array(bin.length);
    for(var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function cleanLog(list){
    var out = [], seen = {};
    (Array.isArray(list) ? list : []).forEach(function(e){
      if(!isObj(e) || typeof e.pack !== "string" || typeof e.session !== "number" || typeof e.at !== "number") return;
      var id = (typeof e.id === "string" && e.id) ? e.id : (e.at + "-" + e.pack + "-" + e.session);
      if(seen[id]) return;
      seen[id] = true;
      out.push({ id: id, pack: e.pack, session: e.session, at: e.at });
    });
    out.sort(function(a, b){ return a.at - b.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });
    return out;
  }

  function cleanPar(obj){
    var out = {};
    if(!isObj(obj)) return out;
    Object.keys(obj).sort().forEach(function(k){
      var e = obj[k];
      if(!isObj(e)) return;
      var c = {};
      if(typeof e.par === "number" && isFinite(e.par)) c.par = e.par;
      if(typeof e.streak === "number" && isFinite(e.streak)) c.streak = e.streak;
      if(typeof e.at === "number" && isFinite(e.at)) c.at = e.at;
      if("par" in c || "at" in c) out[k] = c;
    });
    return out;
  }

  function readStore(storage, key){
    try { return JSON.parse(storage.getItem(key) || "null"); } catch(e){ return null; }
  }

  function pack(data){
    return { schemaVersion: SCHEMA_VERSION, payload: toBase64(JSON.stringify(data)) };
  }

  /* null when this device has nothing to sync. */
  function encode(storage, opts){
    var now = (opts && opts.now) || function(){ return new Date().toISOString(); };
    var logStore = readStore(storage, LOG_KEY);
    var log = cleanLog(logStore && logStore.done);
    var par = cleanPar(readStore(storage, PAR_KEY));
    var testStore = readStore(storage, TESTS_KEY);
    var tests = cleanTests(testStore && testStore.done);
    var guess = cleanGuess(readStore(storage, GUESS_KEY));
    if(!log.length && !Object.keys(par).length && !tests.length && !guess) return null;
    return pack({ savedAt: now(), log: log, par: par, tests: tests, guess: guess });
  }

  function empty(opts){
    var now = (opts && opts.now) || function(){ return new Date().toISOString(); };
    return pack({ savedAt: now(), log: [], par: {}, tests: [], guess: null });
  }

  /* { ok:true, data } or { ok:false, reason }. "newer" is a save from a
     later Torreld: never written over, the shooter is asked to reload. */
  function read(blob){
    function fail(reason){ return { ok: false, reason: reason }; }
    if(!isObj(blob) || typeof blob.payload !== "string") return fail("invalid");
    if(typeof blob.schemaVersion !== "number" || blob.schemaVersion % 1 !== 0) return fail("invalid");
    if(blob.schemaVersion > SCHEMA_VERSION) return fail("newer");
    var data;
    try { data = JSON.parse(fromBase64(blob.payload)); } catch(e){ return fail("invalid"); }
    if(!isObj(data) || typeof data.savedAt !== "string" || isNaN(Date.parse(data.savedAt))) return fail("invalid");
    return { ok: true, data: { savedAt: data.savedAt, log: cleanLog(data.log), par: cleanPar(data.par),
                              tests: cleanTests(data.tests), guess: cleanGuess(data.guess) } };
  }

  function later(a, b){
    var ta = typeof a.at === "number" ? a.at : -1, tb = typeof b.at === "number" ? b.at : -1;
    if(ta !== tb) return ta > tb ? a : b;
    return JSON.stringify(a) <= JSON.stringify(b) ? a : b;
  }

  function merge(a, b){
    var par = {}, pa = cleanPar(a.par), pb = cleanPar(b.par);
    Object.keys(pa).concat(Object.keys(pb)).forEach(function(k){
      if(k in par) return;
      par[k] = (k in pa && k in pb) ? later(pa[k], pb[k]) : (pa[k] || pb[k]);
    });
    return {
      savedAt: Date.parse(a.savedAt) >= Date.parse(b.savedAt) ? a.savedAt : b.savedAt,
      log: cleanLog((a.log || []).concat(b.log || [])),
      par: cleanPar(par),
      tests: cleanTests((a.tests || []).concat(b.tests || [])),
      guess: T.guessCore ? T.guessCore.later(a.guess, b.guess) : null
    };
  }

  function apply(data, storage){
    try {
      storage.setItem(LOG_KEY, JSON.stringify({ done: cleanLog(data.log) }));
      storage.setItem(PAR_KEY, JSON.stringify(cleanPar(data.par)));
      storage.setItem(TESTS_KEY, JSON.stringify({ done: cleanTests(data.tests) }));
      var guess = cleanGuess(data.guess);
      if(guess) storage.setItem(GUESS_KEY, JSON.stringify(guess));
    } catch(e){ /* blocked storage: this tab keeps what it has */ }
  }

  T.syncBlob = { encode: encode, empty: empty, read: read, merge: merge, apply: apply,
                 schemaVersion: SCHEMA_VERSION };
})();
