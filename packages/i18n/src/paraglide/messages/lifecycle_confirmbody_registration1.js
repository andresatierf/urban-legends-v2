/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Confirmbody_Registration1Inputs */

const en_lifecycle_confirmbody_registration1 = /** @type {(inputs: Lifecycle_Confirmbody_Registration1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Spectators can create and join Teams until the competition starts.`)
};

const pt_lifecycle_confirmbody_registration1 = /** @type {(inputs: Lifecycle_Confirmbody_Registration1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Os espectadores podem criar Equipas e juntar-se a elas até a competição começar.`)
};

/**
* | output |
* | --- |
* | "Spectators can create and join Teams until the competition starts." |
*
* @param {Lifecycle_Confirmbody_Registration1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_confirmbody_registration1 = /** @type {((inputs?: Lifecycle_Confirmbody_Registration1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Confirmbody_Registration1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_confirmbody_registration1(inputs)
	return en_lifecycle_confirmbody_registration1(inputs)
});
export { lifecycle_confirmbody_registration1 as "lifecycle.confirmBody.registration" }