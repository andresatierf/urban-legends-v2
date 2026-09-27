/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_SnapshotInputs */

const en_configuration_snapshot = /** @type {(inputs: Configuration_SnapshotInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A saved version, read-only. Restore copies it into the editor, and saving then writes it as a new version.`)
};

const pt_configuration_snapshot = /** @type {(inputs: Configuration_SnapshotInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Uma versão guardada, só de leitura. Restaurar copia-a para o editor, e guardar escreve-a como uma nova versão.`)
};

/**
* | output |
* | --- |
* | "A saved version, read-only. Restore copies it into the editor, and saving then writes it as a new version." |
*
* @param {Configuration_SnapshotInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_snapshot = /** @type {((inputs?: Configuration_SnapshotInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_SnapshotInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_snapshot(inputs)
	return en_configuration_snapshot(inputs)
});
export { configuration_snapshot as "configuration.snapshot" }