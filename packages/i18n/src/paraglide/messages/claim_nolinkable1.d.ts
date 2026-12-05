export { claim_nolinkable1 as "claim.noLinkable" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Nolinkable1Inputs = {};
/**
* | output |
* | --- |
* | "Your team has no entries to link." |
*
* @param {Claim_Nolinkable1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_nolinkable1: ((inputs?: Claim_Nolinkable1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Nolinkable1Inputs, {
    locale?: "en" | "pt";
}, {}>;
