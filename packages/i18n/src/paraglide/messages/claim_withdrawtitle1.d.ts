export { claim_withdrawtitle1 as "claim.withdrawTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Withdrawtitle1Inputs = {};
/**
* | output |
* | --- |
* | "Withdraw this claim?" |
*
* @param {Claim_Withdrawtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_withdrawtitle1: ((inputs?: Claim_Withdrawtitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Withdrawtitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
