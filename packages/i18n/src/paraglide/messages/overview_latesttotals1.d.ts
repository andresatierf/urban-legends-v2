export { overview_latesttotals1 as "overview.latestTotals" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Latesttotals1Inputs = {};
/**
* | output |
* | --- |
* | "Latest total per team" |
*
* @param {Overview_Latesttotals1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_latesttotals1: ((inputs?: Overview_Latesttotals1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Latesttotals1Inputs, {
    locale?: "en" | "pt";
}, {}>;
