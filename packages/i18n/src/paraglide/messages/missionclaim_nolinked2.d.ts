export { missionclaim_nolinked2 as "missionClaim.noLinked" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Nolinked2Inputs = {};
/**
* | output |
* | --- |
* | "No entries linked." |
*
* @param {Missionclaim_Nolinked2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_nolinked2: ((inputs?: Missionclaim_Nolinked2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Nolinked2Inputs, {
    locale?: "en" | "pt";
}, {}>;
