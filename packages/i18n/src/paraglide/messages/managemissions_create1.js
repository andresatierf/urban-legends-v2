/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Create1Inputs */

const en_managemissions_create1 = /** @type {(inputs: Managemissions_Create1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Create mission`)
};

const pt_managemissions_create1 = /** @type {(inputs: Managemissions_Create1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Criar missão`)
};

/**
* | output |
* | --- |
* | "Create mission" |
*
* @param {Managemissions_Create1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_create1 = /** @type {((inputs?: Managemissions_Create1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Create1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_create1(inputs)
	return en_managemissions_create1(inputs)
});
export { managemissions_create1 as "manageMissions.create" }