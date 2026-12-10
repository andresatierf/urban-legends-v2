/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Showmore_Shown1Inputs */

const en_showmore_shown1 = /** @type {(inputs: Showmore_Shown1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} more shown`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} more shown`);
	return /** @type {LocalizedString} */ ("showMore.shown");
};

const pt_showmore_shown1 = /** @type {(inputs: Showmore_Shown1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Mais ${i?.count} mostrada`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Mais ${i?.count} mostradas`);
	return /** @type {LocalizedString} */ ("showMore.shown");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} more shown" |
* | "other" | "{count} more shown" |
*
* @param {Showmore_Shown1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const showmore_shown1 = /** @type {((inputs: Showmore_Shown1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Showmore_Shown1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_showmore_shown1(inputs)
	return en_showmore_shown1(inputs)
});
export { showmore_shown1 as "showMore.shown" }