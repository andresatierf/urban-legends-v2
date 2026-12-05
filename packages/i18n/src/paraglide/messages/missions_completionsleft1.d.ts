export { missions_completionsleft1 as "missions.completionsLeft" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Completionsleft1Inputs = {
    left: NonNullable<unknown>;
    limit: NonNullable<unknown>;
};
/**
* | limitPlural | output |
* | --- | --- |
* | "one" | "{left} of {limit} completion left" |
* | "other" | "{left} of {limit} completions left" |
*
* @param {Missions_Completionsleft1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_completionsleft1: ((inputs: Missions_Completionsleft1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Completionsleft1Inputs, {
    locale?: "en" | "pt";
}, {}>;
