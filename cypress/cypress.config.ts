// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { plugin as cypressGrepPlugin } from '@cypress/grep/plugin';
import { defineConfig } from 'cypress';
import { GenerateCtrfReport } from 'cypress-ctrf-json-reporter';
import cypressSplit from 'cypress-split';
import installLogsPrinter from 'cypress-terminal-report/src/installLogsPrinter';
import HtmlOutputProcessor from 'cypress-terminal-report/src/outputProcessor/HtmlOutputProcessor';
import { CompositeCypressEventHandler } from './support/compositeEventHandler';
import { onLaunchBrowser } from './support/launchBrowser';
import { withNormalizedTimeValues } from './support/taskArguments';
import * as tasks from './support/tasks';

let htmlWriter: HtmlOutputProcessor | null = null;
const baseHtmlWriterStyle = `
  body { font-family: monospace; }
  p { margin: 0; padding: 0; }
  pre { display: inline; margin: 0; }
  h2 { margin: 0; font-size: 1.2em; }
`.trim();

// HTML Injection through the CSS hole.
// End previous CSS section, inject charset and title.
// Restart CSS style section
const customHTMLWriterStyle = `
  ${baseHtmlWriterStyle}
  </style>

  <meta charset="utf-8">
  <title>Cypress test results</title>

  <style>
`.trim();

// eslint-disable-next-line import-x/no-default-export
export default defineConfig({
  e2e: {
    // Update default file paths to strip `/cypress/` folder prefix
    supportFile: 'support/e2e.ts',
    specPattern: 'e2e/**/*.cy.{js,jsx,ts,tsx}',
    fixturesFolder: 'fixtures',
    screenshotsFolder: 'reports/screenshots',
    videosFolder: 'reports/videos',
    downloadsFolder: 'downloads',
    video: false,
    defaultCommandTimeout: 20000,
    viewportWidth: 1920,
    viewportHeight: 1080,
    requestTimeout: 20000,
    numTestsKeptInMemory: Number(process.env.CYPRESS_TESTS_KEPT_IN_MEMORY) || 5,
    retries: {
      // Configure retry attempts for `cypress run`
      // Default is 0
      runMode: 2,
      // Configure retry attempts for `cypress open`
      // Default is 0
      openMode: 0,
    },
    experimentalInteractiveRunEvents: true,
    setupNodeEvents(on, config) {
      const compositeEventHandler = new CompositeCypressEventHandler(on);

      const compositeOn = compositeEventHandler.on.bind(
        compositeEventHandler,
      ) as unknown as Cypress.PluginEvents;

      cypressSplit(compositeOn, config);

      on('task', withNormalizedTimeValues(tasks));
      on('before:browser:launch', (browser, options) =>
        onLaunchBrowser(browser, options, config),
      );

      if (process.env.JORE4_CYPRESS_GENERATE_CTRF_REPORT === 'true') {
        // eslint-disable-next-line no-new
        new GenerateCtrfReport({
          on: compositeOn,
          outputFile: 'ctrf-report.json',
          outputDir: 'ctrf',
          appName: 'JORE4',
        });
      }

      cypressGrepPlugin(config);

      installLogsPrinter(on, {
        outputRoot: `${config.projectRoot}/reports/`,
        specRoot: 'e2e',
        outputTarget: {
          'logs|html': function JoreCypressHtmlLogWriter(allMessages) {
            // Initialize actual HTML writer if not yet done.
            htmlWriter ??= new HtmlOutputProcessor(
              this.file,
              this.options,
              customHTMLWriterStyle,
            );

            // Write the (all)logs of an individual test with the html writer.
            htmlWriter.write(allMessages);
          },
        },
      });

      return config;
    },
    expose: {
      CI: process.env.CI,
      CYPRESS: process.env.CYPRESS,
      DISABLE_MAP_TILES:
        process.env.DISABLE_MAP_TILES ?? process.env.CYPRESS_DISABLE_MAP_TILES,
    },
  },
});
