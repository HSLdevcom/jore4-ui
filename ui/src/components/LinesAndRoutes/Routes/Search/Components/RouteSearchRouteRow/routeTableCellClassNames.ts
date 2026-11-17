import { twJoin } from 'tailwind-merge';

const yBorder = 'border-y border-y-light-grey';
const lBorder = 'border-l border-l-background';

export const stopTableCellClassNames = {
  row: 'text-hsl-dark-80',
  priority: twJoin(yBorder, 'w-0'),
  name: twJoin(yBorder, 'w-full p-3 align-top text-sm @5xl:px-8'),
  timetables: twJoin(yBorder, 'w-full'),
  validity: twJoin(
    yBorder,
    'w-auto p-3 text-end align-middle whitespace-nowrap @5xl:px-8',
  ),
  actionButtons: twJoin(yBorder, 'w-0 p-3 align-middle'),
};
