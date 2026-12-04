export { ledger_source_adjustment as "ledger.source.adjustment" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Ledger_Source_AdjustmentInputs = {};
/**
* | output |
* | --- |
* | "Adjustment" |
*
* @param {Ledger_Source_AdjustmentInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const ledger_source_adjustment: ((inputs?: Ledger_Source_AdjustmentInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Ledger_Source_AdjustmentInputs, {
    locale?: "en" | "pt";
}, {}>;
