export { missionclaim_notetoolong3 as "missionClaim.noteTooLong" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Notetoolong3Inputs = {
    max: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Keep the note to {max} characters." |
*
* @param {Missionclaim_Notetoolong3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_notetoolong3: ((inputs: Missionclaim_Notetoolong3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Notetoolong3Inputs, {
    locale?: "en" | "pt";
}, {}>;
