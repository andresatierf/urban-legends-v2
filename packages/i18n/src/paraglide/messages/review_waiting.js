/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Review_WaitingInputs */

const en_review_waiting = /** @type {(inputs: Review_WaitingInputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} waiting, oldest first`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} waiting, oldest first`);
	return /** @type {LocalizedString} */ ("review.waiting");
};

const pt_review_waiting = /** @type {(inputs: Review_WaitingInputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} à espera, o mais antigo primeiro`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} à espera, os mais antigos primeiro`);
	return /** @type {LocalizedString} */ ("review.waiting");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} waiting, oldest first" |
* | "other" | "{count} waiting, oldest first" |
*
* @param {Review_WaitingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_waiting = /** @type {((inputs: Review_WaitingInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_WaitingInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_waiting(inputs)
	return en_review_waiting(inputs)
});
export { review_waiting as "review.waiting" }