const expected = "v24.20.0";
const actual = process.version;
if (actual !== expected) {
  console.error(`\nThis project requires Node.js ${expected}. Current version: ${actual}.\nInstall/switch to Node.js ${expected}, then run npm install again.\n`);
  process.exit(1);
}
console.log(`Node.js version verified: ${actual}`);
