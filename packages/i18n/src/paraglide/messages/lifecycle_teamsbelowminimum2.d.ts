export { lifecycle_teamsbelowminimum2 as "lifecycle.teamsBelowMinimum" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Teamsbelowminimum2Inputs = {};
/**
* | output |
* | --- |
* | "Teams below the minimum size:" |
*
* @param {Lifecycle_Teamsbelowminimum2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_teamsbelowminimum2: ((inputs?: Lifecycle_Teamsbelowminimum2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Teamsbelowminimum2Inputs, {
    locale?: "en" | "pt";
}, {}>;
