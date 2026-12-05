export { missions_blocked_completionlimitreached2 as "missions.blocked.completionLimitReached" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Blocked_Completionlimitreached2Inputs = {};
/**
* | output |
* | --- |
* | "Your team has no completions of this mission left." |
*
* @param {Missions_Blocked_Completionlimitreached2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_blocked_completionlimitreached2: ((inputs?: Missions_Blocked_Completionlimitreached2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Blocked_Completionlimitreached2Inputs, {
    locale?: "en" | "pt";
}, {}>;
