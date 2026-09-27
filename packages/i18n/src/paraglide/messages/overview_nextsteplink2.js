/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Nextsteplink2Inputs */

const en_overview_nextsteplink2 = /** @type {(inputs: Overview_Nextsteplink2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Go to Lifecycle`)
};

const pt_overview_nextsteplink2 = /** @type {(inputs: Overview_Nextsteplink2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ir para o Ciclo de vida`)
};

/**
* | output |
* | --- |
* | "Go to Lifecycle" |
*
* @param {Overview_Nextsteplink2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_nextsteplink2 = /** @type {((inputs?: Overview_Nextsteplink2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Nextsteplink2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_nextsteplink2(inputs)
	return en_overview_nextsteplink2(inputs)
});
export { overview_nextsteplink2 as "overview.nextStepLink" }