import { gql, useApolloClient } from '@apollo/client';
import { TFunction } from 'i18next';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  GetLineValidityByIdDocument,
  GetLineValidityByIdQuery,
  GetLineValidityByIdQueryVariables,
} from '../../../generated/graphql';
import { parseDate } from '../../../utils/time';
import { getValidityContainmentViolation } from '../../../utils/validity';
import { mapDateInputToValidityEnd } from '../../common/Forms';
import { RouteFormOutputState } from './RoutePropertiesForm.types';

const GQL_GET_LINE_VALIDITY_BY_ID = gql`
  query GetLineValidityById($lineId: uuid!) {
    line: route_line_by_pk(line_id: $lineId) {
      ...LineValidity
    }
  }

  fragment LineValidity on route_line {
    line_id
    validity_start
    validity_end
  }
`;

type ValidityPeriodParams = {
  readonly validity_start?: Temporal.PlainDate | null;
  readonly validity_end?: Temporal.PlainDate | null;
};

export type RouteLineValidityViolation = 'startBeforeLine' | 'endAfterLine';

export function getRouteLineValidityViolation(
  route: ValidityPeriodParams,
  line: ValidityPeriodParams,
): RouteLineValidityViolation | null {
  const violation = getValidityContainmentViolation(route, line);

  if (violation === 'startBeforeParent') {
    return 'startBeforeLine';
  }

  if (violation === 'endAfterParent') {
    return 'endAfterLine';
  }

  return null;
}

export function assertRouteValidityIsInsideLineValidity(
  t: TFunction,
  route: ValidityPeriodParams,
  line: ValidityPeriodParams,
) {
  const violation = getRouteLineValidityViolation(route, line);

  if (violation === 'startBeforeLine') {
    throw new Error(t(($) => $.routes.startNotInsideLineValidity));
  }

  if (violation === 'endAfterLine') {
    throw new Error(t(($) => $.routes.endNotInsideLineValidity));
  }
}

export function assertRouteValidityStartIsBeforeEnd(
  t: TFunction,
  route: ValidityPeriodParams,
) {
  if (
    route.validity_start &&
    route.validity_end &&
    Temporal.PlainDate.compare(route.validity_start, route.validity_end) > 0
  ) {
    throw new Error(t(($) => $.routes.validityStartIsAfterEnd));
  }
}

function assertRouteMetadataIsValid(
  t: TFunction,
  routeMetadata: RouteFormOutputState,
  line: ValidityPeriodParams,
) {
  const routeValidityStart = parseDate(routeMetadata.validityStart);
  const routeValidityEnd = mapDateInputToValidityEnd(
    routeMetadata.validityEnd,
    routeMetadata.indefinite,
  );

  assertRouteValidityIsInsideLineValidity(
    t,
    { validity_start: routeValidityStart, validity_end: routeValidityEnd },
    line,
  );

  assertRouteValidityStartIsBeforeEnd(t, {
    validity_start: routeValidityStart,
    validity_end: routeValidityEnd,
  });
}

export function useValidateRouteMetadata() {
  const { t } = useTranslation();
  const apollo = useApolloClient();

  // Check route's validity period is inside line's validity period
  return useCallback(
    async (routeMetadata: RouteFormOutputState) => {
      const {
        data: { line },
      } = await apollo.query<
        GetLineValidityByIdQuery,
        GetLineValidityByIdQueryVariables
      >({
        query: GetLineValidityByIdDocument,
        variables: { lineId: routeMetadata.onLineId },
      });

      // This should never happen
      if (!line) {
        throw new Error(
          `Specified line ${routeMetadata.onLineId} not found from the Database!`,
        );
      }

      assertRouteMetadataIsValid(t, routeMetadata, line);
    },
    [t, apollo],
  );
}
