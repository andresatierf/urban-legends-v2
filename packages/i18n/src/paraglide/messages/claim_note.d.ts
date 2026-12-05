export { claim_note as "claim.note" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_NoteInputs = {};
/**
* | output |
* | --- |
* | "Note (optional)" |
*
* @param {Claim_NoteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_note: ((inputs?: Claim_NoteInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_NoteInputs, {
    locale?: "en" | "pt";
}, {}>;
