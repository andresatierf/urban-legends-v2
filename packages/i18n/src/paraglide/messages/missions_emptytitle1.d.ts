export { missions_emptytitle1 as "missions.emptyTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Emptytitle1Inputs = {};
/**
* | output |
* | --- |
* | "No missions yet" |
*
* @param {Missions_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_emptytitle1: ((inputs?: Missions_Emptytitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Emptytitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
