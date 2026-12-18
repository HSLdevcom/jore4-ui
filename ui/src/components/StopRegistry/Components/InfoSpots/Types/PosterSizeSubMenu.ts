import { ItemSizeOutputState } from './InfoSpotsSchema';

export type PosterSizeSubMenu = {
  readonly label: string;
  readonly options: ReadonlyArray<ItemSizeOutputState>;
};
