import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { twMerge } from 'tailwind-merge';
import { SimpleButton } from '../../../../common/Buttons';

const testIds = {
  reason: 'RouteSearch::Results::FailedToLoadReason',
  refetch: 'RouteSearch::Results::RefetchButton',
};

type LoadingRoutesErrorRowProps = {
  readonly className?: string;
  readonly error: unknown;
  readonly refetch: () => void;
};

export const LoadingRoutesErrorRow: FC<LoadingRoutesErrorRowProps> = ({
  className,
  error,
  refetch,
}) => {
  const { t } = useTranslation();

  return (
    <div
      className={twMerge(
        'flex flex-col items-center justify-center gap-4 border border-light-grey p-8',
        className,
      )}
    >
      <span data-testid={testIds.reason}>
        {t(($) => $.routeSearch.results.failedToFetch, {
          reason: String(error),
        })}
      </span>
      <SimpleButton
        testId={testIds.refetch}
        shape="slim"
        onClick={() => refetch()}
      >
        {t(($) => $.routeSearch.results.tryToRefetch)}
      </SimpleButton>
    </div>
  );
};
