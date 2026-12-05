export { claim_notetoolong2 as "claim.noteTooLong" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Notetoolong2Inputs = {
    max: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Keep the note to {max} characters." |
*
* @param {Claim_Notetoolong2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_notetoolong2: ((inputs: Claim_Notetoolong2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Notetoolong2Inputs, {
    locale?: "en" | "pt";
}, {}>;
