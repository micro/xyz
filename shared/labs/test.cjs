const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
module.exports = (folder, globals = {}) => {
  const source = fs.readFileSync(path.join(folder,'scene.js'),'utf8');
  return vm.runInNewContext(source+'\nlab',{sqrt:Math.sqrt,PI:Math.PI,...globals});
};
