export { managemissions_criterion1 as "manageMissions.criterion" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Criterion1Inputs = {};
/**
* | output |
* | --- |
* | "Criterion" |
*
* @param {Managemissions_Criterion1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_criterion1: ((inputs?: Managemissions_Criterion1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Criterion1Inputs, {
    locale?: "en" | "pt";
}, {}>;
