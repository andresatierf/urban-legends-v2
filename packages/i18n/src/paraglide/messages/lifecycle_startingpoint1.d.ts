export { lifecycle_startingpoint1 as "lifecycle.startingPoint" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Startingpoint1Inputs = {};
/**
* | output |
* | --- |
* | "Starting point" |
*
* @param {Lifecycle_Startingpoint1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_startingpoint1: ((inputs?: Lifecycle_Startingpoint1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Startingpoint1Inputs, {
    locale?: "en" | "pt";
}, {}>;
