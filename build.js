const fs = require('fs');
const path = require('path');

const outputDirectory = path.join(__dirname, 'dist');
const sourceFiles = ['index.html', 'styles.css', 'script.js'];

fs.rmSync(outputDirectory, { recursive: true, force: true });
fs.mkdirSync(outputDirectory, { recursive: true });

sourceFiles.forEach((sourceFile) => {
  fs.copyFileSync(
    path.join(__dirname, sourceFile),
    path.join(outputDirectory, sourceFile)
  );
});

process.stdout.write(`Build created in ${outputDirectory}\n`);