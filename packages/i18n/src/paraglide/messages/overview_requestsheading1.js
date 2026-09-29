/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Requestsheading1Inputs */

const en_overview_requestsheading1 = /** @type {(inputs: Overview_Requestsheading1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your requests`)
};

const pt_overview_requestsheading1 = /** @type {(inputs: Overview_Requestsheading1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Os teus pedidos`)
};

/**
* | output |
* | --- |
* | "Your requests" |
*
* @param {Overview_Requestsheading1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_requestsheading1 = /** @type {((inputs?: Overview_Requestsheading1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Requestsheading1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_requestsheading1(inputs)
	return en_overview_requestsheading1(inputs)
});
export { overview_requestsheading1 as "overview.requestsHeading" }