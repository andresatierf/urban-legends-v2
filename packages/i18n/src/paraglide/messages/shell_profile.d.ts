export { shell_profile as "shell.profile" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_ProfileInputs = {};
/**
* | output |
* | --- |
* | "Profile" |
*
* @param {Shell_ProfileInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_profile: ((inputs?: Shell_ProfileInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_ProfileInputs, {
    locale?: "en" | "pt";
}, {}>;
