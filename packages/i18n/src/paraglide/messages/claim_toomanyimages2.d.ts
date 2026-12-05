export { claim_toomanyimages2 as "claim.tooManyImages" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Claim_Toomanyimages2Inputs = {
    max: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Add at most {max} images." |
*
* @param {Claim_Toomanyimages2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const claim_toomanyimages2: ((inputs: Claim_Toomanyimages2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Claim_Toomanyimages2Inputs, {
    locale?: "en" | "pt";
}, {}>;
