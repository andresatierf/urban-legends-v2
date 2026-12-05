/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Claimreview_Linkedcount2Inputs */

const en_claimreview_linkedcount2 = /** @type {(inputs: Claimreview_Linkedcount2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} linked entry`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} linked entries`);
	return /** @type {LocalizedString} */ ("claimReview.linkedCount");
};

const pt_claimreview_linkedcount2 = /** @type {(inputs: Claimreview_Linkedcount2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} registo associado`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} registos associados`);
	return /** @type {LocalizedString} */ ("claimReview.linkedCount");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} linked entry" |
* | "other" | "{count} linked entries" |
*
* @param {Claimreview_Linkedcount2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claimreview_linkedcount2 = /** @type {((inputs: Claimreview_Linkedcount2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claimreview_Linkedcount2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claimreview_linkedcount2(inputs)
	return en_claimreview_linkedcount2(inputs)
});
export { claimreview_linkedcount2 as "claimReview.linkedCount" }