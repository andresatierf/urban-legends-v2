export { missionclaim_jointeamfirst3 as "missionClaim.joinTeamFirst" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Jointeamfirst3Inputs = {};
/**
* | output |
* | --- |
* | "Join a team to claim missions." |
*
* @param {Missionclaim_Jointeamfirst3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_jointeamfirst3: ((inputs?: Missionclaim_Jointeamfirst3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Jointeamfirst3Inputs, {
    locale?: "en" | "pt";
}, {}>;
