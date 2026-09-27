/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_ConflictInputs */

const en_configuration_conflict = /** @type {(inputs: Configuration_ConflictInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Someone else saved a new version while you were editing. Reload to see it; your changes here will be discarded.`)
};

const pt_configuration_conflict = /** @type {(inputs: Configuration_ConflictInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Outra pessoa guardou uma nova versão enquanto editavas. Recarrega para a ver; as tuas alterações aqui serão descartadas.`)
};

/**
* | output |
* | --- |
* | "Someone else saved a new version while you were editing. Reload to see it; your changes here will be discarded." |
*
* @param {Configuration_ConflictInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_conflict = /** @type {((inputs?: Configuration_ConflictInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_ConflictInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_conflict(inputs)
	return en_configuration_conflict(inputs)
});
export { configuration_conflict as "configuration.conflict" }