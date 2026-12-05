export { managemissions_nopending2 as "manageMissions.noPending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Nopending2Inputs = {};
/**
* | output |
* | --- |
* | "No pending claims" |
*
* @param {Managemissions_Nopending2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_nopending2: ((inputs?: Managemissions_Nopending2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Nopending2Inputs, {
    locale?: "en" | "pt";
}, {}>;
