(function(G){
    // Keep a previous panel's cursor library intact in a shared ExtendScript engine.
    var previous=G.MD_POINTERS, art;
    try{
        $.evalFile(new File(new File($.fileName).parent.fsName+"/cursors.js"));
        art=G.MD_POINTERS;
    }finally{
        G.MD_POINTERS=previous;
    }
    function rgb(s){
        var n=parseInt(s.substr(1),16);
        return [(n>>16)/255,(n>>8&255)/255,(n&255)/255];
    }
    function path(parent,pts,closed,stroke,width,fill) {
        var g=parent.addProperty("ADBE Vector Group").property("ADBE Vectors Group");
        var shape=new Shape();shape.vertices=pts;shape.closed=closed;
        g.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(shape);
        if(fill)g.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(fill);
        var ink=g.addProperty("ADBE Vector Graphic - Stroke");
        ink.property("ADBE Vector Stroke Color").setValue(stroke);
        ink.property("ADBE Vector Stroke Width").setValue(width);
        ink.property("ADBE Vector Stroke Line Join").setValue(2);
        ink.property("ADBE Vector Stroke Line Cap").setValue(2);
    }
    function key(p,t,v,e){
        p.setValueAtTime(t,v);
        if(e==='linear')return;
        var a=[new KeyframeEase(0,60)], b=[new KeyframeEase(0,60)];
        if(!p.isSpatial) {
            var dim=p.propertyValueType===PropertyValueType.ThreeD?3:2;
            while(a.length<dim){a.push(a[0]);b.push(b[0]);}
        }
        p.setTemporalEaseAtKey(p.nearestKeyIndex(t),a,b);
    }
    function pointer(c,ls,o){
        var t=c.time, d=Math.max(o.duration || .55,2*c.frameDuration);
        var l=c.layers.addShape(), def=art[o.style]||art.windows;
        l.name="CMP Cursor / "+o.style;
        l.inPoint=t;
        var v=l.property("ADBE Root Vectors Group"), edge=rgb(o.stroke||"#17171c");
        path(v,def.outline,true,edge,3.3,rgb(o.color||"#ffffff"));
        if(def.lines)for(var k=0;k<def.lines.length;k++)path(v,def.lines[k],false,edge,2.9);
        l.anchorPoint.setValue(def.tip);
        var pts=[];
        for(var i=0;i<ls.length;i++){
            var layer=ls[i],r=layer.sourceRectAtTime(t,false);
            var target=layer.sourcePointToComp([r.left+r.width/2,r.top+r.height/2]);
            pts.push([target[0],target[1]]);
        }
        if(!pts.length)pts.push([c.width/2,c.height/2]);
        var s=(o.size||56)*100/56;
        l.scale.setValue([s,s]);
        if(o.move)key(l.position,t,[pts[0][0]-o.travel,pts[0][1]+o.travel*.4],o.ease);
        var dt=t;
        for(i=0;i<pts.length;i++){
            if(i||o.move)dt+=d;
            key(l.position,dt,pts[i],o.ease);
            if(o.click){
                var h=3*c.frameDuration;
                key(l.scale,dt,[s,s]);key(l.scale,dt+h,[s*.77,s*.77]);key(l.scale,dt+h*2,[s,s]);
                dt+=h*2;
                if(i<pts.length-1)key(l.position,dt,pts[i],o.ease);
            }
        }
        for(i=0;i<ls.length;i++)ls[i].selected=false;
        l.selected=true;
        return dt>=c.duration?"Cursor dibuat. Perpanjang comp untuk melihat akhir gerak.":"Cursor dibuat.";
    }
    function control(l,kind,n,value){
        var a=l.property("ADBE Effect Parade"),p=a.property(n);
        if(!p){p=a.addProperty(kind);p.name=n;}
        p(1).setValue(value);
    }
    function hover(c,ls,o){
        var driver=null,targets=[],i,l;
        for(i=1;i<=c.numLayers;i++){
            l=c.layer(i);
            if(o.driver && l.id===Number(o.driver)){driver=l;break;}
            if(!o.driver && !driver && l.name.indexOf("CMP Cursor / ")===0)driver=l;
        }
        if(!driver)throw Error("Pilih Hovering layer atau buat Cursor dulu.");
        var keys=["ADBE Scale","ADBE Rotate Z","ADBE Position"];
        var vals=[o.scale?o.scaleBy:0,o.rotate?o.degrees:0,o.move?o.shift:0];
        if(!vals[0]&&!vals[1]&&!vals[2]&&!o.depth)throw Error("Pilih Scale, Rotation, Position atau 3D.");
        for(i=0;i<ls.length;i++){
            l=ls[i];if(l===driver)continue;
            for(var p=driver.parent;p;p=p.parent)if(p===l)throw Error("Hovering layer tidak boleh menjadi child target.");
            if(l.position.dimensionsSeparated && (o.move||o.depth))throw Error("Gabungkan dimensi Position di "+l.name+".");
            for(var j=0;j<3;j++){
                var prop=l.transform.property(keys[j]);
                if((vals[j]||(j===2&&o.depth))&&prop.expression && prop.expression.indexOf("// CMP Hover")!==0)
                    throw Error("Expression sudah ada pada "+l.name+" / "+prop.name+".");
            }
            targets.push(l);
        }
        if(!targets.length)throw Error("Pilih layer yang merespons kursor.");
        for(i=0;i<targets.length;i++){
            l=targets[i];if(o.depth)l.threeDLayer=true;
            control(l,"ADBE Layer Control","CMP Hover / Driver",driver.index);
            control(l,"ADBE Slider Control","CMP Hover / Radius",o.radius||250);
            for(j=0;j<3;j++){
                var enabled=vals[j]||(j===2&&o.depth);
                if(!enabled){
                    var prev=l.transform.property(keys[j]);
                    if(prev.expression&&prev.expression.indexOf("// CMP Hover")===0)prev.expression="";
                    continue;
                }
                var label="CMP Hover / "+["Scale","Angle","Lift"][j];
                control(l,"ADBE Slider Control",label,vals[j]);
                if(j===2&&o.depth)control(l,"ADBE Slider Control","CMP Hover / Z",o.z);
                var expr="// CMP Hover\nvar D=effect('CMP Hover / Driver')(1),out=value;\nif(D){\n"+
                    "var A=D.toComp(D.anchorPoint),B=toComp(anchorPoint);\n"+
                    "var d=length([A[0],A[1]],[B[0],B[1]]), u=ease(d,0,Math.max(1,effect('CMP Hover / Radius')(1)),1,0);\n"+
                    "var k=effect('"+label+"')(1)*u;\nout=";
                if(j===0)expr+="value*(1+k/100)";
                else if(j===1)expr+="value+k";
                else expr+="value+[0,-k"+(l.threeDLayer?(o.depth?",-u*effect('CMP Hover / Z')(1)":",0"):"")+"]";
                prop=l.transform.property(keys[j]);prop.expression=expr+";\n}\nout;";
                if(prop.expressionError)throw Error(prop.expressionError);
            }
        }
        return "Hover aktif pada "+targets.length+" layer.";
    }
    G.cmpInteraction=function(c,ls,o){return o.tool==="cursor"?pointer(c,ls,o):hover(c,ls,o);};
})($.global);
