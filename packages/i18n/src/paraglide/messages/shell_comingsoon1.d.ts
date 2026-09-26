export { shell_comingsoon1 as "shell.comingSoon" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Comingsoon1Inputs = {};
/**
* | output |
* | --- |
* | "This section is on its way." |
*
* @param {Shell_Comingsoon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_comingsoon1: ((inputs?: Shell_Comingsoon1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Comingsoon1Inputs, {
    locale?: "en" | "pt";
}, {}>;
