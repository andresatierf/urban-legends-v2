export { mission_completionsleft1 as "mission.completionsLeft" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Completionsleft1Inputs = {
    left: NonNullable<unknown>;
    limit: NonNullable<unknown>;
};
/**
* | limitPlural | output |
* | --- | --- |
* | "one" | "{left} of {limit} completion left" |
* | "other" | "{left} of {limit} completions left" |
*
* @param {Mission_Completionsleft1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_completionsleft1: ((inputs: Mission_Completionsleft1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Completionsleft1Inputs, {
    locale?: "en" | "pt";
}, {}>;
