# SnowTrail

SnowTrail is a static browser app with SnowPro Core and SnowPro Gen AI study tracks. Learner progress and experiment notes stay in local browser storage.

## Development

- Run npm ci to install the pinned formatter dependency.
- Run npm run format to format the source.
- Run npm run format:check to check formatting.
- Run npm run build to check JavaScript syntax.
- Run npm run dev to serve the static app locally.

Open / for the Core track and /genai.html for Gen AI.

## Deployment

Vercel serves the public directory directly. The build command runs the syntax check. No API server or Snowflake credentials are required to build the site.

## Source layout

- public/index.html and public/genai.html are the two entry points. Both load shared scripts in order.
- public/app.js, public/studio.js, and public/experiments.js implement the legacy library, study studio, and Experiment Lab flows.
- public/course.js, public/ai.js, public/book.js, public/cases.js, and public/more.js contain lesson and exercise content.
- public/coverage.js maps published exam capability statements to lessons.
- public/projects.js, public/forms.js, public/expand.js, and public/labs.js supply interactive practice features.

## Architecture note

The current app uses classic browser scripts, shared top-level names, and inline event handlers. Script order is therefore part of the runtime contract. Keep changes small and avoid reusing global names. The package scripts and formatter make the current code easier to maintain, but this is not yet an ES-module architecture. A gradual migration should move one feature at a time behind explicit module APIs and replace inline handlers with event listeners.
