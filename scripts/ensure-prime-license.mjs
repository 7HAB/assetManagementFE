// Runs after every `npm install` / `npm ci` (the "postinstall" script in package.json).
// The PrimeNG license key lives in src/environments/prime-license.ts, which is git-ignored so the key
// never goes into the repo. If the file isn't there (fresh clone, CI), this creates it with an empty key,
// so the app still builds. Empty key = PrimeNG shows its "Invalid PrimeUI License" badge, nothing else.
import { existsSync, writeFileSync } from 'node:fs';

const file = 'src/environments/prime-license.ts';

if (!existsSync(file)) {
  writeFileSync(
    file,
    "// Your PrimeNG license key. Git-ignored: never commit it.\nexport const PRIME_LICENSE = '';\n",
  );
  console.log(`Created ${file} with an empty PrimeNG license key.`);
}
