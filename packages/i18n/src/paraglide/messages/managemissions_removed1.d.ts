export { managemissions_removed1 as "manageMissions.removed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Removed1Inputs = {};
/**
* | output |
* | --- |
* | "Mission deleted." |
*
* @param {Managemissions_Removed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_removed1: ((inputs?: Managemissions_Removed1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Removed1Inputs, {
    locale?: "en" | "pt";
}, {}>;
