/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Created1Inputs */

const en_managemissions_created1 = /** @type {(inputs: Managemissions_Created1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission created.`)
};

const pt_managemissions_created1 = /** @type {(inputs: Managemissions_Created1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missão criada.`)
};

/**
* | output |
* | --- |
* | "Mission created." |
*
* @param {Managemissions_Created1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_created1 = /** @type {((inputs?: Managemissions_Created1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Created1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_created1(inputs)
	return en_managemissions_created1(inputs)
});
export { managemissions_created1 as "manageMissions.created" }