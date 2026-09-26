export { competition_timesin1 as "competition.timesIn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Timesin1Inputs = {
    timezone: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Times in {timezone}" |
*
* @param {Competition_Timesin1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_timesin1: ((inputs: Competition_Timesin1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Timesin1Inputs, {
    locale?: "en" | "pt";
}, {}>;
