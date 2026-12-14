export { overview_pointsovertime2 as "overview.pointsOverTime" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Pointsovertime2Inputs = {};
/**
* | output |
* | --- |
* | "Points over time" |
*
* @param {Overview_Pointsovertime2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_pointsovertime2: ((inputs?: Overview_Pointsovertime2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Pointsovertime2Inputs, {
    locale?: "en" | "pt";
}, {}>;
