export { claim_new as "claim.new" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_NewInputs = {};
/**
* | output |
* | --- |
* | "Claim mission" |
*
* @param {Claim_NewInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_new: ((inputs?: Claim_NewInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_NewInputs, {
    locale?: "en" | "pt";
}, {}>;
