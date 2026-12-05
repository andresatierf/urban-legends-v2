/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Review_Rostersize1Inputs */

const en_review_rostersize1 = /** @type {(inputs: Review_Rostersize1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} person`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} people`);
	return /** @type {LocalizedString} */ ("review.rosterSize");
};

const pt_review_rostersize1 = /** @type {(inputs: Review_Rostersize1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} pessoa`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} pessoas`);
	return /** @type {LocalizedString} */ ("review.rosterSize");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} person" |
* | "other" | "{count} people" |
*
* @param {Review_Rostersize1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_rostersize1 = /** @type {((inputs: Review_Rostersize1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Rostersize1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_rostersize1(inputs)
	return en_review_rostersize1(inputs)
});
export { review_rostersize1 as "review.rosterSize" }