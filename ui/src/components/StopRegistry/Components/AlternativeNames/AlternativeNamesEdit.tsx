import { FC } from 'react';
import { InputField } from '../../../common/Inputs';
import { Column, FormRow } from '../../../common/LayoutComponents';
import { AlternativeNamesInputState } from './schema';

const testIds = {
  nameEng: 'AlternativeNamesEdit::nameEng',
  nameLongFin: 'AlternativeNamesEdit::nameLongFin',
  nameLongSwe: 'AlternativeNamesEdit::nameLongSwe',
  nameLongEng: 'AlternativeNamesEdit::nameLongEng',
  abbreviationFin: 'AlternativeNamesEdit::abbreviationFin',
  abbreviationSwe: 'AlternativeNamesEdit::abbreviationSwe',
  abbreviationEng: 'AlternativeNamesEdit::abbreviationEng',
};

export const AlternativeNamesEdit: FC = () => {
  return (
    <>
      <FormRow lgColumns={4} mdColumns={2}>
        <Column>
          <InputField<AlternativeNamesInputState>
            type="text"
            translationPrefix="stopDetails.alternativeNames"
            fieldPath="nameLongFin"
            testId={testIds.nameLongFin}
          />
        </Column>
        <Column>
          <InputField<AlternativeNamesInputState>
            type="text"
            translationPrefix="stopDetails.alternativeNames"
            fieldPath="nameLongSwe"
            testId={testIds.nameLongSwe}
          />
        </Column>
        <Column>
          <InputField<AlternativeNamesInputState>
            type="text"
            translationPrefix="stopDetails.alternativeNames"
            fieldPath="abbreviationFin"
            testId={testIds.abbreviationFin}
          />
        </Column>
        <Column>
          <InputField<AlternativeNamesInputState>
            type="text"
            translationPrefix="stopDetails.alternativeNames"
            fieldPath="abbreviationSwe"
            testId={testIds.abbreviationSwe}
          />
        </Column>
      </FormRow>
      <FormRow lgColumns={4} mdColumns={2}>
        <Column>
          <InputField<AlternativeNamesInputState>
            type="text"
            translationPrefix="stopDetails.alternativeNames"
            fieldPath="nameEng"
            testId={testIds.nameEng}
          />
        </Column>
        <Column>
          <InputField<AlternativeNamesInputState>
            type="text"
            translationPrefix="stopDetails.alternativeNames"
            fieldPath="nameLongEng"
            testId={testIds.nameLongEng}
          />
        </Column>
        <Column>
          <InputField<AlternativeNamesInputState>
            type="text"
            translationPrefix="stopDetails.alternativeNames"
            fieldPath="abbreviationEng"
            testId={testIds.abbreviationEng}
          />
        </Column>
      </FormRow>
    </>
  );
};
