import { FC, useId, useRef } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { RouteSearchFilters } from '../../Types';
import { BasicFilters } from './BasicFilters';
import { ExtraFilters } from './ExtraFilters';

type RouteSearchBarProps = {
  readonly initialFilters: RouteSearchFilters;
  readonly searchIsExpanded: boolean;
  readonly toggleSearchIsExpanded: () => void;
  readonly onSubmit: (filters: RouteSearchFilters) => void;
};

export const RouteSearchBar: FC<RouteSearchBarProps> = ({
  initialFilters,
  searchIsExpanded,
  toggleSearchIsExpanded,
  onSubmit,
}) => {
  const extraFiltersId = useId();

  const formRef = useRef<HTMLFormElement | null>(null);

  const methods = useForm<RouteSearchFilters>({
    defaultValues: initialFilters,
  });

  return (
    <FormProvider {...methods}>
      <form
        className="container mx-auto flex flex-col py-10"
        onSubmit={methods.handleSubmit(onSubmit)}
        ref={formRef}
      >
        <BasicFilters
          extraFiltersId={extraFiltersId}
          searchIsExpanded={searchIsExpanded}
          toggleSearchIsExpanded={toggleSearchIsExpanded}
        />

        <ExtraFilters id={extraFiltersId} searchIsExpanded={searchIsExpanded} />
      </form>
    </FormProvider>
  );
};
