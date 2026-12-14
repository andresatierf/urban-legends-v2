export { overview_chartleader1 as "overview.chartLeader" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Chartleader1Inputs = {
    name: NonNullable<unknown>;
    points: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{name} leads with {points}." |
*
* @param {Overview_Chartleader1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_chartleader1: ((inputs: Overview_Chartleader1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Chartleader1Inputs, {
    locale?: "en" | "pt";
}, {}>;
