export { missions_teamscompleted1 as "missions.teamsCompleted" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Teamscompleted1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} team completed it" |
* | "other" | "{count} teams completed it" |
*
* @param {Missions_Teamscompleted1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_teamscompleted1: ((inputs: Missions_Teamscompleted1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Teamscompleted1Inputs, {
    locale?: "en" | "pt";
}, {}>;
