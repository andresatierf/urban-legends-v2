export { roles_results as "roles.results" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Roles_ResultsInputs = {};
/**
* | output |
* | --- |
* | "Search results" |
*
* @param {Roles_ResultsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const roles_results: ((inputs?: Roles_ResultsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Roles_ResultsInputs, {
    locale?: "en" | "pt";
}, {}>;
