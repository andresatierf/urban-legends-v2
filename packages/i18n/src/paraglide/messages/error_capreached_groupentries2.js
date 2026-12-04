/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Error_Capreached_Groupentries2Inputs */

const en_error_capreached_groupentries2 = /** @type {(inputs: Error_Capreached_Groupentries2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`group entry`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`group entries`);
	return /** @type {LocalizedString} */ ("error.capReached.groupEntries");
};

const pt_error_capreached_groupentries2 = /** @type {(inputs: Error_Capreached_Groupentries2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if ((i?.count === 1 || i?.count === "1")) return /** @type {LocalizedString} */ (`registo de grupo`);
	return /** @type {LocalizedString} */ (`registos de grupo`)
	
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "group entry" |
* | "other" | "group entries" |
*
* @param {Error_Capreached_Groupentries2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_capreached_groupentries2 = /** @type {((inputs: Error_Capreached_Groupentries2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Capreached_Groupentries2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_capreached_groupentries2(inputs)
	return en_error_capreached_groupentries2(inputs)
});
export { error_capreached_groupentries2 as "error.capReached.groupEntries" }