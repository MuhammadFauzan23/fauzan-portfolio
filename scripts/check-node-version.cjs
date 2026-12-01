const expectedMajor = 24;
const actual = process.version;
const actualMajor = Number(actual.slice(1).split(".")[0]);

if (actualMajor !== expectedMajor) {
  console.error(
    `\nThis project requires Node.js ${expectedMajor}.x. Current version: ${actual}.\n` +
    `Install/switch to Node.js ${expectedMajor}.x, then run npm install again.\n`
  );
  process.exit(1);
}

console.log(`Node.js version verified: ${actual}`);
