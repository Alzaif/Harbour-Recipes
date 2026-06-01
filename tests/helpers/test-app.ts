import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRecipesDependencies } from '../../src/bootstrap/create-recipes-dependencies.js';
import { createApp } from '../../src/infrastructure/http/app.js';

export async function createTestApp() {
  const dir = mkdtempSync(join(tmpdir(), 'recipes-test-'));
  const deps = await createRecipesDependencies({
    ...process.env,
    RECIPES_DB_PATH: join(dir, 'test.db'),
    RECIPES_DATA_DIR: dir,
    TRUST_GATEWAY_HEADERS: 'false',
    DEV_USER_ID: 'test-user',
    DEV_USER_EMAIL: 'test@harbour.local',
  });
  const app = createApp(deps);
  return { app, deps };
}
