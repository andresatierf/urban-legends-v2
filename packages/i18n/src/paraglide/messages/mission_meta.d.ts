export { mission_meta as "mission.meta" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_MetaInputs = {
    points: NonNullable<unknown>;
    completed: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{points} · {completed}" |
*
* @param {Mission_MetaInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_meta: ((inputs: Mission_MetaInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_MetaInputs, {
    locale?: "en" | "pt";
}, {}>;
