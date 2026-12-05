export { managemissions_saved1 as "manageMissions.saved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Saved1Inputs = {};
/**
* | output |
* | --- |
* | "Mission saved." |
*
* @param {Managemissions_Saved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_saved1: ((inputs?: Managemissions_Saved1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Saved1Inputs, {
    locale?: "en" | "pt";
}, {}>;
