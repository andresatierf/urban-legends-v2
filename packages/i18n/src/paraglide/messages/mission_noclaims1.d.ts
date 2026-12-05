export { mission_noclaims1 as "mission.noClaims" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Noclaims1Inputs = {};
/**
* | output |
* | --- |
* | "Your team hasn't claimed this mission yet." |
*
* @param {Mission_Noclaims1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_noclaims1: ((inputs?: Mission_Noclaims1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Noclaims1Inputs, {
    locale?: "en" | "pt";
}, {}>;
