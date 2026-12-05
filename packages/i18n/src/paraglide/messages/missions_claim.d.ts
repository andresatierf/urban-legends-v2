export { missions_claim as "missions.claim" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_ClaimInputs = {};
/**
* | output |
* | --- |
* | "Claim" |
*
* @param {Missions_ClaimInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_claim: ((inputs?: Missions_ClaimInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_ClaimInputs, {
    locale?: "en" | "pt";
}, {}>;
