export { mission_limit as "mission.limit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_LimitInputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} completion per team" |
* | "other" | "{count} completions per team" |
*
* @param {Mission_LimitInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_limit: ((inputs: Mission_LimitInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_LimitInputs, {
    locale?: "en" | "pt";
}, {}>;
