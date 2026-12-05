export { missionclaim_heading1 as "missionClaim.heading" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Heading1Inputs = {};
/**
* | output |
* | --- |
* | "Mission claim" |
*
* @param {Missionclaim_Heading1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_heading1: ((inputs?: Missionclaim_Heading1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Heading1Inputs, {
    locale?: "en" | "pt";
}, {}>;
