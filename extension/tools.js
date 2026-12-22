"use strict";
const categories=[
 ["Text","text",["text","typing","explode","counter"]],
 ["Motion","play",["sequence","bounce","carousel"]],
 ["Wipes","swap",["wipe","reveal","pixel"]],
 ["Pointer","arrow",["cursor","hover"]],
 ["Style","appearance",["glass","gradient"]]
];
const names={text:"Text Animation",typing:"Typing",explode:"Exploder",counter:"Counter",sequence:"UI Sequence",bounce:"Bounce",carousel:"Carousel",wipe:"Wipe Reveal",reveal:"Gradient Reveal",pixel:"Pixel Wipe",cursor:"Cursor",hover:"Hover",glass:"Glass",gradient:"Gradient"};
const styles={rise:"Rise",fall:"Drop",scramble:"Scramble",stretch:"Stretch Up",fade:"Fade",left:"From Left",right:"From Right",scale:"Scale Up",shrink:"Zoom Out",blur:"Blur In",spin:"Rotate In",tracking:"Tracking In",random:"Random Fade",lines:"Lines Rise",pop:"Pop",skew:"Skew In",flip:"Flip",swing:"Swing"};
const pointers={hand:"Pointing hand",windows:"Classic arrow",arrow:"Soft arrow",grab:"Grab"};
const swatches=[["#620622","#ff344e"],["#157c81","#89eac8"],["#7720ff","#fd59aa"],["#192863","#39acfc"],["#064737","#c2fa52"],["#1b1b22","#efefef"],["#5629f6","#6fe7ff"],["#fd3423","#ffd11a"],["#14316b","#ff65c9"],["#04bba5","#fff6a5"],["#3c3c51","#a4adb9"],["#0c1633","#3055a3"]];
const range=(id,label,value,min,max,step=1,suffix="",show)=>({id,label,value,min,max,step,suffix,type:"range",show}),
 keys=(id,label,value,set,show)=>({id,label,value,set,type:"keys",show}),
 toggle=(id,label,value=false,show)=>({id,label,value,type:"bool",show}),
 input=(id,label,value,type="text",show)=>({id,label,value,type,show}),
 title=(label,show)=>({label,type:"title",show}),info=label=>({label,type:"note"}),
 time=(v=.9,l="Duration",show)=>range("duration",l,v,.05,6,.05,"s",show),
 ease=keys("ease","Easing","smooth",{smooth:"Smooth",in:"In",out:"Out",linear:"Linear"}),
 units=keys("unit","Split by","chars",{chars:"Letter",words:"Word",lines:"Line"}),
 mode=keys("mode","Animate","in",{in:"In",out:"Out"}),
 direction=keys("direction","Direction","right",{left:"Left",right:"Right",up:"Up",down:"Down"}),
 order=keys("order","Order","selection",{selection:"Selection",top:"Top",bottom:"Bottom",reverse:"Reverse"}),
 colors=[title("Colors"),input("fromColor","Start","#620622","color"),input("toColor","End","#ff344e","color"),{type:"palette",label:"Presets"}];
const defs={

 text:[{...units,show:o=>o.style!=="lines"},mode,toggle("bounce","Bounce"),
 range("distance","Amount",40,0,300,1,"px",o=>["rise","fall","left","right","lines","tracking","skew","swing"].includes(o.style)),
 range("stagger","Stagger",60,0,95,1,"%"),time(.7),range("blur","Blur",0,0,90,1,"px"),toggle("reverse","Reverse order"),ease],
 typing:[keys("unit","Type by","chars",{chars:"Letter",words:"Word"}),mode,time(1.5),
 keys("caret","Caret","|",{"|":"|","_":"_","▌":"▌",none:"Off"}),toggle("blink","Blink",true,o=>o.caret!=="none"),
 range("speed","Blink speed",1,.25,6,.25,"/s",o=>o.blink&&o.caret!=="none"),ease],
 explode:[units,{...mode,value:"out"},range("amount","Amount",500,0,2000,5,"px"),time(1.2),ease,info("Creates separate layers and hides the original. Set Amount to 0 to split in place.")],
 counter:[input("from","Count from",0,"number"),input("to","Count to",1000,"number"),keys("separator","Thousands",",",{",":"1,000",".":"1.000"," ":"1 000",none:"1000"}),range("decimals","Decimals",0,0,6),input("prefix","Prefix",""),input("suffix","Suffix",""),time(2),ease],
 sequence:[toggle("fade","Opacity",true),toggle("move","Position",true),title("Timing"),time(),range("staggerSec","Stagger",.1,0,2,.01,"s"),mode,order,ease,title("Motion"),
 {...direction,value:"up",show:o=>o.move},range("amount","Amount",6,0,100,.5,"%",o=>o.move),range("startScale","Start scale",100,1,200,1,"%"),toggle("bounce","Bounce"),title("Extras"),toggle("threeD","3D"),toggle("colorize","Color"),input("color","Tint","#e82440","color",o=>o.colorize)],
 bounce:[keys("property","Animate","scale",{scale:"Scale",x:"X",y:"Y",rotation:"Rotation"}),range("amplitude","Amount",4.5,.5,200,.5,""),time(),range("frequency","Frequency",3,.5,12,.25,"/s"),range("decay","Damping",6,1,12,.5),mode],
 carousel:[keys("layout","","sphere",{sphere:"Sphere",ring:"Ring",arc:"Arc",strip:"Strip"}),range("size","Size",100,10,350,1,"%"),keys("facing","Facing","screen",{inward:"Inward",outward:"Outward",screen:"Screen"}),title("Grow zone"),toggle("grow","Grow zone"),range("growRadius","Radius",300,10,1500,5,"px",o=>o.grow),range("growAmount","Amount",35,0,200,1,"%",o=>o.grow),title("Layout"),range("spacing","Spacing",500,10,2000,5,"px"),keys("axis","Axis","x",{x:"Horizontal",y:"Vertical"}),range("curve","Curve",0,-800,800,5,"px",o=>["arc","strip"].includes(o.layout)),range("tilt","Tilt",0,-90,90,1,"°"),range("sideScale","Side scale",75,1,150,1,"%"),range("sideOpacity","Side opacity",50,0,100,1,"%"),title("Motion"),time(.9,"Time per slide"),toggle("loop","Loop"),order,ease],
 wipe:[direction,mode,time(1),range("feather","Feather",20,0,500,1,"px"),ease],
 reveal:[direction,mode,time(.8),range("softness","Feather",30,0,100,1,"%"),...colors,ease],
 pixel:[keys("mode","Wipe","in",{in:"In",out:"Out",both:"In & Out"}),direction,time(1.3),range("size","Pixel size",36,4,200,1,"px"),range("randomness","Ragged edge",60,0,100,1,"%"),range("softness","Softness",35,0,100,1,"%"),title("Color"),toggle("colorize","Color pixels"),input("color","Color","#72ddff","color",o=>o.colorize),...["band","opacity","glow"].map((k,i)=>range(k,["Color band","Opacity","Glow"][i],[35,85,40][i],k==="band"?1:0,100,1,"%",o=>o.colorize)),ease,info("Drag the layer marker to retime the wipe. In & Out ends at the layer out point.")],
 cursor:[input("color","Fill","#ffffff","color"),input("stroke","Stroke","#111116","color"),range("size","Size",56,10,300,1,"px"),toggle("move","Move in",true),range("travel","Travel",200,0,1000,5,"px",o=>o.move),toggle("click","Click",true),time(.55,"Travel time"),keys("ease","Easing","smooth",{smooth:"Smooth",linear:"Linear"}),info("Select targets in order, or leave the selection empty to place the cursor in the center.")],
 hover:[input("driver","Hovering layer","","driver"),range("radius","Radius",250,1,1000,1,"px"),title("Animate"),toggle("scale","Scale",true),range("scaleBy","Amount",30,-90,200,1,"%",o=>o.scale),toggle("rotate","Rotation"),range("degrees","Angle",12,-180,180,1,"°",o=>o.rotate),toggle("move","Position"),range("shift","Lift",40,-600,600,1,"px",o=>o.move),title("Depth"),toggle("depth","3D"),range("z","Z position",300,-800,800,1,"px",o=>o.depth),info("Select the responding layers. Move the driver in your comp to trigger the effect.")],
 glass:[range("blur","Blur",32,0,160,1,"px"),input("tint","Tint","#ffffff","color"),range("opacity","Opacity",18,0,100,1,"%"),range("border","Rim",2,0,12,.25,"px"),info("Select a 2D shape or graphic above the background to frost.")],
 gradient:[keys("style","","linear",{linear:"Linear",radial:"Radial",center:"Center"}),range("angle","Angle",180,0,360,1,"°"),...colors,range("blend","Blend with original",0,0,100,1,"%")]
};
function optionsFor(tool,style){
 const data={tool};
 for(const d of defs[tool])if(d.id)data[d.id]=d.value;
 if(style)data.style=style;
 if(tool==="cursor"&&style==="arrow"){data.color="#111116";data.stroke="#111116"}
 return data;
}


