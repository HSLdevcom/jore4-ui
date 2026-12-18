import { FC, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import {
  HslRouteTransportTargetEnum,
  ReusableComponentsVehicleModeEnum,
  RouteTypeOfLineEnum,
} from '../../../../../generated/graphql';
import { AccordionButton } from '../../../../common/Buttons';
import {
  localizedStringRequired,
  requiredString,
} from '../../../../common/Forms';
import { InputField } from '../../../../common/Inputs';
import { FormColumn, FormRow, Row } from '../../../../common/LayoutComponents';
import { LineTypeDropdown } from '../../../Common';
import { TransportTargetDropdown } from './TransportTargetDropdown';
import { VehicleModeDropdown } from './VehicleModeDropdown';

export const schema = z.object({
  label: requiredString,
  name: localizedStringRequired,
  shortName: localizedStringRequired,
  description: z.string().optional(),
  transportTarget: z.nativeEnum(HslRouteTransportTargetEnum),
  primaryVehicleMode: z.nativeEnum(ReusableComponentsVehicleModeEnum),
  typeOfLine: z.nativeEnum(RouteTypeOfLineEnum),
});

export type FormInputState = z.input<typeof schema>;
export type FormOutputState = z.output<typeof schema>;

const testIds = {
  form: 'LinePropertiesForm',
  label: 'LinePropertiesForm::label',
  showNameVersionsButton: 'LinePropertiesForm::showNameVersionsButton',
  finnishName: 'LinePropertiesForm::finnishName',
  swedishName: 'LinePropertiesForm::swedishName',
  englishName: 'LinePropertiesForm::englishName',
  finnishShortName: 'LinePropertiesForm::finnishShortName',
  swedishShortName: 'LinePropertiesForm::swedishShortName',
  englishShortName: 'LinePropertiesForm::englishShortName',
  transportTargetDropdown: 'LinePropertiesForm::transportTargetInput',
  vehicleModeDropdown: 'LinePropertiesForm::primaryVehicleModeInput',
  lineTypeDropdown: 'LinePropertiesForm::typeOfLineInput',
  lineDescription: 'LinePropertiesForm::descriptionInput',
};
type LinePropertiesFormProps = {
  readonly className?: string;
  readonly editing: boolean;
};

export const LinePropertiesForm: FC<LinePropertiesFormProps> = ({
  className,
  editing,
}) => {
  const { t } = useTranslation();
  const { getValues, watch } = useFormContext<FormInputState>();

  // Open the "name versions" section by default when any non-primary name is missing.
  const [showNameVersions, setShowNameVersions] = useState<boolean>(
    () =>
      !getValues('name.sv_FI') ||
      !getValues('name.en_US') ||
      !getValues('shortName.fi_FI') ||
      !getValues('shortName.sv_FI') ||
      !getValues('shortName.en_US'),
  );

  return (
    <div data-testid={testIds.form} className={className}>
      <Row>
        <h2 className="mb-8">{t(($) => $.lines.properties)}</h2>
      </Row>
      <FormColumn>
        <FormRow mdColumns={3}>
          <InputField<FormInputState>
            type="text"
            translationPrefix="lines"
            fieldPath="label"
            testId={testIds.label}
            disabled={editing}
            required
          />
        </FormRow>
        <FormRow mdColumns={3}>
          <InputField<FormInputState>
            type="text"
            className="col-span-2"
            translationPrefix="lines"
            fieldPath="name.fi_FI"
            testId={testIds.finnishName}
            required
          />
        </FormRow>
        <Row className="items-center">
          <label
            htmlFor="showNameVersionsToggle"
            className="my-0 cursor-pointer text-base font-normal"
          >
            {t(($) => $.lines.showNameVersions)}
            <AccordionButton
              identifier="showNameVersionsToggle"
              className="ml-1"
              isOpen={showNameVersions}
              onToggle={setShowNameVersions}
              testId={testIds.showNameVersionsButton}
              openTooltip={t(($) => $.accessibility.lines.expandNameVersions)}
              closeTooltip={t(($) => $.accessibility.lines.closeNameVersions)}
              controls="nameVersions"
            />
          </label>
        </Row>
        {showNameVersions && (
          <FormColumn id="nameVersions">
            <FormRow mdColumns={3}>
              <InputField<FormInputState>
                type="text"
                className="col-span-2"
                translationPrefix="lines"
                fieldPath="name.sv_FI"
                testId={testIds.swedishName}
                required
              />
            </FormRow>
            <FormRow mdColumns={3}>
              <InputField<FormInputState>
                type="text"
                className="col-span-2"
                translationPrefix="lines"
                fieldPath="name.en_US"
                testId={testIds.englishName}
              />
            </FormRow>
            <FormRow mdColumns={3}>
              <InputField<FormInputState>
                type="text"
                className="col-span-2"
                translationPrefix="lines"
                fieldPath="shortName.fi_FI"
                testId={testIds.finnishShortName}
                required
              />
            </FormRow>
            <FormRow mdColumns={3}>
              <InputField<FormInputState>
                type="text"
                className="col-span-2"
                translationPrefix="lines"
                fieldPath="shortName.sv_FI"
                testId={testIds.swedishShortName}
                required
              />
            </FormRow>
            <FormRow mdColumns={3}>
              <InputField<FormInputState>
                type="text"
                className="col-span-2"
                translationPrefix="lines"
                fieldPath="shortName.en_US"
                testId={testIds.englishShortName}
              />
            </FormRow>
          </FormColumn>
        )}
        <FormRow mdColumns={3}>
          <InputField<FormInputState>
            translationPrefix="lines"
            fieldPath="transportTarget"
            testId={testIds.transportTargetDropdown}

            inputElementRenderer={(props) => (
              <TransportTargetDropdown {...props} />
            )}
            required
          />
          <InputField<FormInputState>
            translationPrefix="lines"
            fieldPath="primaryVehicleMode"
            testId={testIds.vehicleModeDropdown}

            inputElementRenderer={(props) => <VehicleModeDropdown {...props} />}
            required
          />
          <InputField<FormInputState>
            translationPrefix="lines"
            fieldPath="typeOfLine"
            testId={testIds.lineTypeDropdown}

            inputElementRenderer={(props) => (
              <LineTypeDropdown
                {...props}
                vehicleMode={watch('primaryVehicleMode')}
              />
            )}
            required
          />
        </FormRow>
        <FormRow mdColumns={3}>
          <InputField<FormInputState>
            className="col-span-2"
            translationPrefix="lines"
            fieldPath="description"
            testId={testIds.lineDescription}
            type="textarea"
          />
        </FormRow>
      </FormColumn>
    </div>
  );
};
