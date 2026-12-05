export { managemissions_save1 as "manageMissions.save" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Save1Inputs = {};
/**
* | output |
* | --- |
* | "Save changes" |
*
* @param {Managemissions_Save1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_save1: ((inputs?: Managemissions_Save1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Save1Inputs, {
    locale?: "en" | "pt";
}, {}>;
