export type TerminalPanelProps = {
  prefix: string;
  canAcceptMerchantTerms?: boolean;
  storageKey: string;
  disabled: boolean;
  collectionComplete?: boolean;
  isCurrent: () => boolean;
  onBusy: (busy: boolean) => void;
  onPaid: () => void;
};
