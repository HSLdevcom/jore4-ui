// ***********************************************************
// This example support/index.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands';

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { register as registerCypressGrep } from '@cypress/grep';
import installLogsCollector from 'cypress-terminal-report/src/installLogsCollector';
import { registerBaseStyles } from './PrintLog';

registerCypressGrep();
installLogsCollector();
registerBaseStyles();
