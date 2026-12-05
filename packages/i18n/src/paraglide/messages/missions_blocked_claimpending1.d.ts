export { missions_blocked_claimpending1 as "missions.blocked.claimPending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Blocked_Claimpending1Inputs = {};
/**
* | output |
* | --- |
* | "Your team already has a claim awaiting review." |
*
* @param {Missions_Blocked_Claimpending1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_blocked_claimpending1: ((inputs?: Missions_Blocked_Claimpending1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Blocked_Claimpending1Inputs, {
    locale?: "en" | "pt";
}, {}>;
