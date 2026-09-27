export { lifecycle_noteamsbelowminimum3 as "lifecycle.noTeamsBelowMinimum" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Noteamsbelowminimum3Inputs = {};
/**
* | output |
* | --- |
* | "Every Team has at least the minimum number of members." |
*
* @param {Lifecycle_Noteamsbelowminimum3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_noteamsbelowminimum3: ((inputs?: Lifecycle_Noteamsbelowminimum3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Noteamsbelowminimum3Inputs, {
    locale?: "en" | "pt";
}, {}>;
