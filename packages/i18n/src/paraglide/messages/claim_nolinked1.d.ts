export { claim_nolinked1 as "claim.noLinked" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Nolinked1Inputs = {};
/**
* | output |
* | --- |
* | "No entries linked." |
*
* @param {Claim_Nolinked1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_nolinked1: ((inputs?: Claim_Nolinked1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Nolinked1Inputs, {
    locale?: "en" | "pt";
}, {}>;
