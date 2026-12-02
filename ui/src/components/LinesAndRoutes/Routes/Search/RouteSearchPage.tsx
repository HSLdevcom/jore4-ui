import { TFunction } from 'i18next';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { defaultPagingInfo } from '../../../../types';
import { areEqual } from '../../../../utils';
import { PageTitle } from '../../../common/Jore';
import { RouteLineTableRowVariant } from '../../../common/Jore/RouteLineSearch';
import { Container, Row, Visible } from '../../../common/LayoutComponents';
import { defaultResultSelection } from '../../../common/Search/ResultSelection';
import {
  HeaderButtons,
  RouteSearchBar,
  RouteSearchResults,
} from './Components';
import {
  RouteSearchFilters,
  RouteSearchTarget,
  defaultFilters,
  defaultSortingInfo,
} from './Types';
import {
  RouteSearchRouterStateContextProvider,
  useRouteSearchRouterState,
} from './Utils';

const testIds = {
  title: 'RouteSearch::Title',
};

function determineDisplayInformation(
  t: TFunction,
  searchTarget: RouteSearchTarget,
) {
  switch (searchTarget) {
    case RouteSearchTarget.TIMETABLES:
      return {
        title: t(($) => $.timetables.timetables),
        rowVariant: RouteLineTableRowVariant.Timetables,
      };
    case RouteSearchTarget.ROUTE:
    default:
      return {
        title: t(($) => $.routes.routes),
        rowVariant: RouteLineTableRowVariant.RoutesAndLines,
      };
  }
}

type RouteSearchPageProps = {
  readonly searchTarget: RouteSearchTarget;
};

const RouteSearchPageImp: FC<RouteSearchPageProps> = ({ searchTarget }) => {
  const { t } = useTranslation();

  const {
    state: { filters, pagingInfo },
    historyState,
    setHistoryState,
    setSearchState,
  } = useRouteSearchRouterState();

  const hasActiveFilters = !areEqual(defaultFilters, filters);

  const onSubmitFilters = (nextFilters: RouteSearchFilters) => {
    setSearchState({
      ...defaultFilters,
      ...nextFilters,
      ...defaultSortingInfo,
      ...defaultPagingInfo,
      pageSize: pagingInfo.pageSize,
    });
    setHistoryState((p) => ({
      ...p,
      resultSelection: defaultResultSelection,
      selectedGroups: [],
      knownStopIds: { listingMode: 'flat', ids: [] },
    }));
  };

  const displayInformation = determineDisplayInformation(t, searchTarget);

  return (
    <Container>
      <Row className="items-end justify-between gap-4">
        <PageTitle.H1 testId={testIds.title}>
          {hasActiveFilters
            ? `${t(($) => $.search.searchResultsTitle)} | ${displayInformation.title}`
            : displayInformation.title}
        </PageTitle.H1>
        <HeaderButtons
          hasActiveFilters={hasActiveFilters}
          handleClose={() =>
            setSearchState({
              ...defaultFilters,
              ...defaultSortingInfo,
              ...defaultPagingInfo,
            })
          }
          searchTarget={searchTarget}
        />
      </Row>

      <RouteSearchBar
        initialFilters={filters}
        searchIsExpanded={historyState.searchIsExpanded}
        toggleSearchIsExpanded={() =>
          setHistoryState((p) => ({
            ...p,
            searchIsExpanded: !p.searchIsExpanded,
          }))
        }
        onSubmit={onSubmitFilters}
      />

      <Visible visible={hasActiveFilters}>
        <RouteSearchResults />
      </Visible>
    </Container>
  );
};

export const RouteSearchPage: FC<RouteSearchPageProps> = (props) => {
  return (
    <RouteSearchRouterStateContextProvider>
      <RouteSearchPageImp {...props} />
    </RouteSearchRouterStateContextProvider>
  );
};
