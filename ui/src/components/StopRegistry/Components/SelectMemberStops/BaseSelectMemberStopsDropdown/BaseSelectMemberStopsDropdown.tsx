import { Combobox, ComboboxInput, ComboboxOptions } from '@headlessui/react';
import { FC, ReactNode, useMemo, useState } from 'react';
import { log } from '../../../../../utils';
import { comboboxStyles } from '../../../../common/Dropdowns';
import {
  FETCH_MORE_OPTION,
  MemberStopOptions,
  SelectMemberStopQueryStatus,
  SelectedMemberStops,
  SelectedStopOutput,
  useFindQuaysByQuery,
} from '../common';
import { SelectMemberStopsDropdownButton } from '../common/SelectMemberStopsDropdownButton';

const testIds = {
  input: 'BaseSelectMemberStopsDropdown::input',
};

function compareMembersById(a: SelectedStopOutput, b: SelectedStopOutput) {
  return a.stopPlaceId === b.stopPlaceId && a.quayId === b.quayId;
}

export function sortByPublicCode(
  stops: ReadonlyArray<SelectedStopOutput>,
): SelectedStopOutput[] {
  return stops.toSorted((a, b) => a.publicCode.localeCompare(b.publicCode));
}

export type SelectMemberStopsDropdownProps = {
  readonly className?: string;
  readonly disabled?: boolean;
  readonly value: SelectedStopOutput[] | undefined;
  readonly testId?: string;
};

type BaseSelectMemberStopsDropdownProps = SelectMemberStopsDropdownProps & {
  readonly onSelectionChange: (
    newValue: readonly SelectedStopOutput[],
    currentValue: SelectedStopOutput[],
    allQueryResults: SelectedStopOutput[],
  ) => void;
  readonly renderWarning?: () => ReactNode;
  readonly inputAriaLabel?: string;
};

export const BaseSelectMemberStopsDropdown: FC<
  BaseSelectMemberStopsDropdownProps
> = ({
  className,
  disabled,
  value = [],
  testId,
  onSelectionChange,
  renderWarning,
  inputAriaLabel,
}) => {
  const [query, setQuery] = useState('');
  const [hoveredStopPlaceId, setHoveredStopPlaceId] = useState<
    string | undefined
  >();
  const cleanQuery = query.trim();

  const { options, allQueryResults, loading, allFetched, fetchNextPage } =
    useFindQuaysByQuery(cleanQuery);

  const unselectedOptions = useMemo(() => {
    const selectedIds = value.map((stop) => stop.stopPlaceId);
    return options.filter((stop) => !selectedIds.includes(stop.stopPlaceId));
  }, [value, options]);

  const handleSelectionChange = (newValue: readonly SelectedStopOutput[]) => {
    if (newValue.includes(FETCH_MORE_OPTION)) {
      fetchNextPage().catch((error) =>
        log.error('Failed to fetch next page:', error),
      );
      return;
    }

    onSelectionChange(newValue, value, allQueryResults);
  };

  const [mutationObserver] = useState<MutationObserver>(
    () =>
      new MutationObserver((changes) => {
        for (const change of changes) {
          if (
            change.target instanceof HTMLElement &&
            change.target.dataset.headlessuiState === ''
          ) {
            setQuery('');
          }
        }
      }),
  );

  const onCloseRef = (div: HTMLDivElement | null) => {
    mutationObserver.disconnect();
    if (div) {
      mutationObserver.observe(div, {
        attributeFilter: ['data-headlessui-state'],
      });
    }
  };

  return (
    <Combobox
      as="div"
      by={compareMembersById}
      className={comboboxStyles.root(className)}
      disabled={disabled}
      multiple
      onChange={handleSelectionChange}
      value={value}
      ref={onCloseRef}
      data-testid={testId}
    >
      {renderWarning?.()}
      <div className="relative w-full">
        <ComboboxInput
          className={comboboxStyles.input()}
          onChange={(e) => setQuery(e.target.value)}
          value={query}
          aria-label={inputAriaLabel}
          data-testid={testIds.input}
        />

        <SelectMemberStopsDropdownButton selected={value} />
      </div>

      <ComboboxOptions
        anchor="bottom start"
        className={comboboxStyles.options('w-(--button-width)')}
        transition
      >
        <SelectedMemberStops
          selected={value}
          hoveredStopPlaceId={hoveredStopPlaceId}
          onHover={setHoveredStopPlaceId}
        />
        <MemberStopOptions options={unselectedOptions} allowDisable />

        <SelectMemberStopQueryStatus
          allFetched={allFetched}
          loading={loading}
          query={cleanQuery}
        />
      </ComboboxOptions>
    </Combobox>
  );
};
