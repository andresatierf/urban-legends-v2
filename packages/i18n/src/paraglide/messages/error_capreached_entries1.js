/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Error_Capreached_Entries1Inputs */

const en_error_capreached_entries1 = /** @type {(inputs: Error_Capreached_Entries1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`entry`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`entries`);
	return /** @type {LocalizedString} */ ("error.capReached.entries");
};

const pt_error_capreached_entries1 = /** @type {(inputs: Error_Capreached_Entries1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if ((i?.count === 1 || i?.count === "1")) return /** @type {LocalizedString} */ (`registo`);
	return /** @type {LocalizedString} */ (`registos`)
	
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "entry" |
* | "other" | "entries" |
*
* @param {Error_Capreached_Entries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_capreached_entries1 = /** @type {((inputs: Error_Capreached_Entries1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Capreached_Entries1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_capreached_entries1(inputs)
	return en_error_capreached_entries1(inputs)
});
export { error_capreached_entries1 as "error.capReached.entries" }