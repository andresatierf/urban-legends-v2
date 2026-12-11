export { lifecycle_statusreason1 as "lifecycle.statusReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Statusreason1Inputs = {};
/**
* | output |
* | --- |
* | "Each step moves the Competition on; it never goes back." |
*
* @param {Lifecycle_Statusreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_statusreason1: ((inputs?: Lifecycle_Statusreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Statusreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
