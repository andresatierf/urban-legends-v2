/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Emptybody2Inputs */

const en_managemissions_emptybody2 = /** @type {(inputs: Managemissions_Emptybody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A new mission starts as a draft that Teams don't see.`)
};

const pt_managemissions_emptybody2 = /** @type {(inputs: Managemissions_Emptybody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Uma missão nova começa como rascunho, que as Equipas não veem.`)
};

/**
* | output |
* | --- |
* | "A new mission starts as a draft that Teams don't see." |
*
* @param {Managemissions_Emptybody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_emptybody2 = /** @type {((inputs?: Managemissions_Emptybody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Emptybody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_emptybody2(inputs)
	return en_managemissions_emptybody2(inputs)
});
export { managemissions_emptybody2 as "manageMissions.emptyBody" }