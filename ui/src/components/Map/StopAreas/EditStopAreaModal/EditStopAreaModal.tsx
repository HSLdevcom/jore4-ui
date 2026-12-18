import { FC, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { EnrichedStopPlace } from '../../../../types';
import { getGeometryPoint, mapPointToGeoJSON } from '../../../../utils';
import {
  StopAreaFormInputState,
  StopAreaFormOutputState,
} from '../../../StopRegistry/StopAreas/Common';
import { CustomOverlay } from '../../CustomOverlay';
import { MapModal } from '../../MapModal';
import { useGetNextPrivateCode } from '../../Utils/useGetNextPrivateCode';
import { StopAreaForm, mapStopAreaDataToFormState } from './StopAreaForm';
import { useNearbyTransportModes } from './useNearbyTransportModes';

const testIds = {
  modal: 'EditStopAreaModal',
};

function useGetDefaultValues(
  editedArea: EnrichedStopPlace,
): () => Promise<StopAreaFormInputState> {
  const getNextPrivateCode = useGetNextPrivateCode();

  return useMemo(() => {
    const baseDefaultValues = mapStopAreaDataToFormState(editedArea);

    if (editedArea.id) {
      return () => Promise.resolve(baseDefaultValues);
    }

    return async () => ({
      ...baseDefaultValues,
      privateCode: await getNextPrivateCode(),
    });
  }, [editedArea, getNextPrivateCode]);
}

type EditStopAreaModalProps = {
  readonly editedArea: EnrichedStopPlace;
  readonly onCancel: () => void;
  readonly onClose: () => void;
  readonly onSubmit: (changes: StopAreaFormOutputState) => void;
};

export const EditStopAreaModal: FC<EditStopAreaModalProps> = ({
  editedArea,
  onCancel,
  onClose,
  onSubmit,
}) => {
  const { t } = useTranslation();

  const formRef = useRef<ExplicitAny>(null);
  const point = useMemo(() => {
    const geometryPoint = getGeometryPoint(editedArea.geometry);
    return geometryPoint ? mapPointToGeoJSON(geometryPoint) : null;
  }, [editedArea.geometry]);

  const { availableTransportModes, loading } = useNearbyTransportModes(
    point,
    !editedArea.id, // Only query for new stop areas
  );

  const enableTransportModeAutoSelect =
    !editedArea.id && !editedArea.privateCode?.value && !editedArea.name;

  const heading = editedArea?.privateCode?.value
    ? t(($) => $.map.editStopArea, {
        stopArea: editedArea.privateCode.value,
      })
    : t(($) => $.map.createNewStopArea);

  return (
    <CustomOverlay
      className="min-h-full w-[calc(450px+(2*1.25rem))]"
      position="top-left"
    >
      <MapModal
        className="pointer-events-auto flex max-h-full flex-col"
        headerClassName="items-center px-4 py-4 *:text-xl"
        bodyClassName="mx-0 my-0 flex flex-col"
        testId={testIds.modal}
        onClose={onClose}
        heading={heading}
        navigationContext="StopAreaForm"
      >
        <StopAreaForm
          defaultValues={useGetDefaultValues(editedArea)}
          editedArea={editedArea}
          onSubmit={onSubmit}
          onCancel={onCancel}
          testIdPrefix={testIds.modal}
          ref={formRef}
          className="min-h-0"
          availableTransportModes={availableTransportModes}
          loadingTransportModes={loading}
          enableTransportModeAutoSelect={enableTransportModeAutoSelect}
        />
      </MapModal>
    </CustomOverlay>
  );
};
