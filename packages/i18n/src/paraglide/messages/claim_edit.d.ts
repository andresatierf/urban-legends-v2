export { claim_edit as "claim.edit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_EditInputs = {};
/**
* | output |
* | --- |
* | "Edit" |
*
* @param {Claim_EditInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_edit: ((inputs?: Claim_EditInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_EditInputs, {
    locale?: "en" | "pt";
}, {}>;
