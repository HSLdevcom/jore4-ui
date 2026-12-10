/* eslint-disable no-console */

// Original code from: https://www.cypress.io/blog/generate-high-resolution-videos-and-screenshots

// let's increase the browser window size when running headlessly
// this will produce higher resolution images and videos
// https://on.cypress.io/browser-launch-api

function isChrome(browser: Cypress.Browser) {
  return browser.name === 'chrome' || browser.name === 'chrome-for-testing';
}

const disableGPULaunchOption = '--disable-gpu';

/**
 * Cypress might want to disable HW acceleration, but we need that for WebGL
 * support which is mandatory for the Map to work in Jore. Remove the disabling
 * launch option arg.
 *
 * @param launchOptions
 */
function dontDisableGPU(
  launchOptions: Cypress.BeforeBrowserLaunchOptions,
): Cypress.BeforeBrowserLaunchOptions {
  if (launchOptions.args.includes(disableGPULaunchOption)) {
    console.log(
      "Cypress has disabled GPU acceleration in the browser's launch optiopns. But we need GPU for the map. Re-enable and hope fot the best 🤞",
    );

    return {
      ...launchOptions,
      args: launchOptions.args.filter((arg) => arg !== disableGPULaunchOption),
    };
  }

  return launchOptions;
}

/**
 * By default, Software OpenGL is disabled in Chrome, but in CI we don't have
 * access to a real GPU which could perform the OpenGL operations needed by
 * WebGL / The map library. Depending on the actual CI env we might have some
 * other virtual GPU already doing the software rendering, but whether Chrome
 * like that or not can change.
 *
 * @param browser
 * @param launchOptions
 * @param config
 */
function enableSoftwareRenderingOnCI(
  browser: Cypress.Browser,
  launchOptions: Cypress.BeforeBrowserLaunchOptions,
  config: Cypress.PluginConfigOptions,
): Cypress.BeforeBrowserLaunchOptions {
  if (isChrome(browser) && config.expose.ci === true) {
    console.log(
      'Running in CI with Chrome: enabling software OpenGL rendering to ensure we have access to WebGL APIs.',
    );
    return {
      ...launchOptions,
      args: launchOptions.args.concat([
        '--enable-unsafe-swiftshader',
        '--use-gl=angle',
        '--use-angle=swiftshader-webgl',
      ]),
    };
  }

  return launchOptions;
}

/**
 * The browser width and height we want to get our screenshots and videos
 * will be of that resolution. + Normal launch options
 *
 * @param width
 * @param height
 * @param browser
 * @param launchOptions
 */
function setHeadlessBrowserScreenSizeLaunchOptions(
  width: number,
  height: number,
  browser: Cypress.Browser,
  launchOptions: Cypress.BeforeBrowserLaunchOptions,
): Cypress.BeforeBrowserLaunchOptions {
  console.log('Setting the browser window size to %d x %d', width, height);

  if (isChrome(browser)) {
    return {
      ...launchOptions,
      args: launchOptions.args
        .filter(
          (arg) =>
            !(
              arg.startsWith('--window-size') ||
              arg.startsWith('--force-device-scale-factor')
            ),
        )
        .concat(
          `--window-size=${width},${height}`,
          // force screen to be non-retina and just use our given resolution
          '--force-device-scale-factor=1',
        ),
    };
  }

  if (browser.name === 'electron') {
    return {
      ...launchOptions,
      preferences: {
        ...launchOptions.preferences,
        // might not work on CI for some reason
        width,
        height,
      },
    };
  }

  if (browser.name === 'firefox') {
    return {
      ...launchOptions,
      args: launchOptions.args.concat(`--width=${width}`, `--height=${height}`),
    };
  }

  return launchOptions;
}

function applyScreenSizeOptions(
  browser: Cypress.Browser,
  launchOptions: Cypress.BeforeBrowserLaunchOptions,
): Cypress.BeforeBrowserLaunchOptions {
  console.log(
    'Launching browser %s | is headless? %s',
    browser.name,
    browser.isHeadless,
  );

  if (!browser.isHeadless) {
    console.log('Not headless - Launching with default screen size options!');
    return launchOptions;
  }

  const rawWidth = process.env.CYPRESS_SCREEN_WIDTH;
  const rawHeight = process.env.CYPRESS_SCREEN_HEIGHT;
  const width = Number(rawWidth);
  const height = Number(rawHeight);

  if (Number.isInteger(width) && Number.isInteger(height)) {
    console.log(
      'Headless - Found proper width and height - Launching with custom size!',
    );
    return setHeadlessBrowserScreenSizeLaunchOptions(
      width,
      height,
      browser,
      launchOptions,
    );
  }

  if (rawWidth || rawHeight) {
    throw new Error(
      `Cannot launch headless browser! Found invalid screen size env variables: CYPRESS_SCREEN_WIDTH=${rawWidth} | CYPRESS_SCREEN_HEIGHT=${rawHeight}`,
    );
  }

  console.log('Headless - Launching with default screen size options!');
  return launchOptions;
}

// Set the browser into reduced motion mode.
// Prevents flakyness in map tests by disabling map panning/zooming animations.
function applyReducedMotionOptions(
  browser: Cypress.Browser,
  launchOptions: Cypress.BeforeBrowserLaunchOptions,
): Cypress.BeforeBrowserLaunchOptions {
  if (isChrome(browser)) {
    return {
      ...launchOptions,
      args: launchOptions.args.concat('--force-prefers-reduced-motion'),
    };
  }

  if (browser.name === 'firefox') {
    return {
      ...launchOptions,
      preferences: {
        ...launchOptions.preferences,
        'ui.prefersReducedMotion': 1,
      },
    };
  }

  return launchOptions;
}

export function onLaunchBrowser(
  browser: Cypress.Browser,
  launchOptions: Cypress.BeforeBrowserLaunchOptions,
  config: Cypress.PluginConfigOptions,
): Cypress.BeforeBrowserLaunchOptions {
  const withGPUAcceleration = dontDisableGPU(launchOptions);
  const withAnyOpenGL = enableSoftwareRenderingOnCI(
    browser,
    withGPUAcceleration,
    config,
  );
  const withScreenSize = applyScreenSizeOptions(browser, withAnyOpenGL);
  const withReducedMotion = applyReducedMotionOptions(browser, withScreenSize);

  console.log('Launching browser with options:', {
    browser,
    launchOptions: withReducedMotion,
  });

  return withReducedMotion;
}

export function registerBrowserLaunchHook() {
  console.log('Registering custom browser launcher hook!');
}
