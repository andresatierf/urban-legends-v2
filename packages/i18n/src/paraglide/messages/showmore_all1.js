/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Showmore_All1Inputs */

const en_showmore_all1 = /** @type {(inputs: Showmore_All1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`All ${i?.count} shown`)
};

const pt_showmore_all1 = /** @type {(inputs: Showmore_All1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Todas as ${i?.count} mostradas`)
};

/**
* | output |
* | --- |
* | "All {count} shown" |
*
* @param {Showmore_All1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const showmore_all1 = /** @type {((inputs: Showmore_All1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Showmore_All1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_showmore_all1(inputs)
	return en_showmore_all1(inputs)
});
export { showmore_all1 as "showMore.all" }