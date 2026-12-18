import { ComboboxOption } from '@headlessui/react';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { MdOutlineAddCircle } from 'react-icons/md';
import { mapToShortDate } from '../../../../../utils/time';
import { comboboxStyles } from '../../../../common/Dropdowns';
import { SelectedStopOutput } from './schema';

const testIds = {
  option: 'MemberStopOptions::option',
};

type MemberStopOptionsProps = {
  readonly options: ReadonlyArray<SelectedStopOutput>;
  readonly allowDisable?: boolean;
};

export const MemberStopOptions: FC<MemberStopOptionsProps> = ({
  options,
  allowDisable,
}) => {
  const { t } = useTranslation();

  return options.map((stop) => {
    const isDisabled = stop.stopPlaceParentId !== null && allowDisable;

    return (
      <ComboboxOption
        as="div"
        key={stop.quayId}
        value={stop}
        className={comboboxStyles.option()}
        data-testid={testIds.option}
        disabled={isDisabled}
        title={
          isDisabled
            ? t(($) => $.terminalDetails.location.stopAlreadyBelongsToTerminal)
            : undefined
        }
      >
        <span>
          <strong>{stop.publicCode}</strong> {stop.name}
          <br />
          {mapToShortDate(stop.validityStart)}
          <span className="mx-1">-</span>
          {mapToShortDate(stop.validityEnd)}
        </span>
        <div className="grow" />
        {!isDisabled && (
          <MdOutlineAddCircle className="text-hsl mx-1 text-2xl text-brand" />
        )}
      </ComboboxOption>
    );
  });
};
