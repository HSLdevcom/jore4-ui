import { gql, skipToken } from '@apollo/client';
import { useMemo } from 'react';
import { useDoesStopHaveNextValidAlternativeSuspenseQuery } from '../../../../../../generated/graphql';
import { Priority, temporaryPriorities } from '../../../../../../types/enums';
import { today as getToday } from '../../../../../../utils/time';
import { StopSearchRow } from '../../types';
import { PriorityVisualizationType } from './PriorityVisualizationType';

const ABOUT_TO_END_THRESHOLD = 20;

const GQL_DOES_STOP_HAVE_NEXT_VALID_ALTERNATIVE = gql`
  query DoesStopHaveNextValidAlternative(
    $publicCode: String!
    $validAfter: date!
    $validPriorities: [Int!]!
  ) {
    stops_database {
      quays: stops_database_quay_newest_version_aggregate(
        where: {
          _and: [
            { public_code: { _eq: $publicCode } }
            { priority: { _in: $validPriorities } }
            {
              _or: [
                { validity_end: { _is_null: true } }
                { validity_end: { _gt: $validAfter } }
              ]
            }
          ]
        }
      ) {
        aggregate {
          count
        }
      }
    }
  }
`;

const validPriorities = [Priority.Standard, ...temporaryPriorities];

export function useStopPriorityVisualizationType({
  publicCode,
  priority,
  validityEnd,
}: StopSearchRow): PriorityVisualizationType {
  const isDraft = priority === Priority.Draft;
  const isEnding =
    !validityEnd || getToday().until(validityEnd).days < ABOUT_TO_END_THRESHOLD;

  const today = useMemo(() => getToday(), []);
  const validAfter = validityEnd ?? today;

  const { data } = useDoesStopHaveNextValidAlternativeSuspenseQuery(
    isDraft || isEnding
      ? { variables: { publicCode, validAfter, validPriorities } }
      : skipToken,
  );

  // Data comes from a suspense query. The count always exists when we get here.
  // Typings are just imperfect.
  if (!isDraft && isEnding && !data?.stops_database?.quays?.aggregate?.count) {
    return PriorityVisualizationType.ABOUT_TO_END;
  }

  switch (priority) {
    case Priority.Temporary:
      return PriorityVisualizationType.TEMPORARY;

    case Priority.TemporaryException1:
      return PriorityVisualizationType.TEMPORARY_EXCEPTION_1;

    case Priority.TemporaryException2:
      return PriorityVisualizationType.TEMPORARY_EXCEPTION_2;

    case Priority.Standard:
      return PriorityVisualizationType.STANDARD;

    case Priority.Draft:
      return PriorityVisualizationType.DRAFT;

    default:
      return PriorityVisualizationType.UNKNOWN;
  }
}
