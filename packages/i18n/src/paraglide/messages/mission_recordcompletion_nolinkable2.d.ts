export { mission_recordcompletion_nolinkable2 as "mission.recordCompletion.noLinkable" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Recordcompletion_Nolinkable2Inputs = {};
/**
* | output |
* | --- |
* | "This team has no entries to link." |
*
* @param {Mission_Recordcompletion_Nolinkable2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_recordcompletion_nolinkable2: ((inputs?: Mission_Recordcompletion_Nolinkable2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Recordcompletion_Nolinkable2Inputs, {
    locale?: "en" | "pt";
}, {}>;
