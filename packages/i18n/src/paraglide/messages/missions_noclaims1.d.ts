export { missions_noclaims1 as "missions.noClaims" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Noclaims1Inputs = {};
/**
* | output |
* | --- |
* | "Your team hasn't claimed this mission yet." |
*
* @param {Missions_Noclaims1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_noclaims1: ((inputs?: Missions_Noclaims1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Noclaims1Inputs, {
    locale?: "en" | "pt";
}, {}>;
