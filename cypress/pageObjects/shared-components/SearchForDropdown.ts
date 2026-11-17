export class SearchForDropdown {
  private readonly prefix: string;

  constructor(prefix: string) {
    this.prefix = prefix;
  }

  getSearchForDropdown() {
    return cy.getByTestId(`${this.prefix}::ListboxButton`);
  }

  getSearchForOptions() {
    return cy.getByTestId(`${this.prefix}::ListboxOptions`);
  }

  openSearchForDropdown() {
    this.getSearchForDropdown().click();
  }

  selectSearchFor(searchFor: string) {
    this.getSearchForOptions().contains(searchFor).click();
  }
}
