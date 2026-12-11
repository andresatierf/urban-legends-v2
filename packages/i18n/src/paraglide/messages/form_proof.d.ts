export { form_proof as "form.proof" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Form_ProofInputs = {};
/**
* | output |
* | --- |
* | "Proof" |
*
* @param {Form_ProofInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const form_proof: ((inputs?: Form_ProofInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Form_ProofInputs, {
    locale?: "en" | "pt";
}, {}>;
