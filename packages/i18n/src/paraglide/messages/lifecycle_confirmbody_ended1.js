/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Confirmbody_Ended1Inputs */

const en_lifecycle_confirmbody_ended1 = /** @type {(inputs: Lifecycle_Confirmbody_Ended1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Scoring stops and the competition becomes read-only. This can't be undone.`)
};

const pt_lifecycle_confirmbody_ended1 = /** @type {(inputs: Lifecycle_Confirmbody_Ended1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A pontuação para e a competição fica só de leitura. Não é possível desfazer.`)
};

/**
* | output |
* | --- |
* | "Scoring stops and the competition becomes read-only. This can't be undone." |
*
* @param {Lifecycle_Confirmbody_Ended1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_confirmbody_ended1 = /** @type {((inputs?: Lifecycle_Confirmbody_Ended1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Confirmbody_Ended1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_confirmbody_ended1(inputs)
	return en_lifecycle_confirmbody_ended1(inputs)
});
export { lifecycle_confirmbody_ended1 as "lifecycle.confirmBody.ended" }