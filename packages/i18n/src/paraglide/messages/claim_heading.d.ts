export { claim_heading as "claim.heading" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_HeadingInputs = {};
/**
* | output |
* | --- |
* | "Mission claim" |
*
* @param {Claim_HeadingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_heading: ((inputs?: Claim_HeadingInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_HeadingInputs, {
    locale?: "en" | "pt";
}, {}>;
