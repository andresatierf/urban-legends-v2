export { missions_unlimited as "missions.unlimited" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_UnlimitedInputs = {};
/**
* | output |
* | --- |
* | "Unlimited completions" |
*
* @param {Missions_UnlimitedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_unlimited: ((inputs?: Missions_UnlimitedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_UnlimitedInputs, {
    locale?: "en" | "pt";
}, {}>;
