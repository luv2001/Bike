#!/usr/bin/env node

'use strict';

const fs = require('fs');
const path = require('path');

const rootDir = process.cwd();

const files = [
  {
    relativePath:
      'node_modules/@react-native/community-cli-plugin/dist/commands/start/attachKeyHandlers.js',
    insertAfter: 'var _util = require("util");\n',
    helper:
      'const styleTextCompat = (formats, text) =>\n' +
      '  (Array.isArray(formats) ? formats : [formats]).reduce(\n' +
      '    (value, format) => (0, _util.styleText)(format, value),\n' +
      '    text,\n' +
      '  );\n',
    matcher: /\(0, _util\.styleText\)\(\[/g,
    replacement: 'styleTextCompat([',
  },
  {
    relativePath:
      'node_modules/@react-native/community-cli-plugin/dist/commands/start/OpenDebuggerKeyboardHandler.js',
    insertAfter: 'var _util = require("util");\n',
    helper:
      'const styleTextCompat = (formats, text) =>\n' +
      '  (Array.isArray(formats) ? formats : [formats]).reduce(\n' +
      '    (value, format) => (0, _util.styleText)(format, value),\n' +
      '    text,\n' +
      '  );\n',
    matcher: /\(0, _util\.styleText\)\(\[/g,
    replacement: 'styleTextCompat([',
  },
  {
    relativePath: 'node_modules/@react-native/community-cli-plugin/dist/utils/version.js',
    insertAfter: 'var _util = require("util");\n',
    helper:
      'const styleTextCompat = (formats, text) =>\n' +
      '  (Array.isArray(formats) ? formats : [formats]).reduce(\n' +
      '    (value, format) => (0, _util.styleText)(format, value),\n' +
      '    text,\n' +
      '  );\n',
    matcher: /\(0, _util\.styleText\)\(\[/g,
    replacement: 'styleTextCompat([',
  },
  {
    relativePath: 'node_modules/react-native/cli.js',
    insertAfter: "const {styleText} = require('util');\n",
    helper:
      'const styleTextCompat = (formats, text) =>\n' +
      '  (Array.isArray(formats) ? formats : [formats]).reduce(\n' +
      '    (value, format) => styleText(format, value),\n' +
      '    text,\n' +
      '  );\n',
    matcher: /styleText\(\[/g,
    replacement: 'styleTextCompat([',
  },
];

function patchFile(config) {
  const filePath = path.join(rootDir, config.relativePath);
  if (!fs.existsSync(filePath)) {
    return {filePath, status: 'missing'};
  }

  const original = fs.readFileSync(filePath, 'utf8');
  let next = original;

  if (!next.includes('const styleTextCompat = (formats, text) =>')) {
    if (!next.includes(config.insertAfter)) {
      return {filePath, status: 'skipped'};
    }
    next = next.replace(config.insertAfter, config.insertAfter + config.helper);
  }

  next = next.replace(config.matcher, config.replacement);

  if (next === original) {
    return {filePath, status: 'unchanged'};
  }

  fs.writeFileSync(filePath, next, 'utf8');
  return {filePath, status: 'patched'};
}

const results = files.map(patchFile);
const skipped = results.filter((result) => result.status === 'skipped');
const patched = results.filter((result) => result.status === 'patched');

if (skipped.length > 0) {
  const skippedFiles = skipped.map((result) => result.filePath).join(', ');
  console.warn('Skipped patching: ' + skippedFiles);
}

if (patched.length > 0) {
  const patchedFiles = patched.map((result) => result.filePath).join(', ');
  console.log('Patched styleText compatibility in: ' + patchedFiles);
} else {
  console.log('styleText compatibility patch already applied.');
}
