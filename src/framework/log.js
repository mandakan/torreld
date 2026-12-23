/* Session log: which sessions were run, and when.
 *
 * Pure state + storage, no DOM. Exposed as TORRELD.log. Uses the shared
 * TORRELD.storage() probe from progress.js and degrades to memory the same
 * way when storage is blocked.
 *
 * Store shape (one versioned key):
 *   torreld.log.v1 -> { done: [ { id:String, pack:String, session:Number, at:Number } ] }
 *
 * The list only grows and every entry has its own id, so two devices' logs
 * can later be joined by taking the union on id. Everything shown (this
 * week's count, the week streak, sessions done per pack) is derived from
 * the list, never stored.
 */
(function(){
  var T = window.TORRELD;

  var STORAGE_KEY = "torreld.log.v1";
  var WEEK_TARGET = 3;       /* sessions that make a week count */

  var done = [];

  function load(){
    done = [];
    var s = T.storage && T.storage();
    if(!s) return;
    try {
      var obj = JSON.parse(s.getItem(STORAGE_KEY) || "null");
      if(obj && Array.isArray(obj.done)){
        done = obj.done.filter(function(e){
          return e && typeof e.pack === "string" &&
            typeof e.session === "number" && typeof e.at === "number";
        });
      }
    } catch(e){ done = []; }
  }

  function persist(){
    var s = T.storage && T.storage();
    if(!s) return;
    try { s.setItem(STORAGE_KEY, JSON.stringify({ done: done })); } catch(e){}
    if(T.log && T.log.onChange) T.log.onChange();
  }

  /* Local midnight of the Monday of the week `ms` falls in. Date arithmetic
     (not 7 * 24 h) so a daylight-saving change does not shift the week. */
  function weekStart(ms){
    var d = new Date(ms);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.getTime();
  }
  function weekBefore(ws){
    var d = new Date(ws);
    d.setDate(d.getDate() - 7);
    return d.getTime();
  }

  function countsByWeek(){
    var c = {};
    done.forEach(function(e){
      var w = weekStart(e.at);
      c[w] = (c[w] || 0) + 1;
    });
    return c;
  }

  function weekCount(now){
    return countsByWeek()[weekStart(now)] || 0;
  }

  /* Weeks in a row that reached the target. A week still under way does not
     break the streak: until it reaches the target the count ends at the week
     before it. */
  function streak(now){
    var c = countsByWeek();
    var w = weekStart(now);
    if((c[w] || 0) < WEEK_TARGET) w = weekBefore(w);
    var n = 0;
    while((c[w] || 0) >= WEEK_TARGET){ n++; w = weekBefore(w); }
    return n;
  }

  function record(pack, session, now){
    var at = (typeof now === "number") ? now : Date.now();
    done.push({
      id: at.toString(36) + "-" + Math.random().toString(36).slice(2, 8),
      pack: pack, session: session, at: at
    });
    persist();
  }

  /* { sessionIndex: true } for every session of the pack run at least once. */
  function sessionsDone(pack){
    var seen = {};
    done.forEach(function(e){ if(e.pack === pack) seen[e.session] = true; });
    return seen;
  }

  function total(){ return done.length; }
  /* The entry run last, by its time: a joined save is not in order. */
  function last(){
    var best = null;
    done.forEach(function(e){ if(!best || e.at >= best.at) best = e; });
    return best;
  }

  load();

  T.log = {
    record: record,
    weekCount: weekCount,
    streak: streak,
    sessionsDone: sessionsDone,
    total: total,
    last: last,
    weekTarget: WEEK_TARGET,
    reload: load,
    onChange: null
  };
})();
