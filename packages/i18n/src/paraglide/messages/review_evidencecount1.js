/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Review_Evidencecount1Inputs */

const en_review_evidencecount1 = /** @type {(inputs: Review_Evidencecount1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} image`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} images`);
	return /** @type {LocalizedString} */ ("review.evidenceCount");
};

const pt_review_evidencecount1 = /** @type {(inputs: Review_Evidencecount1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} imagem`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} imagens`);
	return /** @type {LocalizedString} */ ("review.evidenceCount");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} image" |
* | "other" | "{count} images" |
*
* @param {Review_Evidencecount1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_evidencecount1 = /** @type {((inputs: Review_Evidencecount1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Evidencecount1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_evidencecount1(inputs)
	return en_review_evidencecount1(inputs)
});
export { review_evidencecount1 as "review.evidenceCount" }