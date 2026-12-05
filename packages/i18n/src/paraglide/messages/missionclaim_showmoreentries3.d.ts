export { missionclaim_showmoreentries3 as "missionClaim.showMoreEntries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Showmoreentries3Inputs = {};
/**
* | output |
* | --- |
* | "Show more entries" |
*
* @param {Missionclaim_Showmoreentries3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_showmoreentries3: ((inputs?: Missionclaim_Showmoreentries3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Showmoreentries3Inputs, {
    locale?: "en" | "pt";
}, {}>;
