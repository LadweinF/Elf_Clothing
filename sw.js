var PREFIX  = "elf-";
var VERSION = "v15";
var CACHE   = PREFIX + VERSION;

var CORE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./apple-touch-icon.png",
  "./icon-192.png",
  "./icon-512.png"
];

var WORDS = ["hat","earmuffs","scarf","jacket","coat","gloves",
             "mittens","trousers","snowtrousers","boots",
             "red","orange","yellow","green","blue","purple","pink","brown","black","white"];

var OPTIONAL = ["./gallery.json"];
WORDS.forEach(function(w){
  OPTIONAL.push("./audio/" + w + ".mp3");
  OPTIONAL.push("./" + w + ".mp3");
});

self.addEventListener("install", function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){
      return c.addAll(CORE).then(function(){
        return Promise.all(OPTIONAL.map(function(u){
          return c.add(u).catch(function(){});
        }));
      });
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){
        if (k.indexOf(PREFIX) === 0 && k !== CACHE) return caches.delete(k);
      }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function(e){
  if (e.request.method !== "GET") return;

  if (e.request.url.indexOf("gallery.json") !== -1){
    e.respondWith(
      fetch(e.request).then(function(res){
        if (res && res.status === 200){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        }
        return res;
      }).catch(function(){
        return caches.match(e.request);
      })
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(function(hit){
      var live = fetch(e.request).then(function(res){
        if (res && res.status === 200 && res.type === "basic"){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        }
        return res;
      }).catch(function(){ return hit; });

      return hit || live;
    })
  );
});
