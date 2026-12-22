// Bundle local sources into one isolated script. Keep the file path stable for CEP workspaces.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=path.join(__dirname,"extension");
const source=f=>fs.readFileSync(path.join(root,f),"utf8").replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n");
const script=[
  '(function () {','"use strict";',
  source("brand.js"),source("host/cursors.js").split("if(typeof $")[0],source("tools.js"),source("preview.js"),source("ui.js"),
  '})();'
].join("\n;\n").replace('(function () {\n;\n','(function () {\n');
if(/<\/script/i.test(script))throw Error("Invalid embedded script");
new Function(script);
const digest=crypto.createHash("sha256").update(script,"utf8").digest("base64");
const doc='<!doctype html>\n<html lang="en"><head>\n<meta charset="utf-8">\n'+
'<meta name="viewport" content="width=device-width, initial-scale=1">\n'+
'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'sha256-'+digest+'\'; img-src data:; connect-src \'none\'; object-src \'none\'">\n'+
'<title>Camel Motion Pack 1.0.0</title><style>'+source("ui.css")+'</style></head>\n'+
'<body><header id="head"><b>Camel Motion Pack 1.0.0</b></header><main id="main"><p id="startup">Loading tools…</p></main><footer id="foot" hidden></footer>\n'+
'<script>'+script+'</script></body></html>\n';
fs.writeFileSync(path.join(root,"index.html"),doc,"utf8");
console.log("Bundled Camel Motion Pack 1.0.0",doc.length);


