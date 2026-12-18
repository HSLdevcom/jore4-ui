import { RouteDirectionEnum } from '../../../../../generated/graphql';
import { EnrichedQuay, EnrichedStopPlace } from '../../../../../types';
import { DateLike } from '../../../../../utils/time';
import { CSVWriter } from '../../../../common/ReportWriter/CSVWriter';
import { ResultSelection } from '../../../../common/Search/ResultSelection';
import { StopSearchFiltersOutput } from '../../../Search/Types';

export type TriggerDownloadFn = (filename: string) => void;

export type QuayAndStopPlaceIds = {
  readonly quayNetexId: string;
  readonly stopPlaceNetexId: string;
};

export type ByAlreadyKnownIds = {
  readonly abortSignal: AbortSignal;
  readonly alreadyKnownIds: ReadonlyArray<QuayAndStopPlaceIds>;
};

export type ByFiltersAndSelection = {
  readonly abortSignal: AbortSignal;
  readonly filters: StopSearchFiltersOutput;
  readonly selection: ResultSelection;
};

export type EnrichedQuayWithTimingPlace = EnrichedQuay & {
  readonly timingPlace: string | null;
};

export type EnrichedStopDetails = {
  readonly stopPlace: EnrichedStopPlace;
  readonly quay: EnrichedQuayWithTimingPlace;
};

export type EnrichedStopDetailsWithSelectedInfoSpot = EnrichedStopDetails & {
  readonly infoSpotId: string | null;
};

export interface TiamatStopDataFetcher<
  StopDetails extends EnrichedStopDetails = EnrichedStopDetails,
> {
  readonly allLoaded: Promise<boolean>;

  getEnrichedStopDetails(idPair: QuayAndStopPlaceIds): Promise<StopDetails>;
}

export type OnQuaysProcessedProgress = (quaysProcessed: number) => void;

export type InitTiamatStopDataFetcherFn<
  StopDetails extends EnrichedStopDetails = EnrichedStopDetails,
> = (
  allIds: ReadonlyArray<QuayAndStopPlaceIds>,
  abortSignal: AbortSignal,
  onProgress: OnQuaysProcessedProgress,
) => TiamatStopDataFetcher<StopDetails>;

export type OnProgress = (
  progress:
    | { readonly indeterminate: true; readonly progress?: never }
    | { readonly indeterminate: false; readonly progress: number },
) => void;

export interface ReportSection<
  StopDetails extends EnrichedStopDetails = EnrichedStopDetails,
> {
  fieldCount: number;
  shouldHavePadding: boolean;
  writeMetaHeaders(writer: CSVWriter): void;
  writeHeader(writer: CSVWriter): void;
  writeRecordFields(writer: CSVWriter, record: StopDetails): void;
}

// Route context is set only for route based exports, where every row belongs to
// the same route direction.
export type ReportRouteContext = {
  readonly label: string;
  readonly variant: number | null;
  readonly name: string | null;
  readonly direction: RouteDirectionEnum;
};

export type ReportContext = {
  readonly observationDate: DateLike;
  readonly route?: ReportRouteContext;
};

export type ReportSectionInstantiator<
  StopDetails extends EnrichedStopDetails = EnrichedStopDetails,
> = {
  readonly forDataset: (
    data: ReadonlyArray<StopDetails>,
    context: ReportContext,
  ) => ReportSection<StopDetails>;
};

export type GenerateReport = (
  filters: StopSearchFiltersOutput,
  selection: ResultSelection,
  filename: string,
  saveFileNamePrompt: string,
  abortSignal: AbortSignal,
  onProgress: OnProgress,
) => Promise<string>;

// The report-source agnostic part of a generation call, as consumed by the
// shared download menu item.
export type RunReportGeneration = (
  filename: string,
  saveFileNamePrompt: string,
  abortSignal: AbortSignal,
  onProgress: OnProgress,
) => Promise<string>;
