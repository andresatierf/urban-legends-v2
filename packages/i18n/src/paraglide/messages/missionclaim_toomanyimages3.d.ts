export { missionclaim_toomanyimages3 as "missionClaim.tooManyImages" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Toomanyimages3Inputs = {
    max: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "A claim takes at most {max} images." |
*
* @param {Missionclaim_Toomanyimages3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_toomanyimages3: ((inputs: Missionclaim_Toomanyimages3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Toomanyimages3Inputs, {
    locale?: "en" | "pt";
}, {}>;
