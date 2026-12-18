import { gql, useApolloClient } from '@apollo/client';
import { useTranslation } from 'react-i18next';
import {
  LineAllFieldsFragment,
  PatchLineMutationVariables,
  RouteLineSetInput,
  usePatchLineMutation,
} from '../../../../generated/graphql';
import { Priority } from '../../../../types/enums';
import { showDangerToastWithError } from '../../../../utils';
import { MIN_DATE, parseDate } from '../../../../utils/time';
import {
  StopMetaTypeUpdateInfo,
  filterNeedUpdateByLineType,
  lineTypeAffectsMetatypes,
  resolveStopInfoByLine,
  useGetConflictingLines,
} from '../../Common';
import { FormOutputState } from '../Components/LineForm/LineForm';
import { mapFormToInput } from '../Create/useCreateLine';
import { useValidateLine } from './useValidateLine';

const GQL_UPDATE_LINE = gql`
  mutation PatchLine($line_id: uuid!, $object: route_line_set_input!) {
    update_route_line_by_pk(pk_columns: { line_id: $line_id }, _set: $object) {
      ...LineAllFields
    }
  }
`;

type EditParams = {
  readonly lineId: UUID;
  readonly form: FormOutputState;
};

export type EditLineChanges = {
  readonly lineId: UUID;
  readonly patch: RouteLineSetInput;
  readonly conflicts: ReadonlyArray<LineAllFieldsFragment>;
  readonly stopsNeedingUpdate: ReadonlyArray<StopMetaTypeUpdateInfo>;
};

function mapEditChangesToVariables(
  changes: EditLineChanges,
): PatchLineMutationVariables {
  return {
    line_id: changes.lineId,
    object: changes.patch,
  };
}

export function useEditLine() {
  const { t } = useTranslation();
  const client = useApolloClient();
  const [mutateFunction] = usePatchLineMutation();
  const getConflictingLines = useGetConflictingLines();
  const { validateLine } = useValidateLine();

  const prepareEdit = async ({
    lineId,
    form,
  }: EditParams): Promise<EditLineChanges> => {
    const input = mapFormToInput(form);

    const getConflicts = () =>
      getConflictingLines(
        {
          label: form.label,
          priority: form.priority,
          validityStart: parseDate(input.validity_start) ?? MIN_DATE,
          validityEnd: parseDate(input.validity_end),
        },
        lineId,
      );

    const getStopsNeedingUpdate = async () => {
      if (
        form.priority < Priority.Draft && // Draft should not change the stop type.
        lineTypeAffectsMetatypes(form.typeOfLine)
      ) {
        const updatableStops = await resolveStopInfoByLine(client, lineId);
        return updatableStops.filter(
          filterNeedUpdateByLineType(form.typeOfLine),
        );
      }

      return [];
    };

    const [conflicts, stopsNeedingUpdate] = await Promise.all([
      getConflicts(),
      getStopsNeedingUpdate(),
      validateLine({ lineId, input }),
    ]);

    return { lineId, patch: input, conflicts, stopsNeedingUpdate };
  };

  // default handler that can be used to show error messages as toast
  // in case an exception is thrown
  const defaultErrorHandler = (err: unknown) => {
    showDangerToastWithError(
      t(($) => $.errors.saveFailed),
      err,
    );
  };

  return {
    prepareEdit,
    mapEditChangesToVariables,
    editLineMutation: mutateFunction,
    defaultErrorHandler,
  };
}
