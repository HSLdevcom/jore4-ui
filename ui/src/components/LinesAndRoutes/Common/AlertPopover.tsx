import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { twMerge } from 'tailwind-merge';
import { Priority } from '../../../types/enums';
import { PrioritySymbol } from '../../common';
import { Visible } from '../../common/LayoutComponents';

const testIds = {
  closeButton: 'AlertPopover::closeButton',
};

type AlertPopoverProps = {
  readonly className?: string;
  readonly title: string;
  readonly description: string;
  readonly alertIcon: string | undefined | null;
  readonly priority?: Priority;
  readonly testId?: string;
};

export const AlertPopover: FC<AlertPopoverProps> = ({
  className,
  title,
  description,
  alertIcon,
  priority,
  testId,
}) => {
  const { t } = useTranslation();

  return (
    <Visible visible={!!alertIcon}>
      <Popover className={className}>
        <PopoverButton data-testid={testId} title={title} aria-label={title}>
          {priority ? (
            <PrioritySymbol priority={priority} variant="large" />
          ) : (
            <i className={twMerge('my-auto flex text-3xl', alertIcon)} />
          )}
        </PopoverButton>
        <PopoverPanel className="absolute z-20 ml-10 inline-flex flex-row items-start rounded-lg border border-black bg-white p-3 drop-shadow-md">
          <div className="mr-6">
            <h5 className="mb-1 text-lg">{title}</h5>
            <p className="text-sm">{description}</p>
          </div>
          <PopoverButton
            aria-label={t(($) => $.close)}
            data-testid={testIds.closeButton}
          >
            <i className="icon-close-large text-lg" aria-hidden="true" />
          </PopoverButton>
        </PopoverPanel>
      </Popover>
    </Visible>
  );
};
