import { ComboboxOption } from '@headlessui/react';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { comboboxStyles } from '../../../../common/Dropdowns';
import { SelectedStopOutput } from './schema';

export const FETCH_MORE_OPTION: SelectedStopOutput = {
  stopPlaceId: 'FETCH_MORE',
  stopPlaceParentId: null,
  name: '',
  quayId: '',
  publicCode: '',
  validityStart: '',
  validityEnd: '',
  indefinite: false,
};

type SelectMemberStopQueryStatusProps = {
  readonly allFetched: boolean;
  readonly loading: boolean;
  readonly query: string;
};

export const SelectMemberStopQueryStatus: FC<
  SelectMemberStopQueryStatusProps
> = ({ allFetched, loading, query }) => {
  const { t } = useTranslation();

  if (query === '' || allFetched) {
    return null;
  }

  if (loading) {
    return <p>{t(($) => $.search.searching)}</p>;
  }

  return (
    <ComboboxOption
      as="div"
      value={FETCH_MORE_OPTION}
      className={comboboxStyles.option('font-bold')}
    >
      {t(($) => $.search.showMore)}
    </ComboboxOption>
  );
};
