export const DOMAIN_VALUES = ["TECHNOLOGY", "ECONOMICS", "GEOPOLITICS", "CULTURE", "ENVIRONMENT", "OTHER"] as const;
export const SIGNAL_TYPE_VALUES = ["EVENT", "WEAK_SIGNAL", "EMERGING_PATTERN", "CONTRADICTION", "QUESTION", "TREND"] as const;
export const SIGNAL_SPEED_VALUES = ["TACTICAL", "STRATEGIC", "STRUCTURAL"] as const;
export const TIME_HORIZON_VALUES = ["SHORT_TERM", "MEDIUM_TERM", "LONG_TERM"] as const;

export type DomainValue = (typeof DOMAIN_VALUES)[number];
export type SignalTypeValue = (typeof SIGNAL_TYPE_VALUES)[number];
export type SignalSpeedValue = (typeof SIGNAL_SPEED_VALUES)[number];
export type TimeHorizonValue = (typeof TIME_HORIZON_VALUES)[number];
