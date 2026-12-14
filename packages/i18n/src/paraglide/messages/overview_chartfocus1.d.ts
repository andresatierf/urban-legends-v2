export { overview_chartfocus1 as "overview.chartFocus" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Chartfocus1Inputs = {
    team: NonNullable<unknown>;
    day: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{team}, {day}" |
*
* @param {Overview_Chartfocus1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_chartfocus1: ((inputs: Overview_Chartfocus1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Chartfocus1Inputs, {
    locale?: "en" | "pt";
}, {}>;
