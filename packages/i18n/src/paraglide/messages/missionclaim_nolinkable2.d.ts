export { missionclaim_nolinkable2 as "missionClaim.noLinkable" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Nolinkable2Inputs = {};
/**
* | output |
* | --- |
* | "Your team has no entries to link." |
*
* @param {Missionclaim_Nolinkable2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_nolinkable2: ((inputs?: Missionclaim_Nolinkable2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Nolinkable2Inputs, {
    locale?: "en" | "pt";
}, {}>;
