export { claim_withdrawbody1 as "claim.withdrawBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Withdrawbody1Inputs = {};
/**
* | output |
* | --- |
* | "The claim's evidence is deleted, and your team can claim the mission again." |
*
* @param {Claim_Withdrawbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_withdrawbody1: ((inputs?: Claim_Withdrawbody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Withdrawbody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
