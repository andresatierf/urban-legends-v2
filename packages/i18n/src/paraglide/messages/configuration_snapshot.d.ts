export { configuration_snapshot as "configuration.snapshot" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_SnapshotInputs = {};
/**
* | output |
* | --- |
* | "A saved version, read-only. Restore copies it into the editor, and saving then writes it as a new version." |
*
* @param {Configuration_SnapshotInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_snapshot: ((inputs?: Configuration_SnapshotInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_SnapshotInputs, {
    locale?: "en" | "pt";
}, {}>;
