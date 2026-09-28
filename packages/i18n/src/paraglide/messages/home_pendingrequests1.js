/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Home_Pendingrequests1Inputs */

const en_home_pendingrequests1 = /** @type {(inputs: Home_Pendingrequests1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} pending join request`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} pending join requests`);
	return /** @type {LocalizedString} */ ("home.pendingRequests");
};

const pt_home_pendingrequests1 = /** @type {(inputs: Home_Pendingrequests1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} pedido de entrada pendente`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} pedidos de entrada pendentes`);
	return /** @type {LocalizedString} */ ("home.pendingRequests");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} pending join request" |
* | "other" | "{count} pending join requests" |
*
* @param {Home_Pendingrequests1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const home_pendingrequests1 = /** @type {((inputs: Home_Pendingrequests1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Pendingrequests1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_home_pendingrequests1(inputs)
	return en_home_pendingrequests1(inputs)
});
export { home_pendingrequests1 as "home.pendingRequests" }