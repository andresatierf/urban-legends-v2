/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Jointitle1Inputs */

const en_overview_jointitle1 = /** @type {(inputs: Overview_Jointitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Join the competition`)
};

const pt_overview_jointitle1 = /** @type {(inputs: Overview_Jointitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Participa na competição`)
};

/**
* | output |
* | --- |
* | "Join the competition" |
*
* @param {Overview_Jointitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_jointitle1 = /** @type {((inputs?: Overview_Jointitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Jointitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_jointitle1(inputs)
	return en_overview_jointitle1(inputs)
});
export { overview_jointitle1 as "overview.joinTitle" }