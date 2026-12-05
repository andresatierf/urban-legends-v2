export { claim_withdrawn as "claim.withdrawn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_WithdrawnInputs = {};
/**
* | output |
* | --- |
* | "Claim withdrawn." |
*
* @param {Claim_WithdrawnInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_withdrawn: ((inputs?: Claim_WithdrawnInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_WithdrawnInputs, {
    locale?: "en" | "pt";
}, {}>;
