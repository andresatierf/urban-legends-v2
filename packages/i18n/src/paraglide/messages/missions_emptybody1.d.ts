export { missions_emptybody1 as "missions.emptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Emptybody1Inputs = {};
/**
* | output |
* | --- |
* | "Missions show up here once they're published." |
*
* @param {Missions_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_emptybody1: ((inputs?: Missions_Emptybody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Emptybody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
