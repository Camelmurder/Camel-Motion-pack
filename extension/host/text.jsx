/* Camel Motion Pack for After Effects | Text
   The caller provides one undo group. Time is driven by a native, keyed Progress
   slider, so the animation still works after the panel has been removed. */
(function () {
    function checkedNumber(value, fallback, min, max) {
        var n = Number(value);
        return value === undefined || !isFinite(n) ? fallback : Math.min(max, Math.max(min, n));
    }
    function quoted(v) {
        return '"' + String(v || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"')
            .replace(/\r/g, "\\r").replace(/\n/g, "\\n").replace(/\u2028/g, "\\u2028")
            .replace(/\u2029/g, "\\u2029") + '"';
    }
    function source(l) {
        return l.property("ADBE Text Properties").property("ADBE Text Document");
    }
    function unitId(unit) {
        return unit === "lines" ? 4 : unit === "words" ? 3 : 2;
    }
    function easeCode(o) {
        switch (o.ease) {
            case "in": return "p=p*p*p;";
            case "out": return "p=1-Math.pow(1-p,3);";
            case "linear": return "";
            default: return "p=p*p*(3-2*p);";
        }
    }
    function keyedProgress(c,l,o) {
        var fx = l.property("ADBE Effect Parade"), title = "CMP " + o.tool + " progress";
        var n = 1, label = title;
        while (fx.property(label)) { label = title + " " + (++n); }
        var control = fx.addProperty("ADBE Slider Control");
        control.name = label;
        var p = control.property(1);
        p.setValueAtTime(c.time,0);
        p.setValueAtTime(c.time+checkedNumber(o.duration,1,c.frameDuration,3600),100);
        p.setInterpolationTypeAtKey(1,KeyframeInterpolationType.LINEAR,KeyframeInterpolationType.LINEAR);
        p.setInterpolationTypeAtKey(2,KeyframeInterpolationType.LINEAR,KeyframeInterpolationType.LINEAR);
        return "var cmp=effect(" + quoted(label) + ")(1);\nvar p=Math.max(0,Math.min(1,cmp.value/100));\n";
    }
    function animator(l,title) {
        var a = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
        a.name = "CMP " + title;
        return a;
    }
    function amount(anim,unit,code) {
        var sel = anim.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
        sel.property("ADBE Text Range Type2").setValue(unitId(unit));
        sel.property("ADBE Text Expressible Amount").expression = code;
    }
    function animate(l,o,progress) {
        var style = o.style || "rise", a = animator(l,style), props = a.property("ADBE Text Animator Properties");
        function add(key,val) { props.addProperty("ADBE Text "+key).setValue(val); }
        var d = checkedNumber(o.distance,64,0,500);
        var stagger = checkedNumber(o.stagger,60,0,95)/100;
        var unit = (style === "lines") ? "lines" : o.unit;
        var clock = progress + "var i=(textTotal>1)?(textIndex-1)/(textTotal-1):0;\n";
        if (style === "random") { clock += "seedRandom(textIndex,true);i=random();\n"; }
        if (o.reverse) { clock += "if(textTotal>1){i=1-i;}\n"; }
        clock += "var s=textTotal>1?"+stagger+":0;\np=Math.max(0,Math.min(1,(p-i*s)/(1-s)));\n" + easeCode(o);
        if (style === "pop" || o.bounce) { clock += "\np=1+2.70158*Math.pow(p-1,3)+1.70158*Math.pow(p-1,2);"; }
        switch (style) {
            case "rise": case "lines": add("Position 3D",[0,d,0]); break;
            case "fall": add("Position 3D",[0,-d,0]); break;
            case "left": add("Position 3D",[-d,0,0]); break;
            case "right": add("Position 3D",[d,0,0]); break;
            case "pop": case "scale": add("Scale 3D",[0,0,100]); break;
            case "stretch": add("Scale 3D",[100,0,100]); break;
            case "shrink": add("Scale 3D",[175,175,100]); break;
            case "spin": add("Rotation",-95); break;
            case "flip": add("Scale 3D",[-100,100,100]); break;
            case "blur": break;
            case "tracking": add("Tracking Amount",d); break;
            case "swing": add("Rotation",35); add("Position 3D",[d/3,-d,0]); break;
            case "skew": add("Skew",-42); add("Position 3D",[d,0,0]); break;
            case "scramble": add("Character Offset",38); break;
        }
        var b = checkedNumber(o.blur,0,0,200);
        if (style==="blur" && !b) { b=Math.max(24,d*0.45); }
        if (b) { add("Blur",[b,b]); }
        add("Opacity",0);
        amount(a,unit,clock+"\n"+(o.mode === "out" ? "p*100;" : "(1-p)*100;"));
    }
    function typing(l,o,progress) {
        var cursor = o.caret === "none" ? "" : (o.caret || "|");
        var grouping = o.unit==="words" ? "/(?:^\\s*)?\\S+\\s*/g" : "/[\\uD800-\\uDBFF][\\uDC00-\\uDFFF]|[\\s\\S]/g";
        var speed = checkedNumber(o.speed,1,0.1,12);
        var code = progress + easeCode(o) +
            "\nvar body=value.toString(), letters=body.match("+grouping+")||[];\n" +
            "var len=Math.round(letters.length*" + (o.mode === "out" ? "(1-p)" : "p") + ");\n" +
            "var elapsed=time-cmp.key(1).time, active=(elapsed>=0&&time<cmp.key(cmp.numKeys).time);\n" +
            "var caret=(active" + (o.blink === false ? "" : "&&elapsed*"+speed+"%1<0.6") + ")?" + quoted(cursor) + ":'';\n" +
            "letters.slice(0,len).join('')+caret;";
        source(l).expression = code;
    }
    function counter(l,o,progress) {
        var sep = o.separator === "none" ? "" : o.separator || ",";
        var from = checkedNumber(o.from,0,-1e12,1e12), to = checkedNumber(o.to,100,-1e12,1e12);
        var code = progress + easeCode(o) + "\nvar n=" + from + "+(" + (to-from) + ")*p;\n" +
            "var parts=Math.abs(n).toFixed(" + Math.round(checkedNumber(o.decimals,0,0,6)) + ").split('.');\n" +
            "var s=parts[0], digits='';\n" +
            "for(var j=0;j<s.length;j++){\n" +
            "  if(j>0&&(s.length-j)%3===0){digits+=" + quoted(sep) + ";}\n  digits+=s.charAt(j);\n}\n" +
            "if(parts.length>1){digits+=" + quoted(sep==="."?",":".") + "+parts[1];}\n" +
            quoted(o.prefix) + "+(n<0&&Number(parts.join('.'))>0?'-':'')+digits+" + quoted(o.suffix) + ";";
        source(l).expression = code;
    }
    function partsFor(l,unit) {
        var doc = source(l).value, s = doc.text, parts;
        if (unit === "words") { parts = s.match(/\S+/g)||[]; }
        else if (unit === "lines") {
            parts = s.split(/\r\n?|\n/);
            if (doc.composedLineCount && doc.composedLineCount !== parts.length) {
                parts = [];
                for (var k=0;k<doc.composedLineCount;k++) { parts.push("Line "+(k+1)); }
            }
        } else { parts = s.match(/[\uD800-\uDBFF][\uDC00-\uDFFF]|\S/g)||[]; }
        return parts;
    }
    function explode(c,l,o,parts) {
        var unit=o.unit, distance=checkedNumber(o.amount,500,0,2000);
        // Keep full shaping and layout on each copy, including kerning, tracking and paragraph alignment.
        for (var j=0;j<parts.length;j++) {
            var layer = l.duplicate();
            layer.name = "CMP " + (j+1) + " | " + parts[j].substr(0,48);
            var a = animator(layer,"isolate " + (j+1));
            a.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity").setValue(0);
            amount(a,unit,"textIndex==="+(j+1)+"?0:100;");
            if (distance) {
                // Golden-angle spacing keeps the directions distinct even for long words.
                var theta=(j+1)*2.3999632297, r=distance*(.8+.2*Math.cos((j+1)*4.1));
                var fly=animator(layer,"scatter");
                fly.property("ADBE Text Animator Properties").addProperty("ADBE Text Position 3D")
                    .setValue([Math.cos(theta)*r,Math.sin(theta)*r,0]);
                amount(fly,unit,keyedProgress(c,layer,o)+easeCode(o)+"\n"+(o.mode==="in"?"(1-p)*100;":"p*100;"));
            }
            layer.selected = false;
        }
        l.enabled=false;
        l.selected=false;
    }
    $.global.cmpText = function(c,ls,o) {
        var i,l,doc,count=0,parts=[];
        if (!ls || !ls.length) { throw Error("Select a text layer."); }
        for (i=0;i<ls.length;i++) {
            l=ls[i];
            if (!l.property("ADBE Text Properties") || l.locked) { throw Error("Select unlocked text layers only."); }
            doc=source(l);
            if (o.tool!=="text" && (doc.numKeys || doc.expression)) {
                throw Error(l.name+" has Source Text animation. Select static text.");
            }
            if (o.tool==="explode") {
                if (!l.enabled || l.isTrackMatte || l.hasTrackMatte) {
                    throw Error("Select visible text without a track matte.");
                }
                parts[i]=partsFor(l,o.unit);
                if (!parts[i].length) { throw Error("Enter text before splitting."); }
                count+=parts[i].length;
                if (count>150) { throw Error("Split up to 150 pieces at once."); }
            }
        }
        for (i=0;i<ls.length;i++) {
            l=ls[i];
            if (o.tool==="explode") { explode(c,l,o,parts[i]); }
            else {
                var progress=keyedProgress(c,l,o);
                if (o.tool==="text") { animate(l,o,progress); }
                if (o.tool==="typing") { typing(l,o,progress); }
                if (o.tool==="counter") { counter(l,o,progress); }
            }
        }
        if (o.tool==="explode") { return count+" pieces created. Original hidden."; }
        return "Applied to " + ls.length + " text layer" + (ls.length===1 ? "." : "s.");
    };
})();

