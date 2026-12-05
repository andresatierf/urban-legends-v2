export { missions_blocked_notonteam2 as "missions.blocked.notOnTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Blocked_Notonteam2Inputs = {};
/**
* | output |
* | --- |
* | "Only Players can claim missions." |
*
* @param {Missions_Blocked_Notonteam2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_blocked_notonteam2: ((inputs?: Missions_Blocked_Notonteam2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Blocked_Notonteam2Inputs, {
    locale?: "en" | "pt";
}, {}>;
