// Camel Motion Pack | After Effects 24. The caller owns the undo group.
(function () {
    function number(x, d, lo, hi) {
        if (x === undefined || x === null || x === "") return d;
        x = Number(x);
        if (!isFinite(x)) throw Error("Check numeric values.");
        return Math.max(lo, Math.min(x, hi));
    }
    function color(x, fallback) {
        var s = String(x || fallback).replace(/^#/, "");
        if (!/^[0-9a-f]{6}$/i.test(s)) throw Error("Enter a six-digit hex color.");
        return [parseInt(s.substr(0, 2), 16) / 255, parseInt(s.substr(2, 2), 16) / 255,
                parseInt(s.substr(4, 2), 16) / 255, 1];
    }
    function add(l, id, name) {
        var f = l.property("ADBE Effect Parade").addProperty(id);
        f.name = name;
        return f;
    }
    function key(p, start, end, state, ease) {
        p.setValueAtTime(start, state[0]);
        p.setValueAtTime(end, state[1]);
        var lin = KeyframeInterpolationType.LINEAR, bez = KeyframeInterpolationType.BEZIER;
        var easeIn = ease === "in" || ease === "smooth";
        var easeOut = ease === "out" || ease === "smooth";
        var slope = (state[1] - state[0]) / (end - start);
        var outgoing = [new KeyframeEase(easeIn ? 0 : slope, easeIn ? 52 : 33.333)];
        var incoming = [new KeyframeEase(easeOut ? 0 : slope, easeOut ? 65 : 33.333)];
        p.setInterpolationTypeAtKey(1, lin, easeIn || easeOut ? bez : lin);
        p.setInterpolationTypeAtKey(2, easeIn || easeOut ? bez : lin, lin);
        if (easeIn || easeOut) {
            p.setTemporalEaseAtKey(1, outgoing, outgoing);
            p.setTemporalEaseAtKey(2, incoming, incoming);
        }
    }
    function ramp(l, title, a, b, from, to, radial, blend) {
        var f = add(l, "ADBE Ramp", title);
        f(1).setValue(a);
        f(2).setValue(from);
        f(3).setValue(b);
        f(4).setValue(to);
        f(5).setValue(radial ? 2 : 1);
        f(7).setValue(blend);
        return f;
    }
    function gradient(l, cfg, bounds) {
        var r = bounds, t = cfg.angle * Math.PI / 180;
        var dx = Math.cos(t), dy = Math.sin(t), w = r.width / 2, h = r.height / 2;
        var x = r.left + w, y = r.top + h;
        var radius = cfg.radial ? Math.sqrt(w*w + h*h) : Math.abs(dx) * w + Math.abs(dy) * h;
        var a = cfg.radial ? [x,y] : [x - radius * dx, y - radius * dy];
        var b = [x + radius * dx, y + radius * dy];
        if(cfg.center) {
            ramp(l,cfg.name,a,b,[0,0,0,1],[1,1,1,1],false,cfg.blend);
            var tri=add(l,"ADBE Tritone","CMP | Symmetric colors");
            tri(1).setValue(cfg.from);tri(2).setValue(cfg.to);tri(3).setValue(cfg.from);
            tri(4).setValue(cfg.blend*100);
        } else ramp(l, cfg.name, a, b, cfg.from, cfg.to, cfg.radial, cfg.blend);
    }
    function map(c, l, cfg) {
        // Gradient Wipe reads source pixels. A real comp bakes the effect stack
        // into that source while keeping the entire map editable.
        var w = Math.max(4, l.width), h = Math.max(4, l.height);
        var title = cfg.name + " map | " + l.name;
        var m = app.project.items.addComp(title, w, h, c.pixelAspect, c.duration, c.frameRate);
        m.parentFolder = c.parentFolder;
        var s = m.layers.addSolid([0,0,0], "Luminance", w, h, m.pixelAspect, c.duration);
        var x = w / 2, y = h / 2;
        var dx = cfg.dir === "right" ? x : cfg.dir === "left" ? -x : 0;
        var dy = cfg.dir === "down" ? y : cfg.dir === "up" ? -y : 0;
        var amp = cfg.pixel ? cfg.randomness / 100 : 0;
        var floor = amp * 0.35, ceil = 1 - floor;
        var low = [floor,floor,floor,1], high = [ceil,ceil,ceil,1];
        ramp(s, "CMP | Luminance", [x-dx,y-dy], [x+dx,y+dy],
             cfg.out ? low : high, cfg.out ? high : low, false, 0);
        if (cfg.pixel) {
            // HLS noise has a fixed phase, so blocks don't flicker from frame to frame.
            var n = add(s, "ADBE Noise HLS2", "CMP | Scatter");
            n(3).setValue(cfg.randomness);
            var b = add(s, "ADBE Mosaic", "CMP | Block size");
            b(1).setValue(Math.max(1, Math.min(4000, Math.round(w / cfg.size))));
            b(2).setValue(Math.max(1, Math.min(4000, Math.round(h / cfg.size))));
            b(3).setValue(1);
        }
        var mat = c.layers.add(m);
        mat.startTime = 0;
        mat.enabled = false;
        mat.moveToEnd();
        mat.label = 9;
        return mat;
    }
    function transition(c, l, cfg) {
        var f, max = 100;
        if (cfg.tool === "wipe") {
            f = add(l, "ADBE Linear Wipe", cfg.name);
            var angle = {right:90, left:-90, up:0, down:180}[cfg.dir];
            f(2).setValue(angle + (cfg.out ? 0 : 180));
            f(3).setValue(cfg.feather);
        } else {
            var source = map(c, l, cfg);
            f = add(l, "ADBE Gradient Wipe", cfg.name);
            max = f(1).maxValue;
            f(2).setValue(cfg.softness / 100);
            f(3).setValue(source.index);
            f(4).setValue(3); // Stretch to Fit
        }
        if(cfg.pixel) {
            var mark=new MarkerValue(cfg.name);
            mark.duration=cfg.end-cfg.start;
            l.marker.setValueAtTime(cfg.start,mark);
            source.comment=cfg.name+" #"+l.id;
            var expr='// Camel Motion Pack Pixel\nvar m=marker.key("'+cfg.name+'");\n'+
                'var t=clamp((time-m.time)/Math.max(thisComp.frameDuration,m.duration),0,1);\n';
            if(cfg.ease==="in")expr+="t=t*t*t;\n";
            if(cfg.ease==="out")expr+="t=1-Math.pow(1-t,3);\n";
            if(cfg.ease==="smooth")expr+="t=t*t*(3-2*t);\n";
            f(1).expression=expr+(cfg.out?"t;":"1-t;");
            if(cfg.colorize){
                var edge=l.duplicate();
                if(edge.hasAudio)edge.audioEnabled=false;
                edge.name=cfg.name+" | Color";
                edge.comment=cfg.name+" #"+l.id;
                var ctrl=add(edge,"ADBE Layer Control","CMP | Pixel owner");
                ctrl(1).setValue(l.index);
                var linked='var v=effect("CMP | Pixel owner")(1).effect("'+cfg.name+'")(1).value;\n';
                var w=cfg.band/200;
                edge.property("ADBE Effect Parade").property(cfg.name)(1).expression=linked+"clamp(v-"+w+",0,1);";
                var inverse=add(edge,"ADBE Gradient Wipe","CMP | Edge limit");
                inverse(2).setValue(cfg.softness/100);
                inverse(3).setValue(source.index);inverse(4).setValue(3);inverse(5).setValue(1);
                inverse(1).expression=linked+"clamp(1-v-"+w+",0,1);";
                var fill=add(edge,"ADBE Fill","CMP | Pixel ink");
                fill(3).setValue(cfg.ink);
                edge.opacity.expression=linked+"v>0 && v<1 ? value*"+(cfg.opacity/100)+" : 0;";
                if(cfg.glow){
                    var glow=add(edge,"ADBE Glo2","CMP | Pixel halo");
                    glow(2).setValue(60);glow(3).setValue(cfg.size*.65);glow(4).setValue(cfg.glow/100);
                }
            }
        } else {
            key(f(1), cfg.start, cfg.end, cfg.out ? [0, max] : [max, 0], cfg.ease);
            if(cfg.tool==="reveal"){
                var w0=l.width/2,h0=l.height/2;
                var dx=cfg.dir==="right"?w0:cfg.dir==="left"?-w0:0;
                var dy=cfg.dir==="down"?h0:cfg.dir==="up"?-h0:0;
                var ink=ramp(l,cfg.name+" / Color",[w0-dx,h0-dy],[w0+dx,h0+dy],cfg.from,cfg.to,false,0);
                key(ink(7),cfg.start,cfg.end,cfg.out?[1,0]:[0,1],cfg.ease);
            }
        }
    }
    function glass(c, l, cfg) {
        // The original alpha follows shape edits and animation, whether or not
        // the source has a path mask. The matte is deliberately hidden by AE.
        var blur = c.layers.addSolid([1,1,1], "CMP | Glass - " + l.name, c.width, c.height,
                                     c.pixelAspect, c.duration);
        blur.adjustmentLayer = true;
        blur.startTime = 0;
        blur.inPoint = l.inPoint;
        blur.outPoint = l.outPoint;
        blur.moveAfter(l);
        var u = add(blur, "ADBE Gaussian Blur 2", "CMP | Frost");
        u(1).setValue(cfg.blur);
        u(3).setValue(1);
        var tint = add(blur, "ADBE Fill", "CMP | Tint");
        tint(3).setValue(cfg.tint);
        tint(7).setValue(cfg.opacity / 100);
        if (cfg.border > 0) {
            var rim = l.duplicate();
            rim.name = "CMP | Edge - " + l.name;
            if (rim.hasAudio) rim.audioEnabled = false;
            rim.blendingMode = BlendingMode.NORMAL;
            var choke = add(rim, "ADBE Simple Choker", "CMP | Outer edge");
            choke(2).setValue(-cfg.border);
            add(rim, "ADBE Fill", "CMP | Rim color")(3).setValue(cfg.tint);
            rim.setTrackMatte(l, TrackMatteType.ALPHA_INVERTED);
            rim.label = 8;
        }
        blur.setTrackMatte(l, TrackMatteType.ALPHA);
        l.enabled = false;
        blur.label = 8;
    }
    $.global.cmpFx = function (c, ls, o) {
        var labels = {wipe:"Wipe", reveal:"Gradient Reveal", pixel:"Pixel Wipe", glass:"Glass", gradient:"Gradient"};
        if (!ls || !ls.length) throw Error("Select a visual layer.");
        var type = o.tool, isTransition = type === "wipe" || type === "reveal" || type === "pixel";
        if (!labels[type]) throw Error("Unknown Camel Motion Pack effect.");
        var cfg = {tool:type, out:o.mode === "out", pixel:type === "pixel"};
        cfg.name = "CMP | " + labels[type];
        if (isTransition) cfg.name += cfg.out ? " Out" : " In";
        if (isTransition) {
            cfg.dir = o.direction || "right";
            cfg.from=color(o.fromColor,"2450f0");cfg.to=color(o.toColor,"82f6dc");
            cfg.ink=color(o.color,"72ddff");cfg.colorize=!!o.colorize;
            cfg.band=number(o.band,35,1,100);cfg.glow=number(o.glow,40,0,100);cfg.opacity=number(o.opacity,85,0,100);
            if (!/^(right|left|up|down)$/.test(cfg.dir)) throw Error("Unknown direction.");
            cfg.ease = o.ease || "smooth";
            cfg.feather = number(o.feather, 24, 0, 500);
            cfg.softness = number(o.softness, 40, 0, 100);
            cfg.size = number(o.size, 36, 4, 200);
            cfg.randomness = number(o.randomness, 30, 0, 100);
            cfg.start = c.time;
            cfg.end = cfg.start + c.frameDuration * Math.round(number(o.duration, 0.6, c.frameDuration, 3600) / c.frameDuration);
        } else if (type === "gradient") {
            cfg.angle = number(o.angle, 90, 0, 360);
            cfg.from = color(o.fromColor, "2450f0");
            cfg.to = color(o.toColor, "82f6dc");
            cfg.radial = o.style === "radial";
            cfg.center = o.style === "center";
            cfg.blend = number(o.blend, 0, 0, 100) / 100;
        } else {
            cfg.blur = number(o.blur, 32, 0, 160);
            cfg.tint = color(o.tint, "ffffff");
            cfg.opacity = number(o.opacity, 18, 0, 100);
            cfg.border = number(o.border, 2, 0, 12);
        }
        var bounds = [], i, l;
        for (i = 0; i < ls.length; i++) {
            l = ls[i];
            if (!l || l.locked || !l.hasVideo || l.nullLayer || !l.property("ADBE Effect Parade"))
                throw Error("Select unlocked footage, shapes or text.");
            if (!l.effectsActive && type !== "glass") throw Error("Enable effects on " + l.name + " first.");
            if(cfg.pixel && o.remove) continue;
            if(cfg.pixel){
                var both=o.mode==="both", end=Math.min(l.outPoint,c.duration),dt=cfg.end-cfg.start;
                if(both && end-cfg.end<dt-.00001)throw Error("Make room for both wipes.");
                if(both && l.property("ADBE Effect Parade").property("CMP | Pixel Wipe Out"))throw Error("Remove the previous wipe first.");
                if(cfg.colorize && (l.isTrackMatte || l.hasTrackMatte || l.adjustmentLayer))throw Error("Precompose matted layers for Color pixels.");
                for(var k=1;k<=l.marker.numKeys;k++){
                    var mt=l.marker.keyTime(k);
                    if(Math.abs(mt-cfg.start)<c.frameDuration/2 || (both && Math.abs(mt-end+dt)<c.frameDuration/2))
                        throw Error("A marker already occupies this frame. Move the playhead.");
                }
            }
            if (l.property("ADBE Effect Parade").property(cfg.name))
                throw Error(cfg.name + " already exists on " + l.name + ". Edit it in Effect Controls.");
            if (isTransition && (l.inPoint > cfg.start + 0.00001 || cfg.end > Math.min(l.outPoint,c.duration) + 0.00001))
                throw Error("Place the playhead inside " + l.name + " with enough time for this transition.");
            if (type === "gradient") {
                var rect = l.sourceRectAtTime(c.time, false);
                if (!rect || !rect.width || !rect.height) throw Error("No visible bounds on " + l.name + ".");
                bounds.push(rect);
            }
            if (type === "glass" && (l.threeDLayer || l.isTrackMatte || l.hasTrackMatte || !l.enabled ||
                l.adjustmentLayer || l.guideLayer || l.solo || !l.effectsActive || typeof l.setTrackMatte === "undefined"))
                throw Error("Glass needs an enabled 2D layer without a matte, above the background.");
        }
        for (i = 0; i < ls.length; i++) {
            if (type === "glass") glass(c, ls[i], cfg);
            else if (type === "gradient") gradient(ls[i], cfg, bounds[i]);
            else if(cfg.pixel && o.remove){
                var owner=ls[i];
                for(var z=0;z<2;z++){
                    var id="CMP | Pixel Wipe "+(z?"Out":"In");
                    var fx=owner.property("ADBE Effect Parade").property(id);
                    if(!fx || fx.matchName!=="ADBE Gradient Wipe" || fx(1).expression.indexOf("// Camel Motion Pack Pixel")!==0)continue;
                    fx.remove();
                    for(var a=owner.marker.numKeys;a>=1;a--)if(owner.marker.keyValue(a).comment===id)owner.marker.removeKey(a);
                    for(var b=c.numLayers;b>=1;b--){
                        var item=c.layer(b);
                        if(item.comment!==id+" #"+owner.id || item.locked)continue;
                        if(item.property("ADBE Effect Parade").property("CMP | Pixel owner"))item.remove();
                        else if(item.source instanceof CompItem && item.source.name.indexOf(id+" map | ")===0)item.remove();
                    }
                }
            }else{
                transition(c,ls[i],cfg);
                if(cfg.pixel && o.mode==="both"){
                    var orig=cfg.start,oldEnd=cfg.end;
                    cfg.end=Math.min(ls[i].outPoint,c.duration);cfg.start=cfg.end-(oldEnd-orig);
                    cfg.out=true;cfg.name="CMP | Pixel Wipe Out";
                    transition(c,ls[i],cfg);
                    cfg.out=false;cfg.name="CMP | Pixel Wipe In";cfg.start=orig;cfg.end=oldEnd;
                }
            }
        }
        return labels[type] + (o.remove?" removed from ":" applied to ") + ls.length + (ls.length === 1 ? " layer." : " layers.");
    };
}());
