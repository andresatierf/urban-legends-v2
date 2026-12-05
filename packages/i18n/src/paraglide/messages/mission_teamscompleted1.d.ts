export { mission_teamscompleted1 as "mission.teamsCompleted" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Teamscompleted1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} team completed it" |
* | "other" | "{count} teams completed it" |
*
* @param {Mission_Teamscompleted1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_teamscompleted1: ((inputs: Mission_Teamscompleted1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Teamscompleted1Inputs, {
    locale?: "en" | "pt";
}, {}>;
