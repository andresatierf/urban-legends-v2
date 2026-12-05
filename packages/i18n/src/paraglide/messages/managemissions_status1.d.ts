export { managemissions_status1 as "manageMissions.status" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Status1Inputs = {};
/**
* | output |
* | --- |
* | "Status" |
*
* @param {Managemissions_Status1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_status1: ((inputs?: Managemissions_Status1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Status1Inputs, {
    locale?: "en" | "pt";
}, {}>;
