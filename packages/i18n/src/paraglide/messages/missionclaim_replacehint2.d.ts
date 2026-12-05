export { missionclaim_replacehint2 as "missionClaim.replaceHint" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Replacehint2Inputs = {};
/**
* | output |
* | --- |
* | "The images you add replace the claim's current evidence." |
*
* @param {Missionclaim_Replacehint2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_replacehint2: ((inputs?: Missionclaim_Replacehint2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Replacehint2Inputs, {
    locale?: "en" | "pt";
}, {}>;
