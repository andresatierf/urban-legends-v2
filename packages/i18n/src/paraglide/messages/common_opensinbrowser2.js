/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Common_Opensinbrowser2Inputs */

const en_common_opensinbrowser2 = /** @type {(inputs: Common_Opensinbrowser2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Opens in your browser`)
};

const pt_common_opensinbrowser2 = /** @type {(inputs: Common_Opensinbrowser2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Abre no navegador`)
};

/**
* | output |
* | --- |
* | "Opens in your browser" |
*
* @param {Common_Opensinbrowser2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const common_opensinbrowser2 = /** @type {((inputs?: Common_Opensinbrowser2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Common_Opensinbrowser2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_common_opensinbrowser2(inputs)
	return en_common_opensinbrowser2(inputs)
});
export { common_opensinbrowser2 as "common.opensInBrowser" }