import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { mapToValidityPeriod } from '../../../../../../utils';
import { mapToShortDateTime } from '../../../../../../utils/time';
import { useGetUserNames } from '../../../../../common/ChangeHistory';
import { RouteSearchResult } from '../../Types';

const testIds = {
  validity: 'RouteSearch::Results::Route::Validity',
  lastChanged: 'RouteSearch::Results::Route::LastChanged',
  lastChangedBy: 'RouteSearch::Results::Route::LastChangedBy',
};

type ValidityTdProps = {
  readonly className?: string;
  readonly route: RouteSearchResult;
};

export const ValidityTd: FC<ValidityTdProps> = ({ className, route }) => {
  const { t } = useTranslation();
  const getUserNameById = useGetUserNames();

  return (
    <td className={className}>
      <div className="flex flex-col gap-1">
        <div className="font-bold" data-testid={testIds.validity}>
          {mapToValidityPeriod(t, route.validityStart, route.validityEnd)}
        </div>
        <div title={t(($) => $.routeSearch.route.versionComment, route)}>
          <span data-testid={testIds.lastChanged}>
            {mapToShortDateTime(route.lastChanged)}
          </span>
          <span> | </span>
          <span data-testid={testIds.lastChangedBy}>
            {getUserNameById(route.lastChangedBy) ?? 'HSL'}
          </span>
        </div>
      </div>
    </td>
  );
};
