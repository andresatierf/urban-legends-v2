export { missions_blocked_invalidtransition1 as "missions.blocked.invalidTransition" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Blocked_Invalidtransition1Inputs = {};
/**
* | output |
* | --- |
* | "This mission isn't open for claims." |
*
* @param {Missions_Blocked_Invalidtransition1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_blocked_invalidtransition1: ((inputs?: Missions_Blocked_Invalidtransition1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Blocked_Invalidtransition1Inputs, {
    locale?: "en" | "pt";
}, {}>;
