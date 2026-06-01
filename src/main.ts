import { serve } from '@hono/node-server';
import { createRecipesDependencies } from './bootstrap/create-recipes-dependencies.js';
import { createApp } from './infrastructure/http/app.js';

const deps = await createRecipesDependencies();
const app = createApp(deps);

serve(
  {
    fetch: app.fetch,
    port: deps.config.PORT,
  },
  (info) => {
    console.log(`harbour-recipes listening on http://127.0.0.1:${info.port}`);
  },
);
