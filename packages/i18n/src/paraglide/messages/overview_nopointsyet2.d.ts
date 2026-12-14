export { overview_nopointsyet2 as "overview.noPointsYet" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Nopointsyet2Inputs = {};
/**
* | output |
* | --- |
* | "No points yet" |
*
* @param {Overview_Nopointsyet2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_nopointsyet2: ((inputs?: Overview_Nopointsyet2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Nopointsyet2Inputs, {
    locale?: "en" | "pt";
}, {}>;
