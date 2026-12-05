export { missionclaim_submit1 as "missionClaim.submit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Submit1Inputs = {};
/**
* | output |
* | --- |
* | "Submit claim" |
*
* @param {Missionclaim_Submit1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_submit1: ((inputs?: Missionclaim_Submit1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Submit1Inputs, {
    locale?: "en" | "pt";
}, {}>;
