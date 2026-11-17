import {
  ReusableComponentsVehicleModeEnum,
  RouteDirectionEnum,
  RouteTypeOfLineEnum,
} from '../../../../../generated/graphql';
import { Priority } from '../../../../../types/enums';

export type RouteSearchLine = {
  readonly id: UUID;

  readonly label: string;
  readonly nameFi: string | null;

  readonly validityStart: Temporal.PlainDate;
  readonly validityEnd: Temporal.PlainDate | null;
  readonly priority: Priority;

  readonly primaryVehicleMode: ReusableComponentsVehicleModeEnum;
  readonly typeOfLine: RouteTypeOfLineEnum;

  readonly lastChanged: Temporal.ZonedDateTime | null;
  readonly lastChangedBy: string | null;
  readonly versionComment: string | null;
};

export type RouteSearchResult = {
  readonly id: UUID;

  readonly label: string;
  readonly variant: number | null;
  readonly direction: RouteDirectionEnum;
  readonly nameFi: string | null;

  readonly validityStart: Temporal.PlainDate;
  readonly validityEnd: Temporal.PlainDate | null;
  readonly priority: Priority;

  readonly lastChanged: Temporal.ZonedDateTime | null;
  readonly lastChangedBy: string | null;
  readonly versionComment: string | null;

  readonly hasTimetables: boolean;

  readonly line: RouteSearchLine;
};
