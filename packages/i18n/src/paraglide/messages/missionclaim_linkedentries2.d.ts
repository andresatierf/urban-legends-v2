export { missionclaim_linkedentries2 as "missionClaim.linkedEntries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Linkedentries2Inputs = {};
/**
* | output |
* | --- |
* | "Linked entries" |
*
* @param {Missionclaim_Linkedentries2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_linkedentries2: ((inputs?: Missionclaim_Linkedentries2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Linkedentries2Inputs, {
    locale?: "en" | "pt";
}, {}>;
