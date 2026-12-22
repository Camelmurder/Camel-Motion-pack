/* Camel Motion Pack | Animation | After Effects 2024 ExtendScript
   Entry point runs inside the host's undo group. All timed controls are in layer time
   via keyframed sliders. Expressions use match-independent numeric effect indices. */
(function (root) {
    var TRANS = "ADBE Transform Group", EFFECTS = "ADBE Effect Parade";
    var POS = "ADBE Position", ROT = "ADBE Rotate Z", SCALE = "ADBE Scale", OP = "ADBE Opacity";
    var SEQ = "CMP Sequence", BNC = "CMP Bounce", CAR = "CMP Carousel";
    function need(test, message) { if (!test) throw Error(message); }
    function n(v, fallback, lo, hi) {
        if (v === undefined || v === null || v === "") return fallback;
        need(isFinite(Number(v)), "Enter a valid number.");
        return Math.max(lo, Math.min(hi, Number(v)));
    }
    function owned(p, tool) {
        return p && p.canSetExpression && p.expression.indexOf("// " + tool + "\n") === 0;
    }
    function available(l, p, tool) {
        need(p && p.canSetExpression, "Unsupported transform on " + l.name + ".");
        need(!p.expression || owned(p, tool), l.name + " already has an expression on " + p.name + ".");
    }
    function bind(p, tool, code) {
        p.expression = "// " + tool + "\n" + code;
        need(p.expressionEnabled && !p.expressionError, p.name + " / " + p.expressionError);
    }
    function effect(l, name) { return l.property(EFFECTS).property(name); }
    function slider(l, name, v) {
        var fx = l.property(EFFECTS).addProperty("ADBE Slider Control");
        fx.name = name;
        fx.property(1).setValue(v);
        return fx.property(1);
    }
    function key(p, t, v, ease) {
        p.setValueAtTime(t, v);
        var i = p.numKeys, linear = KeyframeInterpolationType.LINEAR, curve = KeyframeInterpolationType.BEZIER;
        if (ease === "linear") {
            p.setInterpolationTypeAtKey(i, linear, linear);
        } else {
            p.setTemporalEaseAtKey(i, [new KeyframeEase(0, 65)], [new KeyframeEase(0, 50)]);
            p.setInterpolationTypeAtKey(i, ease === "in" ? linear : curve, ease === "out" ? linear : curve);
        }
    }
    function progress(l, name, t, duration, reverse, ease) {
        var p = slider(l, name, 0);
        key(p, t, reverse ? 100 : 0, ease);
        key(p, t + duration, reverse ? 0 : 100, ease);
    }
    function ordered(ls, order) {
        var r = [], i;
        for (i = 0; i < ls.length; ++i) r.push(ls[i]);
        if (order === "reverse") r.reverse();
        if (order === "top" || order === "bottom")
            r.sort(function (a,b) { return order === "top" ? a.index - b.index : b.index - a.index; });
        return r;
    }
    function tr(l, name) { return l.property(TRANS).property(name); }
    function position(l, axis) {
        var p = tr(l, POS);
        return p.dimensionsSeparated ? p.getSeparationFollower(axis) : p;
    }
    function delta(l, axis, v) {
        if (tr(l, POS).dimensionsSeparated) return v;
        return "[" + (axis === 0 ? v : "0") + "," + (axis === 1 ? v : "0") + (l.threeDLayer ? ",0]" : "]");
    }
    function checkTime(c, l, start, end) {
        var last = Math.min(c.duration, Math.max(l.inPoint,l.outPoint));
        var first = Math.max(0, Math.min(l.inPoint,l.outPoint));
        need(start >= first - .0001 && end <= last + .0001, "Move the playhead or shorten the animation to fit " + l.name + ".");
    }
    function clearTransform(l, tool) {
        var g=l.property(TRANS), i, p;
        for (i=1; i<=g.numProperties; ++i) {
            p=g.property(i);
            if (owned(p,tool)) p.expression="";
        }
    }
    function clean(l, tool, names) {
        clearTransform(l, tool);
        for (var i=0; i<names.length; ++i) {
            var f=effect(l, names[i]);
            if (f) f.remove();
        }
    }
    function channels(l, names, ids) {
        for(var i=0; i<names.length; ++i) {
            var old = effect(l, names[i]);
            need(!old || old.matchName === (ids && ids[i] || "ADBE Slider Control"),
                 "Rename the effect " + names[i] + " on " + l.name + ".");
        }
    }
    function rgb(s) {
        if (!/^#?[a-fA-F0-9]{6}$/.test(s)) s="#1282ff";
        s=s.replace("#","");
        return [parseInt(s.substr(0,2),16)/255,parseInt(s.substr(2,2),16)/255,parseInt(s.substr(4,2),16)/255,1];
    }
    
    function safe2D(l, converted) {
        if (!converted || !l.threeDLayer) return;
        // Only restore the switch if the user hasn't since animated a 3D channel.
        var tags=["ADBE Rotate X", "ADBE Rotate Y", "ADBE Orientation"], p;
        for (var i=0; i<tags.length; ++i) {
            p=tr(l,tags[i]);
            if (p && (p.numKeys || p.expression || String(p.value)!==(i===2 ? "0,0,0" : "0"))) return;
        }
        p=position(l,2);
        if (p.numKeys || p.expression || (tr(l,POS).dimensionsSeparated ? p.value : p.value[2])) return;
        l.threeDLayer=false;
    }
    function sequence(c, ls, o, duration) {
        var dir=o.direction || "up", axis=dir==="left" || dir==="right" ? 0 : 1;
        var distance=n(o.distance,64,0,50000);
        if (o.amount !== undefined) distance=n(o.amount,6,0,500) * (axis===0 ? c.width : c.height)/100;
        if (dir==="down" || dir==="right") distance=-distance;
        var stagger=n(o.staggerSec, n(o.stagger,4,0,10000)*c.frameDuration, 0, 300);
        var move=o.move!==false && dir!=="none" && distance!==0, fade=o.fade!==false;
        var scale=n(o.startScale,100,0,1000)/100, tilt=axis===1 ? "ADBE Rotate X" : "ADBE Rotate Y";
        var names=[SEQ+" | Progress", SEQ+" | Tint", SEQ+" | Started in 2D"];
        var i,l,count=0;
        need(o.remove || fade || move || o.threeD || o.colorize || scale!==1, "Enable a sequence channel.");
        for(i=0;i<ls.length;++i) {
            l=ls[i];
            channels(l,names,[null,"ADBE Tint"]);
            if (o.remove) continue;
            checkTime(c,l,c.time+i*stagger,c.time+i*stagger+duration);
            if(move) available(l,position(l,axis),SEQ);
            if(fade) available(l,tr(l,OP),SEQ);
            if(scale!==1) available(l,tr(l,SCALE),SEQ);
            if(o.threeD && l.threeDLayer) available(l,tr(l,tilt),SEQ);
            if(o.colorize) need(l.property(EFFECTS).canAddProperty("ADBE Tint"), "Tint is unavailable on " + l.name + ".");
        }
        for(i=0;i<ls.length;++i) {
            l=ls[i];
            var old=effect(l,names[0]), wasFlat=!!effect(l,names[2]);
            if(old) {
                clean(l,SEQ,names);
                if (!o.threeD || o.remove) safe2D(l,wasFlat);
                count++;
            }
            if(o.remove) continue;
            if(o.threeD) {
                if(!l.threeDLayer || wasFlat) slider(l,names[2],1);
                l.threeDLayer=true;
            }
            progress(l,names[0],c.time+i*stagger,duration,o.mode==="out",o.ease||"out");
            var raw='var f = clamp(effect("'+names[0]+'")(1) / 100,0,1);\n';
            var motion=raw + (o.bounce ? "var rem=(1-f)*Math.cos(6.283185*f)*(1-f)*(1-f);\n" : "var rem=1-f;\n");
            if(move) bind(position(l,axis),SEQ,motion+"value + "+delta(l,axis,"rem*"+distance));
            if(fade) bind(tr(l,OP),SEQ,raw+"value*f");
            if(scale!==1) bind(tr(l,SCALE),SEQ,motion+"value*(1-rem*"+(1-scale)+")");
            if(o.threeD) bind(tr(l,tilt),SEQ,motion+"value+rem*"+(distance<0 ? -32 : 32));
            if(o.colorize) {
                var tint=l.property(EFFECTS).addProperty("ADBE Tint");
                tint.name=names[1];
                tint.property(1).setValue(rgb(o.color));
                tint.property(2).setValue(rgb(o.color));
                bind(tint.property(3),SEQ,raw+"100*(1-f)");
            }
        }
        return o.remove ? "Sequence removed from "+count+" layer(s)." : "Sequence applied to "+ls.length+" layer(s).";
    }
    function bounce(c,ls,o,duration) {
        var target=o.property || "scale", axis=target==="x" ? 0 : 1;
        var names=[BNC+" | Phase", BNC+" | Amount", BNC+" | Frequency", BNC+" | Decay"];
        function prop(l) {
            return target==="scale" ? tr(l,SCALE) : target==="rotation" ? tr(l,ROT) : position(l,axis);
        }
        var a=n(o.amplitude,4.5,-10000,10000), freq=n(o.frequency,3,.05,100), decay=n(o.decay,6,.1,50);
        var i,l,count=0;
        for(i=0;i<ls.length;++i) {
            l=ls[i];
            channels(l,names);
            if(o.remove) continue;
            checkTime(c,l,c.time,c.time+duration);
            available(l,prop(l),BNC);
        }
        for(i=0;i<ls.length;++i) {
            l=ls[i];
            if(effect(l,names[0])) { clean(l,BNC,names); count++; }
            if(o.remove) continue;
            progress(l,names[0],c.time,duration,o.mode==="out","linear");
            slider(l,names[1],a);
            slider(l,names[2],freq);
            slider(l,names[3],decay);
            var code='var phase=effect("'+names[0]+'")(1);\n'+
                'var u=clamp(phase.value/100,0,1);\n'+
                'var dt=phase.numKeys>1 ? phase.key(phase.numKeys).time-phase.key(1).time : '+duration+';\n'+
                'var omega=Math.max(0.001,dt*effect("'+names[2]+'")(1)*2*Math.PI);\n'+
                'var k=Math.max(0,effect("'+names[3]+'")(1));\n'+
                'var envelope=Math.exp(-k*u)*(1-u*u)*(1-u*u);\n'+
                'var pulse=-effect("'+names[1]+'")(1)*envelope*(Math.cos(omega*u)+k/omega*Math.sin(omega*u));\n';
            if(target==="scale") code+="value*(1+pulse/100)";
            else if(target==="rotation") code+="value+pulse";
            else code+="value+"+delta(l,axis,"pulse");
            bind(prop(l),BNC,code);
        }
        return o.remove ? "Bounce removed from "+count+" layer(s)." : "Bounce applied to "+ls.length+" layer(s).";
    }
    
    var LINK=CAR+" | Rig", SLOT=CAR+" | Index", FLAT=CAR+" | Started in 2D";
    var MARK="Camel Motion Pack / Carousel";
    function carousel(c,sel,o,duration) {
        var i,j,l,rig=null,ls=[],t=c.time;
        function owner(layer) {
            if(layer.nullLayer && layer.comment===MARK) return layer;
            var link=effect(layer,LINK);
            if(!link) return null;
            need(link.matchName==="ADBE Layer Control" && link(1).value,"Check the Carousel layer control on "+layer.name+".");
            var ctrl=c.layer(link(1).value);
            need(ctrl.nullLayer && ctrl.comment===MARK,"Unknown Carousel controller.");
            return ctrl;
        }
        for(i=0;i<sel.length;++i) {
            l=owner(sel[i]);
            need(!rig || !l || l===rig,"Select a single carousel.");
            if(l) rig=l;
        }
        var ids=[SCALE, OP, ROT, "ADBE Rotate X", "ADBE Rotate Y"];
        if(rig) {
            need(!rig.locked,"Unlock "+rig.name+" first.");
            for(i=0;i<sel.length;++i) need(owner(sel[i])===rig,"Select carousel layers only.");
            for(i=1;i<=c.numLayers;++i) {
                l=c.layer(i);
                if(!l.hasVideo && !l.nullLayer) continue;
                var link=effect(l,LINK);
                if(link && link.matchName==="ADBE Layer Control" && link(1).value===rig.index) {
                    need(!l.locked,"Unlock "+l.name+" first.");
                    need(effect(l,SLOT),"Missing Carousel index on "+l.name+".");
                    ls.push(l);
                }
            }
            ls.sort(function(a,b){return effect(a,SLOT)(1).value-effect(b,SLOT)(1).value;});
        } else {
            ls=sel;
        }
        if(o.remove) {
            need(rig,"Select a carousel layer or its controller.");
            for(i=0;i<ls.length;++i) {
                l=ls[i];
                var converted=!!effect(l,FLAT);
                clean(l,CAR,[LINK,SLOT,FLAT]);
                safe2D(l,converted);
            }
            rig.remove();
            return "Carousel removed.";
        }
        var count=ls.length, vertical=o.axis==="y";
        var layout=o.layout==="ring"?2 : o.layout==="arc"?3 : o.layout==="strip"?4 : 1;
        var steps=count-1+(o.loop ? 1 : 0);
        need(count>=2,"Select at least 2 layers for Carousel.");
        var limit=c.duration;
        for(i=0;i<count;++i) {
            l=ls[i];
            need(!l.parent,"Unparent "+l.name+" or precompose it before creating a carousel.");
            need(!l.threeDLayer || !l.autoOrient || l.autoOrient===AutoOrientType.NO_AUTO_ORIENT,"Disable auto-orient on "+l.name+".");
            need(!l.threeDLayer || !l.threeDPerChar,"Precompose per-character 3D text first.");
            need(!tr(l,POS).dimensionsSeparated, "Recombine Position dimensions on "+l.name+" first.");
            need(rig || (!effect(l,SLOT) && !effect(l,FLAT)), "Resolve existing Carousel controls on "+l.name+".");
            available(l,tr(l,POS),CAR);
            for(j=0;j<(l.threeDLayer?ids.length:3);++j) available(l,tr(l,ids[j]),CAR);
            limit=Math.min(limit,Math.max(l.inPoint,l.outPoint));
            need(t>=Math.min(l.inPoint,l.outPoint)-.0001,"Move the playhead inside "+l.name+".");
        }
        var slide=Math.min(duration, (limit-t)/steps);
        need(slide>=c.frameDuration-0.00001,"Move the playhead earlier to fit the carousel.");
        var controls=[
            ["Slide",1],["Layout",layout],["Size",n(o.size,100,1,1000)],["Spacing",n(o.spacing,500,1,30000)],
            ["Vertical",vertical?1:0],["Loop",o.loop?1:0],["Curve",n(o.curve,0,-5000,5000)],
            ["Facing",o.facing==="inward"?1:o.facing==="outward"?2:0],["Tilt",n(o.tilt,0,-360,360)],
            ["Side scale",n(o.sideScale,75,0,500)],["Side opacity",n(o.sideOpacity,50,0,100)],
            ["Grow amount",o.grow?n(o.growAmount,35,0,500):0],["Grow radius",n(o.growRadius,300,1,10000)]
        ];
        if(!rig) {
            rig=c.layers.addNull(c.duration);
            rig.name=CAR+" "+rig.id;
            rig.comment=MARK;rig.label=10;rig.threeDLayer=true;
            tr(rig,POS).setValue([c.width/2,c.height/2,0]);
        }
        for(i=0;i<controls.length;++i) {
            var k=controls[i][0],v=controls[i][1],old=effect(rig,k);
            if(old) {
                need(old.matchName==="ADBE Slider Control", "Rename the conflicting effect "+k+" first.");
                old.remove();
            }
            slider(rig,k,v);
        }
        var slideControl=effect(rig,"Slide")(1);
        for(i=0;i<=steps;++i) key(slideControl,t+i*slide,i+1,o.ease||"smooth");
        var header='var rig=effect("'+LINK+'")(1);\n'+
            'function ctl(n){return rig.effect(n)(1).value;}\n'+
            'var idx=effect("'+SLOT+'")(1).value, total='+count+';\n'+
            'var layout=Math.round(ctl("Layout")), globe=layout===1, orbit=layout<=2, vert=ctl("Vertical")>0.5;\n'+
            'var d=idx-ctl("Slide"), wrap=ctl("Loop")>0.5;\n'+
            'if(wrap&&!orbit)d-=total*Math.floor(d/total+0.5);\n'+
            'var step=ctl("Spacing")*ctl("Size")/100;\n'+
            'var angle=d*Math.PI*2/total, lat=globe?Math.asin((2*idx-1-total)/total):0;\n'+
            'var rad=step*(globe?Math.sqrt(total)/3:0.5/Math.sin(Math.PI/total));\n'+
            'var side=orbit?0.5*(1-Math.cos(angle)):Math.min(1,Math.abs(d));\n';
        var geom='var x=orbit?rad*Math.sin(angle)*Math.cos(lat):d*step;\n'+
            'var y=orbit?rad*Math.sin(lat):ctl("Curve")*d*d;\n'+
            'var z=orbit?-rad*Math.cos(angle)*Math.cos(lat):layout===3?Math.abs(step)*d*d*.24:0;\n';
        var face='var facing=Math.round(ctl("Facing"));\n'+
            'var yaw=orbit?-radiansToDegrees(angle):radiansToDegrees(Math.atan(d*.7));\n'+
            'var pitch=orbit?radiansToDegrees(lat):0;\n'+
            'if(facing===1){yaw+=180; pitch=-pitch;}\n';
        for(i=0;i<count;++i) {
            l=ls[i];
            if(!effect(l,LINK)) {
                if(!l.threeDLayer) slider(l,FLAT,1);
                l.threeDLayer=true;
                var linkFx=l.property(EFFECTS).addProperty("ADBE Layer Control");
                linkFx.name=LINK;linkFx(1).setValue(rig.index);
                slider(l,SLOT,i+1);
            }
            var base=tr(l,POS).valueAtTime(t,true);
            bind(tr(l,POS),CAR,header+geom+"rig.transform.position + (vert?[y,x,z]:[x,y,z]) + (value - ["+base.join(",")+"])");
            bind(tr(l,SCALE),CAR,header+geom+
                'var grow=Math.max(0,1-Math.sqrt(x*x+y*y)/Math.max(1,ctl("Grow radius")));\n'+
                'value*(1+(ctl("Side scale")/100-1)*side)*(1+ctl("Grow amount")/100*grow*grow*(1-side))');
            bind(tr(l,OP),CAR,header+
                'var edge=wrap&&!orbit?clamp((total*.5-Math.abs(d))*4,0,1):1;\n'+
                'value*edge*(1+(ctl("Side opacity")/100-1)*side)');
            bind(tr(l,"ADBE Rotate X"),CAR,header+face+"value+(facing?(vert?-yaw:pitch):0)");
            bind(tr(l,"ADBE Rotate Y"),CAR,header+face+"value+(facing?(vert?-pitch:yaw):0)");
            bind(tr(l,ROT),CAR,header+'value+ctl("Tilt")*(orbit?Math.sin(angle):clamp(d,-1,1))');
            l.selected=false;
        }
        rig.selected=true;
        return "Carousel / "+count+" layers. Adjust Slide on "+rig.name+"."+(slide<duration-.0001?" Timing fitted to layer ends.":"");
    }
    root.cmpAnimate=function(c,ls,o) {
        need(ls && ls.length,"Select one or more layers.");
        var layers=ordered(ls,o.order),duration=n(o.duration,.9,c.frameDuration,600);
        if(o.tool==="sequence") return sequence(c,layers,o,duration);
        if(o.tool==="bounce") return bounce(c,layers,o,duration);
        if(o.tool==="carousel") return carousel(c,layers,o,duration);
        throw Error("Unknown animation tool.");
    };
})($.global);

