export { managemissions_created1 as "manageMissions.created" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Created1Inputs = {};
/**
* | output |
* | --- |
* | "Mission created." |
*
* @param {Managemissions_Created1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_created1: ((inputs?: Managemissions_Created1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Created1Inputs, {
    locale?: "en" | "pt";
}, {}>;
