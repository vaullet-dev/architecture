// Writes every picture that design.js draws into one folder: node write.js <folder>
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const dir = process.argv[2];
if (!dir) { console.error('usage: node write.js <folder>'); process.exit(1); }
const files = require(path.join(__dirname, 'design.js'))();
fs.mkdirSync(dir, { recursive: true });
for (const [name, svg] of Object.entries(files)) {
  fs.writeFileSync(path.join(dir, name), svg);
  console.log(name, Buffer.byteLength(svg), crypto.createHash('sha256').update(svg).digest('hex').slice(0, 16));
}
