export { claim_replaceevidence1 as "claim.replaceEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Replaceevidence1Inputs = {};
/**
* | output |
* | --- |
* | "Replace evidence" |
*
* @param {Claim_Replaceevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_replaceevidence1: ((inputs?: Claim_Replaceevidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Replaceevidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
