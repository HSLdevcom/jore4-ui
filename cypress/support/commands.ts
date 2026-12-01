// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

import { HasuraEnvironment } from '@hsl/jore4-test-db-manager/dist/CypressSpecExports';
import { formatShortDate } from '../utils/time';
import { mockMapTileServerReponses } from './mockMapTileServerReponses';

const wordsThatMeanTrue = ['true', 'on', 'yes'];

function isTrue(value: unknown) {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();

    if (wordsThatMeanTrue.includes(normalized)) {
      return true;
    }
  }

  return Number(value) > 0;
}

function isEnvExposedTrue(envName: string) {
  return isTrue(Cypress.expose(envName));
}

function getHasuraEnvironment() {
  if (!isEnvExposedTrue('CI') && isEnvExposedTrue('CYPRESS')) {
    return HasuraEnvironment.e2e;
  }
  return HasuraEnvironment.default;
}

Cypress.Commands.add('getByTestId', (selector, options) => {
  return cy.get(`[data-testid="${selector}"]`, options);
});

Cypress.Commands.add(
  'findByTestId',
  { prevSubject: 'element' },
  (subject, selector) => {
    // NOTE: `find` is "child" command and thus has to be defined differently than
    // "parent" commands. See cypress docs for more info: https://docs.cypress.io/api/cypress-api/custom-commands#Child-Commands
    return cy.wrap(subject).find(`[data-testid="${selector}"]`);
  },
);

Cypress.Commands.add(
  'clearAndType',
  { prevSubject: 'element' },
  (subject, text) => {
    cy.wrap(subject).scrollIntoView();
    cy.wrap(subject).clear();
    cy.wrap(subject).type(text);
    return cy.wrap(subject);
  },
);

Cypress.Commands.add(
  'inputDateValue',
  { prevSubject: 'element' },
  (subject, date: Temporal.PlainDate) => {
    cy.wrap(subject).scrollIntoView();
    cy.wrap(subject).clear();
    cy.wrap(subject).type(date.toString());
    return cy.wrap(subject);
  },
);

Cypress.Commands.add(
  'scrollIntoViewAndClick',
  { prevSubject: 'element' },
  (subject) => {
    cy.wrap(subject).scrollIntoView();
    cy.wrap(subject).click();
  },
);

Cypress.Commands.add(
  'shouldHaveText',
  { prevSubject: true },
  (subject, expectedText) => {
    cy.wrap(subject).should('have.text', expectedText);
  },
);

Cypress.Commands.add(
  'shouldHaveDate',
  { prevSubject: true },
  (subject, expectedDate: Temporal.PlainDate | null | undefined) => {
    const formattedDate = formatShortDate(expectedDate);
    cy.wrap(subject).should('have.text', formattedDate);
  },
);

Cypress.Commands.add(
  'shouldBeVisible',
  { prevSubject: 'element' },
  (subject) => {
    cy.wrap(subject).should('be.visible');
  },
);

Cypress.Commands.add(
  'shouldBeDisabled',
  { prevSubject: 'element' },
  (subject) => {
    cy.wrap(subject).should('be.disabled');
  },
);

Cypress.Commands.add(
  'shouldContainDateTime',
  { prevSubject: 'element' },
  (subject) => {
    cy.wrap(subject)
      .invoke('text')
      // Matches formats with or without zero padded date and month values.
      // Time values with either a '.' or ':' as the separator.
      .should('match', /\d{1,2}\.\d{1,2}\.\d{4}\s+\d{1,2}[.:]\d{2}/); // Matches format: D(D).M(M).YYYY HH:mm
  },
);

Cypress.Commands.add('closeDropdown', () => {
  cy.press('Escape');
});

Cypress.Commands.add('aliasBody', () => {
  cy.get('body').as('body');
});

Cypress.Commands.add('withinHeadlessPortal', (commands) => {
  cy.get('@body').find('#headlessui-portal-root').within(commands);
});

Cypress.Commands.add('print', ({ title, message, type }) => {
  Cypress.log({
    name: `ptf-${type}`,
    displayName: title,
    message,
  });
});

Cypress.Commands.add('info', (message, title = 'INFO') =>
  cy.print({ message, title, type: 'info' }),
);

Cypress.Commands.add('warning', (message, title = 'WARNING') =>
  cy.print({ message, title, type: 'warning' }),
);

Cypress.Commands.add('error', (message, title = 'ERROR') =>
  cy.print({ message, title, type: 'error' }),
);

Cypress.Commands.add('success', (message, title = 'SUCCESS') =>
  cy.print({ message, title, type: 'success' }),
);

Cypress.Commands.add('section', (name, commands) => {
  cy.print({ title: `Start: ${name}`, message: '', type: 'section' });
  commands();
  cy.print({ title: `End: ${name}`, message: '', type: 'section' });
});

Cypress.Commands.add('mockLogin', () => {
  cy.fixture('users/e2e.json').then((userInfo) => {
    // return a mock user info instead of going for the auth backend
    cy.intercept('GET', '/api/auth/public/v1/userInfo', {
      statusCode: 200,
      body: userInfo,
    }).as('userInfo');

    // intercept calls to hastus service
    // and log in as admin (to avoid it going to auth backend), while
    // preserving the authenticated user's ID for ownership-aware imports.
    cy.intercept('/api/hastus/**', (req) => {
      // eslint-disable-next-line no-param-reassign
      req.headers['x-hasura-admin-secret'] = 'hasura';
      // eslint-disable-next-line no-param-reassign
      req.headers['x-hasura-user-id'] = userInfo.id;
    }).as('hastusAuth');

    // intercept calls to hasura
    // and log in as admin (to avoid it going to auth backend), while
    // preserving the authenticated user's ID for ownership-aware actions.
    cy.intercept('/api/graphql/**', (req) => {
      // eslint-disable-next-line no-param-reassign
      req.headers['x-hasura-admin-secret'] = 'hasura';
      // eslint-disable-next-line no-param-reassign
      req.headers['x-hasura-user-id'] = userInfo.id;
    }).as('hasuraAuth');
  });
});

Cypress.Commands.add('setupTests', () => {
  // In CI, the tests run faster and more reliably if we don't show the map tiles.
  // However the map tiles might come handy when running these tests locally.
  if (isEnvExposedTrue('DISABLE_MAP_TILES')) {
    Cypress.log({ message: 'Disabling map tile rendering' });
    mockMapTileServerReponses();
  }

  // label all graphql calls that they can be expected in tests
  // e.g. GetAllLines query can be waited as cy.wait('@gqlGetAllLines')
  cy.intercept('POST', '/api/graphql/**', (req) => {
    if (
      typeof req.body === 'object' &&
      typeof req.body?.operationName === 'string'
    ) {
      // eslint-disable-next-line no-param-reassign
      req.alias = `gql${req.body.operationName}`;

      const hasuraEnvironment = getHasuraEnvironment();

      Cypress.log({
        message: `Hasura environment for GraphQL, ${hasuraEnvironment}`,
      });
      // eslint-disable-next-line no-param-reassign
      req.headers['X-Environment'] = hasuraEnvironment;
    }

    req.continue();
  });

  cy.intercept('POST', '/api/hastus/import', (req) => {
    // eslint-disable-next-line no-param-reassign
    req.alias = 'hastusImport';

    const hasuraEnvironment = getHasuraEnvironment();

    Cypress.log({
      message: `Hasura environment for import, ${hasuraEnvironment}`,
    });
    // eslint-disable-next-line no-param-reassign
    req.headers['x-Environment'] = hasuraEnvironment;
    req.continue();
  });

  cy.intercept('POST', '/api/hastus/export/**', (req) => {
    // eslint-disable-next-line no-param-reassign
    req.alias = 'hastusExport';

    const hasuraEnvironment = getHasuraEnvironment();

    Cypress.log({
      message: `Hasura environment for export, ${hasuraEnvironment}`,
    });
    // eslint-disable-next-line no-param-reassign
    req.headers['x-Environment'] = hasuraEnvironment;
    req.continue();
  });

  cy.intercept('/api/mapmatching/api/route/v1/**').as('mapMatching');

  cy.aliasBody();
});

// workaround for 'commands.ts' cannot be compiled under '--isolatedModules' because it is considered a global script file. Add an import, export, or an empty 'export {}' statement to make it a module.ts(1208)
export {};
