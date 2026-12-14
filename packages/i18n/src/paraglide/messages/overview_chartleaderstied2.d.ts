export { overview_chartleaderstied2 as "overview.chartLeadersTied" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Chartleaderstied2Inputs = {
    names: NonNullable<unknown>;
    points: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{names} share the lead with {points}." |
*
* @param {Overview_Chartleaderstied2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_chartleaderstied2: ((inputs: Overview_Chartleaderstied2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Chartleaderstied2Inputs, {
    locale?: "en" | "pt";
}, {}>;
