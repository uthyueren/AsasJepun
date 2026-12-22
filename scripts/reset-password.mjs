// Makes a new admin password. Run:  node scripts/reset-password.mjs
// The password itself never leaves this computer: only its scrambled form is printed.
import { createHash } from 'node:crypto';
import readline from 'node:readline';

function ask(question) {
  return new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.question(question, answer => { rl.close(); console.log(); resolve(answer); });
    rl._writeToOutput = text => { if (text.includes(question)) process.stdout.write(question); }; // hides typing
  });
}

const password = await ask('New password (at least 12 characters, typing stays hidden): ');
if (password.length < 12) {
  console.log('Too short. Use at least 12 characters, for example four random words. Nothing was changed.');
  process.exit(1);
}
if (password !== await ask('Type it again: ')) {
  console.log('The two did not match. Nothing was changed.');
  process.exit(1);
}

const hash = createHash('sha256').update(password).digest('hex');
console.log(`Copy the next line into the Cloudflare D1 console and press Execute:

UPDATE admin_users SET password_hash = '${hash}' WHERE id = 1;
`);
