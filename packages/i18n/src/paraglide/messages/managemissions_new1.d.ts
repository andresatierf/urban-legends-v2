export { managemissions_new1 as "manageMissions.new" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_New1Inputs = {};
/**
* | output |
* | --- |
* | "New mission" |
*
* @param {Managemissions_New1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_new1: ((inputs?: Managemissions_New1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_New1Inputs, {
    locale?: "en" | "pt";
}, {}>;
