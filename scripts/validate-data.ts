import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import { defaultClassifications, validateCatalog } from '../src/domain/validation';

function records(directory: string): unknown[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? records(path) : entry.name.endsWith('.json') ? [JSON.parse(readFileSync(path, 'utf8')) as unknown] : [];
  });
}
const recipes = records('data/recipes');
const historicalArchives = records('data/assessments');
const ajv = new Ajv2020({ allErrors: true, strictNumbers: true });
for (const [file, values] of [['recipe', recipes], ['historical-assessment', historicalArchives]] as const) {
  const validate = ajv.compile(JSON.parse(readFileSync(`schemas/${file}.schema.json`, 'utf8')));
  for (const value of values) if (!validate(value)) throw new Error(JSON.stringify(validate.errors));
}
const report = validateCatalog({ recipes, historicalArchives, ingredients: records('data/ingredients'),
  parameters: records('data/nutrition-profiles'), assessments: [], classifications: defaultClassifications, dailyTargets: [], plans: [],
}, path => {
  const file = resolve('public', `.${path}`);
  return existsSync(file) && statSync(file).isFile();
});
if (report.errors.length) throw new Error(report.errors.join('\n'));
console.log(`Validated ${recipes.length} recipe(s) and ${historicalArchives.length} historical archive(s).`);
console.log(`${report.readiness.length} readiness gaps (structural validity does not certify nutrition):`);
for (const message of report.readiness) console.log(`- ${message}`);
