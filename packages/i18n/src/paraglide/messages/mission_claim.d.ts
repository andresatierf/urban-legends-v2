export { mission_claim as "mission.claim" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_ClaimInputs = {};
/**
* | output |
* | --- |
* | "Claim mission" |
*
* @param {Mission_ClaimInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_claim: ((inputs?: Mission_ClaimInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_ClaimInputs, {
    locale?: "en" | "pt";
}, {}>;
