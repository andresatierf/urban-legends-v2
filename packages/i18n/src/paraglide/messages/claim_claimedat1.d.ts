export { claim_claimedat1 as "claim.claimedAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Claimedat1Inputs = {
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Claimed {date}" |
*
* @param {Claim_Claimedat1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_claimedat1: ((inputs: Claim_Claimedat1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Claimedat1Inputs, {
    locale?: "en" | "pt";
}, {}>;
