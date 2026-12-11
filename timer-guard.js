// CEP's Node timers outlive the page. After a reload, a leftover timer that runs page code
// crashes the whole panel renderer, so every pending timer is cancelled as the page goes away.
(function(){
  if (typeof process !== 'object' || typeof require !== 'function') return;
  var schedule = self.setTimeout;
  var repeat = self.setInterval;
  var cancel = self.clearTimeout;
  var pending = new Set();

  self.setTimeout = function(callback){
    var args = Array.prototype.slice.call(arguments);
    var handle;
    if (typeof callback === 'function') {
      args[0] = function(){
        pending.delete(handle);
        return callback.apply(this, arguments);
      };
    }
    handle = schedule.apply(self, args);
    pending.add(handle);
    return handle;
  };
  self.setInterval = function(){
    var handle = repeat.apply(self, arguments);
    pending.add(handle);
    return handle;
  };
  self.clearTimeout = self.clearInterval = function(handle){
    pending.delete(handle);
    return cancel(handle);
  };
  self.addEventListener('pagehide', function(){
    pending.forEach(function(handle){ cancel(handle); });
    pending.clear();
  });
})();
