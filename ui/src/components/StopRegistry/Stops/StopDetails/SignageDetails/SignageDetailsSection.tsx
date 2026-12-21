import { FC, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { StopWithDetails } from '../../../../../types';
import { StopPlaceSignType } from '../../../../../types/stop-registry';
import { showSuccessToast } from '../../../../../utils';
import {
  buildFormDefaultValues,
  submitFormByRef,
} from '../../../../common/Forms';
import {
  InfoContainer,
  useInfoContainerControls,
} from '../../../../common/InfoContainer';
import { stopInfoContainerColors } from '../Common/stopInfoContainerColors';
import {
  SignageDetailsFormInputState,
  SignageDetailsFormOutputState,
  signageDetailsFormSchema,
} from './schema';
import { SignageDetailsForm } from './SignageDetailsForm';
import { SignageDetailsViewCard } from './SignageDetailsViewCard';
import { useEditStopSignageDetails } from './useEditStopSignageDetails';

type SignageDetailsSectionProps = {
  readonly stop: StopWithDetails;
};

function mapSignageDetailsToFormState(
  stop: StopWithDetails,
): SignageDetailsFormInputState {
  const generalSign = stop.quay?.placeEquipments?.generalSign?.[0];
  const signType = generalSign?.privateCode?.value;

  return buildFormDefaultValues(signageDetailsFormSchema, {
    signType: signType ? (signType as StopPlaceSignType) : undefined,
    numberOfFrames: generalSign?.numberOfFrames,
    replacesRailSign: generalSign?.replacesRailSign,
    signageInstructionExceptions: generalSign?.note?.value,
  });
}

export const SignageDetailsSection: FC<SignageDetailsSectionProps> = ({
  stop,
}) => {
  const { t } = useTranslation();

  const { saveStopPlaceSignageDetails, defaultErrorHandler } =
    useEditStopSignageDetails();

  const formRef = useRef<ExplicitAny>(null);
  const infoContainerControls = useInfoContainerControls({
    isExpandable: true,
    isEditable: true,
    onSave: () => submitFormByRef(formRef),
  });

  const onSubmit = async (state: SignageDetailsFormOutputState) => {
    try {
      await saveStopPlaceSignageDetails({ state, stop });

      showSuccessToast(t(($) => $.stops.editSuccess));
      infoContainerControls.setIsInEditMode(false);
    } catch (err) {
      defaultErrorHandler(err as Error);
    }
  };

  const defaultValues = mapSignageDetailsToFormState(stop);

  return (
    <InfoContainer
      colors={stopInfoContainerColors}
      controls={infoContainerControls}
      title={t(($) => $.stopDetails.signs.title)}
      ariaLabel={t(($) => $.stopDetails.signs.title)}
      testIdPrefix="SignageDetailsSection"
    >
      {infoContainerControls.isInEditMode && !!defaultValues ? (
        <SignageDetailsForm
          defaultValues={defaultValues}
          ref={formRef}
          onSubmit={onSubmit}
          onCancel={() => infoContainerControls.setIsInEditMode(false)}
          testIdPrefix="SignageDetailsSection"
        />
      ) : (
        <SignageDetailsViewCard stop={stop} />
      )}
    </InfoContainer>
  );
};
