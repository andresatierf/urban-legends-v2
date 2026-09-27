/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Startingpoint1Inputs */

const en_lifecycle_startingpoint1 = /** @type {(inputs: Lifecycle_Startingpoint1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Starting point`)
};

const pt_lifecycle_startingpoint1 = /** @type {(inputs: Lifecycle_Startingpoint1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ponto de partida`)
};

/**
* | output |
* | --- |
* | "Starting point" |
*
* @param {Lifecycle_Startingpoint1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_startingpoint1 = /** @type {((inputs?: Lifecycle_Startingpoint1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Startingpoint1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_startingpoint1(inputs)
	return en_lifecycle_startingpoint1(inputs)
});
export { lifecycle_startingpoint1 as "lifecycle.startingPoint" }