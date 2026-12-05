export { claim_status_withdrawn as "claim.status.withdrawn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Status_WithdrawnInputs = {};
/**
* | output |
* | --- |
* | "Withdrawn" |
*
* @param {Claim_Status_WithdrawnInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_status_withdrawn: ((inputs?: Claim_Status_WithdrawnInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Status_WithdrawnInputs, {
    locale?: "en" | "pt";
}, {}>;
