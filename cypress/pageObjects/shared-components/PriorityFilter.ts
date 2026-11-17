import { Priority } from '@hsl/jore4-test-db-manager/dist/CypressSpecExports';

const exceptionLevels: ReadonlyArray<Priority> = [
  Priority.TemporaryException1,
  Priority.TemporaryException2,
];

const knownPriorities: ReadonlyArray<Priority> = [
  Priority.Standard,
  Priority.Temporary,
  ...exceptionLevels,
  Priority.Draft,
];

export class PriorityFilter {
  private readonly prefix: string;

  constructor(prefix: string) {
    this.prefix = prefix;
  }

  openExceptionLevels() {
    return cy
      .getByTestId(`${this.prefix}::temporaryPriorityDropdown::button`)
      .then(($button) => {
        if ($button.attr('aria-expanded') !== 'true') {
          cy.wrap($button).click();
        }
      });
  }

  getCheckbox(priority: Priority) {
    if (exceptionLevels.includes(priority)) {
      this.openExceptionLevels();
    }
    return cy.getByTestId(`${this.prefix}::priority::${Priority[priority]}`);
  }

  toggle(priority: Priority) {
    return this.getCheckbox(priority).click();
  }

  set(priority: Priority, include: boolean) {
    this.getCheckbox(priority).then((checkBox) => {
      const checked = !!checkBox.prop('checked');
      if (checked !== include) {
        this.toggle(priority);
      }
    });
  }

  setSelection(
    ...priorities: ReadonlyArray<Priority | ReadonlyArray<Priority>>
  ) {
    const flatSelection = priorities.flat();
    knownPriorities.forEach((priority) =>
      this.set(priority, flatSelection.includes(priority)),
    );
  }
}
