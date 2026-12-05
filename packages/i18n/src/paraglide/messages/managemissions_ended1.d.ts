export { managemissions_ended1 as "manageMissions.ended" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Ended1Inputs = {};
/**
* | output |
* | --- |
* | "This competition has ended, so its missions can no longer change." |
*
* @param {Managemissions_Ended1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_ended1: ((inputs?: Managemissions_Ended1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Ended1Inputs, {
    locale?: "en" | "pt";
}, {}>;
