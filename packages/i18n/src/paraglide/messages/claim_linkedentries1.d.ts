export { claim_linkedentries1 as "claim.linkedEntries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Linkedentries1Inputs = {};
/**
* | output |
* | --- |
* | "Linked entries" |
*
* @param {Claim_Linkedentries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_linkedentries1: ((inputs?: Claim_Linkedentries1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Linkedentries1Inputs, {
    locale?: "en" | "pt";
}, {}>;
