import { FC } from 'react';
import { Visible } from '../../common/LayoutComponents';

type RouteLabelProps = {
  readonly label: string;
  readonly variant?: number | null;
  readonly testIdPrefix?: string;
};

export const RouteLabel: FC<RouteLabelProps> = ({
  label,
  variant,
  testIdPrefix = 'RouteLabel',
}) => {
  return (
    <b data-testid={`${testIdPrefix}::RouteLabel`}>
      <span data-testid={`${testIdPrefix}::RouteLabel::Label`}>{label}</span>
      <Visible visible={!!variant}>
        <span className="font-normal">
          _
          <span data-testid={`${testIdPrefix}::RouteLabel::Variant`}>
            {variant}
          </span>
        </span>
      </Visible>
    </b>
  );
};
