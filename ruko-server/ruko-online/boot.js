// Entry point loader. The boot code lives in boot-1.js, boot-2.js and boot-3.js so each part
// stays small; together they run as one script, exactly as this file used to.
const fs=require('fs'),path=require('path'),Module=require('module');
const src=['boot-1.js','boot-2.js','boot-3.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
const m=new Module(__filename,module);
m.filename=__filename;
m.paths=Module._nodeModulePaths(__dirname);
m._compile(src,__filename);
