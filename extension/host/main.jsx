// Camel Motion Pack | CEP entry point. No network, file writes or project opens.
(function (G) {
    var base = new File($.fileName).parent;
    var tools = {text:"text",typing:"text",explode:"text",counter:"text",
        sequence:"animate",bounce:"animate",carousel:"animate",
        cursor:"interaction",hover:"interaction",wipe:"fx",pixel:"fx",reveal:"fx",glass:"fx",gradient:"fx"};
    var mods = {interaction:"cmpInteraction",fx:"cmpFx",animate:"cmpAnimate",text:"cmpText"};
    var handlers = {};
    function handler(id) {
        if (!handlers[id]) {
            var f = new File(base.fsName + "/" + id + ".jsx");
            if(!f.exists) throw Error("Modul tidak ditemukan: " + f.name);
            $.evalFile(f);
            handlers[id] = G[mods[id]];
            if(typeof handlers[id] !== "function") throw Error("Modul belum siap: " + id);
        }
        return handlers[id];
    }
    function safeName(v){return encodeURIComponent(String(v).substr(0,95));}
    function status(c,detail){
        if(!c) return "NO_COMP";
        var list=c.selectedLayers, rows=["INFO",list.length,c.frameRate.toFixed(3),safeName(c.name),c.id];
        if(detail) for(var i=1;i<=c.numLayers;i++){
            var l=c.layer(i);
            if(l.hasVideo || l.nullLayer) rows.push(l.id+":"+safeName(l.name));
        }
        return rows.join("|");
    }
    G.CamelMotionPack = function(o) {
        var undo=false;
        try{
            var c=app.project && app.project.activeItem;
            if(!(c instanceof CompItem)) c=null;
            if(o.tool==="info")return status(c,o.detail);
            if(!c)throw Error("Buka composition dulu.");
            if(!tools.hasOwnProperty(o.tool))throw Error("Tool tidak dikenal.");
            var run=handler(tools[o.tool]), ls=c.selectedLayers;
            if(o.tool!=="cursor" && !ls.length)throw Error("Pilih layer di timeline dulu.");
            if(c.time>=c.duration)throw Error("Geser playhead ke dalam composition.");
            if(o.duration!==undefined && (!isFinite(o.duration)||o.duration<=0||o.duration>600))throw Error("Cek durasi.");
            for(var i=0;i<ls.length;i++){
                var l=ls[i];
                if(l.locked) throw Error(l.name+" terkunci.");
                if(!l.hasVideo && !l.nullLayer) throw Error("Pilih layer visual. Cek "+l.name+".");
            }
            app.beginUndoGroup("Camel Motion Pack / "+o.tool); undo=true;
            var msg=run(c,ls,o);
            return "OK|"+(msg || "Applied");
        }catch(e){
            return "ERR|"+String(e.message||e).replace(/[\r\n]+/g," ")+" ("+o.tool+" L"+e.line+")";
        }finally{
            if(undo)app.endUndoGroup();
        }
    };
})($.global);
